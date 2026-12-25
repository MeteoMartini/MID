import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterEach,expect,it,vi} from 'vitest';
import {MapErrorBoundary} from '../../src/MapErrorBoundary';

afterEach(()=>vi.unstubAllGlobals());

it('keeps a map failure inside the map area and never loops',()=>{
 const map=createElement('p',null,'Karte'),boundary=new MapErrorBoundary({children:map}),fail=()=>{boundary.state={...boundary.state,...MapErrorBoundary.getDerivedStateFromError()}};
 boundary.setState=(next:object)=>{boundary.state={...boundary.state,...next}};
 const reload=vi.fn();vi.stubGlobal('location',{reload});
 const html=()=>renderToStaticMarkup(createElement('div',null,boundary.render()));
 expect(html()).toBe('<div><p>Karte</p></div>');
 fail();expect(html()).toContain('role="alert"');expect(html()).toContain('Karte erneut laden');
 boundary.retry();expect(html()).toBe('<div><p>Karte</p></div>');expect(reload).not.toHaveBeenCalled();
 fail();expect(html()).toContain('MID neu laden');boundary.retry();expect(reload).toHaveBeenCalledOnce();
});
it('guards both loading and rendering of the unified map',()=>{
 const panel=readFileSync(new URL('../../src/MapWorkspacePanel.tsx',import.meta.url),'utf8');
 expect(panel).toMatch(/<MapErrorBoundary>\s*<Suspense[^\n]*<MemoLazyUnifiedWeatherMap[^\n]*<\/Suspense>\s*<\/MapErrorBoundary>/);
});
