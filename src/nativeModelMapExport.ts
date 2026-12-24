import {nativeAnnotationSvg,type NativeAnnotationOptions} from './nativeScalarAnnotations';
import {modelLeadLabel} from './modelForecastTime';
import {loadModelMapGeography,type ModelMapGeography} from './modelMapGeography';
import {mercatorY} from './precipitationTotals';
import {nativeAt,nativeMapScale,nativeFieldModel,nativeModelName,type NativeField} from './nativeModelFields';
import {joinNativeContourSegments} from './unifiedMapPresentation';
import {modelMapUnit,modelMapValue} from './modelMapUnits';
import {mapScaleSvg,type MapColorScale} from './modelMapColorScale';
import type {WindUnit} from './weather';
type Place={name:string;latitude:number;longitude:number};
const xml=(v:string)=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
export function nativeFieldSvg(data:NativeField,label:string,raster:string,places:Place[],intervalHours:number,unit:WindUnit='kn',scale:MapColorScale=nativeMapScale(data,'absolute',unit),states:ModelMapGeography['states']=[],options:NativeAnnotationOptions={}){
 const legendY=Math.max(960,250+places.length*30),height=legendY+170,west=data.lons[0],east=data.lons.at(-1)!,south=mercatorY(data.lats[0]),north=mercatorY(data.lats.at(-1)!),x=(lon:number)=>50+(lon-west)/(east-west)*630,y=(lat:number)=>170+(north-mercatorY(lat))/(north-south)*760,date=(v:string)=>v.slice(0,16).replace('T',' ')+' UTC';
 const displayUnit=modelMapUnit(data.kind,data.unit,unit),format=(v:number|null)=>modelMapValue(data.kind,v,data.unit,unit);
 const paths=states.flatMap(s=>s.rings.map(r=>`<path d="${r.map(([lon,lat],i)=>`${i?'L':'M'}${x(lon).toFixed(1)},${y(lat).toFixed(1)}`).join(' ')}Z"/>`)).join(''),contours=data.isobars.flatMap(c=>joinNativeContourSegments(c.paths).map(p=>`<path${c.level<1013?' stroke-dasharray="3 2"':''} d="${p.map(([lat,lon],i)=>`${i?'L':'M'}${x(lon).toFixed(1)},${y(lat).toFixed(1)}`).join(' ')}"/>`)).join('');
 const centers=data.kind==='pressure'?(data.centers??[]).map(c=>`<text x="${x(c.lon).toFixed(1)}" y="${y(c.lat).toFixed(1)}" text-anchor="middle" font-size="23" font-weight="bold" fill="#182d43" stroke="white" stroke-width="3" paint-order="stroke">${c.type}<tspan x="${x(c.lon).toFixed(1)}" dy="19" font-size="14">${Math.round(c.value)}</tspan></text>`).join(''):'';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${height}" viewBox="0 0 1200 ${height}"><rect width="1200" height="${height}" fill="#08131f"/><g font-family="Arial,sans-serif" fill="#e5eff8"><text x="50" y="57" font-size="27" font-weight="bold">MID · ${xml(label)}</text><text x="50" y="90" font-size="18">${nativeModelName(data)} · Lauf ${date(data.run)} · gültig ${date(data.time)} · ${modelLeadLabel(data.run,data.time)}</text><text x="50" y="120" font-size="15">${data.kind==='precipitation'?'Niederschlag in der letzten Stunde':data.kind==='gust'?(Number.isFinite(intervalHours)&&intervalHours>0?`Maximalböe im ${intervalHours}-h-Modellintervall`:'Modelliertes 10-m-Böenmaximum · Bezugsintervall nicht ausgewiesen'):'Momentanwert'} · ${xml(displayUnit)}</text><rect x="50" y="170" width="630" height="760" fill="#112434"/><image style="image-rendering:${nativeFieldModel(data)==='icon-d2'?'auto':'pixelated'}" href="${options.fill===false?'':raster}" x="50" y="170" width="630" height="760" preserveAspectRatio="none"/><g fill="none" stroke="#192c3f" stroke-width="1">${contours}</g>${nativeAnnotationSvg(data,unit,options,x,y)}${centers}<g fill="none" stroke="#edf5fa" stroke-width="1">${paths}</g><text x="720" y="190" font-size="22">FAVORITEN</text>${places.map((p,i)=>{const v=nativeAt(data,p.latitude,p.longitude);return `<text x="720" y="${230+i*30}" font-size="15">${xml(p.name.slice(0,30))}</text><text x="1140" y="${230+i*30}" text-anchor="end" font-size="15">${xml(format(v))}${v===null?'':' '+xml(displayUnit)}</text>`}).join('')}${mapScaleSvg(scale,v=>format(v),displayUnit,50,legendY)}<text x="50" y="${height-55}" font-size="13">Modellprognose · keine Messwerte · Ortswerte: nächster dargestellter Rasterpunkt · Extremwerte: dargestelltes Modellraster</text><text x="50" y="${height-30}" font-size="12">DWD Open Data · CC BY 4.0 · bearbeitet durch MID · Grenzen: Natural Earth (Public Domain)</text></g></svg>`;
}
export async function exportNativeField(data:NativeField,label:string,raster:string,places:Place[],kind:'svg'|'png',intervalHours:number,unit:WindUnit='kn',scale:MapColorScale=nativeMapScale(data,'absolute',unit),options:NativeAnnotationOptions={}){
 const geography=await loadModelMapGeography(),svg=nativeFieldSvg(data,label,raster,places,intervalHours,unit,scale,geography.states,options);
 let blob=new Blob([svg],{type:'image/svg+xml'});
 if(kind==='png'){
  const url=URL.createObjectURL(blob);
  try{const image=new Image();image.src=url;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const context=canvas.getContext('2d');if(!context)throw new Error('Bildexport nicht verfügbar.');context.drawImage(image,0,0);blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG nicht verfügbar.')),'image/png'))}finally{URL.revokeObjectURL(url)}
 }
 const filename=`MID-${nativeModelName(data).replace(' ','-')}-${data.kind}-${data.time.slice(0,13).replace(/[^0-9]/g,'')}.${kind}`,file=new File([blob],filename,{type:blob.type}),share={title:'MID · '+label,files:[file]};
 if(typeof navigator.share==='function'&&navigator.canShare?.(share)){await navigator.share(share);return}
 const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
