// Run and attempt-specific clocks describe distinct GitHub records.
// This helper verifies chronology only, never workflow identity or permission.
export const canonicalRunTime=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.000)?Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x.replace(/(?<!\.000)Z$/,'.000Z');
export function inspectRunAttemptClock(run,attempt){
 const times=[run?.created_at,run?.run_started_at,run?.updated_at,attempt?.created_at,attempt?.run_started_at,attempt?.updated_at];
 if(!times.every(canonicalRunTime)||run.run_started_at!==attempt.run_started_at)return null;
 const [created,started,updated,attemptCreated,attemptStarted,attemptUpdated]=times.map(Date.parse);
 if(created>started||started>updated||created>attemptCreated||attemptCreated>attemptUpdated||attemptStarted>attemptUpdated)return null;
 return Object.freeze({startedAt:run.run_started_at,completionBound:attemptUpdated>updated?attempt.updated_at:run.updated_at});
}
