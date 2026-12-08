/** Mountain-zone model orientation: strict data coverage, no safety or warning classification. */
const H=3600000;
export type MountainZoneInputs={temp:number;gust:number;rawVisibility:number;probability:number;precipitation:number;cape:number;humidity:number;dewPoint:number;code:number;snow:number;wetBulb:number;apparent:number};
export type MountainZoneEvidenceSlot={epoch:number;endEpoch:number;complete:boolean;windowEligible:boolean;score:number};
export function mountainZoneInputComplete(season:string,x:MountainZoneInputs) {
 const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
 const range=(v:unknown,lo:number,hi:number)=>finite(v)&&v>=lo&&v<=hi;
 if(!finite(x.temp)||!range(x.gust,0,Infinity)||!range(x.rawVisibility,0,Infinity)||!range(x.probability,0,100)||!range(x.precipitation,0,Infinity)||!range(x.cape,0,Infinity)||!range(x.humidity,0,100)||!finite(x.dewPoint)||!Number.isInteger(x.code)||!range(x.code,0,99))return false;
 return season==='summer'||(season==='winter'&&range(x.snow,0,Infinity)&&finite(x.wetBulb)&&finite(x.apparent));
}
export function qualifyMountainZoneSlots<T extends MountainZoneEvidenceSlot>(rows:readonly T[],from:number,until:number):T[]|null {
 if(!Number.isFinite(from)||!Number.isFinite(until)||until<=from||!rows.length)return null;
 if(!rows.every((r,i)=>Number.isSafeInteger(r.epoch)&&(i===0||r.epoch>rows[i-1].epoch)))return null;
 const anchor=rows[0].epoch,start=anchor+Math.ceil((from-anchor)/H)*H,end=anchor+Math.floor((until-anchor)/H)*H,count=(end-start)/H;
 if(!Number.isSafeInteger(count)||count<2||count>24)return null;
 const byEpoch=new Map(rows.map(row=>[row.epoch,row])),selected:T[]=[];
 for(let i=0;i<count;i++){
  const epoch=start+i*H,row=byEpoch.get(epoch);
  if(!row||row.endEpoch!==epoch+H||!row.complete||!Number.isFinite(row.score)||row.score<0||row.score>100)return null;
  selected.push(row);
 }
 return selected;
}
export function comparableMountainZoneSlots(groups:readonly (readonly MountainZoneEvidenceSlot[])[]) {
 const first=groups[0];
 return groups.length>=2&&!!first&&first.length>=2&&groups.every(group=>group.length===first.length&&group.every((row,i)=>row.epoch===first[i].epoch&&row.endEpoch===first[i].endEpoch));
}
export function selectMountainScoreWindow(rows:readonly MountainZoneEvidenceSlot[]):{start:number;end:number}|null {
 if(!rows.length||!rows.every((row,i)=>Number.isSafeInteger(row.epoch)&&row.endEpoch===row.epoch+H&&Number.isFinite(row.score)&&row.score>=0&&row.score<=100&&(i===0||row.epoch>rows[i-1].epoch)))return null;
 const threshold=Math.max(48,Math.max(...rows.map(row=>row.score))-14);
 let best:{start:number;end:number;value:number}|null=null,active:{start:number;end:number;sum:number;count:number}|null=null;
 const finish=()=>{if(active){const value=active.sum/active.count+(active.count>=3?5:0);if(!best||value>best.value)best={start:active.start,end:active.end,value};active=null}};
 for(const row of rows){
  if(!row.complete||!row.windowEligible||row.score<threshold){finish();continue;}
  if(active&&row.epoch!==active.end)finish();
  if(!active)active={start:row.epoch,end:row.endEpoch,sum:row.score,count:1};
  else{active.end=row.endEpoch;active.sum+=row.score;active.count++;}
 }
 finish();const result=best as {start:number;end:number;value:number}|null;return result?{start:result.start,end:result.end}:null;
}

/** Provider JSON fields must already be finite numbers; never coerce null, booleans or strings. */
export function strictMountainNumber(raw:unknown){return typeof raw==='number'&&Number.isFinite(raw)?raw:NaN}

/** Only distinct, qualifying relative model leaders; never bridge ties, hazards or gaps. */
export function mountainDaySegments(groups:readonly {id:string;rows:readonly MountainZoneEvidenceSlot[]}[]):{id:string;start:number;end:number}[]{
 if(!comparableMountainZoneSlots(groups.map(group=>group.rows)))return [];
 const segments:{id:string;start:number;end:number}[]=[];
 for(let index=0;index<groups[0].rows.length;index++){
  const candidates=groups.map(group=>({id:group.id,row:group.rows[index]})).filter(({row})=>row.complete&&row.windowEligible&&Number.isFinite(row.score)&&row.score>=48&&row.score<=100);
  if(!candidates.length)continue;
  const max=Math.max(...candidates.map(x=>Math.round(x.row.score))),leaders=candidates.filter(x=>Math.round(x.row.score)===max);
  if(leaders.length!==1)continue;
  const {id,row}=leaders[0],last=segments[segments.length-1];
  if(last&&last.id===id&&last.end===row.epoch)last.end=row.endEpoch;
  else segments.push({id,start:row.epoch,end:row.endEpoch});
 }
 return segments;
}
