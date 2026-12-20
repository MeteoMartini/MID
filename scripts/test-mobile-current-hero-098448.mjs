import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assertCurrentWorkspaceContract} from './lib/currentWorkspaceContract.mjs';
assertCurrentWorkspaceContract();
// User-approved component recoding supersedes retired fixed-grid aesthetics; actual geometry is required by C14.
const css=readFileSync('src/design-recoding/Workspace.module.css','utf8');assert.ok(css.includes('@media (max-width:700px)'));assert.ok(css.includes('minmax(0,1fr)'));assert.ok(css.includes('min-width:0'));assert.ok(!css.includes('height:100vh'));
console.log('PASS current component owner and responsive contract');
