// Read-only visibility barrier between a successful upload and the first deploy.
// A reservation/upload/deployment is never repeated by this helper.
import {pathToFileURL} from 'node:url';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const fail = code => { throw Error('MID_WORKER_VERSION_' + code); };
const delays = Object.freeze([0, 1000, 2000, 4000, 8000, 8000, 8000, 8000]);

export async function awaitWorkerVersion({accountId, token, workerName, versionId, releaseVersion,
  fetchImpl = fetch, pause = ms => new Promise(resolve => setTimeout(resolve, ms)),
  now = Date.now} = {}) {
  if (!/^[0-9a-f]{32}$/.test(accountId ?? '') || typeof token !== 'string' || token.length < 20 ||
      !/^[a-z0-9][a-z0-9_-]{0,62}$/.test(workerName ?? '') || !uuid.test(versionId ?? '') ||
      !/^(?:0|20[0-9]{2})\.[0-9]+\.[0-9]+\.[0-9]+$/.test(releaseVersion ?? '') || typeof fetchImpl !== 'function' ||
      typeof pause !== 'function' || typeof now !== 'function') fail('INPUT');
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${workerName}/versions/${versionId}`;
  const started = now();
  let visible = 0;
  for (let index = 0; index < delays.length; index++) {
    if (delays[index]) await pause(delays[index]);
    const remaining = 60000 - (now() - started);
    if (!Number.isFinite(remaining) || remaining < 1 || remaining > 60000) fail('TIME_BUDGET');
    let response, raw;
    try {
      response = await fetchImpl(url, {method: 'GET', redirect: 'error',
        signal: AbortSignal.timeout(Math.min(5000, Math.floor(remaining))),
        headers: {Authorization: `Bearer ${token}`, Accept: 'application/json'}});
      // The timeout remains active while consuming a bounded response stream.
      if (!response.body) fail('BODY');
      const reader = response.body.getReader(), chunks = [];
      let length = 0;
      try {
        for (;;) {
          const part = await reader.read();
          if (part.done) break;
          length += part.value.length;
          if (length > 1048576) { await reader.cancel(); fail('BODY_LIMIT'); }
          chunks.push(Buffer.from(part.value));
        }
      } finally { reader.releaseLock(); }
      raw = Buffer.concat(chunks).toString('utf8');
    } catch (error) {
      if (/^MID_WORKER_VERSION_[A-Z_]+$/.test(error?.message ?? '')) throw error;
      // Never include provider bodies, request headers, tokens or URLs in logs.
      fail('TRANSPORT');
    }
    let payload;
    try { payload = JSON.parse(raw); } catch { fail('JSON'); }
    if (response.ok && payload?.success === true) {
      const result = payload.result;
      if (!result || result.id !== versionId ||
          result.annotations?.['workers/tag'] !== 'mid-' + releaseVersion ||
          !Number.isSafeInteger(result.number) || result.number < 1 ||
          !Number.isFinite(Date.parse(result.metadata?.created_on)) ||
          !Array.isArray(payload.errors) || payload.errors.length !== 0) fail('IDENTITY');
      visible++;
      if (visible === 2) return Object.freeze({schema: 'mid.worker-version-readiness.v1',
        versionId, releaseVersion, observations: index + 1, consecutiveVerifiedReads: 2,
        elapsedMs: now() - started, writeAuthorized: false, releaseAuthorized: false});
    } else {
      // Only the exact observed upload-visibility error may settle. Rate limits,
      // authorization errors, other 4xx/5xx and malformed replies stop immediately.
      if (![400, 404].includes(response.status) || payload?.success !== false ||
          !Array.isArray(payload.errors) || payload.errors.length !== 1 ||
          payload.errors[0]?.code !== 100146 || payload.result != null) fail('API');
      visible = 0;
    }
  }
  fail('NOT_VISIBLE');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  awaitWorkerVersion({accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
    token: process.env.CLOUDFLARE_API_TOKEN, workerName: process.env.MID_CLOUDFLARE_WORKER_NAME,
    versionId: process.env.MID_UPLOADED_WORKER_VERSION_ID,
    releaseVersion: process.env.MID_RELEASE_VERSION})
    .then(report => console.log(JSON.stringify(report)))
    .catch(error => { console.error(/^MID_WORKER_VERSION_[A-Z_]+$/.test(error?.message ?? '') ?
      error.message : 'MID_WORKER_VERSION_UNVERIFIED'); process.exitCode = 1; });
}
