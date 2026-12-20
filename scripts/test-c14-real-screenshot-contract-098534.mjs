import {assertCurrentWorkspaceContract} from './lib/currentWorkspaceContract.mjs';
assertCurrentWorkspaceContract();
import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const css=await readFile(new URL('../src/midC14ViewportFixes.css',import.meta.url),'utf8');
const main=await readPresentationEntrySources();

assert.ok(main.indexOf("import './v078';")<main.indexOf("import './midC7Redesign.css';"),'Legacy-CSS muss vor dem sichtbaren Redesign liegen.');
for(const token of [
 'width:calc(100% - 4px)!important',
 'width:44px!important',
 'height:34px!important',
 'min-height:44px!important',
 'max-height:calc(100dvh',
 'overflow-y:auto!important',
 'contain:layout paint!important',
 'overflow-x:hidden'
])assert.ok(css.includes(token),`Screenshot-Vertrag fehlt: ${token}`);

console.log('MID-C14: reale Smartphone-Screenshotkorrekturen sind gegen spätere CSS-Rückfälle geschützt.');

// One native browser gate for the actual replacement components; the old CSS token checks above still cover dialogs/radar.
if(process.env.CI==='true'||process.env.MID_BROWSER_QA==='1')await import('./verify-appwide-premium-browser.mjs');
