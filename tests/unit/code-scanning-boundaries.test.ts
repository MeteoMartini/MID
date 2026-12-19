import { it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

it('decodes DWD HTML attributes once and retains the HTTPS DWD host fence', () => {
  const text = readFileSync('worker-src/30-push-events.js', 'utf8');
  const start = text.indexOf('const DWD_SURFACE_ANALYSIS_PAGE=');
  const end = text.indexOf('function dwdAnalysisNominalTime(', start);
  const api = runInNewContext(text.slice(start, end) + ';({htmlDecode,absoluteDwdUrl})');
  expect(api.htmlDecode('&amp;quot;&amp;#39;&quot;&#39;&amp;')).toBe('&quot;&#39;"\'&');
  expect(api.htmlDecode('original < > &unknown;')).toBe('original < > &unknown;');
  const parsed = (value: string) => runInNewContext(text.slice(start, end) + ';absoluteDwdUrl(value)', { URL, value });
  expect(parsed('https://www.dwd.de/a.png?x=1&amp;y=2')).toBe('https://www.dwd.de/a.png?x=1&y=2');
  for (const value of ['https://dwd.de.evil.test/a.png', 'http://www.dwd.de/a.png', 'javascript:alert(1)']) {
    expect(parsed(value)).toBe('');
  }
});

it('rejects hostile file substitutions, symlinks, directories and size excess in both readers', () => {
  const suite = fileURLToPath(new URL('../../scripts/lib/regular-file.test.mjs', import.meta.url));
  const run = spawnSync(process.execPath, ['--test', suite], { encoding: 'utf8', timeout: 15000 });
  expect(run.error).toBeUndefined();
  expect(run.status, run.stdout + run.stderr).toBe(0);
});

it('keeps raw upstream exceptions out of the public core forecast and DWD metadata responses', async () => {
  const { default: worker } = await import('../../worker/metar-proxy.js');
  const secret = 'https://private.test/?token=DO_NOT_DISCLOSE\n at private/path:22';
  vi.stubGlobal('fetch', vi.fn(async () => { throw Error(secret); }));
  try {
    for (const mode of ['forecast-core', 'rapid-model-meta']) {
      const request = new Request(`https://mid.test/?mode=${mode}&lat=50.82&lon=7.04&model=icon-d2-ruc&refresh=1`);
      const response = await worker.fetch(request, {}, { waitUntil() {} });
      const body = await response.text();
      expect(response.status).toBeGreaterThanOrEqual(500);
      expect(body).not.toContain('DO_NOT_DISCLOSE');
      expect(body).not.toContain('private/path');
      expect(body).toContain('vorübergehend');
    }
  } finally { vi.unstubAllGlobals(); }
});
