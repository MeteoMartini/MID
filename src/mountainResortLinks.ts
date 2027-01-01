/** Nur Verweise auf die offiziellen Seiten der Betreiber. MID liest oder übernimmt dort keine Betriebsdaten. */
const page=(host:string)=>`https://www.${host}/de/live-infos/`;
const RESORTS=[
 {name:'Sölden',latitude:46.966,longitude:11.008,base:page('soelden.com')},
 {name:'Gurgl',latitude:46.87,longitude:11.027,base:page('gurgl.com')}
] as const;
const RADIUS_KM=8;
export type MountainResortLinks={name:string;links:{label:string;url:string}[]};

export function mountainResortLinks(points:{latitude:number;longitude:number;elevation:number}[]):MountainResortLinks|undefined{
 const valley=[...points].sort((a,b)=>a.elevation-b.elevation)[0];if(!valley)return undefined;
 const nearest=RESORTS.map(resort=>({resort,km:111.2*Math.hypot(resort.latitude-valley.latitude,(resort.longitude-valley.longitude)*Math.cos(valley.latitude*Math.PI/180))})).sort((a,b)=>a.km-b.km)[0];
 if(!(nearest.km<=RADIUS_KM))return undefined;
 const {name,base}=nearest.resort;
 return{name,links:[{label:'Lifte und Pisten',url:`${base}status`},{label:'Schneebericht',url:`${base}schneebericht`},{label:'Webcams',url:`${base}livecams`}]};
}
