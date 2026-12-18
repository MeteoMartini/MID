import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { evaluateCopilotPreflight } from './copilot-preflight.mjs';

const modulePath = fileURLToPath(new URL('./copilot-preflight.mjs', import.meta.url));
const NOW = Date.parse('2026-12-12T06:42:00.000Z');
const SHA = 'e2a34e885aa2b2820bd8f8d7e485d4d3e60449f0';

function eligibleInput(overrides = {}) {
  return {
    task: {
      authorized: true,
      kind: 'coding',
      bounded: true,
      complexity: 'complex',
      duplicate: false,
      overlap: false,
      ...overrides.task,
    },
    base: {
      mainSha: SHA,
      stableSha: SHA,
      ...overrides.base,
    },
    evidence: {
      observedAt: '2026-12-12T06:39:00.000Z',
      ...overrides.evidence,
    },
    github: {
      bridgeAvailable: true,
      ...overrides.github,
    },
    copilot: {
      planAvailable: true,
      cloudAvailable: true,
      fusionAvailable: true,
      fusionHighSelectable: true,
      remainingIncludedCredits: 1486,
      overageEnabled: false,
      sandboxPaidUsageEnabled: false,
      ...overrides.copilot,
    },
  };
}

function decision(input, reasonCode, expectedDecision = 'FREE_FALLBACK') {
  const output = evaluateCopilotPreflight(input, { now: NOW });
  assert.equal(output.decision, expectedDecision);
  assert.equal(output.reasonCode, reasonCode);
  assert.equal(output.dispatchAuthorized, false);
  assert.equal(output.evidenceStatus, 'UNTRUSTED_INPUT_NOT_LIVE_VERIFICATION');
  return output;
}

test('prefers Copilot Fusion High for an authorized complex coding task', () => {
  const output = evaluateCopilotPreflight(eligibleInput(), { now: NOW });
  assert.equal(output.decision, 'COPILOT_PREFERRED');
  assert.equal(output.reasonCode, 'COMPLEX_TASK_COPILOT_AVAILABLE');
  assert.equal(output.effort, 'FUSION_HIGH');
  assert.equal(output.dispatchAuthorized, false);
  assert.deepEqual(output.reportedBases, { mainSha: SHA, stableSha: SHA });
});

test('prefers Copilot for complex review when Fusion High is live-selectable', () => {
  const output = evaluateCopilotPreflight(
    eligibleInput({ task: { kind: 'review' } }),
    { now: NOW },
  );
  assert.equal(output.decision, 'COPILOT_PREFERRED');
  assert.equal(output.effort, 'FUSION_HIGH');
});

test('uses platform-selected effort without disabling otherwise available Copilot', () => {
  for (const [fusionHighSelectable, reason] of [
    [false, 'FUSION_HIGH_UNAVAILABLE'],
    [undefined, 'FUSION_HIGH_UNCONFIRMED'],
    ['true', 'FUSION_HIGH_EVIDENCE_INVALID'],
  ]) {
    const input = eligibleInput();
    if (fusionHighSelectable === undefined) delete input.copilot.fusionHighSelectable;
    else input.copilot.fusionHighSelectable = fusionHighSelectable;
    const output = evaluateCopilotPreflight(input, { now: NOW });
    assert.equal(output.decision, 'COPILOT_PREFERRED', reason);
    assert.equal(output.reasonCode, reason);
    assert.equal(output.effort, 'PLATFORM_SELECTED');
  }
});

test('routes simple tasks directly without needing Copilot evidence', () => {
  const input = eligibleInput({
    task: { complexity: 'simple' },
  });
  // The factory merges section defaults; undefined overrides do not remove them.
  delete input.evidence;
  delete input.github;
  delete input.copilot;
  assert.equal(Object.hasOwn(input, 'evidence'), false);
  assert.equal(Object.hasOwn(input, 'github'), false);
  assert.equal(Object.hasOwn(input, 'copilot'), false);
  const output = evaluateCopilotPreflight(input, { now: NOW });
  assert.equal(output.decision, 'DIRECT_SUFFICIENT');
  assert.equal(output.reasonCode, 'SIMPLE_TASK');
  assert.equal(output.dispatchAuthorized, false);
});

