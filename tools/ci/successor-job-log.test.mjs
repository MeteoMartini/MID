import test from 'node:test';
import assert from 'node:assert/strict';
import {readSuccessorJobLog} from './successor-job-log.mjs';
const log=Buffer.from('2026-12-10T16:41:35.9065654Z \x1b[36;1mset -euo pipefail\x1b[0m\n2026-12-10T16:42:04.3741503Z {"state":"NO_QUEUED_SUCCESSOR","mergeAuthorized":false,"releaseAuthorized":false,"reuseAuthorized":false,"claimPolicyVerified":true}\n');
const endpoint='repos/MeteoMartini/MID/actions/jobs/149328224426/logs';
const fixture=(support=true,result=log)=>{const calls=[];return {calls,invoke:(cmd,args,options)=>{calls.push({cmd,args,options});if(args[1]==='--help')return Buffer.from('Usage: gh api <endpoint>\n'+(support?'      --allow-escape-sequences   Allow printing terminal escape sequences\n':''));if(result instanceof Error)throw result;return result;}};};
test('current gh verbatim job-log GET stays bounded and private, preserving ANSI bytes exactly',()=>{
 const f=fixture();assert.equal(readSuccessorJobLog(149328224426,f.invoke),log.toString('utf8'));
 assert.deepEqual(f.calls.map(x=>x.args),[['api','--help'],['api','--method','GET','--allow-escape-sequences',endpoint]]);
 assert.ok(f.calls.every(x=>x.cmd==='gh'&&x.options.encoding===null&&x.options.timeout===20000&&JSON.stringify(x.options.stdio)==='["ignore","pipe","pipe"]'));
 assert.equal(f.calls[1].options.maxBuffer,4*1024*1024);
});
test('older gh without the flag uses the original exact GET, once',()=>{const f=fixture(false);assert.equal(readSuccessorJobLog(149328224426,f.invoke),log.toString('utf8'));assert.deepEqual(f.calls[1].args,['api','--method','GET',endpoint]);assert.equal(f.calls.length,2);});
test('no caller-controlled endpoint or invalid job identity can be used',()=>{for(const id of [0,-1,'1','1/../../secrets',Infinity,NaN,Number.MAX_SAFE_INTEGER+1]){const f=fixture();assert.throws(()=>readSuccessorJobLog(id,f.invoke),/^Error: MID_SUCCESSOR_LOG_INPUT$/);assert.equal(f.calls.length,0);}});
test('capability probe failure or malformed output stops without making a GET',()=>{for(const value of [Error('sensitive raw output'),null,'text',Buffer.alloc(0),Buffer.alloc(131073)]){let calls=0;assert.throws(()=>readSuccessorJobLog(1,()=>{calls++;if(value instanceof Error)throw value;return value;}),/^Error: MID_SUCCESSOR_LOG_CAPABILITY$/);assert.equal(calls,1);}});
test('typed timeout, size and transport failures never expose raw stdout or retry',()=>{for(const [code,reason] of [['ETIMEDOUT','TIMEOUT'],['ENOBUFS','SIZE'],['EACCES','TRANSPORT'],[undefined,'TRANSPORT']]){const f=fixture(true,Object.assign(Error('sensitive raw output'),{code,stdout:Buffer.from('private'),stderr:Buffer.from('private')}));assert.throws(()=>readSuccessorJobLog(1,f.invoke),new RegExp('^Error: MID_SUCCESSOR_LOG_'+reason+'$'));assert.equal(f.calls.length,2);}});
test('empty, oversized, non-buffer and invalid UTF-8 logs fail closed',()=>{for(const [v,reason] of [[Buffer.alloc(0),'SIZE'],[Buffer.alloc(4*1024*1024+1),'SIZE'],['text','SIZE'],[Buffer.from([0xc3,0x28]),'ENCODING']]){const f=fixture(true,v);assert.throws(()=>readSuccessorJobLog(1,f.invoke),new RegExp('^Error: MID_SUCCESSOR_LOG_'+reason+'$'));assert.equal(f.calls.length,2);}});
test('exact BOM, newline and independent repeated GETs remain unchanged',()=>{const v=Buffer.concat([Buffer.from([0xef,0xbb,0xbf]),log,Buffer.from('\r\n')]);const f=fixture(true,v);assert.equal(readSuccessorJobLog(1,f.invoke),v.toString('utf8'));assert.equal(readSuccessorJobLog(1,f.invoke),v.toString('utf8'));assert.equal(f.calls.length,4);});
