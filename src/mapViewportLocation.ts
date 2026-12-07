export type MapViewportLocation={lat:number;lon:number};
const longitude=(value:number)=>((value+180)%360+360)%360-180;

/** A programmatic return to the exact place must not become a rounded pan. */
export function mapViewportForCenter(latitude:number,lon:number,placeLat:number,placeLon:number):MapViewportLocation|undefined{
 if(Math.abs(latitude-placeLat)<=1e-8&&Math.abs(longitude(lon-placeLon))<=1e-8)return undefined;
 return {lat:Math.round(latitude*20)/20,lon:longitude(Math.round(lon*20)/20)};
}
