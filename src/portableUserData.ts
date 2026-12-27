import {storageFallbackEntries,FAVORITE_STORAGE_KEYS,readDurableStorageValue,writeFavoriteStorageSnapshot,favoriteStorageCanMutate} from './storageSafety';
export type PortableUserState={values:Record<string,string>};

const ROOT_KEYS=new Set(['theme','windUnit']);
const TRANSIENT_PREFIXES=[
 'mid:analysis-cache:',
 'mid:ensemble:v9:',
 'mid:climatology:',
 'mid:travel-climate:',
 'mid:travel-snow-depth:',
 'mid:forecast-fusion:',
 'mid:synoptic-snapshot:',
 'mid:icao-location-cache:',
 'mid:eea-station-cache:',
 'mid:thunder-place-cache:',
 'mid:worker:lastGood',
 'mid:update-reload-attempt',
 'mid:runtime',
 'mid:state-restored',
 'mid:twin-background',
 'mid:icloud-backup:last',
 'mid:web-analytics-status'
];
const DEVICE_LOCAL_PREFIXES=[
 'mid:device-sync:',
 'mid:connected-station:',
 'mid:push-subscription',
 'mid:web-push'
];
const DEVICE_LOCAL_KEYS=new Set(['mid:pwaInstallHintDismissed','mid:last-dashboard-section:v1','mid:last-primary-navigation-area:v1','mid:forecastCockpit:activeHorizon','mid:lastLocation','mid:lastLocation:updated-at','mid:lastTrackedLocation','mid:pollenDisplaySettings','mid:modernForecastHorizon:v1']);
export const PORTABLE_USER_DATA_INCLUDED=[
 'Favoriten, Gruppen, Profile und Standardort',
 'Darstellung, Einheiten, Standard-/Erweitert-Modus und Theme',
 'Diagramm-, Legenden- und Detailansicht-Einstellungen; Hauptmodul-Offenzustand bleibt gerätelokal',
 'Radar-, Meteogramm-, Event-/Reiseplaner- und Benachrichtigungsregeln',
 'Wetterzwilling-Einstellungen, gespeicherte Standortprofile und Langzeitarchiv'
] as const;
export const PORTABLE_USER_DATA_EXCLUDED=[
 'Push-Abonnements des jeweiligen Geräts',
 'Stationspasswörter, Bearer-Token und externe Zugangsschlüssel',
 'temporäre Wetter-, Karten-, Modell- und Diagnostik-Caches',
 'Hauptmodul-Offenzustände, zuletzt ausgewählter Ort und letzte Geräteposition des jeweiligen Geräts'
] as const;

export function isPortableUserDataKey(key:string){
 if(ROOT_KEYS.has(key))return true;
 if(!key.startsWith('mid:'))return false;
 if(DEVICE_LOCAL_KEYS.has(key))return false;
 if(/^mid:module:[^:]+:open$/.test(key))return false;
 if(TRANSIENT_PREFIXES.some(prefix=>key.startsWith(prefix)))return false;
 if(DEVICE_LOCAL_PREFIXES.some(prefix=>key.startsWith(prefix)))return false;
 return true;
}

export function collectPortableUserData(storage:Storage=localStorage):PortableUserState{
 const values:Record<string,string>={};
 for(let index=0;index<storage.length;index++){
  const key=storage.key(index);
  if(!key||!isPortableUserDataKey(key))continue;
  const value=storage.getItem(key);
  if(value!==null)values[key]=value;
 }
 if(storage===localStorage)for(const[key,value]of storageFallbackEntries())if(isPortableUserDataKey(key))values[key]=value;
 return{values};
}

export function replacePortableUserData(values:Record<string,string>,storage:Storage=localStorage,removeMissing=true){
 if(storage===localStorage&&!favoriteStorageCanMutate()&&(removeMissing||FAVORITE_STORAGE_KEYS.some(key=>key in values)))throw new Error('Favoritenspeicher konnte nicht sicher gelesen werden. MID bitte neu laden.');
 let changed=false;
 const completeFavorites=storage===localStorage&&FAVORITE_STORAGE_KEYS.every(key=>typeof values[key]==='string')&&values['mid:favorites']===values['mid:favorites:shadow:v1'];
 if(completeFavorites&&FAVORITE_STORAGE_KEYS.some(key=>readDurableStorageValue(key)!==values[key])){writeFavoriteStorageSnapshot({serialized:values['mid:favorites'],tombstones:values['mid:favorites:tombstones:v1'],order:values['mid:favorites:order:v1'],revision:values['mid:favorites:updated-at']});changed=true}
 if(removeMissing){
  const remove=new Set<string>();
  for(let index=0;index<storage.length;index++){
   const key=storage.key(index);
   if(key&&isPortableUserDataKey(key)&&!(key in values))remove.add(key);
  }
  if(storage===localStorage)for(const key of storageFallbackEntries().keys())if(isPortableUserDataKey(key)&&!(key in values))remove.add(key);
  for(const key of remove){storage.removeItem(key);changed=true}
 }
 for(const[key,value]of Object.entries(values)){
  if(!isPortableUserDataKey(key)||typeof value!=='string'||(completeFavorites&&FAVORITE_STORAGE_KEYS.some(favoriteKey=>favoriteKey===key)))continue;
  if(storage.getItem(key)===value)continue;
  storage.setItem(key,value);changed=true;
 }
 return changed;
}
