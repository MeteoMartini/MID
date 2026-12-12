import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync, realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {isolatedPythonRuntime} from './offline-python-runtime.mjs';

test('offline Python accepts only the Linux setup-python tool-cache library, not ambient credentials or loaders', () => {
  const cache = mkdtempSync(join(tmpdir(), 'mid-python-cache-'));
  try {
    const prefix = join(cache, 'Python', '3.12.16', 'x64');
    mkdirSync(join(prefix, 'bin'), {recursive:true}); mkdirSync(join(prefix, 'lib'));
    writeFileSync(join(prefix, 'bin', 'python3.12'), '#!/bin/sh\n', {mode:0o700});
    symlinkSync('python3.12', join(prefix, 'bin', 'python3'));
    const parent = {PATH:'/bin', GITHUB_ACTIONS:'true', RUNNER_TOOL_CACHE:cache, pythonLocation:prefix,
      LD_LIBRARY_PATH:'/foreign', LD_PRELOAD:'/foreign.so', GH_TOKEN:'sentinel', GITHUB_TOKEN:'sentinel',
      NPM_TOKEN:'sentinel', PYTHONPATH:'/foreign', GIT_CONFIG_COUNT:'9'};
    const {command,env} = isolatedPythonRuntime(parent, '/isolated', 'linux');
    assert.equal(command, join(realpathSync(prefix), 'bin', 'python3'));
    assert.equal(env.LD_LIBRARY_PATH, join(realpathSync(prefix), 'lib'));
    assert.equal(env.HOME, '/isolated'); assert.equal(env.GIT_CONFIG_COUNT, '0');
    for (const key of ['LD_PRELOAD','GH_TOKEN','GITHUB_TOKEN','NPM_TOKEN','PYTHONPATH','pythonLocation'])
      assert.equal(Object.hasOwn(env,key),false,key);
    for (const bad of [{...parent,pythonLocation:'/foreign'}, {...parent,RUNNER_TOOL_CACHE:''},
      {...parent,pythonLocation:join(cache,'Python','3.12.16','x64','..')}])
      assert.throws(()=>isolatedPythonRuntime(bad,'/isolated','linux'),/MID_OFFLINE_PYTHON_TOOLCACHE/);
    rmSync(join(prefix,'bin','python3')); symlinkSync('/bin/sh',join(prefix,'bin','python3'));
    assert.throws(()=>isolatedPythonRuntime(parent,'/isolated','linux'),/MID_OFFLINE_PYTHON_TOOLCACHE/);
    rmSync(join(prefix,'bin','python3')); symlinkSync('python3.12',join(prefix,'bin','python3'));
    rmSync(join(prefix,'lib'),{recursive:true}); symlinkSync(cache,join(prefix,'lib'));
    assert.throws(()=>isolatedPythonRuntime(parent,'/isolated','linux'),/MID_OFFLINE_PYTHON_TOOLCACHE/);
  } finally {rmSync(cache,{recursive:true,force:true});}
});

test('ordinary local Python and non-Linux runners do not inherit ambient loader configuration', () => {
  for (const [parent,platform] of [[{PATH:'/bin',LD_LIBRARY_PATH:'/foreign'},'linux'],
    [{PATH:'/bin',GITHUB_ACTIONS:'true',pythonLocation:'/foreign',LD_LIBRARY_PATH:'/foreign'},'darwin']]) {
    const {command,env} = isolatedPythonRuntime(parent,'/isolated',platform);
    assert.equal(command,'python3'); assert.equal(Object.hasOwn(env,'LD_LIBRARY_PATH'),false);
  }
});
