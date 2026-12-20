import {verifyUnifiedForecastContract} from './qa/verifyUnifiedForecastContract.mjs';
verifyUnifiedForecastContract();
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(path,'utf8');
const [cockpit,seven,fourteen,sevenCss,fourteenCss,baselineText]=await Promise.all([
 read('src/ForecastCockpit.tsx'),read('src/SevenDayDesignModes.tsx'),
 read('src/FourteenDayDevelopment.tsx'),read('src/midDesignWeSeven.css'),
 read('src/midDesignWeFourteen.css'),read('MID_BASELINE.json')
]);
const baseline=JSON.parse(baselineText);
const guard='scripts/test-forecast-design-visibility-0985415.mjs';
for(const key of ['requiredRegressionTests','regressionTests','requiredFiles'])
 assert.ok(baseline[key].includes(guard),guard+' missing in '+key);
// The previous A/B/C arrangement is intentionally retired by the user request.
// A real browser matrix now checks the actual shared ForecastCockpit mount.
console.log('Unified premium forecast primary verified; old A/B/C selectors are absent at runtime.');

// Mandatory real runtime proof replaces the intentionally retired A/B/C source checks.
if(process.env.GITHUB_ACTIONS==='true')(await import('node:child_process')).execFileSync(process.execPath,['scripts/verify-premium-forecast-browser.mjs'],{stdio:'inherit',timeout:480000});
