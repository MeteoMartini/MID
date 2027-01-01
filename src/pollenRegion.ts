export type PollenRegion={id:number;name:string;geometry:{type:string;coordinates:any[]}|null};

type Ring=number[][];
function insideRing(lat:number,lon:number,ring:Ring):boolean{
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [xi,yi]=ring[i],[xj,yj]=ring[j];
    if(((yi>lat)!==(yj>lat))&&(lon<(xj-xi)*(lat-yi)/(yj-yi)+xi))inside=!inside;
  }
  return inside;
}
/** GeoJSON: Der erste Ring ist die Außengrenze, alle weiteren sind Löcher und gehören nicht zur Region. */
function insidePolygon(lat:number,lon:number,rings:Ring[]):boolean{
  return rings.length>0&&insideRing(lat,lon,rings[0])&&!rings.slice(1).some(hole=>insideRing(lat,lon,hole));
}
export function findPollenRegion(lat:number,lon:number,regions:PollenRegion[]):PollenRegion|null{
  return regions.find(({geometry})=>{
    if(!geometry||!Array.isArray(geometry.coordinates))return false;
    const polygons:Ring[][]=geometry.type==='MultiPolygon'?geometry.coordinates:[geometry.coordinates];
    return polygons.some(rings=>insidePolygon(lat,lon,rings));
  })??null;
}
/** Der DWD nennt den Vorhersagetag als Zeitstempel um 00 UTC; gemeint ist der Kalendertag. */
export function pollenForecastsForRegion<Row extends {regionId:number;forecastDate:string}>(rows:Row[],regionId:number):Row[]{
  return rows.filter(row=>row.regionId===regionId).map(row=>({...row,forecastDate:String(row.forecastDate).slice(0,10)}));
}
