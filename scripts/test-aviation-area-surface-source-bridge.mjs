import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const out=mkdtempSync(join(tmpdir(),'mid-surface-bridge-'));after(()=>rmSync(out,{recursive:true,force:true}));
const require=createRequire(import.meta.url);
execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--noUnusedLocals','--noUnusedParameters','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaSurfaceSourceBridge.ts','src/aviationAreaRegionDetailsStream.ts','src/aviationAreaPartitionTransport.ts'],{stdio:'inherit'});
const {buildAviationSurfaceSourceHour:build}=require(join(out,'aviationAreaSurfaceSourceBridge.js'));
const {createAviationAreaFullGrid:producer}=require(join(out,'aviationAreaFullGrid.js'));
const {createAviationRegionDetailsStream:details}=require(join(out,'aviationAreaRegionDetailsStream.js'));
const {createAviationPartitionEncoder:encoder,decodeVerifiedAviationPartitionWindow:decode}=require(join(out,'aviationAreaPartitionTransport.js'));
const {conditionRank}=require(join(out,'aviationAreaOutlookCore.js'));
const H=3600000,runMs=Date.UTC(2026,11,11),gridSha256='a'.repeat(64),qualificationContractSha256='c'.repeat(64),coordinateSourceSha256={latitude:'d'.repeat(64),longitude:'e'.repeat(64)};
const sha=b=>createHash('sha256').update(b).digest('hex');
const raw=a=>{const b=new Uint8Array(a.length*8),v=new DataView(b.buffer);a.forEach((x,i)=>v.setFloat64(i*8,x,true));return b;};
const encode=m=>new TextEncoder().encode(JSON.stringify(m));
const units={VIS:'m',CEILING:'m AMSL',WW:'WMO code',HSURF:'m AMSL'};
function fixture(values={VIS:[0,10000,NaN,6000],CEILING:[0,1500,1000,90],WW:[0,45,NaN,99],HSURF:[0,100,100,100]},hour=0,model='icon-d2'){
 const n=Object.values(values).find(x=>x!==null)?.length??4,validMs=runMs+hour*H,sourceRunMs=runMs-3*H;
 const id={model,runMs,validMs,gridSha256,cellCount:n},payloads={},fields={};
 for(const field of Object.keys(units)){const v=values[field];payloads[field]=v===null?null:raw(v);fields[field]=v===null?null:{field,unit:units[field],sourceRunMs:field==='HSURF'?sourceRunMs:runMs,validMs:field==='HSURF'?sourceRunMs:validMs,sourceUrl:`https://opendata.dwd.de/weather/nwp/v1/m/${model}/p/${field}/fixture.grib2`,sourceSha256:'b'.repeat(64),decodedSha256:sha(payloads[field])};}
 const m={schema:'mid.aviation-surface-source.reference.v1',...id,fields,ceilingSemantics:'numeric-base-only',coordinateSourceSha256,qualificationContractSha256};
 const bytes=encode(m),expected={...id,manifestSha256:sha(bytes),terrainDecodedSha256:fields.HSURF?.decodedSha256??null,terrainValidMs:fields.HSURF?.validMs??null,coordinateSourceSha256,qualificationContractSha256};
 return {m,bytes,payloads,expected};
}
const go=f=>build(f.bytes,f.payloads,f.expected);
function rehash(f){f.bytes=encode(f.m);f.expected.manifestSha256=sha(f.bytes);return f;}
const base=()=>fixture();
test('original numeric values, true zeros, unknown bitmap values, below-terrain ceiling',async()=>{const r=await go(base());assert.deepEqual([...r.details.surfaceRank],[3,0,-1,-1]);assert.deepEqual([...r.details.ceilingState],[1,1,1,0]);assert.deepEqual([...r.details.ww],[0,45,-1,99]);assert.equal(r.details.visM[0],0);assert.ok(Number.isNaN(r.details.ceilingAmslM[3]));assert.ok(r.decodedBytesVerified);assert.equal(r.originalBytesVerified,false);assert.equal(r.releaseAuthorized,false);});
test('no qualified hazard plane can turn into safe zero',async()=>{const r=await go(base());for(const k of ['icing','turbulence','cb','cat'])assert.deepEqual([...r.classified.layers[k]],[-1,-1,-1,-1]);});
test('independent source hash catches manifest byte mutation',async()=>{const f=base();f.bytes[8]^=1;await assert.rejects(go(f),/manifest digest/);});
test('tampered decoded bytes rejected even with unchanged metadata',async()=>{const f=base();f.payloads.VIS[0]^=1;await assert.rejects(go(f),/plane digest/);});
test('foreign model, run, grid, validity, contract and coordinates rejected',async()=>{for(const [k,v] of [['model','icon-d2-ruc'],['runMs',runMs+3*H],['gridSha256','f'.repeat(64)],['validMs',runMs+H],['qualificationContractSha256','f'.repeat(64)],['coordinateSourceSha256',{latitude:'f'.repeat(64),longitude:'e'.repeat(64)}]]){const f=base();f.m[k]=v;await assert.rejects(go(rehash(f)),/Foreign source manifest/);}});
test('foreign field unit and original field identity rejected',async()=>{for(const [k,v] of [['unit','km'],['field','WW'],['sourceRunMs',runMs-3*H],['validMs',runMs+H],['sourceSha256','none']]){const f=base();f.m.fields.VIS[k]=v;await assert.rejects(go(rehash(f)),/descriptor/);}});
test('foreign URL, query, credentials rejected',async()=>{for(const url of ['http://opendata.dwd.de/weather/nwp/test','https://example.com/weather/nwp/test','https://user@opendata.dwd.de/weather/nwp/test','https://opendata.dwd.de/weather/nwp/test?x=1']){const f=base();f.m.fields.VIS.sourceUrl=url;await assert.rejects(go(rehash(f)),/descriptor/);}});
test('terrain source run remains separately bound, not retimed',async()=>{const f=base(),r=await go(f);assert.equal(r.sourceManifest.fields.HSURF.validMs,runMs-3*H);f.expected.terrainValidMs=runMs;await assert.rejects(go(f),/descriptor/);});
test('terrain bytes must match independent geometry pin',async()=>{const f=base();f.expected.terrainDecodedSha256='f'.repeat(64);await assert.rejects(go(f),/terrain binding/);});
test('no inference of absence from missing ceiling',async()=>{const f=fixture({VIS:[10000,10000],CEILING:null,WW:[0,0],HSURF:[0,100]});const r=await go(f);assert.deepEqual([...r.details.ceilingState],[0,0]);assert.deepEqual([...r.details.surfaceRank],[-1,-1]);assert.ok(r.details.visM.every(Number.isFinite));});
test('missing terrain cannot yield clearance but visibility and WW remain available',async()=>{const f=fixture({VIS:[10000,500],CEILING:[1500,1000],WW:[0,45],HSURF:null});const r=await go(f);assert.deepEqual([...r.details.surfaceRank],[-1,-1]);assert.deepEqual([...r.details.ww],[0,45]);assert.ok(r.terrainM.every(Number.isNaN));});
test('explicit missing field differs from undeclared payload',async()=>{const f=base();f.payloads.VIS=null;await assert.rejects(go(f),/Missing or undeclared/);delete f.payloads.VIS;await assert.rejects(go(f),/inventory/);});
test('invalid sizes and over-budget point count rejected',async()=>{const f=base();f.payloads.VIS=f.payloads.VIS.slice(0,8);await assert.rejects(go(f),/plane size/);f.expected.cellCount=1_000_001;await assert.rejects(go(f),/expected source/);});
test('invalid decoded numeric values reject rather than clip',async()=>{for(const [field,bad] of [['VIS',-1],['VIS',Infinity],['WW',45.5],['WW',100],['CEILING',-Infinity],['HSURF',Infinity]]){const values={VIS:[10000],CEILING:[1000],WW:[0],HSURF:[0]};values[field]=[bad];await assert.rejects(go(fixture(values)),/Invalid normalized field value/);}});
test('no +18 weighted slot; both valid windows bound',async()=>{assert.equal((await go(fixture(undefined,17))).classified.validMs,runMs+17*H);await assert.rejects(go(fixture(undefined,18)),/expected source/);});
test('finite negative AMSL terrain and ceiling retain true zero AGL',async()=>{const r=await go(fixture({VIS:[10000],CEILING:[-20],WW:[0],HSURF:[-20]}));assert.equal(r.details.ceilingState[0],1);assert.equal(r.details.surfaceRank[0],3);assert.equal(r.details.ceilingAmslM[0],-20);});
test('copy before first await prevents payload and expected metadata time-of-check mutation',async()=>{const f=base();const p=go(f);f.payloads.VIS.fill(0);f.bytes.fill(0);f.expected.coordinateSourceSha256={latitude:'f'.repeat(64),longitude:'f'.repeat(64)};const r=await p;assert.equal(r.details.visM[1],10000);});
test('deterministic differential 100 scenarios vs canonical rank at exact boundaries',async()=>{let seed=123456;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};const pick=a=>a[Math.floor(random()*a.length)];for(let q=0;q<100;q++){const cs=Array.from({length:32},()=>({vis:pick([0,1499,1500,4999,5000,7999,8000,10000,NaN]),base:pick([0,152.4,457.2,914.4,1500,NaN]),terrain:pick([0,100,-20,NaN]),ww:pick([0,45,99,NaN])}));const r=await go(fixture({VIS:cs.map(c=>c.vis),CEILING:cs.map(c=>c.base),HSURF:cs.map(c=>c.terrain),WW:cs.map(c=>c.ww)}));assert.deepEqual([...r.details.surfaceRank],cs.map(c=>conditionRank({visM:Number.isNaN(c.vis)?null:c.vis,ceiling:Number.isFinite(c.base)&&Number.isFinite(c.terrain)&&c.base>=c.terrain?{kind:'base',amslM:c.base,terrainM:c.terrain}:null,ww:null,clouds:null})??-1));}});
test('end-to-end from source bytes to MAP1 replay and same regional quantitative detail',async()=>{const n=4,id={model:'icon-d2',runMs,gridSha256,cellCount:n},geo={gridSha256,vertexCount:6,triangles:Uint32Array.from([0,1,3,0,3,2,1,4,5,1,5,3]),areas:new Float64Array([1,3,2,4]),terrainM:new Float64Array([0,0,0,0])};const p=producer(id,0,geo),e=encoder({...id,startHour:0}),rows=[];
 for(let h=0;h<9;h++){const r=await go(fixture({VIS:[h===3?2000:6000,6000,6000,6000],CEILING:[1500,1500,1500,1500],WW:[0,45,0,0],HSURF:[0,0,0,0]},h));rows.push(r.details);p.push(r.classified);e.push(r.classified);}
 const manifest=p.seal(),part=p.nextLayer(),transport=e.finish(),replay=await decode(transport,{...id,startHour:0},geo,sha(transport));assert.deepEqual(replay.manifest,manifest);assert.deepEqual(replay.nextLayer(),part);
 const a=details(manifest,part,part.regionOfCell[0],geo);rows.forEach(x=>a.push(x));const d=a.finish();assert.equal(d.visibility.minimum.value,2000);assert.equal(d.visibility.minimum.validMs,runMs+3*H);assert.equal(d.visibility.minimum.nativeCell,0);assert.equal(d.releaseAuthorized,false);for(let i=0;i<4;i++){const layer=replay.nextLayer();assert.equal(layer.coverage[0],0);assert.equal(layer.mapRank[0],-1);}});
