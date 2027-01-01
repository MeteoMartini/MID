import type {RadarNowcast} from './weather';

const MINUTE=60000,RUN_MS=5*MINUTE;
/** DWD publishes RV 3.4 min after its base time (P95 4.1); the data service had it after 4.2–4.5 min. */
const AVAILABLE_AFTER_MS=4.75*MINUTE;

/** Minutes from now. `arrivalMinutes` alone is frozen at the request and ages with the result. */
export function radarArrivalMinutes(radar:RadarNowcast|null|undefined,now=Date.now()):number|undefined{
 const start=Date.parse(radar?.arrivalStartAt??'');
 if(Number.isFinite(start))return Math.max(0,Math.round((start-now)/MINUTE));
 const minutes=radar?.arrivalMinutes;
 return typeof minutes==='number'&&Number.isFinite(minutes)?Math.max(0,minutes):undefined;
}

/** Steps follow the measured timing error, see docs/meteorology/MID_NOWCAST_TEMPORAL_RESOLUTION_2027_01_01.md. */
export function radarLeadLabel(minutes:number){
 if(minutes<5)return'innerhalb der nächsten 5 Minuten';
 const step=minutes<=30?5:10;
 return`in etwa ${Math.round(minutes/step)*step} Minuten`;
}

/** First moment from now on at which the run after `observedAt` can be fetched. */
export function nextRadarRunDue(observedAt:string|undefined,now=Date.now()):number|undefined{
 const observed=Date.parse(observedAt??'');if(!Number.isFinite(observed))return undefined;
 const due=observed+RUN_MS+AVAILABLE_AFTER_MS,earliest=now+30000;
 return due>=earliest?due:due+Math.ceil((earliest-due)/RUN_MS)*RUN_MS;
}
