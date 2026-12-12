/**
 * Local, advisory Copilot preflight. JSON is untrusted evidence, not permission
 * or live verification; every result denies dispatch and leaves coordination
 * to ChatGPT. Uses no network, exec, filesystem writes, environment secrets,
 * or SDK login.
 *
 * CLI stdin schema:
 * {
 *   "task": {
 *     "authorized": true, "kind": "coding" | "review", "bounded": true,
 *     "complexity": "simple" | "complex",
 *     "duplicate": false, "overlap": false
 *   },
 *   "base": { "mainSha": "<40 lowercase hex>", "stableSha": "<same>" },
 *   "evidence": { "observedAt": "<ISO-8601 timestamp with timezone>" },
 *   "github": { "bridgeAvailable": true },
 *   "copilot": {
 *     "planAvailable": true, "cloudAvailable": true, "fusionAvailable": true,
 *     "fusionHighSelectable": "<boolean>",
 *     "remainingIncludedCredits": 1,
 *     "overageEnabled": false, "sandboxPaidUsageEnabled": false
 *   }
 * }
 * Input is limited to 16 KiB. Output is one bounded JSON object on stdout with
 * decision, reasonCode, dispatchAuthorized, evidenceStatus, reportedBases,
 * and effort. Supply `now` as milliseconds or a Date when calling the export;
 * the CLI supplies its local clock.
 */
import { pathToFileURL } from 'node:url';

const SHA_PATTERN = /^[0-9a-f]{40}$/;
const ISO_TIMESTAMP_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const MAX_INPUT_BYTES = 16 * 1024;
const MAX_EVIDENCE_AGE_MS = 15 * 60 * 1000;
const MAX_FUTURE_SKEW_MS = 60 * 1000;

const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

function result(decision, reasonCode, effort = 'NOT_APPLICABLE', base = {}) {
  const validSha = (value) => (typeof value === 'string' && SHA_PATTERN.test(value) ? value : null);
  const reportedBase = isRecord(base) ? base : {};
  return {
    decision,
    reasonCode,
    dispatchAuthorized: false,
    evidenceStatus: 'UNTRUSTED_INPUT_NOT_LIVE_VERIFICATION',
    reportedBases: {
      mainSha: validSha(reportedBase.mainSha),
      stableSha: validSha(reportedBase.stableSha),
    },
    effort,
  };
}

function hold(reasonCode, base) {
  return result('HOLD', reasonCode, 'NOT_APPLICABLE', base);
}

function fallback(reasonCode, base) {
  return result('FREE_FALLBACK', reasonCode, 'NOT_APPLICABLE', base);
}

function validTimestamp(value) {
  if (typeof value !== 'string') return null;
  const match = ISO_TIMESTAMP_PATTERN.exec(value);
  if (!match) return null;

  const [, yearText, monthText, dayText, hourText, minuteText, secondText, zone] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const second = Number(secondText);
  if (
    year < 1970 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    return null;
  }
  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day
  ) {
    return null;
  }
  if (zone !== 'Z') {
    const offsetHour = Number(zone.slice(1, 3));
    const offsetMinute = Number(zone.slice(4, 6));
    if (offsetHour > 23 || offsetMinute > 59) return null;
  }
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : null;
}

function evidenceAgeReason(observedAt, now) {
  if (observedAt === undefined) return 'EVIDENCE_TIMESTAMP_MISSING';
  const timestamp = validTimestamp(observedAt);
  if (timestamp === null) return 'EVIDENCE_TIMESTAMP_INVALID';

  if (now === undefined) return 'CLOCK_MISSING';
  const nowMs = now instanceof Date ? now.getTime() : now;
  if (typeof nowMs !== 'number' || !Number.isFinite(nowMs)) return 'CLOCK_INVALID';
  const ageMs = nowMs - timestamp;
  if (ageMs > MAX_EVIDENCE_AGE_MS) return 'EVIDENCE_STALE';
  if (ageMs < -MAX_FUTURE_SKEW_MS) return 'EVIDENCE_FROM_FUTURE';
  return null;
}

function requireTrue(record, key, missingCode, falseCode, invalidCode) {
  if (!Object.hasOwn(record, key)) return missingCode;
  if (record[key] === true) return null;
  return record[key] === false ? falseCode : invalidCode;
}

function requireFalse(record, key, missingCode, enabledCode, invalidCode) {
  if (!Object.hasOwn(record, key)) return missingCode;
  if (record[key] === false) return null;
  return record[key] === true ? enabledCode : invalidCode;
}

/**
 * Evaluate a local candidate only. `input` is caller-supplied evidence and is
 * never treated as authority to assign an issue, start a session, or dispatch.
 */
