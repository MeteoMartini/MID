/** A surface forecast's target height is independent of favourite/UI identity.
 * Unspecified vertical datum stays unspecified; this performs no height conversion.
 */
type TwinLocation={latitude:number;longitude:number;elevation?:unknown;elevationDatum?:unknown};
export function weatherTwinElevation(location:Pick<TwinLocation,'elevation'>):number|null{
 return typeof location.elevation==='number'&&Number.isFinite(location.elevation)?location.elevation:null;
}
export function weatherTwinLocationKey(location:TwinLocation):string{
 const {latitude,longitude}=location;
 if(!Number.isFinite(latitude)||Math.abs(latitude)>90||!Number.isFinite(longitude)||Math.abs(longitude)>180)return'';
 const lon=longitude===180?-180:longitude,height=weatherTwinElevation(location);
 const datum=typeof location.elevationDatum==='string'&&location.elevationDatum.trim()?location.elevationDatum.trim():'unspecified';
 return`${latitude.toFixed(5)}:${lon.toFixed(5)}@surface-v1:${height===null?'unknown':height}:${encodeURIComponent(datum)}`;
}
export function isScopedWeatherTwinKey(key:string):boolean{return key.includes('@surface-v1:')}
export function hasWeatherTwinTargetHeight(key:string):boolean{return isScopedWeatherTwinKey(key)&&!key.includes('@surface-v1:unknown:')}
/** An implicit DEM height resolution belongs to the completed request. A new
 * explicitly requested height must trigger its own forecast load instead.
 */
export function weatherTwinRequestKey(location:TwinLocation,loaded:{requestedKey:string;resolvedKey:string}):string{
 const key=weatherTwinLocationKey(location);
 return key&&key===loaded.resolvedKey?loaded.requestedKey:key;
}
