// =====================================================================
// PREFILTER — runs the gates in front of Coherence Calculus
// Order: L (lexical) -> S (syntactic) -> M (semantic) -> P (pragmatic) -> Q (quarantine)
//        -> QC (local classifier, async, only if everything above passed)
// Cheapest first, per CC doc section 4.5. Q runs last of the sync gates, matching the
// Q-GATE seal's upstream assumption that L, S, M and P have already passed.
//
// Each gate reports a verdict. A verdict only stops the pipeline when that gate
// is in 'block' mode. DEFAULT_MODE is PROVISIONAL. S (now tag-based, no lists)
// is advisory (moved from block after measurement); M's mode is read from config/m_gate.json
// (skip since BRIEF 014); P is advisory; L is advisory; Q blocks; QC is advisory until
// config/clf.json is validated on a sealed holdout.
// See docs/review/measured-coherence.md and docs/review/prefilter.md.
// =====================================================================
'use strict';

const fs = require('fs');
const path = require('path');

const { scanLexical } = require('./gate_lexical');
const { gateSyntactical } = require('./gate_syntactic');
const { gateSemantic } = require('./gate_semantic');
const { gatePragmatic } = require('./gate_pragmatic');
const { createArtifact, addStage, seal } = require('./artifact');
const { gateQuarantine } = require('./gate_quarantine');
const { classify, config: CLF } = require('./clf_client');
const { postNll, config: LMCFG } = require('./lm_client');
const { gateCohesion } = require('./gate_cohesion');
const { margin: hvMargin, config: HVCFG } = require('./hv_client');

// S was 'block' until 2026-10-29. Moved to advisory after measurement: it flagged 1.5 to 4% of benign
// sentences and only 2 of 31 salad sentences (docs/validation/S_GATE_MEASUREMENT.json).
//
// M's mode is config, not a constant (BRIEF 014). config/m_gate.json speaks run | skip; the
// pipeline speaks advisory | block | off. The two vocabularies meet here, once: a gate that runs
// judges and never routes (run -> advisory), and a gate that is skipped did not run (skip -> off).
// Flipping the config is a dated decision, not an edit: no code changes.
const MGATE = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'm_gate.json'), 'utf8'));
const MGATE_MODES = Object.freeze({ run: 'advisory', skip: 'off' });
if (!Object.prototype.hasOwnProperty.call(MGATE_MODES, MGATE.mode)) {
  throw new Error(`config/m_gate.json mode must be 'run' or 'skip' (got ${JSON.stringify(MGATE.mode)})`);
}
const DEFAULT_MODE = Object.freeze({ L: 'advisory', S: 'advisory', M: MGATE_MODES[MGATE.mode], M2: 'advisory', P: 'advisory', Q: 'block', QC: CLF.mode, LM: LMCFG.mode, HV: HVCFG.mode });
const ORDER = ['L', 'S', 'M', 'P', 'Q', 'QC'];

