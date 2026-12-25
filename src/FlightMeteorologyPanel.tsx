import {lazy,Suspense,useCallback,useState,type ReactNode} from 'react';
import {PlanDisclosure,plannerStyles as plan} from './design-recoding/Planner';
import {ModuleLoadingState} from './ModuleLoadingState';

const LazyFlightArea=lazy(()=>import('./FlightAreaPanel'));
const LazyCrossSection=lazy(()=>import('./CrossSectionPanel'));
const LazyMeteogram=lazy(()=>import('./MeteogramPanel'));
function storedOpen(id:string,fallback:boolean){try{const value=localStorage.getItem(`mid:flight:${id}:open`);return value===null?fallback:value==='1'}catch{return fallback}}
function FlightSubsection({id,title,summary,loading,defaultOpen=false,children}:{id:string;title:string;summary:string;loading:string;defaultOpen?:boolean;children:ReactNode}){
 const[open,setOpen]=useState(()=>storedOpen(id,defaultOpen)),change=useCallback((next:boolean)=>{setOpen(next);try{localStorage.setItem(`mid:flight:${id}:open`,next?'1':'0')}catch{}},[id]);
 return <PlanDisclosure title={title} detail={summary} open={open} onOpenChange={change}>{open?<Suspense fallback={<ModuleLoadingState label={loading}/>}>{children}</Suspense>:null}</PlanDisclosure>;
}
export default function FlightMeteorologyPanel({lat,lon,elevation,timezone}:{lat:number;lon:number;elevation:number;timezone:string}){
 return <section className={`${plan.stack} ${plan.root}`}>
  <FlightSubsection id="area-maps" title="Fluggebietskarten" summary="Wolkenuntergrenze · Nebel · Gewitter · Vereisung · Böen · bis 18 Stunden" loading="Fluggebietskarten werden geladen …" defaultOpen><LazyFlightArea lat={lat} lon={lon} timezone={timezone}/></FlightSubsection>
  <FlightSubsection id="cross-section" title="Cross Section · Streckenbriefing" summary="Gefahren zwischen 2–8 Flugplätzen · Flughöhe · Start/Landung" loading="Streckenbriefing wird geladen …"><LazyCrossSection/></FlightSubsection>
  <FlightSubsection id="meteograms" title="Meteogramme" summary="Zeit-Höhen-Diagramm für den aktuell gewählten Ort" loading="Meteogramm-Modul wird geladen …"><LazyMeteogram lat={lat} lon={lon} elevation={elevation} timezone={timezone}/></FlightSubsection>
 </section>;
}
