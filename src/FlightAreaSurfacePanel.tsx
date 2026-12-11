import {useEffect,useId,useMemo,useState,useSyncExternalStore} from 'react';
import type {MapMouseEvent} from 'maplibre-gl';
import {GeoJsonLayers,MapFitBounds,MidMapLibre,RasterTileLayer,useMidMap} from './MapLibreCore';
import {WEATHER_MAP_BASEMAPS,type WeatherMapBasemapId} from './weatherMapBasemaps';
import {createSurfaceClient,surfaceRegionLabel,type SurfaceCatalog,type SurfaceLoader,type SurfacePacket,type SurfaceClient} from './aviationAreaSurfaceClient';
import {buildSurfacePresentation,surfaceRegionPage,surfaceRegionSummary,SURFACE_REGION_PAGE_SIZE,type SurfacePalette} from './aviationAreaSurfacePresentation';
import {createSurfaceBriefingClient,type BriefingLoader,type SurfaceBriefing} from './aviationAreaSurfaceBriefing';
import './FlightAreaSurfacePanel.css';

/** Explicit host admission only. The real source catalog, approved palette, formatters and
 * GPU owner are integration dependencies; this reference component never invents them. */
export type FlightAreaSurfaceConfig={catalog:SurfaceCatalog;load:SurfaceLoader;palette:SurfacePalette;basemap:WeatherMapBasemapId;gpuAllowed:boolean;formatTime:(epochMs:number)=>string;formatCoverage:(fraction:number)=>string;briefing?:{load:BriefingLoader;formatVisibilityM:(value:number)=>string;formatCeilingFtAgl:(value:number)=>string;formatWeatherCode:(code:number)=>string}};
function RegionHit({layerId,client,sha}:{layerId:string;client:SurfaceClient;sha:string}){
  const map=useMidMap();
  useEffect(()=>{
    if(!map)return;
    const click=(e:MapMouseEvent)=>{
      if(!map.getLayer(layerId))return;
      try{const hits=map.queryRenderedFeatures(e.point,{layers:[layerId]});
        // Shared boundary may hit several regions: don't silently pick one.
        const ids=[...new Set(hits.map(f=>f.id))];if(ids.length===1&&typeof ids[0]==='number')client.select(ids[0],sha);
      }catch{/* List remains usable if map context is lost. */}
    };
    map.on('click',click);return()=>{map.off('click',click);};
  },[map,layerId,client,sha]);
  return null;
}
function RegionList({packet,client,sha,selected,formatCoverage}:{packet:SurfacePacket;client:SurfaceClient;sha:string;selected:number|null;formatCoverage:FlightAreaSurfaceConfig['formatCoverage']}){
  const [page,setPage]=useState(0);
  useEffect(()=>{if(selected!==null)setPage(Math.floor(selected/SURFACE_REGION_PAGE_SIZE));},[selected]);
  const info=surfaceRegionPage(packet,page);
  return <section className="flight-area-regions" aria-label="Fluggebiete der Referenzkarte">
    <div className="flight-area-page"><strong>Gebiete ({info.count})</strong><div><button type="button" disabled={page===0} onClick={()=>setPage(p=>p-1)} aria-label="Vorherige Gebietsseite">‹</button><span>{page+1} / {info.pages}</span><button type="button" disabled={page+1>=info.pages} onClick={()=>setPage(p=>p+1)} aria-label="Nächste Gebietsseite">›</button></div></div>
    <ul className="flight-area-region-list">{info.features.map(f=><li key={f.id}><button type="button" aria-pressed={selected===f.id} onClick={()=>client.select(f.id,sha)}><strong>Gebiet {f.id+1}</strong><small>{surfaceRegionLabel(f)} · {formatCoverage(f.properties.coverage)} Abdeckung</small></button></li>)}</ul>
  </section>;
}
function SurfaceMap({packet,client,sha,selected,config}:{packet:SurfacePacket|null;client:SurfaceClient;sha:string|null;selected:number|null;config:FlightAreaSurfaceConfig}){
  const id=`flight-area-${useId().replace(/[^a-zA-Z0-9_-]/g,'_')}`;
  const plan=useMemo(()=>packet?buildSurfacePresentation(packet,config.palette):null,[packet,config.palette]);
  const [lastBounds,setLastBounds]=useState<NonNullable<ReturnType<typeof buildSurfacePresentation>['bounds']>|null>(null);
  useEffect(()=>{if(plan?.bounds)setLastBounds(plan.bounds);},[plan]);
  const selection=useMemo(()=>({type:'FeatureCollection',features:packet&&selected!==null?[packet.surface.features[selected]]:[]}),[packet,selected]);
  if(!config.gpuAllowed)return <p role="status">Kartenrenderer pausiert. Die Gebietsliste bleibt verfügbar.</p>;
  if(plan&&!plan.bounds)return <p role="status">Geografischer Bereich für diese Kartenprojektion nicht qualifiziert. Gebietsliste verfügbar.</p>;
  const b=plan?.bounds??lastBounds;
  if(!b)return <p role="status">Kartenausschnitt wird vorbereitet.</p>;
  const base=WEATHER_MAP_BASEMAPS[config.basemap],layerId=`${id}-${sha??'pending'}`;
  // Retain the renderer and viewport across a request within the same catalog; never
  // retain the previous weather layer or hit handler. Conceal map during verification.
  return <div className="flight-area-map-frame" aria-busy={!packet}>
    {!packet&&<p role="status">Keine geprüfte Wetterfläche für das gewählte Zeitfenster geladen.</p>}
    <div className={!packet?'flight-area-map-pending':undefined} aria-hidden={!packet} inert={!packet}>
      <MidMapLibre center={[(b.south+b.north)/2,(b.west+b.east)/2]} zoom={5} minZoom={2} maxZoom={12} className="flight-area-map" scrollZoom={false}>
        <MapFitBounds {...b} maxZoom={10}/>
        <RasterTileLayer id={`${id}-base`} url={base.url} attribution={base.attribution} tone={base.tone}/>
        {plan&&sha&&<><GeoJsonLayers key={layerId} id={layerId} data={plan.data} layers={plan.layers} zIndex={10}/>
          <GeoJsonLayers id={`${layerId}-selection`} data={selection} layers={[{id:'outline',type:'line',paint:{'line-color':config.palette.selection,'line-width':4}}]} zIndex={11}/>
          <RegionHit layerId={`${layerId}-surface`} client={client} sha={sha}/></>}
      </MidMapLibre>
    </div>
  </div>;
}
function BriefingMetric({label,metric,format,config}:{label:string;metric:SurfaceBriefing['detail']['visibility']|SurfaceBriefing['detail']['ceiling'];format:(n:number)=>string;config:FlightAreaSurfaceConfig}){
  return <section className="flight-area-brief-metric"><strong>{label}</strong>
    <p>{metric.minimum!==null?<>Niedrigster nachgewiesener Wert: <b>{format(metric.minimum.value)}</b><br/>{config.formatTime(metric.minimum.validMs)} · Modellzelle {metric.minimum.nativeCell+1}</>:metric.status==='unavailable'?'Keine Daten':metric.complete&&metric.absentFraction===1?'Wolkenuntergrenze nachweislich nicht vorhanden':'Kein numerischer Wert nachgewiesen'}</p>
    <small>{config.formatCoverage(metric.coverage)} Datenabdeckung{metric.minimum!==null&&metric.minimumBandPeakArea!==null?` · Maximale gleichzeitige Fläche der ungünstigsten Stufe: ${config.formatCoverage(metric.minimumBandPeakArea)} (${metric.minimumBandQualifier})`:''}</small>
    {metric.absentFraction>0&&!metric.complete&&<small>Nachgewiesene Abwesenheit: {config.formatCoverage(metric.absentFraction)} der Flächen-Zeit-Stichproben</small>}
  </section>;
}
function RegionBriefing({client,config}:{client:SurfaceClient;config:FlightAreaSurfaceConfig & {briefing:NonNullable<FlightAreaSurfaceConfig['briefing']>}}){
  const controller=useMemo(()=>createSurfaceBriefingClient(client,config.briefing.load),[client,config.briefing.load]);
  const state=useSyncExternalStore(controller.subscribe,controller.getSnapshot,controller.getSnapshot);
  useEffect(()=>()=>controller.close(),[controller]);
  const d=state.briefing?.detail;
  return <section className="flight-area-briefing" aria-label="Numerisches Gebietsbriefing">
    {!d&&<button type="button" disabled={state.status==='loading'} onClick={()=>void controller.show()}>{state.status==='loading'?'Gebietsbriefing wird geprüft …':state.status==='error'?'Gebietsbriefing erneut prüfen':'Numerisches Gebietsbriefing laden'}</button>}
    {state.status==='error'&&<p role="status">Gebietsbriefing nicht verfügbar oder Datenprüfung fehlgeschlagen.</p>}
    {d&&<><BriefingMetric label="Sichtweite" metric={d.visibility} format={config.briefing.formatVisibilityM} config={config}/>
      <BriefingMetric label="Wolkenuntergrenze (AGL)" metric={d.ceiling} format={config.briefing.formatCeilingFtAgl} config={config}/>
      <section className="flight-area-brief-metric"><strong>Wettererscheinungen (WW)</strong><small>{config.formatCoverage(d.weather.coverage)} Datenabdeckung · Flächen-Zeit-Anteile</small>{d.weather.codes.length?<ul>{d.weather.codes.map(c=><li key={c.code}>{config.briefing.formatWeatherCode(c.code)} · {config.formatCoverage(c.areaTime)} ({c.qualifier})</li>)}</ul>:<p>Keine qualifizierten Werte.</p>}</section>
      <p className="flight-area-meta">Referenzwerte aus stündlichen Stichproben, keine amtliche Flugwetterwarnung. Originaldatenabnahme offen. Keine numerischen Mediane berechnet.</p></>}
  </section>;
}
export default function FlightAreaSurfacePanel({config}:{config:FlightAreaSurfaceConfig}){
  // Host keeps catalog/loader identities stable within the same admitted run. New catalog
  // creates an empty controller; no old selection or packet survives. StrictMode cleanup
  // closes rather than terminally disposes the memoized controller.
  const client=useMemo(()=>createSurfaceClient(config.catalog,config.load),[config.catalog,config.load]);
  const state=useSyncExternalStore(client.subscribe,client.getSnapshot,client.getSnapshot);
  useEffect(()=>{void client.show(0);return()=>client.close();},[client]);
  const packet=state.packet,sha=client.currentSha(),selected=packet&&state.selectedRegion!==null?surfaceRegionSummary(packet.surface.features[state.selectedRegion]):null;
  return <div className="flight-area-reference">
    <header><strong>Fluggebietskarte · Sicht und Wolkenuntergrenze</strong><p>Unqualifizierte MID-Referenzdaten – keine amtliche Flugwetterkarte, keine Flugfreigabe. Vereisung, Turbulenz, CB, CAT und Jetachsen sind hier nicht enthalten.</p></header>
    <div className="flight-area-window" role="group" aria-label="Prognosefenster">{([0,9] as const).map(h=><button type="button" key={h} aria-pressed={state.window===h} onClick={()=>void client.show(h)}>{h}–{h+9} h</button>)}</div>
    <div role="status" aria-live="polite">{state.status==='loading'?'Referenzkarte wird geprüft …':state.status==='error'?'Referenzkarte nicht verfügbar oder Datenprüfung fehlgeschlagen.':packet?`${packet.identity.model.toUpperCase()} · Modelllauf ${config.formatTime(packet.identity.runMs)} · ${config.formatTime(packet.startMs)} bis ${config.formatTime(packet.endExclusiveMs)} (Ende exklusiv)`: 'Keine Referenzkarte geladen.'}</div>
    {state.status==='error'&&<button type="button" onClick={()=>void client.retry()}>Erneut prüfen</button>}
    {packet&&sha&&<><p className="flight-area-meta">{packet.sampleSources.filter(x=>x.sourceManifestSha256!==null).length} / 9 zugeordnete Stundentermine · Originaldatenabnahme offen</p>
      </>}
      <div className="flight-area-layout"><div className="flight-area-map-column">
        <SurfaceMap key={`${config.catalog[0].sha256}:${config.catalog[1].sha256}`} packet={packet} client={client} sha={sha} selected={state.selectedRegion} config={config}/>
        {packet&&sha&&<>
        <div className="flight-area-legend" aria-label="Legende der MID-Diagnosestufen">{config.palette.ranks.map((color,i)=><span key={i}><i style={{backgroundColor:color}}/>Stufe {i+1}</span>)}<span><i className="flight-area-no-data" style={{backgroundColor:config.palette.missing}}/>Keine / unvollständige Daten</span></div>
        <p className="flight-area-meta">Fläche: vorherrschende Stufe. Rand: höchste nachgewiesene Stufe. Gestrichelter Rand: unvollständig oder fehlend. Gebiet per Karte oder Liste auswählen.</p>
      </>}</div><div className="flight-area-detail-column">
        {packet&&sha&&<>
        <section className="flight-area-detail" aria-label="Gewähltes Gebiet" aria-live="polite">{selected?<><div className="flight-area-detail-head"><strong>Gebiet {selected.regionId+1}</strong><button type="button" onClick={client.clearSelection}>Auswahl lösen</button></div><p>{selected.label}</p><dl><div><dt>Flächen-Zeit-Abdeckung</dt><dd>{config.formatCoverage(selected.coverage)}</dd></div><div><dt>Native Modellzellen</dt><dd>{selected.nativeCellCount}</dd></div></dl>{config.briefing?<RegionBriefing key={`${sha}:${selected.regionId}`} client={client} config={{...config,briefing:config.briefing}}/>:<p className="flight-area-meta">Numerische Gebietsdetails noch nicht angebunden.</p>}</>:<p>Gebiet auswählen, um Abdeckung und Klassifikation zu sehen.</p>}</section>
        <RegionList key={sha} packet={packet} client={client} sha={sha} selected={state.selectedRegion} formatCoverage={config.formatCoverage}/>
      </>}</div></div>
  </div>;
}
