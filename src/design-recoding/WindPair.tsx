import {WindDirectionArrow} from '../ForecastDisplayPrimitives';
import {wind,type WindUnit} from '../weather';
import styles from './WeatherWorkspace.module.css';

/** One canonical formatter for both values; the caller retains source and interval context. */
export function WindPair({speed,gust,direction,unit}:{speed:number;gust:number;direction:number;unit:WindUnit}){
 return <span className={styles.windPair} data-mid-wind-pair="">
  {Number.isFinite(direction)?<WindDirectionArrow direction={direction} gust={gust}/>:<span aria-label="Windrichtung nicht verfügbar">–</span>}
  <span>{wind(speed,unit)}</span>
  <span><span aria-hidden="true">· G</span><span className="sr-only">Böen </span>{wind(gust,unit)}</span>
 </span>;
}
