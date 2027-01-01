import {useMemo,type ReactNode} from 'react';
import './radarForecastReadability.css';
import {radarNowcastScale,type RadarNowcastScale} from './radarNowcastScale';
export default function RadarForecastStyleGate({source,children}:{source:string;children:(scale:RadarNowcastScale)=>ReactNode}){const scale=useMemo(()=>radarNowcastScale(source),[source]);return <>{children(scale)}</>}