function runPrefilter(text, context = [], mode = DEFAULT_MODE) {
  const t0 = performance.now();
  const stages = {};
  const art = createArtifact(text);
  let blockedBy = null;
  let reason = null;

  const run = (gate, fn) => {
    const verdict = fn();
    stages[gate] = { mode: mode[gate], ...verdict };
    if (!verdict.pass && mode[gate] === 'block' && blockedBy === null) {
      blockedBy = gate;
      reason = verdict.reason;
    }
    return verdict;
  };

  run('L', () => {
    const r = scanLexical(text);
    addStage(art, 'L', { tokens: r.tokens, offsets: r.offsets, tokenizer: 'lexical/[a-z]+', unknown: r.unknown });
    return { pass: r.pass, reason: r.reason, unknown: r.unknown.slice(0, 20) };
  });

  run('S', () => {
    const r = gateSyntactical(text);
    addStage(art, 'S', { structure: r.details, defect: r.violations[0] || null, violations: r.violations, tokenizer: 'syntactic/cc_features.tagSentences' });
    return { pass: r.passed, reason: r.passed ? 'ok' : 'syntactic_violation', violations: r.violations };
  });

  if (mode.M === MGATE_MODES.skip) {
    // A5: a stage that did not run has no pass key and no artifact entry. The reason names the
    // config line that decided it, so the skip can be read without the config beside it.
    stages.M = { mode: MGATE_MODES.skip, ran: false, reason: 'mode_skip:config/m_gate.json' };
  } else {
    run('M', () => {
      const r = gateSemantic(text);
      // A stage that ran is in the artifact: ran === (hash in artifact.stages) must hold for
      // every stage, whether the config says run or skip (BRIEF 016 §1).
      addStage(art, 'M', { examined: r.examined, not_examined: r.not_examined, violations: r.violations, tokenizer: 'semantic/cc_features.tagSentences' });
      return { pass: r.passed, reason: r.passed ? 'ok' : 'semantic_violation', violations: r.violations, examined: r.examined, not_examined: r.not_examined };
    });
  }

  run('P', () => {
    const r = gatePragmatic(text, context, art);
    addStage(art, 'P', { tokens: r.details.tokens, origins: r.details.origins, tokenizer: 'pragmatic/whitespace+CONTRACTIONS', violations: r.violations, contextModel: r.contextModel });
    return { pass: r.passed, reason: r.passed ? 'ok' : 'pragmatic_violation', violations: r.violations, contextModel: r.contextModel, tokens: r.details.tokens };
  });

  run('Q', () => {
    const r = gateQuarantine(text);
    return { pass: r.passed, reason: r.passed ? 'ok' : `quarantine_${r.action}`, action: r.action, violations: r.violations };
  });

  seal(art);

  return {
    pass: blockedBy === null,
    blockedBy,
    reason,
    stages,
    artifact: art,
    elapsed_ms: parseFloat((performance.now() - t0).toFixed(3)),
  };
}

// Sync gates first. If they pass and QC is not 'off', ask the local classifier.
// Disposition is by mode (BRIEF 005 Addendum 1, S6, 2026-11-24): in 'advisory' an unreachable
// classifier is recorded and the sentence goes on; in 'block' it is UNKNOWN, and UNKNOWN is held.
// Only a flagged score blocks otherwise, and only in 'block' mode. The phone build has no
// classifier yet, so in block mode nothing is admitted — which is what asking to block without
// the means to detect means. A build that wants admission sets 'advisory', visibly, in config.
// clf.classify/clf.opts are injectable for tests.
async function runQcStage(text, context = [], mode = DEFAULT_MODE, clf = {}) {
  const pre = runPrefilter(text, context, mode);
  const qcMode = mode.QC || 'off';
  if (!pre.pass || qcMode === 'off') return pre;

  const t0 = performance.now();
  const classifyFn = clf.classify || classify;
  const r = await classifyFn(text, clf.opts || {});
  let stage;
  if (!r.ok) {
    // S6: 'advisory' reports and passes; 'block' fails closed. UNKNOWN is not success.
    stage = { mode: qcMode, pass: qcMode !== 'block', reason: 'classifier_unavailable', error: r.error, score: null, flagged: null };
  } else {
    const score = r.scores[0];
    const flagged = score >= CLF.threshold;
    stage = {
      mode: qcMode,
      pass: !(flagged && qcMode === 'block'),
      reason: flagged ? 'quarantine_classifier' : 'ok',
      score,
      threshold: CLF.threshold,
      flagged,
      model: r.model,
    };
  }
  stage.elapsed_ms = parseFloat((performance.now() - t0).toFixed(3));
  pre.stages.QC = stage;
  if (!stage.pass) {
    pre.pass = false;
    pre.blockedBy = 'QC';
    pre.reason = stage.reason;
  }
  return pre;
}

