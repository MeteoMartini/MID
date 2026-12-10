import test from 'node:test';
import assert from 'node:assert/strict';
import {extractInstallerStep, validateSnapshotManifest} from './installer-transport-shadow.mjs';
const src='      - name: A\n        shell: bash\n        run: |\n          echo ok\n\n          echo again\n      - name: B\n';
test('installer step extraction fails closed',()=>{
  assert.equal(extractInstallerStep(src,'A'),'echo ok\n\necho again');
  for(const s of [src+src,src.replace('shell: bash','shell: sh'),src.replace('run: |','run: >'),src.replace('          echo ok','         echo ok'),src.replace('      - name: B','')]) assert.throws(()=>extractInstallerStep(s,'A'));
});
test('snapshot binding rejects stale and missing evidence',()=>{
  const event='a'.repeat(40), hash='b'.repeat(64), expected=new Map([['src/a',{sha256:hash,executable:false}]]);
  const meta={schema:1,event,archiveSha256:hash,files:{'src/a':hash}};
  validateSnapshotManifest(meta,event,expected);
  for(const m of [{...meta,event:'c'.repeat(40)},{...meta,files:{}},{...meta,files:{'src/a':'c'.repeat(64)}},{...meta,files:{'src/b':hash}},{...meta,archiveSha256:'bad'}]) assert.throws(()=>validateSnapshotManifest(m,event,expected));
});
