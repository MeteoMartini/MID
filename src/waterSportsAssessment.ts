/** Suitability for water sports against the favourite's personal limits. A heuristic, not a safety clearance. */
export type WaterAssessmentInput={gustKn:number;maxGustKn:number;waveM:number;maxWaveM:number;waterTemperatureC:number;minWaterTemperatureC:number;thunderSignal:number;thunderLabel:string;visibilityM:number;precipitationProbability:number;currentKn:number};
export type WaterAssessment={score:number;level:'günstig'|'eingeschränkt'|'ungünstig';notes:string[];unchecked:string[]};

/* Deductions alone let one finding pass as "günstig" (cold water: 80) or a storm gust as "eingeschränkt" (70).
 * Each finding therefore also limits the score. */
const LIMITED=75,UNSUITABLE=40,FAR_BEYOND=1.5;
const number=(value:number,digits:number)=>value.toFixed(digits).replace('.',',');

export function assessWaterSports(input:WaterAssessmentInput):WaterAssessment{
 let score=100,limit=100;const notes:string[]=[];
 const finding=(points:number,cap:number,note:string)=>{score-=points;limit=Math.min(limit,cap);notes.push(note)};
 if(input.gustKn>input.maxGustKn){const far=input.gustKn>input.maxGustKn*FAR_BEYOND;finding(30,far?UNSUITABLE:LIMITED,`Böen ${far?'weit ':''}über ${number(input.maxGustKn,0)} kt`)}
 if(input.waveM>input.maxWaveM){const far=input.waveM>input.maxWaveM*FAR_BEYOND;finding(35,far?UNSUITABLE:LIMITED,`Wellen ${far?'weit ':''}über ${number(input.maxWaveM,1)} m`)}
 if(input.waterTemperatureC<input.minWaterTemperatureC)finding(20,LIMITED,`Wasser unter ${number(input.minWaterTemperatureC,0)} °C`);
 if(input.thunderSignal>=30)finding(45,input.thunderLabel==='erhöht'||input.thunderLabel==='hoch'?UNSUITABLE:LIMITED,`Gewittersignal ${input.thunderSignal}/100`);
 if(input.visibilityM<3000)finding(20,LIMITED,'eingeschränkte Sicht');
 if(input.precipitationProbability>=70)finding(15,100,'hohes Niederschlagsrisiko');
 if(input.currentKn>3)finding(15,LIMITED,'starke Strömung');
 const unchecked=[...(!Number.isFinite(input.gustKn)?['Böen']:[]),...(!Number.isFinite(input.waveM)?['Wellenhöhe']:[]),...(!Number.isFinite(input.waterTemperatureC)?['Wassertemperatur']:[]),...(!Number.isFinite(input.visibilityM)?['Sicht']:[])];
 if(!Number.isFinite(input.gustKn))limit=Math.min(limit,LIMITED);
 score=Math.max(0,Math.min(score,limit));
 return{score,level:score>=80?'günstig':score>=55?'eingeschränkt':'ungünstig',notes,unchecked};
}
