import {forecastAmountClass} from './forecastAmountFormat';
import {formatWeatherAmount} from './weatherValueFormat';
/** Same class text for DOM and visible exports; native numeric amounts never change. */
export function ForecastAmountValue({value,parameter='precipitation'}:{value:unknown;parameter?:'precipitation'|'snowfall'}){
 const amount=forecastAmountClass(value,parameter),description=amount?amount.accessibleLabel+'; Mengenklasse, keine Unsicherheitsgrenzen; Modellwert '+formatWeatherAmount(value,parameter):'Prognosemenge nicht verfügbar';
 return <span data-mid-forecast-amount={parameter} title={description} aria-label={description}>{amount?.label??'–'}</span>;
}

/** Total water and new snow remain distinct native units; a missing phase is never zero. */
export function ForecastPrecipitationValue({precipitation,snowfall,precipitationAvailable}:{precipitation:unknown;snowfall?:unknown;precipitationAvailable?:boolean}){
 const snow=typeof snowfall==='number'&&Number.isFinite(snowfall)&&snowfall>0;
 return <><ForecastAmountValue value={precipitationAvailable===false?undefined:precipitation}/>{snow&&<> · ❄ <ForecastAmountValue value={snowfall} parameter="snowfall"/></>}</>;
}
