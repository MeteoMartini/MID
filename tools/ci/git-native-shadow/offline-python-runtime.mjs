import {accessSync, constants, realpathSync, statSync} from 'node:fs';
import {isAbsolute, join, relative} from 'node:path';

// Keep the child credential-free. setup-python's Linux shared-library directory
// is derived from the runner's installed tool, not inherited from LD_* variables.
export function isolatedPythonRuntime(parent, home, platform = process.platform) {
  const env = {PATH: parent.PATH, HOME: home, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8',
    GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_COUNT: '0',
    GIT_TERMINAL_PROMPT: '0', PYTHONDONTWRITEBYTECODE: '1'};
  if (platform !== 'linux' || parent.GITHUB_ACTIONS !== 'true' || !parent.pythonLocation)
    return {command: 'python3', env};
  const prefix = parent.pythonLocation, cache = parent.RUNNER_TOOL_CACHE;
  if (!cache || !isAbsolute(cache) || !isAbsolute(prefix))
    throw Error('MID_OFFLINE_PYTHON_TOOLCACHE');
  const rel = relative(cache, prefix);
  if (!/^Python\/\d+\.\d+\.\d+\/(x64|arm64)$/.test(rel))
    throw Error('MID_OFFLINE_PYTHON_TOOLCACHE');
  const root = realpathSync(prefix), expected = join(realpathSync(cache), rel);
  if (root !== expected) throw Error('MID_OFFLINE_PYTHON_TOOLCACHE');
  const command = join(root, 'bin', 'python3'), lib = join(root, 'lib');
  if (!relative(root, realpathSync(command)).startsWith('bin/') ||
      realpathSync(lib) !== lib || !statSync(lib).isDirectory())
    throw Error('MID_OFFLINE_PYTHON_TOOLCACHE');
  accessSync(command, constants.X_OK);
  env.LD_LIBRARY_PATH = lib;
  return {command, env};
}
