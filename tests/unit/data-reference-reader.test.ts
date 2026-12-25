import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';

// MID-Data compares this file byte for byte with contracts/reference-reader.json after every publication.
// A change here alone fails each acceptance there (25 Dec 2026, v0.9.85.682). First requalify MID-Data together.
it('keeps the data catalogue reader that MID-Data has qualified',()=>{
 const bytes=readFileSync('src/rucDataCatalog.ts');
 expect(createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')).toBe('6b0b6bb9ae284aeddf1dfa9f830bdf0621cf01e4');
});
