/** Gemeinsame MID-Diagnosen aus Druckflächen für Meteogramm und Eventplaner. Keine amtlichen Flugwetterprodukte. */
export type ProfileLevel={pressure:number;height:number|null;temperature:number|null;humidity?:number|null;windSpeed:number|null;windDirection:number|null};
const KT=.514444,potential=(celsius:number,pressure:number)=>(celsius+273.15)*Math.pow(1000/pressure,.286);
function windVector(speed:number,direction:number){const angle=direction*Math.PI/180;return[-speed*KT*Math.sin(angle),-speed*KT*Math.cos(angle)] as const}

/** Druckflächen unter dem Gelände sind extrapoliert und keine Atmosphäre. */
export function aboveGround<T extends {height:number|null}>(levels:T[],elevation:number){return levels.filter(level=>level.height!==null&&level.height>=elevation)}

/** Ri = (g/θ)(∂θ/∂z)/|∂V/∂z|² mit potentieller Temperatur θ. Fehlende Werte und Schichten, die nicht nach oben aufeinanderfolgen, ergeben keine Aussage. */
export function layerTurbulence(lower:ProfileLevel,level:ProfileLevel,upper:ProfileLevel):{risk:0|1|2;clearAir:boolean;richardson:number;shear:number}|null{
 const {height:h1,windSpeed:s1,windDirection:d1,temperature:t1}=lower,{height:h2,windSpeed:s2,windDirection:d2,temperature:t2}=upper,t=level.temperature,h=level.height;
 if(h1===null||h2===null||h===null||h<=h1||h2<=h||s1===null||s2===null||d1===null||d2===null||t1===null||t2===null||t===null)return null;
 const dz=Math.max(100,h2-h1),[u1,v1]=windVector(s1,d1),[u2,v2]=windVector(s2,d2),shear=Math.hypot(u2-u1,v2-v1)/dz;
 const richardson=9.81/potential(t,level.pressure)*(potential(t2,upper.pressure)-potential(t1,lower.pressure))/dz/Math.max(1e-7,shear*shear);
 const risk=shear>=.02||richardson<=0?2:shear>=.011||richardson<.25?1:0;
 return{risk,clearAir:risk>0&&level.pressure<=700&&(level.humidity??100)<70,richardson,shear};
}

/** Vereisung auf einer Druckfläche: 0 keine, 1 mäßig, 2 stark; null = nicht beurteilbar. */
export function profileIcing(temperature:number|null,humidity:number|null,cloud:number|null):0|1|2|null{
 if(temperature===null)return null;if(temperature>0||temperature<-22)return 0;if(humidity===null)return null;
 const moist=Math.max(humidity,cloud??0);return temperature<=-2&&temperature>=-15&&moist>=92?2:moist>=80?1:0;
}

/** WMO: tiefste Fläche mit höchstens 2 K/km Abnahme, auch im Mittel zu jeder Höhe der nächsten 2 km. */
export function wmoTropopause<T extends {pressure:number;height:number|null;temperature:number|null}>(levels:T[]){
 const points=levels.filter((point):point is T&{height:number;temperature:number}=>point.height!==null&&point.temperature!==null).sort((a,b)=>a.height-b.height);
 for(let index=0;index<points.length-1;index++){
  const base=points[index];if(base.pressure>500)continue;
  const lapse=(height:number,temperature:number)=>-(temperature-base.temperature)/((height-base.height)/1000);
  let stable=lapse(points[index+1].height,points[index+1].temperature)<=2,covered=false;
  for(let next=index+1;stable&&!covered&&next<points.length;next++){
   const upper=points[next],lower=points[next-1],limit=base.height+2000;
   if(upper.height>=limit){covered=true;const share=(limit-lower.height)/(upper.height-lower.height);stable=lapse(limit,lower.temperature+(upper.temperature-lower.temperature)*share)<=2}
   else stable=lapse(upper.height,upper.temperature)<=2;
  }
  if(stable&&covered)return base;
 }
 return null;
}

const FROZEN_CODES=new Set([68,69,70,71,72,73,74,75,76,77,78,79,83,84,85,86,87,88,89,90]);
/** Flüssiger Modellniederschlag in Bodenfrost unter einer warmen Schicht; eine feste Phase des Modells bleibt maßgeblich. */
export function impliedFreezingRain(input:{temperature:number|null;temperature850:number|null;precipitation:number;rain:number;snowfall:number;code:number}){
 return input.temperature!==null&&input.temperature<=0&&input.temperature850!==null&&input.temperature850>1&&input.precipitation>.05&&input.rain>=.05&&input.snowfall<.05&&!FROZEN_CODES.has(Math.round(input.code));
}
