// The protected Installer consumer sets MID_SOURCE_GATE_CREDIT only after it has
// verified the signed evidence that this exact Git tree passed the complete Source
// gate. Everywhere else, and for any other value, all assigned tests run.
const JOBS=['verify_core_shards','verify_heavy'];
// Reads the production bundle that the Installer builds itself: never credited.
export const INSTALLER_BUNDLE_TESTS=Object.freeze(['test-feature-chunk-budget-098595.mjs']);
export function sourceGateCredit(env=process.env){
 return env.GITHUB_ACTIONS==='true'&&env.GITHUB_REPOSITORY==='MeteoMartini/MID'&&env.GITHUB_EVENT_NAME==='workflow_dispatch'&&
  env.GITHUB_WORKFLOW_REF==='MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main'&&JOBS.includes(env.GITHUB_JOB)&&
  /^[1-9]\d{0,14}\/[1-9]\d?$/.test(env.MID_SOURCE_GATE_CREDIT??'')?env.MID_SOURCE_GATE_CREDIT:null;
}
