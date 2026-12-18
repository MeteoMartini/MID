import { readFileSync, realpathSync } from 'node:fs';
import { join, relative, isAbsolute, sep } from 'node:path';

// Trusted CSS imports are loaded once, before the loopback server starts.
// Request URLs never reach filesystem APIs, including for encoded traversal.
export function loadFixtureStyles(root, sheets) {
  const src = realpathSync(join(root, 'src'));
  const styles = new Map();
  for (const sheet of sheets) {
    if (typeof sheet !== 'string' || !/^[A-Za-z0-9_-][A-Za-z0-9_.-]*\.css$/.test(sheet)) {
      throw new Error('Invalid fixture stylesheet name');
    }
    const file = realpathSync(join(src, sheet));
    const rel = relative(src, file);
    if (!rel || rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) {
      throw new Error('Fixture stylesheet escapes source directory');
    }
    const url = '/src/' + sheet;
    if (styles.has(url)) throw new Error('Duplicate fixture stylesheet');
    styles.set(url, readFileSync(file));
  }
  return styles;
}

export function fixtureRequestHandler({ html, javascript, styles }) {
  // Copy bytes and keep the table private: later file/input changes cannot
  // alter a running fixture or turn a request into an arbitrary file read.
  const assets = new Map([
    ['/', ['text/html; charset=utf-8', Buffer.from(html)]],
    ['/qa.js', ['application/javascript', Buffer.from(javascript)]],
  ]);
  for (const [url, bytes] of styles) {
    if (!/^\/src\/[A-Za-z0-9_-][A-Za-z0-9_.-]*\.css$/.test(url) || assets.has(url)) {
      throw new Error('Invalid fixture asset URL');
    }
    assets.set(url, ['text/css', Buffer.from(bytes)]);
  }
  return (req, res) => {
    const url = typeof req.url === 'string' ? req.url.split('?')[0] : '';
    const asset = assets.get(url);
    if (!asset) { res.statusCode = 404; res.end(); return; }
    res.setHeader('Content-Type', asset[0]);
    res.end(asset[1]);
  };
}

// esbuild parses fixture payloads as JSON, never as interpolated JS/JSX.
// The only resolvable module and namespace are fixed, not input-derived.
export function fixtureJsonPlugin(data) {
  const contents = JSON.stringify(data);
  if (typeof contents !== 'string') throw new Error('Fixture must be JSON data');
  return {
    name: 'mid-fixture-json',
    setup(build) {
      build.onResolve({ filter: /^mid-browser-fixture:data$/ }, () => ({
        path: 'data', namespace: 'mid-fixture-json',
      }));
      build.onLoad({ filter: /^data$/, namespace: 'mid-fixture-json' }, () => ({
        contents, loader: 'json',
      }));
    },
  };
}
