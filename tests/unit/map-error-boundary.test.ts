import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterEach,expect,it,vi} from 'vitest';
import {MapErrorBoundary} from '../../src/MapErrorBoundary';
import {reloadIntoCurrentRelease} from '../../src/v078';

vi.mock('../../src/v078',()=>({reloadIntoCurrentRelease:vi.fn(async()=>{})}));

afterEach(()=>vi.unstubAllGlobals());

it('keeps a map failure inside the map area and never loops',()=>{
 const map=createElement('p',null,'Karte'),boundary=new MapErrorBoundary({children:map}),fail=()=>{boundary.state={...boundary.state,...MapErrorBoundary.getDerivedStateFromError(new Error('WebGL'))}};
 boundary.setState=(next:object)=>{boundary.state={...boundary.state,...next}};
 const html=()=>renderToStaticMarkup(createElement('div',null,boundary.render()));
 expect(html()).toBe('<div><p>Karte</p></div>');
 fail();expect(html()).toContain('role="alert"');expect(html()).toContain('Karte erneut laden');
 boundary.retry();expect(html()).toBe('<div><p>Karte</p></div>');expect(reloadIntoCurrentRelease).not.toHaveBeenCalled();
 fail();expect(html()).toContain('MID neu laden');boundary.retry();expect(reloadIntoCurrentRelease).toHaveBeenCalledOnce();
});
it('updates straight away when a file of the running version is gone',()=>{
 for(const message of ['Importing a module script failed.','Failed to fetch dynamically imported module: x.js',"'text/html' is not a valid JavaScript MIME type.",'Unable to preload CSS for /assets/a.css'])expect(MapErrorBoundary.getDerivedStateFromError(new TypeError(message)).missingResource).toBe(true);
 vi.mocked(reloadIntoCurrentRelease).mockClear();const lost=new MapErrorBoundary({children:null});
 lost.setState=(next:object)=>{lost.state={...lost.state,...next}};lost.state={...lost.state,...MapErrorBoundary.getDerivedStateFromError(new TypeError('Importing a module script failed.'))};
 expect(renderToStaticMarkup(createElement('div',null,lost.render()))).toContain('Aktualisieren und neu laden');
 lost.retry();expect(reloadIntoCurrentRelease).toHaveBeenCalledOnce();expect(lost.state.reloading).toBe(true);
});
it('guards both loading and rendering of the unified map',()=>{
 const panel=readFileSync(new URL('../../src/MapWorkspacePanel.tsx',import.meta.url),'utf8');
 expect(panel).toMatch(/<MapErrorBoundary>\s*<Suspense[^\n]*<MemoLazyUnifiedWeatherMap[^\n]*<\/Suspense>\s*<\/MapErrorBoundary>/);
});
