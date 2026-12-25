import {GeoJsonLayers} from './MapLibreCore';
import type {ModelPressureCenter} from './modelPressureCenterData';
import type {TemporalMapGroup} from './TemporalMapFrame';
export function pressureCenterGroup(centers:ModelPressureCenter[]=[],opacity=1):TemporalMapGroup{
 const data={type:'FeatureCollection' as const,features:centers.map(c=>({type:'Feature' as const,properties:{rank:-c.prominence,label:`${c.type}\n${Math.round(c.value)}`,detail:`${c.type==='H'?'Hoch':'Tief'} · ${c.value.toFixed(1)} hPa · MID-Modellzentrum`},geometry:{type:'Point' as const,coordinates:[c.lon,c.lat]}}))};
 // Above the place names (790): a name yields to a centre, a weaker centre to a stronger one.
 return {id:"pressure-centers",data,hoverProperty:"detail",zIndex:800,layers:[{id:'labels',type:'symbol',layout:{'text-field':['get','label'],'text-size':24,'text-font':['Noto Sans Regular'],'text-allow-overlap':false,'symbol-sort-key':['get','rank'],'text-line-height':1.05},paint:{'text-color':'#0d1a27','text-halo-color':'#ffffff','text-halo-width':2.4,'text-opacity':opacity}}]};
}

export function ModelPressureCenters({centers=[],opacity=1,id='model-pressure-centers'}:{centers?:ModelPressureCenter[];opacity?:number;id?:string}){
 const group=pressureCenterGroup(centers,opacity);return <GeoJsonLayers id={id} data={group.data} hoverProperty={group.hoverProperty} zIndex={group.zIndex} layers={group.layers}/>;
}
