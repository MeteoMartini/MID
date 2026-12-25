import type {OfficialAlert} from './weather';

type AltitudeRange=Pick<OfficialAlert,'altitudeMinM'|'altitudeMaxM'>;
// Ortshöhen stammen aus einem Geländemodell; nahe der Grenze wird keine Lage behauptet.
const BORDER_M=100;

export function alertAltitudeLabel({altitudeMinM:min,altitudeMaxM:max}:AltitudeRange){
 if(min!==undefined&&max!==undefined)return`zwischen ${min} und ${max} m`;
 return min!==undefined?`oberhalb ${min} m`:max!==undefined?`unterhalb ${max} m`:'';
}

/** Ordnet den Ort in den amtlichen Höhenbereich ein. Die Warnung selbst bleibt immer sichtbar. */
export function alertAltitudePlaceText({altitudeMinM:min,altitudeMaxM:max}:AltitudeRange,elevation?:number){
 if(min===undefined&&max===undefined||typeof elevation!=='number'||!Number.isFinite(elevation))return'';
 const place=`Der gewählte Ort liegt auf rund ${Math.round(elevation/10)*10} m`;
 if([min,max].some(limit=>limit!==undefined&&Math.abs(elevation-limit)<BORDER_M))return`${place}, nahe der Höhengrenze.`;
 if(min!==undefined&&elevation<min)return`${place} und damit unter diesem Bereich. Höhere Lagen im Warngebiet sind betroffen.`;
 if(max!==undefined&&elevation>max)return`${place} und damit über diesem Bereich. Tiefere Lagen im Warngebiet sind betroffen.`;
 return`${place} und damit in diesem Bereich.`;
}