export function evaluateCopilotPreflight(input, options = {}) {
  if (!isRecord(input)) return hold('INPUT_INVALID');
  const now = isRecord(options) ? options.now : undefined;
  const { task, base } = input;
  if (!isRecord(task)) return hold('TASK_INVALID', base);

  const authorizationError = requireTrue(
    task,
    'authorized',
    'TASK_AUTHORIZATION_MISSING',
    'TASK_UNAUTHORIZED',
    'TASK_AUTHORIZATION_INVALID',
  );
  if (authorizationError) return hold(authorizationError, base);

  const boundedError = requireTrue(
    task,
    'bounded',
    'TASK_BOUNDARY_MISSING',
    'TASK_NOT_BOUNDED',
    'TASK_BOUNDARY_INVALID',
  );
  if (boundedError) return hold(boundedError, base);

  if (task.kind !== 'coding' && task.kind !== 'review') return hold('TASK_KIND_INVALID', base);
  if (task.complexity !== 'simple' && task.complexity !== 'complex') {
    return hold('TASK_COMPLEXITY_INVALID', base);
  }

  for (const key of ['duplicate', 'overlap']) {
    if (!Object.hasOwn(task, key)) return hold(`TASK_${key.toUpperCase()}_UNKNOWN`, base);
    if (typeof task[key] !== 'boolean') return hold(`TASK_${key.toUpperCase()}_INVALID`, base);
    if (task[key]) return hold(key === 'duplicate' ? 'TASK_DUPLICATE' : 'TASK_OVERLAP', base);
  }

  if (!isRecord(base)) return hold('BASE_MISSING');
  if (typeof base.mainSha !== 'string' || !SHA_PATTERN.test(base.mainSha)) {
    return hold('MAIN_SHA_INVALID', base);
  }
  if (typeof base.stableSha !== 'string' || !SHA_PATTERN.test(base.stableSha)) {
    return hold('STABLE_SHA_INVALID', base);
  }
  if (base.mainSha !== base.stableSha) return hold('BASE_DRIFT', base);

  if (task.complexity === 'simple') {
    return result('DIRECT_SUFFICIENT', 'SIMPLE_TASK', 'NOT_APPLICABLE', base);
  }

  const evidence = input.evidence;
  const timestampError = evidenceAgeReason(
    isRecord(evidence) ? evidence.observedAt : undefined,
    now,
  );
  if (timestampError) return fallback(timestampError, base);

  const github = input.github;
  if (!isRecord(github)) return fallback('GITHUB_BRIDGE_MISSING', base);
  const bridgeError = requireTrue(
    github,
    'bridgeAvailable',
    'GITHUB_BRIDGE_UNKNOWN',
    'GITHUB_BRIDGE_UNAVAILABLE',
    'GITHUB_BRIDGE_INVALID',
  );
  if (bridgeError) return fallback(bridgeError, base);

  const copilot = input.copilot;
  if (!isRecord(copilot)) return fallback('COPILOT_EVIDENCE_MISSING', base);
  for (const [key, codes] of [
    ['planAvailable', ['COPILOT_PLAN_UNKNOWN', 'COPILOT_PLAN_UNAVAILABLE', 'COPILOT_PLAN_INVALID']],
    ['cloudAvailable', ['COPILOT_CLOUD_UNKNOWN', 'COPILOT_CLOUD_UNAVAILABLE', 'COPILOT_CLOUD_INVALID']],
  ]) {
    const error = requireTrue(copilot, key, ...codes);
    if (error) return fallback(error, base);
  }

  if (!Object.hasOwn(copilot, 'remainingIncludedCredits')) {
    return fallback('CREDITS_MISSING', base);
  }
  const credits = copilot.remainingIncludedCredits;
  if (typeof credits !== 'number' || !Number.isFinite(credits) || credits < 0) {
    return fallback('CREDITS_INVALID', base);
  }
  if (credits === 0) return fallback('CREDITS_EXHAUSTED', base);

  for (const [key, codes] of [
    ['overageEnabled', ['OVERAGE_STATE_UNKNOWN', 'OVERAGE_ENABLED', 'OVERAGE_STATE_INVALID']],
    [
      'sandboxPaidUsageEnabled',
      ['SANDBOX_PAID_USAGE_UNKNOWN', 'SANDBOX_PAID_USAGE_ENABLED', 'SANDBOX_PAID_USAGE_INVALID'],
    ],
  ]) {
    const error = requireFalse(copilot, key, ...codes);
    if (error) return fallback(error, base);
  }

  if (copilot.fusionAvailable === true && copilot.fusionHighSelectable === true) {
    return result('COPILOT_PREFERRED', 'COMPLEX_TASK_COPILOT_AVAILABLE', 'FUSION_HIGH', base);
  }
  const effortReason =
    copilot.fusionAvailable !== true
      ? 'FUSION_NOT_CONFIRMED_PLATFORM_SELECTED'
      : copilot.fusionHighSelectable === false
      ? 'FUSION_HIGH_UNAVAILABLE'
      : Object.hasOwn(copilot, 'fusionHighSelectable')
        ? 'FUSION_HIGH_EVIDENCE_INVALID'
        : 'FUSION_HIGH_UNCONFIRMED';
  return result('COPILOT_PREFERRED', effortReason, 'PLATFORM_SELECTED', base);
}

async function readBoundedStdin() {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of process.stdin) {
    bytes += chunk.length;
    if (bytes > MAX_INPUT_BYTES) return { error: 'INPUT_TOO_LARGE' };
    chunks.push(chunk);
  }
  return { text: Buffer.concat(chunks).toString('utf8') };
}

async function runCli() {
  let output;
  const stdin = await readBoundedStdin();
  if (stdin.error) {
    output = hold(stdin.error);
  } else {
    try {
      output = evaluateCopilotPreflight(JSON.parse(stdin.text), { now: Date.now() });
    } catch {
      output = hold('INPUT_INVALID_JSON');
    }
  }
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runCli();
}
