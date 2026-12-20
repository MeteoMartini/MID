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

it('serves reflected fixture metadata strictly as JSON with MIME sniffing disabled', () => {
  const source = readFileSync('scripts/verify-native-model-browser-0985141.mjs', 'utf8');
  const begin = source.indexOf('const server=createServer(');
  const end = source.indexOf(';await new Promise(r=>server.listen', begin);
  expect(begin).toBeGreaterThan(0);
  expect(end).toBeGreaterThan(begin);
  const handler = runInNewContext(source.slice(begin, end) + ';server', {
    createServer: (fn: unknown) => fn, URL, now: '2026-12-19T10:00:00Z',
    setTimeout: (fn: () => void) => fn()
  });
  const hostile = '<script>alert("fixture")</script>';
  for (const mode of ['weather-map-metadata', 'weather-map-point']) {
    const headers: Record<string, string> = {};
    let body = '';
    handler({ url: `/api?mode=${mode}&layer=${encodeURIComponent(hostile)}&time=${encodeURIComponent(hostile)}` }, {
      setHeader: (name: string, value: string) => { headers[name.toLowerCase()] = value; },
      end: (value: string) => { body = value; }
    });
    expect(headers['content-type']).toBe('application/json; charset=utf-8');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(JSON.parse(body).layer).toBe(hostile);
    if (mode === 'weather-map-point') expect(JSON.parse(body).time).toBe(hostile);
  }
});

it('retains route failure status and source identity without exposing upstream exception text', async () => {
  const { default: worker } = await import('../../worker/metar-proxy.js');
  const secret = 'DO_NOT_DISCLOSE private/path upstream credential';
  const fetcher = vi.fn(async () => { throw Error(secret); });
  vi.stubGlobal('fetch', fetcher);
  try {
    for (const mode of ['ruc-codec-canary', 'dwd-pollen', 'dwd-precipitation-type-meta',
      'weather-map-metadata', 'radolan-yw-meta', 'geosphere-snow', 'site-context']) {
      const before = fetcher.mock.calls.length;
      const response = await worker.fetch(new Request(`https://mid.test/?mode=${mode}&lat=47.0&lon=11.0&elevation=1500&refresh=1&layer=dwd:Icon-d2_reg002_fd_gl_T`), { MID_SURFACE_CONTEXT_POINT_ENDPOINT: 'https://surface.test/point' }, { waitUntil() {} });
      const body = await response.text();
      expect(body, mode).not.toContain('DO_NOT_DISCLOSE');
      expect(body, mode).not.toContain('private/path');
      expect(fetcher.mock.calls.length, `${mode} must exercise an upstream rejection`).toBeGreaterThan(before);
      expect(response.status, mode).toBe(mode === 'ruc-codec-canary' ? 503 : 502);
      if (mode === 'radolan-yw-meta') expect(JSON.parse(body)).toMatchObject({ provider: 'DWD RADOLAN', product: 'YW', frames: [] });
      if (mode === 'geosphere-snow') expect(JSON.parse(body)).toMatchObject({ provider: 'GeoSphere Austria / TAWES', available: false });
      if (mode === 'ruc-codec-canary') {
        expect(response.status).toBe(503);
        expect(JSON.parse(body)).toMatchObject({ verified: false, synthetic: true, productionEnabled: false });
      }
    }
  } finally { vi.unstubAllGlobals(); }
});

// Missing target height is unavailable without an upstream query, never a made-up station value.
it('rejects a heightless snow observation before network access',async()=>{
 const {default:worker}=await import('../../worker/metar-proxy.js');
 const fetcher=vi.fn(async()=>{throw Error('DO_NOT_DISCLOSE')});vi.stubGlobal('fetch',fetcher);
 try{
  const response=await worker.fetch(new Request('https://mid.test/?mode=geosphere-snow&lat=47&lon=11'),{}, {waitUntil(){}});
  expect(response.status).toBe(200);expect(await response.json()).toMatchObject({available:false,reason:'keine qualifizierte Zielhöhe'});expect(fetcher).not.toHaveBeenCalled();
 }finally{vi.unstubAllGlobals()}
});
