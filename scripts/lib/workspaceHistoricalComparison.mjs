import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const delta=JSON.parse(readFileSync(new URL('../fixtures/appwide-workspace-historical-delta-20261220.json',import.meta.url),'utf8'));
assert.equal(delta.schema,1);assert.equal(delta.basis,'a289e2e0c6e4335bb7e5005fc40af9225b458995');
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
/** Historical golden input ONLY. Never used by production CSS/build/browser QA. */
export function workspaceHistoricalComparison(path,source){
 const entry=delta.files.find(x=>x.path===path);if(!entry)return source;
 assert.equal(blob(source),entry.afterSha,'Complete appwide layout candidate drift: '+path);
 for(const hunk of [...entry.hunks].reverse()){assert.ok(hunk.after&&hunk.before!==hunk.after);assert.equal(source.split(hunk.after).length,2,'Unique exact appwide historical inverse: '+path);source=source.replace(hunk.after,hunk.before);}
 assert.equal(blob(source),entry.beforeSha,'Complete actual648 predecessor: '+path);return source;
}
