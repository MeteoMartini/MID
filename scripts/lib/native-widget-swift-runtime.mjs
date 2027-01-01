// Native Swift runs on the mandatory host gate; browser containers retain the
// full JavaScript/wire checks and cannot claim native compilation acceptance.
export function separateSwiftHost(env){
 if(env.MID_BROWSER_RUNTIME_PROFILE==='qualified-immutable-v1'&&/^(?:core-[1-4]\/4|heavy-[a-z-]+)$/.test(env.MID_REGRESSION_SHARD||''))return 'immutable-browser';
 const workflow=env.GITHUB_WORKFLOW_REF||'';
 if(env.GITHUB_ACTIONS==='true'&&env.GITHUB_REPOSITORY==='MeteoMartini/MID'&&env.GITHUB_EVENT_NAME==='pull_request'&&env.GITHUB_JOB==='ab_regression'&&
    /^MeteoMartini\/MID\/\.github\/workflows\/build-parity-qualification\.yml@refs\/pull\/[1-9]\d*\/merge$/.test(workflow)&&!/[\r\n]/.test(workflow)&&
    env.MID_BUILD_CONTAINER_IMAGE==='ghcr.io/meteomartini/mid-ab-system@sha256:1a95f0b6386920ce7704484cfc7e4cebd311cd05856091821f51208bf2127fe3'&&
    (env.MID_AB_ARM==='a'||env.MID_AB_ARM==='b')&&env.MID_REGRESSION_SHARD==='core-4/4')return 'immutable-ab';
 return null;
}
