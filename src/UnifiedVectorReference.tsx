import {useMemo} from 'react';
import {VectorTileLayers} from './MapLibreCore';
import {openFreeMapGlyphProxy,openFreeMapVectorTileProxy} from './CompositeData';
import {compositeReferenceLayers} from './mapReferenceLayers';
import {browserExternalWeatherFallbackAllowed} from './workerClient';

const SHOWN={countries:true,regions:true,cities:true,water:true,roads:false};
/** Coastlines, borders, rivers and place names above the weather, as on the map of the surroundings.
 * Same vector tiles and consent rule as UnifiedVectorBasemap below it. */
export default function UnifiedVectorReference({dark}:{dark:boolean}){
 const layers=useMemo(()=>compositeReferenceLayers(.93,SHOWN),[dark]),direct=browserExternalWeatherFallbackAllowed();
 const url=openFreeMapVectorTileProxy()||(direct?'https://tiles.openfreemap.org/planet/latest/{z}/{x}/{y}.pbf':''),glyphsUrl=openFreeMapGlyphProxy()||(direct?'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf':'');
 return <VectorTileLayers id="unified-vector-reference" url={url} glyphsUrl={glyphsUrl} layers={layers} zIndex={790}/>;
}
