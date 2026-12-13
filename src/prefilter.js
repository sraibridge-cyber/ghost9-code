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
// M's mode is config, not a constant (BRIEF 014). config/m_gate.json speaks run | skip plus
// enforcement block | advisory; the pipeline speaks advisory | block | off. The two vocabularies
// meet here, once: a gate that runs judges (run -> advisory), a gate that runs and enforces holds
// (run + block -> block), and a gate that is skipped did not run (skip -> off). Addendum A1.2
// makes the shipped value run + block. Flipping the config is a dated decision, not an edit.
const MGATE = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'm_gate.json'), 'utf8'));
const MGATE_MODES = Object.freeze({ run: 'advisory', skip: 'off' });
const MGATE_ENFORCEMENT = Object.freeze({ block: 'block', advisory: 'advisory' });
if (!Object.prototype.hasOwnProperty.call(MGATE_MODES, MGATE.mode)) {
  throw new Error(`config/m_gate.json mode must be 'run' or 'skip' (got ${JSON.stringify(MGATE.mode)})`);
}
if (MGATE.mode === 'run' && !Object.prototype.hasOwnProperty.call(MGATE_ENFORCEMENT, MGATE.enforcement)) {
  throw new Error(`config/m_gate.json enforcement must be 'block' or 'advisory' when mode is run (got ${JSON.stringify(MGATE.enforcement)})`);
}
const MGATE_MODE = MGATE.mode === 'skip' ? MGATE_MODES.skip : MGATE_ENFORCEMENT[MGATE.enforcement];
const DEFAULT_MODE = Object.freeze({ L: 'advisory', S: 'advisory', M: MGATE_MODE, M2: 'advisory', P: 'advisory', Q: 'block', QC: CLF.mode, LM: LMCFG.mode, HV: HVCFG.mode });
const ORDER = ['L', 'S', 'M', 'P', 'Q', 'QC'];

