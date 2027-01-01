import {projectWgs84,type RadarProjection} from './radarProjection';

/** DWD HymecNG, Klassen laut Legende in der Datei. */
export type HymecRaster={values:ArrayLike<number>;width:number;height:number;projection:RadarProjection;minX:number;maxY:number;time:number};
export const ZONE={none:0,rain:1,transition:2,snow:3,freezing:4,ice:5,unknown:6} as const;
export type ZoneCells={cells:Uint8Array;ice:Uint8Array;width:number;height:number};
export type PrecipitationZones={cells:Uint8Array;width:number;height:number;raster:Omit<HymecRaster,'values'>;leadMinutes:number};

/** Zellen von 2 km: feiner ist die Art nicht belegt. */
const CELL=2;
export const MAX_LEAD_MINUTES=120;
/** Eine gemessene Art gilt bis 20 km für neue Echos. Nur ohne Schnee oder Übergang im Umkreis von 50 km gilt Regen weiter. */
const CARRY=(20/CELL)**2,NEARBY=(50/CELL)**2;

/** Mittelung über 10 km. Ein mit der Vorhersagezeit wachsendes Band schnitt an Originaldaten schlechter ab. */
const RADIUS=2;

function boxSum(source:Float32Array,width:number,height:number,radius:number){
 const rows=new Float32Array(source.length),out=new Float32Array(source.length);
 for(let y=0;y<height;y++){let sum=0;for(let x=-radius;x<width;x++){if(x+radius<width)sum+=source[y*width+x+radius];if(x-radius-1>=0)sum-=source[y*width+x-radius-1];if(x>=0)rows[y*width+x]=sum}}
 for(let x=0;x<width;x++){let sum=0;for(let y=-radius;y<height;y++){if(y+radius<height)sum+=rows[(y+radius)*width+x];if(y-radius-1>=0)sum-=rows[(y-radius-1)*width+x];if(y>=0)out[y*width+x]=sum}}
 return out;
}
/** Nächste Startzelle je Zelle und das Quadrat ihres Abstands in Zellen. */
function nearest(seed:Uint8Array,minimum:number,width:number,height:number){
 const size=width*height,distance=new Int32Array(size).fill(1e9),origin=new Int32Array(size).fill(-1),originX=new Int16Array(size),originY=new Int16Array(size);
 for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i++)if(seed[i]>=minimum){distance[i]=0;origin[i]=i;originX[i]=x;originY[i]=y}
 const pull=(i:number,x:number,y:number,j:number)=>{if(origin[j]<0)return;const dx=x-originX[j],dy=y-originY[j],d=dx*dx+dy*dy;if(d<distance[i]){distance[i]=d;origin[i]=origin[j];originX[i]=originX[j];originY[i]=originY[j]}};
 const sweep=(step:number)=>{const start=step>0?0:size-1;for(let i=start;i>=0&&i<size;i+=step){if(!distance[i])continue;const x=i%width,y=(i-x)/width,back=step>0?x>0:x<width-1,ahead=step>0?x<width-1:x>0;if(back)pull(i,x,y,i-step);if(step>0?y>0:y<height-1){const row=i-step*width;pull(i,x,y,row);if(back)pull(i,x,y,row-step);if(ahead)pull(i,x,y,row+step)}}};
 sweep(1);sweep(-1);
 return{distance,origin};
}

/**
 * Niederschlagsart je 2-km-Zelle. Die Art bleibt am Ort, denn sie hängt an Temperatur und Gelände;
 * nur das Echo zieht. Zellen ohne ausreichend nahe Messung bleiben „nicht bestimmt“.
 */
export function zoneCells(values:ArrayLike<number>,sourceWidth:number,sourceHeight:number):ZoneCells{
 const width=Math.floor(sourceWidth/CELL),height=Math.floor(sourceHeight/CELL),size=width*height;
 const wet=new Float32Array(size),solid=new Float32Array(size),freezing=new Float32Array(size),ice=new Uint8Array(size);
 for(let y=0;y<height*CELL;y++)for(let x=0;x<width*CELL;x++){
  const code=Number(values[y*sourceWidth+x]),i=Math.floor(y/CELL)*width+Math.floor(x/CELL);
  if(code>=8&&code<=10){ice[i]++;continue}
  if(code<2||code>7)continue;
  wet[i]++;if(code===7)solid[i]++;else if(code===6)solid[i]+=.5;else if(code===4||code===5)freezing[i]++;
 }
 const wetSum=boxSum(wet,width,height,RADIUS),solidSum=boxSum(solid,width,height,RADIUS),freezingSum=boxSum(freezing,width,height,RADIUS);
 const enough=.05*CELL*CELL*(2*RADIUS+1)**2,known=new Uint8Array(size);
 for(let i=0;i<size;i++){
  if(wetSum[i]<enough)continue;
  const share=solidSum[i]/wetSum[i];
  known[i]=freezingSum[i]/wetSum[i]>=1/3?ZONE.freezing:share>=2/3?ZONE.snow:share>1/3?ZONE.transition:ZONE.rain;
 }
 const source=nearest(known,ZONE.rain,width,height),cold=nearest(known,ZONE.transition,width,height),cells=new Uint8Array(size);
 for(let i=0;i<size;i++){
  cells[i]=source.distance[i]<=CARRY?known[source.origin[i]]:source.distance[i]<=NEARBY&&cold.distance[i]>NEARBY?ZONE.rain:ZONE.unknown;
  ice[i]=ice[i]>=2?1:0;
 }
 return{cells,ice,width,height};
}
/** Graupel und Hagel sind kurzlebig und werden nicht fortgeschrieben. */
export function zonesAtLead({cells,ice,width,height}:ZoneCells,raster:Omit<HymecRaster,'values'>,leadMinutes:number):PrecipitationZones{
 return{cells:leadMinutes<=5?cells.map((zone,i)=>ice[i]?ZONE.ice:zone):cells,width,height,raster,leadMinutes};
}
export const precipitationZones=(raster:HymecRaster,leadMinutes=0)=>zonesAtLead(zoneCells(raster.values,raster.width,raster.height),raster,leadMinutes);

export function zoneAt(zones:PrecipitationZones,latitude:number,longitude:number):number{
 const point=projectWgs84(latitude,longitude,zones.raster.projection);if(!point)return ZONE.none;
 const x=Math.floor((point[0]-zones.raster.minX)/1000/CELL),y=Math.floor((zones.raster.maxY-point[1])/1000/CELL);
 return x<0||y<0||x>=zones.width||y>=zones.height?ZONE.none:zones.cells[y*zones.width+x];
}
