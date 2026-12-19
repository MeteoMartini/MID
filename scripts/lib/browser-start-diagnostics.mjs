import {readFile} from 'node:fs/promises';

export async function readDevToolsPort(filename){
 let raw;try{raw=await readFile(filename,'utf8')}catch(error){if(error.code==='ENOENT')return 0;throw error}
 const first=raw.split(/\r?\n/,1)[0];
 if(!/^[1-9]\d{0,4}$/.test(first))return 0;
 const port=Number(first);return port<=65535?port:0;
}

// Startup-stage diagnostics; only the caller's existing readiness decision is used.
export async function probeBrowserStartup(filename,{readPort=readDevToolsPort,fetchImpl=fetch}={}){
 let port;try{port=await readPort(filename)}catch{return {stage:'PORT_READ_ERROR'}}
 if(!Number.isInteger(port)||port<1||port>65535)return {stage:'PORT_NOT_READY'};
 let response;try{response=await fetchImpl('http://127.0.0.1:'+port+'/json/version',{signal:AbortSignal.timeout(2000)})}catch{return {stage:'VERSION_TRANSPORT_ERROR'}}
 if(!response.ok)return {stage:'VERSION_HTTP_ERROR',status:response.status};
 try{return {stage:'READY',port,info:await response.json()}}catch{return {stage:'VERSION_JSON_ERROR'}}
}

// Keep startup failures distinct from UI wait failures, without relaxing waits.
export function browserStartDiagnostics(child){
 let stderr='',failure=null;
 child.stderr?.on('data',chunk=>{stderr=(stderr+String(chunk)).slice(-8192)});
 child.once('error',error=>{failure='Chromium spawn failed: '+error.message});
 child.once('exit',(code,signal)=>{failure=`Chromium exited: code=${code??'null'}, signal=${signal??'none'}`});
 return {
  assertRunning(){if(failure)throw new Error(failure+(stderr?'\n'+stderr:''))},
  describe(){return failure||stderr||'No Chromium exit/spawn diagnostic available'},
 };
}