test('holds on absent, denied, or malformed task authorization', () => {
  const missing = eligibleInput();
  delete missing.task.authorized;
  decision(missing, 'TASK_AUTHORIZATION_MISSING', 'HOLD');
  decision(eligibleInput({ task: { authorized: false } }), 'TASK_UNAUTHORIZED', 'HOLD');
  decision(eligibleInput({ task: { authorized: 'true' } }), 'TASK_AUTHORIZATION_INVALID', 'HOLD');
  decision(eligibleInput({ task: { bounded: false } }), 'TASK_NOT_BOUNDED', 'HOLD');
  decision(eligibleInput({ task: { kind: 'dispatch' } }), 'TASK_KIND_INVALID', 'HOLD');
  decision(eligibleInput({ task: { complexity: 'unknown' } }), 'TASK_COMPLEXITY_INVALID', 'HOLD');
  decision(null, 'INPUT_INVALID', 'HOLD');
});

test('holds on duplicate, overlap, or unknown task-isolation evidence', () => {
  decision(eligibleInput({ task: { duplicate: true } }), 'TASK_DUPLICATE', 'HOLD');
  decision(eligibleInput({ task: { overlap: true } }), 'TASK_OVERLAP', 'HOLD');
  decision(eligibleInput({ task: { overlap: 'false' } }), 'TASK_OVERLAP_INVALID', 'HOLD');
  const missing = eligibleInput();
  delete missing.task.duplicate;
  decision(missing, 'TASK_DUPLICATE_UNKNOWN', 'HOLD');
});