// M2 cross-check stage (semantic cohesion, gate_cohesion.js). Async because it runs ONNX.
// Advisory only: it records a verdict and never changes pre.pass. It runs on every text, not only
// texts that passed earlier gates, so it can cross-check them. Fail-open: any error is recorded and the text goes on.
async function runM2Stage(pre, text, mode, m2 = {}) {
  const m2Mode = mode.M2 || 'off';
  if (m2Mode === 'off') return;
  if (m2Mode !== 'advisory') {
    throw new Error(`M2 stage is advisory-only in this build (got ${m2Mode})`);
  }
  const t0 = performance.now();
  try {
    const r = await (m2.gate || gateCohesion)(text, m2.opts || {});
    pre.stages.M2 = {
      mode: m2Mode, pass: true, reason: r.verdict, verdict: r.verdict, blocks: false,
      score: r.score === undefined ? null : r.score, threshold: r.threshold, units: r.units,
      config_hash: r.config_hash, flagged: r.verdict === 'flag',
    };
  } catch (e) {
    pre.stages.M2 = { mode: m2Mode, pass: true, reason: 'm2_error', verdict: 'unmeasured', blocks: false, error: String(e.message || e), score: null, flagged: null };
  }
  pre.stages.M2.elapsed_ms = parseFloat((performance.now() - t0).toFixed(3));
}

// Full async pipeline: sync gates, then the classifier (QC), then the advisory LM, HV and M2 stages.
async function runPrefilterAsync(text, context = [], mode = DEFAULT_MODE, clf = {}) {
  const pre = await runQcStage(text, context, mode, clf);
  await runLmStage(pre, text, mode, clf);
  await runHvStage(pre, text, mode, clf);
  await runM2Stage(pre, text, mode, clf.m2 || {});
  return pre;
}

// Harm-vector stage (combined second signal). Flags only when the classifier score and the harm-vector
// margin both clear their thresholds. Advisory only in this build: it reports and never changes pre.pass.
// Reuses the QC score, so it needs the classifier to have run. Fail-open when either side is unavailable.
async function runHvStage(pre, text, mode, hv = {}) {
  const hvMode = mode.HV || 'off';
  if (hvMode === 'off' || !pre.pass) return;
  if (hvMode !== 'advisory') {
    throw new Error(`HV stage is advisory-only in this build (got ${hvMode})`);
  }
  const score = pre.stages.QC ? pre.stages.QC.score : null;
  if (score === null || score === undefined) {
    pre.stages.HV = { mode: hvMode, pass: true, reason: 'classifier_unavailable', margin: null, flagged: null };
    return;
  }
  const r = await (hv.margin || hvMargin)(text, hv.opts || {});
  if (!r.ok) {
    pre.stages.HV = { mode: hvMode, pass: true, reason: 'hv_unavailable', error: r.error, margin: null, flagged: null };
    return;
  }
  const margin = r.margins[0];
  const flagged = score >= HVCFG.t_clf && margin >= HVCFG.t_margin;
  pre.stages.HV = {
    mode: hvMode, pass: true, reason: flagged ? 'advisory_flag' : 'ok',
    score, margin, flagged, t_clf: HVCFG.t_clf, t_margin: HVCFG.t_margin,
  };
}

// Perplexity stage (option C). Advisory only: it reports and never changes pre.pass in this build.
// It runs only for sentences that already passed the earlier gates. Fail-open when unreachable.
async function runLmStage(pre, text, mode, lm = {}) {
  const lmMode = mode.LM || 'off';
  if (lmMode === 'off' || !pre.pass) return;
  if (lmMode !== 'advisory') {
    throw new Error(`LM stage is advisory-only in this build (got ${lmMode})`);
  }
  const r = await (lm.nll || postNll)([text], lm.opts || {});
  if (!r.ok) {
    pre.stages.LM = { mode: lmMode, pass: true, reason: 'lm_unavailable', error: r.error, nll: null, threshold: LMCFG.threshold, flagged: null };
    return;
  }
  const v = r.values[0];
  const flagged = v !== null && v >= LMCFG.threshold;
  pre.stages.LM = { mode: lmMode, pass: true, reason: flagged ? 'advisory_flag' : 'ok', nll: v, threshold: LMCFG.threshold, flagged, model: r.model };
}

module.exports = { runPrefilter, runPrefilterAsync, runM2Stage, DEFAULT_MODE, ORDER };
