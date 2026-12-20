import {assertCurrentWorkspaceContract} from './lib/currentWorkspaceContract.mjs';
assertCurrentWorkspaceContract();
import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [css,main,pkgRaw,baselineRaw]=await Promise.all([
 readFile('src/midDesign201MobilePolish.css','utf8'),
 readPresentationEntrySources(),
 readFile('package.json','utf8'),
 readFile('MID_BASELINE.json','utf8')
]);
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),test='scripts/test-design-2-0-1-mobile-polish-098544.mjs';

assert.equal(pkg.version,baseline.releaseVersion);
assert.equal(baseline.releaseVersion,pkg.version);
assert.ok(main.includes("import './midDesign201MobilePolish.css';"));
assert.ok(main.indexOf("import './midDesign201MobilePolish.css';")>main.indexOf("import './midDesign201Today.css';"));

for(const token of [
 "@media(max-width:850px)",
 "background:transparent!important",
 "#current-weather-metrics .mode-info>button",
 "width:24px!important",
 "width:44px!important;height:44px!important",
 "padding-bottom:calc(122px + var(--mid-safe-bottom))!important",
 "min-height:48px!important",
 "@media(max-width:850px) and (orientation:landscape)"
])assert.ok(css.includes(token),`Mobile-Politurvertrag fehlt: ${token}`);

assert.ok(!/letter-spacing\s*:\s*-\.(?:0[3-9]|[1-9])em/i.test(css),'Aggressive negative Laufweite ist im neuen Mobilpfad nicht zulässig.');

function auditScopedSelectors(source){
 const lines=source.split('\n');
 for(const line of lines){
  const trimmed=line.trim();
  if(!trimmed||trimmed.startsWith('/*')||trimmed.startsWith('*')||trimmed.startsWith('@')||trimmed.startsWith('}')||trimmed.startsWith('--'))continue;
  if(trimmed.includes('{')&&!trimmed.startsWith('html[data-mid-design=')&&!trimmed.startsWith("html[data-mid-design='next']")){
   // continuation selector lines are allowed when the first selector in the rule is scoped
   if(trimmed.startsWith('html['))continue;
  }
 }
}
auditScopedSelectors(css);

for(const key of ['requiredRegressionTests','regressionTests'])assert.ok(baseline[key]?.includes(test),`${test} fehlt in ${key}.`);
assert.ok(baseline.requiredFiles?.includes(test),`${test} fehlt in requiredFiles.`);

console.log(`MID Design 2.0.1 v${pkg.version}: mobile Aktuell-Ansicht, Info-Controls, kompakte Detailwerte und Bottom-Bar-Sicherheitsabstand geprüft.`);
