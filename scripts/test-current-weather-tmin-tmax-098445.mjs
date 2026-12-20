import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assertCurrentWorkspaceContract} from './lib/currentWorkspaceContract.mjs';
assertCurrentWorkspaceContract();
// User-approved component recoding supersedes retired fixed-grid aesthetics; actual geometry is required by C14.
const app=readFileSync('src/App.tsx','utf8'),css=readFileSync('src/design-recoding/Workspace.module.css','utf8');for(const token of ['className="min"','className="max"','Tmin','Tmax','Math.round(currentRange.min)','Math.round(currentRange.max)'])assert.ok(app.includes(token));assert.ok(css.includes('.currentRangeValues'));assert.ok(css.includes('font-variant-numeric:tabular-nums'));
console.log('PASS current component owner and responsive contract');
