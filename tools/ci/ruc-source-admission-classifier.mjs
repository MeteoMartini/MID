// Classify the exact synthetic merge against its verified first parent.
// Only one reviewed operational Markdown file is exempt; all other RUC
// changes, including adds/deletes/type changes/renames, remain mandatory.
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const EXEMPT = 'tools/ruc/cloudflare_schedule_watchdog/README.md';
const EXACT = new Set([
  'scripts/verify-ruc-composites.mjs',
  'src/rucDataCatalog.ts', 'src/rucNativeMapIndex.ts',
  'src/rucSynopticFields.ts', 'src/nativeSynopticFields.ts', 'src/cloudWeatherData.ts',
  '.github/workflows/chatgpt-pr-gate.yml', 'ci/github/workflows/chatgpt-pr-gate.yml',
  'tools/ci/ruc-source-admission-classifier.mjs',
  'tools/ci/ruc-source-admission-classifier.test.mjs',
  'tests/unit/mid-ruc-source-admission-classifier.test.ts',
  'scripts/test-github-workflow-bootstrap-08263.mjs',
  'contracts/ruc-data-publisher.json', 'contracts/ruc-schema-v1.json',
  'MID_DWD_RUC_PIPELINE_CONTRACT.md',
  // The operational Markdown data-plane contract is not executable or a
  // scientific input. Its separate publisher/reader gates remain required;
  // the executable publisher and schema contracts above always trigger.
  // Resolved dependencies live in the lockfile; npm ci rejects a differing package.json.
  'package-lock.json',
]);
const SHA = /^[a-f0-9]{40}$/;
const RAW = /^:(\d{6}) (\d{6}) ([a-f0-9]{40}) ([a-f0-9]{40}) ([AMDT])$/;

export function requiresOriginalRuc(buffer) {
  const decoded = new TextDecoder('utf-8', {fatal: true}).decode(buffer);
  if (!decoded) return false;
  const records = decoded.split('\0');
  if (records.pop() !== '' || records.length % 2 !== 0) throw new Error('Invalid raw Git diff');
  let required = false;
  for (let i = 0; i < records.length; i += 2) {
    const match = RAW.exec(records[i]);
    const path = records[i+1];
    if (!match || !path || /[\r\n]/.test(path)) throw new Error('Unexpected raw Git record');
    const [, before, after, oldSha, newSha, status] = match;
    const validMode = mode => ['000000','100644','100755','120000','160000'].includes(mode);
    if (!validMode(before) || !validMode(after) || (before === '000000') !== /^0+$/.test(oldSha)
        || (after === '000000') !== /^0+$/.test(newSha)
        || (status === 'A') !== (before === '000000')
        || (status === 'D') !== (after === '000000')) throw new Error('Invalid Git modes or status');
    if (path === EXEMPT && status === 'M' && before === '100644' && after === '100644') continue;
    if (path.startsWith('tools/ruc/') || /^src\/ruc[^/]*\.[cm]?[jt]sx?$/i.test(path) || EXACT.has(path)) required = true;
  }
  return required;
}

export function classifyExactMerge({base, head, cwd = process.cwd()}) {
  if (!SHA.test(base ?? '') || !SHA.test(head ?? '')) throw new Error('Missing exact PR identities');
  const git = (...args) => execFileSync('git', args, {cwd, maxBuffer: 32 * 1024 * 1024});
  const parents = git('show','-s','--format=%P','HEAD').toString('ascii').trim().split(' ');
  if (parents.length !== 2 || parents[0] !== base || parents[1] !== head) throw new Error('PR merge parents differ from the event');
  const raw = git('diff','--raw','--no-abbrev','--no-renames','--no-ext-diff','--no-textconv','-z',base,'HEAD','--');
  return requiresOriginalRuc(raw);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(classifyExactMerge({base: process.env.EXPECTED_PR_BASE_SHA, head: process.env.EXPECTED_PR_HEAD_SHA}));
}
