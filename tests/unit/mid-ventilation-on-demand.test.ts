import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe,it,expect} from 'vitest';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const read=(path:string)=>readFileSync(resolve(root,path),'utf8');
const app=read('src/App.tsx');
const vite=read('vite.config.ts');
const panel=read('src/VentilationAssistantPanel.tsx');

describe('MID ventilation assistant – conservative deferred-UI contract',()=>{
 it('does not eagerly import the optional panel into the application entry',()=>{
  expect(app).not.toMatch(/^\s*import\s+\{[^}]*VentilationAssistantPanel[^}]*}\s+from\s+['"]\.\/VentilationAssistantPanel['"]/m);
  expect(app).toContain("const LazyVentilationAssistantPanel=lazy(()=>import('./VentilationAssistantPanel').then(module=>({default:module.VentilationAssistantPanel})))");
  expect((app.match(/<LazyVentilationAssistantPanel\/>/g)||[]).length).toBe(1);
 });
 it('does not mount the panel before its own existing CollapsibleModule opens',()=>{
  const start=app.indexOf("case'ventilation':return <CollapsibleModule");
  const end=app.indexOf("case'mountain':",start);
  expect(start).toBeGreaterThan(0);
  expect(end).toBeGreaterThan(start);
  const section=app.slice(start,end);
  expect(section).toContain('id="ventilation"');
  expect(section).toContain('defaultOpen={false}');
  expect(section).toContain('<Suspense fallback=');
  expect(section).toContain('role="status"');
  expect(section).toContain('aria-live="polite"');
  expect(section).toContain('<LazyVentilationAssistantPanel/>');
  const collapse=app.slice(app.indexOf('function CollapsibleModule('),app.indexOf('function ModernPlannerHub('));
  expect(collapse).toContain("expanded&&<div className=\"module-shell-content\">{children}</div>");
 });
 it('preserves the established offline-shell caching for the new optional chunk',()=>{
  expect(vite).toContain("chunk.facadeModuleId?.endsWith('/src/VentilationAssistantPanel.tsx')");
  expect(vite).toContain("if(!ventilationRoot)throw new Error('Missing deferred ventilation assistant controls')");
  expect(vite).toContain('visit(ventilationRoot.fileName)');
  expect(vite).toContain("rel:'mid-offline'");
  expect(vite).toContain('if(!systemRoot)throw');
  expect(vite).toContain('visit(systemRoot.fileName)');
 });
 it('keeps existing ventilation sensor logic and subscriptions in its original panel',()=>{
  expect(panel).toContain('export function VentilationAssistantPanel()');
  expect(panel).toContain('fetchVentilationAdvice(settings)');
  expect(panel).toContain("window.addEventListener('mid:ventilation-settings',update)");
  expect(panel).toContain("window.clearInterval(timer)");
  expect(app).toContain("import {readVentilationAssistantSettings,ventilationPushConfig,type VentilationAssistantSettings} from './ventilationAssistant';");
 });
 it('actually includes ventilation JS, its dependency and CSS in the generated offline-shell links',async()=>{
  // Exercise the real Vite transformIndexHtml hook with an in-memory Rollup bundle.
  // This is not a production build; absence of the chunk is a hard failure.
  const configuration=(await import('../../vite.config')).default as any;
  const plugin=(configuration.plugins as any[]).find(x=>x?.name==='mid-fourteen-offline-shell');
  expect(plugin).toBeDefined();
  const chunk=(fileName:string,facadeModuleId:string,imports:string[]=[],css:string[]=[])=>({
   type:'chunk',fileName,facadeModuleId,imports,viteMetadata:{importedCss:new Set(css)}
  });
  const bundle:Record<string,any>={
   'assets/ForecastWeatherPhases-a.js':chunk('assets/ForecastWeatherPhases-a.js','/app/src/ForecastWeatherPhases.tsx'),
   'assets/ForecastChangePanel-a.js':chunk('assets/ForecastChangePanel-a.js','/app/src/ForecastChangePanel.tsx',['assets/cockpit-shared-a.js']),
   'assets/ForecastRangeGuide-a.js':chunk('assets/ForecastRangeGuide-a.js','/app/src/ForecastRangeGuide.tsx',['assets/cockpit-shared-a.js']),
   'assets/PrognoseRadar-a.js':chunk('assets/PrognoseRadar-a.js','/app/src/PrognoseRadar.tsx',['assets/cockpit-shared-a.js','assets/radar-activity-a.js'],['assets/PrognoseRadar-a.css']),
   'assets/cockpit-shared-a.js':chunk('assets/cockpit-shared-a.js','/app/src/cockpitShared.ts'),
   'assets/radar-activity-a.js':chunk('assets/radar-activity-a.js','/app/src/radarActivity.ts'),
   'assets/PrognoseRadar-a.css':{type:'asset',fileName:'assets/PrognoseRadar-a.css'},
   'assets/ForecastWorkspace-a.js':chunk('assets/ForecastWorkspace-a.js','/app/src/design-recoding/ForecastWorkspace.tsx',[],['assets/ForecastWorkspace-a.css']),
   'assets/ForecastWorkspace-a.css':{type:'asset',fileName:'assets/ForecastWorkspace-a.css'},
   'assets/PollenForecast-a.js':chunk('assets/PollenForecast-a.js','/app/src/PollenForecast.tsx'),
   'assets/SystemUpdateManager-a.js':chunk('assets/SystemUpdateManager-a.js','/app/src/SystemUpdateManager.tsx'),
   'assets/VentilationAssistantPanel-a.js':chunk('assets/VentilationAssistantPanel-a.js','/app/src/VentilationAssistantPanel.tsx',['assets/ventilation-shared-a.js'],['assets/ventilation-a.css']),
   'assets/ventilation-shared-a.js':chunk('assets/ventilation-shared-a.js','/app/src/ventilationShared.ts'),
   'assets/ventilation-a.css':{type:'asset',fileName:'assets/ventilation-a.css'},
   'assets/UnifiedWeatherMap-a.js':chunk('assets/UnifiedWeatherMap-a.js','/app/src/UnifiedWeatherMap.tsx'),
   'assets/cloudWeatherExport-a.js':chunk('assets/cloudWeatherExport-a.js','/app/src/cloudWeatherExport.ts'),
   'assets/nativeModelMapExport-a.js':chunk('assets/nativeModelMapExport-a.js','/app/src/nativeModelMapExport.ts'),
   'assets/precipitationTotalsExport-a.js':chunk('assets/precipitationTotalsExport-a.js','/app/src/precipitationTotalsExport.ts'),
  };
  const transform=plugin.transformIndexHtml.handler as (_html:string,context:{bundle:Record<string,any>})=>any[];
  const links=transform('<html></html>',{bundle});
  const urls=links.map(link=>{expect(link.attrs.rel).toBe('mid-offline');return link.attrs.href});
  expect(urls).toContain('./assets/VentilationAssistantPanel-a.js');
  expect(urls).toContain('./assets/ForecastWorkspace-a.js');
  expect(urls).toContain('./assets/ForecastWorkspace-a.css');
  // The actual offline visitor retains the static closure of all new lazy
  // cockpit roots, including their common JS and radar-specific JS/CSS.
  for(const name of ['ForecastChangePanel-a.js','ForecastRangeGuide-a.js','PrognoseRadar-a.js','cockpit-shared-a.js','radar-activity-a.js','PrognoseRadar-a.css']){
   expect(urls.filter(url=>url==='./assets/'+name).length).toBe(1);
  }
  for(const name of ['ForecastChangePanel','ForecastRangeGuide','PrognoseRadar']){
   const missingCockpit={...bundle};delete missingCockpit['assets/'+name+'-a.js'];
   expect(()=>transform('<html></html>',{bundle:missingCockpit})).toThrow('Expected exactly one deferred forecast cockpit module: '+name);
  }
  const missingRadarDependency={...bundle};delete missingRadarDependency['assets/radar-activity-a.js'];
  expect(()=>transform('<html></html>',{bundle:missingRadarDependency})).toThrow('Missing offline module dependency: assets/radar-activity-a.js');
  const missingForecast={...bundle};delete missingForecast['assets/ForecastWorkspace-a.js'];
  expect(()=>transform('<html></html>',{bundle:missingForecast})).toThrow('Expected exactly one deferred shared forecast workspace');
  expect(urls).toContain('./assets/ventilation-shared-a.js');
  expect(urls).toContain('./assets/ventilation-a.css');
  const missing={...bundle};
  delete missing['assets/VentilationAssistantPanel-a.js'];
  expect(()=>transform('<html></html>',{bundle:missing})).toThrow('Missing deferred ventilation assistant controls');
 });

});