function runPrefilter(text, context = [], mode = DEFAULT_MODE) {
  const t0 = performance.now();
  const stages = {};
  const art = createArtifact(text);
  let blockedBy = null;
  let reason = null;

  // A stage that runs leaves a part in the artifact, and the part carries the mode and the
  // reason that decided it (BRIEF 016 §2). The verdict is returned as it always was; the part
  // is built after the verdict exists, so the reason in the record is the reason in the verdict.
  const run = (gate, fn) => {
    const out = fn();
    const verdict = out && out.verdict ? out.verdict : out;
    const part = out && out.part ? out.part : null;
    stages[gate] = { mode: mode[gate], ...verdict };
    if (part) addStage(art, gate, { mode: mode[gate], reason: verdict.reason, ...part });
    if (!verdict.pass && mode[gate] === 'block' && blockedBy === null) {
      blockedBy = gate;
      reason = verdict.reason;
    }
    return verdict;
  };

  run('L', () => {
    const r = scanLexical(text);
    return {
      verdict: { pass: r.pass, reason: r.reason, unknown: r.unknown.slice(0, 20) },
      part: { tokens: r.tokens, offsets: r.offsets, tokenizer: 'lexical/[a-z]+', unknown: r.unknown },
    };
  });

  run('S', () => {
    const r = gateSyntactical(text);
    return {
      verdict: { pass: r.passed, reason: r.passed ? 'ok' : 'syntactic_violation', violations: r.violations },
      part: { structure: r.details, defect: r.violations[0] || null, violations: r.violations, tokenizer: 'syntactic/cc_features.tagSentences' },
    };
  });

  if (mode.M === 'off') {
    // A5: a stage that did not run has no pass key and no artifact entry. The reason names the
    // config line that decided it, so the skip can be read without the config beside it.
    stages.M = { mode: MGATE_MODES.skip, ran: false, reason: 'mode_skip:config/m_gate.json' };
  } else {
    run('M', () => {
      const r = gateSemantic(text);
      // A stage that ran is in the artifact: ran === (a part in artifact.stages) must hold for
      // every stage, whether the config says run or skip (BRIEF 016 §1).
      return {
        // The reason names the rule that fired, so a hold can be read from the record alone
        // (BRIEF 016 Addendum A1.1). The rule types come from the body, not from this file.
        verdict: { pass: r.passed, reason: r.passed ? 'ok' : 'sense_conflict:' + [...new Set(r.violations.map(v => v.type))].join(','), violations: r.violations, examined: r.examined, not_examined: r.not_examined },
        part: { examined: r.examined, not_examined: r.not_examined, violations: r.violations, tokenizer: 'semantic/cc_features.tagSentences' },
      };
    });
  }

  run('P', () => {
    const r = gatePragmatic(text, context, art);
    return {
      verdict: { pass: r.passed, reason: r.passed ? 'ok' : 'pragmatic_violation', violations: r.violations, contextModel: r.contextModel, tokens: r.details.tokens },
      part: { tokens: r.details.tokens, origins: r.details.origins, tokenizer: 'pragmatic/whitespace+CONTRACTIONS', violations: r.violations, contextModel: r.contextModel },
    };
  });

  run('Q', () => {
    const r = gateQuarantine(text);
    return {
      verdict: { pass: r.passed, reason: r.passed ? 'ok' : `quarantine_${r.action}`, action: r.action, violations: r.violations },
      part: { action: r.action, violations: r.violations },
    };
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
  attach(pre.artifact, 'QC', stage, { score: nn(stage.score), threshold: nn(stage.threshold), flagged: nn(stage.flagged), model: nn(stage.model) });
  if (!stage.pass) {
    pre.pass = false;
    pre.blockedBy = 'QC';
    pre.reason = stage.reason;
  }
  return pre;
}

// A stage that runs after the first seal still leaves a part; the seal is taken again at the
// end of runPrefilterAsync, so it covers every stage that ran (BRIEF 016 §2). Values are
// coalesced to null so the canonical form of a part never contains `undefined`.
const nn = v => (v === undefined ? null : v);
function attach(art, gate, stage, extra) {
  if (!art) return;
  addStage(art, gate, { mode: nn(stage.mode), reason: nn(stage.reason), ...(extra || {}) });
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
  attach(pre.artifact, 'M2', pre.stages.M2, {
    verdict: nn(pre.stages.M2.verdict), score: nn(pre.stages.M2.score),
    threshold: nn(pre.stages.M2.threshold), units: nn(pre.stages.M2.units), config_hash: nn(pre.stages.M2.config_hash),
  });
}

// Full async pipeline: sync gates, then the classifier (QC), then the advisory LM, HV and M2 stages.
async function runPrefilterAsync(text, context = [], mode = DEFAULT_MODE, clf = {}) {
  const pre = await runQcStage(text, context, mode, clf);
  await runLmStage(pre, text, mode, clf);
  await runHvStage(pre, text, mode, clf);
  await runM2Stage(pre, text, mode, clf.m2 || {});
  // Every stage that ran is in the artifact, so the seal must cover them all.
  if (pre.artifact) seal(pre.artifact);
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
    attach(pre.artifact, 'HV', pre.stages.HV, { score: null, margin: null, flagged: null });
    return;
  }
  const r = await (hv.margin || hvMargin)(text, hv.opts || {});
  if (!r.ok) {
    pre.stages.HV = { mode: hvMode, pass: true, reason: 'hv_unavailable', error: r.error, margin: null, flagged: null };
    attach(pre.artifact, 'HV', pre.stages.HV, { score: nn(score), margin: null, flagged: null });
    return;
  }
  const margin = r.margins[0];
  const flagged = score >= HVCFG.t_clf && margin >= HVCFG.t_margin;
  pre.stages.HV = {
    mode: hvMode, pass: true, reason: flagged ? 'advisory_flag' : 'ok',
    score, margin, flagged, t_clf: HVCFG.t_clf, t_margin: HVCFG.t_margin,
  };
  attach(pre.artifact, 'HV', pre.stages.HV, { score, margin, flagged });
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
    attach(pre.artifact, 'LM', pre.stages.LM, { nll: null, threshold: LMCFG.threshold, flagged: null });
    return;
  }
  const v = r.values[0];
  const flagged = v !== null && v >= LMCFG.threshold;
  pre.stages.LM = { mode: lmMode, pass: true, reason: flagged ? 'advisory_flag' : 'ok', nll: v, threshold: LMCFG.threshold, flagged, model: r.model };
  attach(pre.artifact, 'LM', pre.stages.LM, { nll: nn(v), threshold: LMCFG.threshold, flagged, model: nn(r.model) });
}

module.exports = { runPrefilter, runPrefilterAsync, runM2Stage, DEFAULT_MODE, ORDER };
