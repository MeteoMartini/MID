// Read produced ICON maps with the app's own validators. Usage: node scripts/verify-icon-map-originals.mjs <source dir>
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';
const root=process.argv[2],server=await createServer({configFile:false,logLevel:'error',server:{middlewareMode:true}});
try{
 const {validateNativeField}=await server.ssrLoadModule('/src/nativeModelFields.ts'),{validateSynopticField}=await server.ssrLoadModule('/src/nativeSynopticFields.ts');
 const {iconRainWindow,iconSurfaceIndex,iconSurfaceSelection,iconSurfaceSubstitute}=await server.ssrLoadModule('/src/iconSurfaceFields.ts');
 const {overviewFrames}=await server.ssrLoadModule('/src/iconOverviewCatalog.ts'),{validateOverviewField}=await server.ssrLoadModule('/src/iconOverviewFields.ts');
 const {validateCloudWeatherField}=await server.ssrLoadModule('/src/cloudWeatherData.ts'),{validateTotals}=await server.ssrLoadModule('/src/precipitationTotals.ts');
 const field=async(folder,ref)=>{const bytes=await readFile(`${root}/${folder}/${ref.file}`);if(bytes.length!==ref.bytes||createHash('sha256').update(bytes).digest('hex')!==ref.sha256)throw Error('Prüfsumme '+ref.file);return JSON.parse(gunzipSync(bytes))};
 const counts={totals:validateTotals(JSON.parse(await readFile(root+'/precipitation-totals.json'))).frames.length,maps:0,synoptic:0,cloudWeather:0,surface:0,overview:0};
 const maps=JSON.parse(await readFile(root+'/model-fields/index.json'));
 for(const [kind,product] of Object.entries(maps.products))for(const ref of product.frames){validateNativeField(await field('model-fields',ref),maps,ref,kind);counts.maps++}
 const synoptic=JSON.parse(await readFile(root+'/synoptic-fields/index.json'));
 for(const id of ['icon-d2','icon-eu','icon']){
  const model=synoptic.models[id];
  for(const ref of model.frames){validateSynopticField(await field('synoptic-fields',ref),id,model,ref);counts.synoptic++}
  for(const ref of model.cloudWeatherFrames){validateCloudWeatherField(await field('synoptic-fields',ref),id,model,ref);counts.cloudWeather++}
  const surface=iconSurfaceIndex(synoptic,id);
  const maps={'icon-d2':['snowdepth','snowlimit'],'icon-eu':['snowdepth','snowlimit'],icon:['snowdepth']}[id];
  if(Object.keys(surface?.products??{}).length!=={'icon-d2':3,'icon-eu':5,icon:4}[id]||maps.some(parameter=>!iconSurfaceSelection(synoptic,id,parameter)))throw Error(id+': Bodenfelder fehlen');
  for(const [kind,product] of Object.entries(surface?.products??{}))for(const ref of product.frames){validateNativeField(await field('synoptic-fields',ref),surface,ref,kind);counts.surface++}
  if(id!=='icon-d2')for(const parameter of ['rain-3h','rain-6h','rain-12h','rain-24h']){
   const sums=iconSurfaceSubstitute(synoptic,id,parameter);if(!sums)throw Error(id+': '+parameter+' fehlt');
   for(const ref of sums.products.precipitation.frames){iconRainWindow(await field('synoptic-fields',ref),ref.start?await field('synoptic-fields',ref.start):null,sums,ref);counts.surface++}
  }
  const views=overviewFrames(model,id);if(views.length!==model.cloudWeatherFrames.filter(ref=>ref.hour>0).length)throw Error(id+': Übersichtskarten fehlen');
  for(const ref of views){validateOverviewField(await field('synoptic-fields',ref),id,model,ref);counts.overview++}
 }
 console.log('App-Leser: alle ICON-Kartenfelder gültig '+JSON.stringify(counts));
}finally{await server.close()}
