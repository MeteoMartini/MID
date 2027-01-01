import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [app,ensemble,radar,dismissible,portal,climate,foundation,modern]=await Promise.all([
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/EnsemblePanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/RadarPanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/useDismissibleLayer.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/AppPortalPopover.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/ClimatePanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/styles-src/00-foundation.css',import.meta.url),'utf8'),
 readFile(new URL('../src/styles-src/30-modern.css',import.meta.url),'utf8'),
]);

assert.ok(app.includes('forecastRateRetryRef=useRef<number|undefined>(undefined)'), 'React 19: useRef benötigt einen Initialwert.');
assert.ok(!app.includes('forecastRateRetryRef=useRef<number|undefined>()'), 'Alter React-18-useRef-Aufruf darf nicht zurückkehren.');
assert.ok(ensemble.includes('RefObject<HTMLDivElement | null>'), 'Ensemble-Refs müssen React-19-nullfähig typisiert sein.');
assert.ok(ensemble.includes('RefObject<HTMLElement | null>'), 'Portal-Refs müssen React-19-nullfähig typisiert sein.');
assert.ok(!ensemble.includes('RefObject<HTMLDivElement>'), 'Nicht-nullfähiger Ensemble-Ref-Vertrag ist unter React 19 unzulässig.');
assert.ok(!ensemble.includes('RefObject<HTMLElement>'), 'Nicht-nullfähiger Portal-Ref-Vertrag ist unter React 19 unzulässig.');
assert.ok(dismissible.includes("Pick<RefObject<T | null>, 'current'>"), 'Dismissible-Layer muss nullable RefObject.current akzeptieren.');
assert.ok(portal.includes('anchorRef:RefObject<HTMLElement|null>'), 'Gemeinsame Portalprimitive muss React-19-nullfähige Anchor-Refs akzeptieren.');
assert.ok(radar.includes('AppPortalPopover anchorRef={focusLayersButtonRef}'), 'Radar nutzt für die Ebenenauswahl weiterhin die gemeinsame viewportfeste Portalprimitive.');

assert.ok(foundation.includes('--param-temperature-max-climate:var(--param-temperature-max)'), 'Klima-Tmax muss den kanonischen MID-Tmax-Farbtoken verwenden.');
const climateCss=await readFile(new URL('../src/design-recoding/Climate.module.css',import.meta.url),'utf8');
assert.ok(climate.includes('data-climate-windrose={mode}')&&climateCss.includes('[data-climate-windrose]{--rose:var(--param-wind)')&&climateCss.includes('[data-climate-windrose=gust]{--rose:var(--param-gust)}'), 'Windrose muss MID-Wind- und Böenfarbe nutzen.');
assert.ok(climate.includes('data-climate-wind={mode}')&&climate.includes('data-climate-wind="gust"')&&climateCss.includes('[data-climate-wind=gust]{color:color-mix(in srgb,var(--param-gust) 40%,var(--text))}'), 'Klimawind- und Böenwerte brauchen die MID-Farbtoken.');

console.log('MID React-19-Ref-Freigabefix und Klima-Farbvertrag geprüft.');
