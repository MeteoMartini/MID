import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {readPagedFastPointShadow} from '../.mid/tools/ruc/ruc_fast_paged_point_shadow.mjs';
const bytes=await readFile('site/fast/paged-shadow.json'),meta=JSON.parse(bytes);
const proof=JSON.parse(await readFile('fast-admission.json','utf8')),sha=proof.fastManifestSha256;
if(!/^[a-f0-9]{64}$/.test(sha??'')||createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Independent Fast admitted manifest mismatch');
const sample=await readPagedFastPointShadow(bytes,sha,key=>{
 if(!/^fast\/pages\/20\d{6}T\d{4}\/(?:lookup|deterministic|rapid-5m|rapid-15m)\/\d{4}(?:\.gzip)?\.bin$/.test(key))throw Error('Fast reader path');
 return readFile('site/'+key);
},294442);
if(!sample.available||sample.epsAvailable!==false||sample.hours.length!==7||sample.rapid5Minutes.length!==73||sample.rapid15Minutes.length!==25||sample.modelRunUtc.slice(0,16)!==meta.run)throw Error('Independent native Fast JS record admission failed');
console.log(JSON.stringify({schema:'mid.independent-fast-js-proof.v1',manifestSha256:sha,run:meta.run,originalPoint:294442,hours:7,rapid5:73,rapid15:25,epsAvailable:false}));