test('holds for unequal and malformed full base SHAs', () => {
  decision(
    eligibleInput({ base: { stableSha: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' } }),
    'BASE_DRIFT',
    'HOLD',
  );
  decision(eligibleInput({ base: { mainSha: 'e2a34e8' } }), 'MAIN_SHA_INVALID', 'HOLD');
  decision(eligibleInput({ base: { stableSha: 'not-a-sha' } }), 'STABLE_SHA_INVALID', 'HOLD');
  const missing = eligibleInput();
  missing.base = undefined;
  decision(missing, 'BASE_MISSING', 'HOLD');
});

test('falls back for exhausted, missing, non-finite, negative, and nonnumeric credits', () => {
  decision(eligibleInput({ copilot: { remainingIncludedCredits: 0 } }), 'CREDITS_EXHAUSTED');
  const missing = eligibleInput();
  delete missing.copilot.remainingIncludedCredits;
  decision(missing, 'CREDITS_MISSING');
  for (const credits of [Number.NaN, Number.POSITIVE_INFINITY, -1, '1486', null]) {
    decision(eligibleInput({ copilot: { remainingIncludedCredits: credits } }), 'CREDITS_INVALID');
  }
  assert.equal(
    evaluateCopilotPreflight(
      eligibleInput({ copilot: { remainingIncludedCredits: 0.5 } }),
      { now: NOW },
    ).decision,
    'COPILOT_PREFERRED',
  );
});

test('requires literal booleans for both paid-usage guards', () => {
  decision(eligibleInput({ copilot: { overageEnabled: true } }), 'OVERAGE_ENABLED');
  decision(eligibleInput({ copilot: { overageEnabled: 'false' } }), 'OVERAGE_STATE_INVALID');
  decision(eligibleInput({ copilot: { sandboxPaidUsageEnabled: true } }), 'SANDBOX_PAID_USAGE_ENABLED');
  decision(
    eligibleInput({ copilot: { sandboxPaidUsageEnabled: 'false' } }),
    'SANDBOX_PAID_USAGE_INVALID',
  );
  const overageUnknown = eligibleInput();
  delete overageUnknown.copilot.overageEnabled;
  decision(overageUnknown, 'OVERAGE_STATE_UNKNOWN');
  const sandboxUnknown = eligibleInput();
  delete sandboxUnknown.copilot.sandboxPaidUsageEnabled;
  decision(sandboxUnknown, 'SANDBOX_PAID_USAGE_UNKNOWN');
});

test('validates evidence timestamps and allows only the configured freshness window', () => {
  decision(eligibleInput({ evidence: { observedAt: '2026-12-12T06:26:59.999Z' } }), 'EVIDENCE_STALE');
  decision(eligibleInput({ evidence: { observedAt: '2026-12-12T06:43:00.001Z' } }), 'EVIDENCE_FROM_FUTURE');
  decision(eligibleInput({ evidence: { observedAt: 'not-a-time' } }), 'EVIDENCE_TIMESTAMP_INVALID');
  decision(eligibleInput({ evidence: { observedAt: '2026-02-30T06:39:00Z' } }), 'EVIDENCE_TIMESTAMP_INVALID');
  const missing = eligibleInput();
  delete missing.evidence.observedAt;
  decision(missing, 'EVIDENCE_TIMESTAMP_MISSING');
  assert.equal(
    evaluateCopilotPreflight(
      eligibleInput({ evidence: { observedAt: '2026-12-12T06:27:00.000Z' } }),
      { now: NOW },
    ).decision,
    'COPILOT_PREFERRED',
  );
  assert.equal(
    evaluateCopilotPreflight(
      eligibleInput({ evidence: { observedAt: '2026-12-12T06:43:00.000Z' } }),
      { now: NOW },
    ).decision,
    'COPILOT_PREFERRED',
  );
});

test('falls back rather than blocking free routes when bridge, plan, or cloud is unavailable', () => {
  decision(eligibleInput({ github: { bridgeAvailable: false } }), 'GITHUB_BRIDGE_UNAVAILABLE');
  decision(eligibleInput({ github: { bridgeAvailable: 'true' } }), 'GITHUB_BRIDGE_INVALID');
  const bridgeUnknown = eligibleInput();
  delete bridgeUnknown.github.bridgeAvailable;
  decision(bridgeUnknown, 'GITHUB_BRIDGE_UNKNOWN');
  decision(eligibleInput({ copilot: { planAvailable: false } }), 'COPILOT_PLAN_UNAVAILABLE');
  decision(eligibleInput({ copilot: { cloudAvailable: false } }), 'COPILOT_CLOUD_UNAVAILABLE');
  const planUnknown = eligibleInput();
  delete planUnknown.copilot.planAvailable;
  decision(planUnknown, 'COPILOT_PLAN_UNKNOWN');
  const cloudUnknown = eligibleInput();
  delete cloudUnknown.copilot.cloudAvailable;
  decision(cloudUnknown, 'COPILOT_CLOUD_UNKNOWN');
});

test('missing Fusion never excludes otherwise suitable Copilot or asserts Fusion High', () => {
  for (const available of [false, undefined, 'true', null]) {
    const output = evaluateCopilotPreflight(
      eligibleInput({ copilot: { fusionAvailable: available, fusionHighSelectable: true } }),
      { now: NOW },
    );
    assert.equal(output.decision, 'COPILOT_PREFERRED');
    assert.equal(output.effort, 'PLATFORM_SELECTED');
    assert.equal(output.reasonCode, 'FUSION_NOT_CONFIRMED_PLATFORM_SELECTED');
    assert.equal(output.dispatchAuthorized, false);
  }
});

test('does not mutate evidence or perform forbidden side effects', async () => {
  const input = eligibleInput();
  const before = structuredClone(input);
  evaluateCopilotPreflight(input, { now: NOW });
  assert.deepEqual(input, before);
  assert.deepEqual(
    evaluateCopilotPreflight(input, { now: NOW }),
    evaluateCopilotPreflight(input, { now: NOW }),
  );

  const source = await readFile(modulePath, 'utf8');
  assert.doesNotMatch(source, /node:(?:fs|child_process|net|http|https|dns|tls)\b/);
  assert.doesNotMatch(source, /\bprocess\.env\b|\bglobalThis\.fetch\b|\b(?:execFile|execSync)\s*\(/);
  assert.match(source, /dispatchAuthorized: false/);
});

test('CLI emits bounded JSON for malformed, oversized, and valid stdin', () => {
  const malformed = spawnSync(process.execPath, [modulePath], { input: '{' });
  assert.equal(malformed.status, 0);
  assert.deepEqual(JSON.parse(malformed.stdout.toString()), {
    decision: 'HOLD',
    reasonCode: 'INPUT_INVALID_JSON',
    dispatchAuthorized: false,
    evidenceStatus: 'UNTRUSTED_INPUT_NOT_LIVE_VERIFICATION',
    reportedBases: { mainSha: null, stableSha: null },
    effort: 'NOT_APPLICABLE',
  });

  const oversized = spawnSync(process.execPath, [modulePath], { input: ' '.repeat(16 * 1024 + 1) });
  assert.equal(oversized.status, 0);
  assert.equal(JSON.parse(oversized.stdout.toString()).reasonCode, 'INPUT_TOO_LARGE');

  const valid = spawnSync(process.execPath, [modulePath], {
    // The production CLI owns its clock; pure-function cases above pin theirs.
    input: JSON.stringify(eligibleInput({ evidence: { observedAt: new Date().toISOString() } })),
    encoding: 'utf8',
  });
  assert.equal(valid.status, 0);
  const output = JSON.parse(valid.stdout);
  assert.equal(output.decision, 'COPILOT_PREFERRED');
  assert.equal(output.dispatchAuthorized, false);
  assert.equal(output.evidenceStatus, 'UNTRUSTED_INPUT_NOT_LIVE_VERIFICATION');
});
