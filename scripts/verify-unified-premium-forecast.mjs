import {verifyUnifiedForecastContract} from './qa/verifyUnifiedForecastContract.mjs';
import {execFileSync} from 'node:child_process';
console.log(JSON.stringify(verifyUnifiedForecastContract()));
if(process.env.GITHUB_ACTIONS==='true')execFileSync(process.execPath,['scripts/verify-premium-forecast-browser.mjs'],{stdio:'inherit',timeout:480000});