test('cross-language synthetic Python normalization to TypeScript source bridge',async()=>{const {readFileSync}=await import('node:fs');const dir=mkdtempSync(join(tmpdir(),'mid-python-bridge-'));try{execFileSync('python',['-c',`import sys,json,pathlib
sys.path.insert(0,'tools/ruc')
import aviation_surface_original_probe as p
from test_aviation_surface_original_probe import policy, RUN, OLD
root=pathlib.Path(sys.argv[1]);values={'VIS':([0,9999,6000],[1,0,1]),'CEILING':([100,1000,1500],[1,1,1]),'WW':([0,45,99],[1,1,1]),'HSURF':([100,100,100],[1,1,1])};fields={}
for f,(v,b) in values.items():
 _,row=p.normalize_plane(f,policy(f),v,1,b,3);raw=row.tobytes();(root/(f+'.f64le')).write_bytes(raw);t=OLD if f=='HSURF' else RUN;fields[f]={'field':f,'unit':p.SEMANTIC_UNITS[f],'sourceRunMs':t,'validMs':t,'sourceUrl':'https://opendata.dwd.de/weather/nwp/v1/m/icon-d2/p/'+f+'/synthetic.grib2','sourceSha256':'b'*64,'decodedSha256':p.digest(raw)}
m={'schema':'mid.aviation-surface-source.reference.v1','model':'icon-d2','runMs':RUN,'validMs':RUN,'gridSha256':'a'*64,'cellCount':3,'fields':fields,'ceilingSemantics':'numeric-base-only','coordinateSourceSha256':{'latitude':'d'*64,'longitude':'e'*64},'qualificationContractSha256':'c'*64};(root/'manifest.json').write_bytes(json.dumps(m,separators=(',',':'),sort_keys=True,allow_nan=False).encode())`,dir],{stdio:'inherit'});const bytes=new Uint8Array(readFileSync(join(dir,'manifest.json'))),m=JSON.parse(new TextDecoder().decode(bytes)),payloads=Object.fromEntries(Object.keys(units).map(f=>[f,new Uint8Array(readFileSync(join(dir,f+'.f64le')))]));const r=await build(bytes,payloads,{model:'icon-d2',runMs,validMs:runMs,gridSha256,cellCount:3,manifestSha256:sha(bytes),terrainDecodedSha256:m.fields.HSURF.decodedSha256,terrainValidMs:runMs-3*H,coordinateSourceSha256,qualificationContractSha256});assert.deepEqual([...r.details.surfaceRank],[3,-1,1]);assert.ok(Number.isNaN(r.details.visM[1]));assert.deepEqual([...r.details.ww],[0,45,99]);assert.equal(r.originalBytesVerified,false);}finally{rmSync(dir,{recursive:true,force:true});}});
