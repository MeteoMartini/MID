/** Synthetic integration fixture. Never imported into the application or live data. */
import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ForecastCockpit} from '../../src/ForecastCockpit';
import type {Day, Hour, Location} from '../../src/weather';
import '../../src/styles.css';

const days: Day[] = Array.from({length:14},(_,index)=>({
 date:new Date(Date.UTC(2026,11,20+index)).toISOString().slice(0,10),code:index%3===0?73:2,
 max:8-index/2,min:1-index/2,precipitation:index===8?NaN:[0,.06,8.6,4.2][index%4],
 precipitationAvailable:index!==8,snowfall:index===2?3.7:0,probability:index===8?NaN:70,
 probabilityAvailable:index!==8,sunshineDuration:3600*(index%5),wind:12,gust:index===2?55:22,direction:230,uvMax:2,
 sunrise:new Date(Date.UTC(2026,11,20+index)).toISOString().slice(0,10)+'T08:30:00',sunset:new Date(Date.UTC(2026,11,20+index)).toISOString().slice(0,10)+'T16:30:00',
}));
const hours: Hour[]=days.slice(0,8).flatMap(day=>Array.from({length:24},(_,index)=>({
 time:day.date+'T'+String(index).padStart(2,'0')+':00',epoch:Date.parse(day.date+'T00:00:00Z')+index*3600000,timezone:'Europe/Berlin',
 temperature:day.max,apparent:day.max-2,humidity:85,dewPoint:day.min,pressure:1010,
 precipitation:day.precipitation/24,rain:0,showers:0,snowfall:(day.snowfall??0)/24,probability:70,code:day.code,
 wind:day.wind,gust:day.gust,direction:day.direction,cloud:70,lowCloud:60,midCloud:20,highCloud:10,
 uvIndex:1,visibility:8000,cape:0,isDay:index>=9&&index<16,sunshineDuration:100,
})));
function Fixture(){
 const [selectedDate,setSelectedDate]=useState(days[0].date),[pro,setPro]=useState(false),[otherLocation,setOtherLocation]=useState(false);
 const location:Location={id:otherLocation?2:1,name:otherLocation?'Sehr langer zweiter Beispielort für den Ortswechsel':'Niederkassel-Rheidt · synthetischer Testort',latitude:otherLocation?51:50.81,longitude:7.05,country:'Deutschland'};
 return <><p>Synthetische Testdaten · keine aktuelle Wettervorhersage</p><button id="test-pro" onClick={()=>setPro(value=>!value)}>Profi umschalten</button><button id="test-location" onClick={()=>setOtherLocation(value=>!value)}>Testort wechseln</button><ForecastCockpit mode="cockpit-tabs" days={days} ensemble={[]} hours={hours} minutes15={[]} scenarios={[]} climate={[]} timezone="Europe/Berlin" unit="kn" selectedDate={selectedDate} onSelectedDate={setSelectedDate} availability={{shortTerm:false,sevenDay:true,fourteenDay:true}} sourceLabel="Synthetische Integration · kein Modelllauf" updatedLabel="Testzeit" ensembleLoading={false} location={location} advancedMode={pro} confidenceDisplayMode="text" cockpitDetails={{sevenDay:<p data-canonical-hourly={selectedDate}>Kanonischer Stundenpfad {selectedDate}</p>,fourteenDay:<p data-canonical-ensemble="true">Kanonischer Ensemblepfad</p>}}/></>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
