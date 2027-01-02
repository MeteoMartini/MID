import {ZONE} from './precipitationTypeZones';

/**
 * Zeichen der Niederschlagsart auf dem Radarbild. Stern = Schnee, Tropfen = flüssig und rote Welle = gefrierend
 * folgen den Wetterkarten von DWD und WMO; runde Körner stehen nur für Graupel und Hagel.
 * Die Radarfarbe zeigt weiter allein die Stärke.
 */
type Shape={d:string;fill?:boolean;grain?:boolean;color?:string};
type Mark={color:string;shapes:Shape[]};
const INK='#14293b',WATER='#0b57b8',ICE_RED='#b3001b',round=(value:number)=>Math.round(value*100)/100;
/** Sechsarmiger Kristall mit Seitenästen. */
function crystal(cx:number,cy:number,r:number):Shape{
 let d='';
 for(let arm=0;arm<6;arm++){
  const angle=(arm*60-90)*Math.PI/180,point=(length:number,turn=0,from=0)=>`${round(cx+Math.cos(angle)*from+Math.cos(angle+turn)*length)} ${round(cy+Math.sin(angle)*from+Math.sin(angle+turn)*length)}`;
  d+=`M${cx} ${cy}L${point(r)}M${point(r*.36,Math.PI/3.4,r*.56)}L${point(r*.56)}L${point(r*.36,-Math.PI/3.4,r*.56)}`;
 }
 return{d};
}
const drop=(cx:number,top:number,r:number):Shape=>({fill:true,d:`M${cx} ${top}C${round(cx+r*.35)} ${round(top+r*.9)} ${cx+r} ${round(top+r*1.35)} ${cx+r} ${round(top+r*2)}A${r} ${r} 0 1 1 ${cx-r} ${round(top+r*2)}C${cx-r} ${round(top+r*1.35)} ${round(cx-r*.35)} ${round(top+r*.9)} ${cx} ${top}Z`});
const grain=(cx:number,cy:number,r:number):Shape=>({grain:true,d:`M${cx-r} ${cy}A${r} ${r} 0 1 1 ${cx+r} ${cy}A${r} ${r} 0 1 1 ${cx-r} ${cy}Z`});
/** Koordinaten in CSS-Pixeln um den Mittelpunkt. */
const MARKS:Record<number,Mark>={
 [ZONE.snow]:{color:INK,shapes:[crystal(0,0,7.2)]},
 [ZONE.transition]:{color:INK,shapes:[{...drop(-7,-7,3.4),color:WATER},crystal(4.6,1.2,6)]},
 [ZONE.freezing]:{color:ICE_RED,shapes:[drop(0,-9,3.3),{d:'M-8 5.5C-5.5 1.5 -2.5 1.5 0 5.5S5.5 9.5 8 5.5'}]},
 [ZONE.ice]:{color:INK,shapes:[grain(-4.6,2.4,3.4),grain(4.6,4.2,2.6),grain(2.4,-4.4,2.9)]},
};
export function drawMark(c:CanvasRenderingContext2D,zone:number,x:number,y:number){
 c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
 const mark=MARKS[zone];
 if(!mark){c.font='700 14px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#fff';c.lineWidth=3.5;c.strokeText('?',0,0);c.fillStyle=INK;c.fillText('?',0,0);c.restore();return}
 const paths=mark.shapes.map(shape=>({...shape,path:new Path2D(shape.d)}));
 c.strokeStyle='#fff';c.lineWidth=4;for(const{path}of paths)c.stroke(path);
 for(const{path,fill,grain:solid,color=mark.color}of paths){c.strokeStyle=color;if(fill||solid){c.fillStyle=solid?'#fff':color;c.fill(path)}c.lineWidth=fill?.8:1.4;c.stroke(path)}
 c.restore();
}

/** Abstand der Zeichen und Mindestabstand an Zonenrändern, CSS-Pixel. */
export const MARK_STEP=44,MARK_GAP=30;
const URGENT=[ZONE.freezing,ZONE.ice] as number[];
/**
 * Versetztes Raster, höchstens ein ganzes Zeichen je Feld und immer auf einem Echo der eigenen Art.
 * `originX/Y` verankert das Raster am Boden, damit Zeichen beim Verschieben der Karte stehen bleiben.
 */
export function placeMarks(mask:Uint8Array,width:number,height:number,cell:number,originX=0,originY=0){
 type Best={zone:number;x:number;y:number;distance:number;count:number};
 const wrap=(value:number)=>((value%(2*MARK_STEP))+2*MARK_STEP)%(2*MARK_STEP),shiftX=wrap(originX),shiftY=wrap(originY),fields=new Map<string,Map<number,Best>>();
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const zone=mask[j*width+i];if(!zone)continue;
  const x=(i+.5)*cell,y=(j+.5)*cell,row=Math.floor((y+shiftY)/MARK_STEP),offset=row%2?MARK_STEP/2:0,column=Math.floor((x+shiftX+offset)/MARK_STEP),
   distance=Math.hypot(x+shiftX+offset-(column+.5)*MARK_STEP,y+shiftY-(row+.5)*MARK_STEP),key=`${row}:${column}`,zones=fields.get(key)??new Map<number,Best>(),best=zones.get(zone);
  if(!best)zones.set(zone,{zone,x,y,distance,count:1});else{best.count++;if(distance<best.distance){best.x=x;best.y=y;best.distance=distance}}
  fields.set(key,zones);
 }
 const urgent=(zone:number)=>URGENT.includes(zone)?1:0;
 // Seltenes und Gefährliches zuerst, sonst die häufigste Art im Feld; danach mittige Zeichen vor solchen am Rand.
 const chosen=[...fields.values()].map(zones=>[...zones.values()].sort((a,b)=>urgent(b.zone)-urgent(a.zone)||b.count-a.count)[0]).filter(mark=>mark.zone!==ZONE.rain).sort((a,b)=>urgent(b.zone)-urgent(a.zone)||a.distance-b.distance),marks:Best[]=[];
 for(const mark of chosen)if(marks.every(other=>Math.hypot(other.x-mark.x,other.y-mark.y)>=MARK_GAP))marks.push(mark);
 return marks.map(({zone,x,y})=>({zone,x,y}));
}
