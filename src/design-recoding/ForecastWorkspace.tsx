import {useEffect, useId, useMemo, useRef, useState, type ReactNode} from 'react';
import {ChevronDown, Droplets, Percent, Sun, Thermometer, Wind} from 'lucide-react';
import {DailyPrecipitationValue} from '../DailyPrecipitationValue';
import {dwdWindWarningLevelKt} from '../dwdWarnings';
import {formatUvi} from '../format';
import {ecmwfTemperatureColor,parameterTemperatureTone} from '../temperatureTone';
import type {Day, EnsembleDay, Hour, WindUnit} from '../weather';
import {WeatherPictogram} from '../WeatherPictogram';
import {HorizonSignalChart} from '../HorizonSignalChart';
import {formatWeatherValue} from '../weatherValueFormat';
import {forecastDate, forecastRows, forecastSeries, type Experience, type ForecastHorizon, type ForecastParameter, type ForecastContext} from './forecastModel';
import ui from './DesignSystem.module.css';

type Props = {
  forecastContext?: ForecastContext;
  days: Day[]; ensemble: EnsembleDay[]; hours: Hour[]; unit: WindUnit;
  horizon: ForecastHorizon; onHorizonChange: (value: ForecastHorizon) => void;
  experience?: Experience; summary?: string; source: ReactNode;
  loading?: boolean; error?: string;
  contextKey?: string; onSelectDay?: (date: string) => void; showHorizonSwitch?: boolean;
  parameter?: ForecastParameter; onParameterChange?: (parameter: ForecastParameter) => void;
  expandedDate?: string | null; onExpandedDateChange?: (date: string | null) => void;
  ecmwfTemperatureColors?: boolean; renderWindDirection?: (day: Day) => ReactNode; renderDayStrip?: (date: string) => ReactNode;
  renderDayDetail?: (date: string) => ReactNode;
  renderProfessionalAnalysis?: () => ReactNode;
};
const parameters = [
  {id: 'temperature', label: 'Temperatur', icon: Thermometer},
  {id: 'precipitation', label: 'Niederschlag', icon: Droplets},
  {id: 'probability', label: 'Wahrscheinlichkeit', icon: Percent},
  {id: 'wind', label: 'Wind & Böen', icon: Wind},
  {id: 'sunshine', label: 'Sonne', icon: Sun},
] as const;

/** One renderer for both horizons and experiences. The parent owns canonical data and navigation. */
export function ForecastWorkspace({forecastContext, days, ensemble, hours, unit, horizon, onHorizonChange, experience = 'premium', summary, source, loading, error, contextKey = '', onSelectDay, showHorizonSwitch = true, parameter: preferredParameter, onParameterChange, expandedDate, onExpandedDateChange, ecmwfTemperatureColors = false, renderWindDirection, renderDayStrip, renderDayDetail, renderProfessionalAnalysis}: Props) {
  const [localParameter, setLocalParameter] = useState<ForecastParameter>('temperature');
  const parameter = preferredParameter ?? localParameter;
  const setParameter = (value: ForecastParameter) => {if (preferredParameter === undefined) setLocalParameter(value); onParameterChange?.(value);};
  const [localExpanded, setLocalExpanded] = useState<string | null>(null);
  const expanded = expandedDate === undefined ? localExpanded : expandedDate;
  const setExpanded = (next: string | null | ((current: string | null) => string | null)) => {const date = typeof next === 'function' ? next(expanded) : next; if (expandedDate === undefined) setLocalExpanded(date); onExpandedDateChange?.(date);};
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const pendingFocus = useRef<string | null>(null);
  const previousContext = useRef(contextKey);
  const id = useId();
  const rows = useMemo(() => forecastRows(days, ensemble, hours, horizon, unit, forecastContext), [days, ensemble, hours, horizon, unit, forecastContext]);
  const charts = useMemo(() => parameters.map(item => {
    const result = forecastSeries(rows, item.id, unit);
    if (ecmwfTemperatureColors && item.id === 'temperature') for (const series of result.series) for (const point of series.points) if (point.mean !== null) point.color = ecmwfTemperatureColor(point.mean);
    return {...item, ...result};
  }), [rows, unit, ecmwfTemperatureColors]);
  const extrema = rows.flatMap(row => [row.min, row.max]).filter((value): value is number => value !== null);
  const low = extrema.length ? Math.min(...extrema) : 0, span = extrema.length ? Math.max(1, Math.max(...extrema) - low) : 1;
  const showChart = (value: ForecastParameter) => {
    setParameter(value);
    const chart = document.getElementById(id + '-chart-' + value);
    chart?.focus({preventScroll: true});
    chart?.scrollIntoView({block: 'start'});
  };
  const toggleDay = (date: string) => {onSelectDay?.(date); setExpanded(current => current === date ? null : date);};
  useEffect(() => {if (previousContext.current === contextKey) return; previousContext.current = contextKey; setExpanded(null); setAnalysisOpen(false); pendingFocus.current = null;}, [contextKey]);
  useEffect(() => {setAnalysisOpen(false);}, [experience]);
  useEffect(() => {if (expanded && !rows.some(row => row.date === expanded)) setExpanded(null);}, [rows, expanded]);
  useEffect(() => {
    if (!expanded || pendingFocus.current !== expanded) return;
    pendingFocus.current = null;
    document.getElementById(id + expanded)?.focus();
  }, [expanded, id]);
  return <section lang="de" className={ui.workspace} aria-labelledby={id + '-title'} data-mid-recoding-forecast="true" data-detail-level={experience==='pro'?'pro':'compact'}>
    <header className={ui.workspaceHead}>
      <div><p className={ui.eyebrow}>MID · Wetterausblick</p><h2 id={id + '-title'}>Die nächsten {horizon} Tage</h2></div>
      {showHorizonSwitch && <div className={ui.segmented} role="group" aria-label="Prognosezeitraum">
        {([7, 14] as const).map(value => <button key={value} type="button" aria-pressed={horizon === value} onClick={() => onHorizonChange(value)}>{value} Tage</button>)}
      </div>}
    </header>
    {summary && <p className={ui.lead}>{summary}</p>}
    {loading && <p className={ui.status} role="status">Verfügbare Prognose wird gezeigt. Weitere Daten werden geladen.</p>}
    {error && <p className={ui.status} role="status">Zusatzdaten nicht verfügbar: {error}</p>}
    {!rows.length ? <p role="status">{loading ? 'Prognose wird geladen …' : 'Keine Prognosedaten verfügbar.'}</p> : <>
      <div className={ui.chartPanel}><div className={ui.chartHeading}><h3>Der Verlauf im Blick</h3><span>{forecastDate(rows[0].date)} – {forecastDate(rows[rows.length-1].date)}</span></div>
      <div className={ui.parameters} role="group" aria-label="Zu einem Diagramm springen" data-mid-chart-navigation="true">
        <span className={ui.navigationLabel}>Direkt zu</span>
        {parameters.map(item => <button key={item.id} type="button" aria-current={item.id === parameter ? 'true' : undefined} aria-controls={id + '-chart-' + item.id} onClick={() => showChart(item.id)}><item.icon size={17} aria-hidden="true"/>{item.label}</button>)}
      </div>
      <div className={ui.chartGrid}>
        {charts.map(chart => <section key={chart.id} className={ui.chartCard} data-mid-forecast-chart={chart.id}>
          <div className={ui.chartCardHeading}><h4>{chart.label}</h4><span>{chart.unit}</span></div>
          <div id={id + '-chart-' + chart.id} className={ui.chart} role="region" aria-label={chart.label + ' im Zeitverlauf'} tabIndex={-1}>
            <HorizonSignalChart series={chart.series} unit={chart.unit} bars={chart.bars} connectDaily={!chart.bars} zero={chart.id !== 'temperature'} label={`${horizon} Tage ${chart.label}. Fehlende Werte bleiben Lücken; Menge und Wahrscheinlichkeit sind getrennte Größen.`} formatValue={chart.id === 'sunshine' ? undefined : value => formatWeatherValue(value, chart.id === 'precipitation' ? 'precipitation' : chart.id === 'probability' ? 'percent' : chart.id === 'temperature' ? 'temperature' : 'windSpeed', 'overview')}/>
          </div>
        </section>)}
      </div>
      </div>
      <div className={ui.listHeading}><h3>Tag für Tag</h3><span>Antippen für Details</span></div>
      <div className={ui.dayList} aria-label="Tagesprognosen">
        {rows.map(row => {
          const open = expanded === row.date;
          return <div key={row.date} className={ui.dayEntry}>
            <button type="button" data-mid-forecast-day-row="true" className={ui.day} onClick={() => toggleDay(row.date)} aria-expanded={open} aria-controls={open ? id + row.date : undefined}>
              <span className={ui.date}><strong>{forecastDate(row.date)}</strong><small data-mid-forecast-weather="true">{row.character.label || 'Wetterlage offen'}</small>{row.day.weatherSourceId==='ensemble-fallback'&&<small data-mid-forecast-basis="ensemble">Ensemble-Mittel</small>}</span>
              <span className={ui.symbol}>{Number.isFinite(row.character.code) ? <WeatherPictogram {...row.dayVisual} code={row.dayVisual.code} title={row.dayVisual.title} day size={34}/> : '–'}{row.nightVisual.available&&<span className={ui.night}><WeatherPictogram {...row.nightVisual} day={false} size={19} compact/></span>}</span>
              <span className={ui.temperatures} aria-label={`Tiefstwert ${row.labels.min}, Höchstwert ${row.labels.max}`}><small data-mid-forecast-temperature="min" style={{color:parameterTemperatureTone(row.min??NaN,'min',ecmwfTemperatureColors).textColor}}>{row.labels.min}</small><span className={ui.temperatureTrack} aria-hidden="true">{row.min!==null&&row.max!==null&&row.min<=row.max&&<i style={{left:`${(row.min-low)/span*100}%`,width:`${Math.max(2,(row.max-row.min)/span*100)}%`,...(ecmwfTemperatureColors?{background:`linear-gradient(90deg,${ecmwfTemperatureColor(row.min)},${ecmwfTemperatureColor(row.max)})`}:{})}}/>}</span><strong data-mid-forecast-temperature="max" style={{color:parameterTemperatureTone(row.max??NaN,'max',ecmwfTemperatureColors).textColor}}>{row.labels.max}</strong></span>
              <span className={ui.rain}><span className={ui.rainValue}><Droplets size={14} aria-hidden="true"/><DailyPrecipitationValue date={row.date} location={forecastContext?.location} timeZone={forecastContext?.timeZone??'UTC'} point={row.amount} evidence={row.ensemble?.precipitationRange} now={forecastContext?.now} compact/></span><small title={row.labels.probabilityDescription}>{row.labels.probability} Wahrscheinlichkeit</small>{row.snowfall!==null&&row.snowfall>0&&<small>Neuschnee {row.labels.snowfall}</small>}</span>
              <span className={ui.wind} data-wind-level={row.gust===null?undefined:dwdWindWarningLevelKt(row.gust)}><strong>{renderWindDirection?.(row.day)??<Wind size={14} aria-hidden="true"/>}{row.labels.wind}</strong><small>Böen {row.labels.gust}</small></span>
              {experience==='pro'&&<span className={ui.extra}><Sun size={13} aria-hidden="true"/>{row.labels.sunshine}</span>}
              <ChevronDown size={18} aria-hidden="true" className={open ? ui.rotated : undefined}/>
            </button>
            {renderDayStrip&&<div className={ui.skyStrip}>{renderDayStrip(row.date)}</div>}
            {open && <div id={id + row.date} data-mid-forecast-day-detail="true" className={ui.dayDetail} tabIndex={-1}>
              <h3>{forecastDate(row.date, true)}</h3>
              <dl className={ui.metrics}>
                <div><dt>Niederschlagsmenge</dt><dd><DailyPrecipitationValue date={row.date} location={forecastContext?.location} timeZone={forecastContext?.timeZone??'UTC'} point={row.amount} evidence={row.ensemble?.precipitationRange} now={forecastContext?.now}/></dd></div>
                <div><dt>Niederschlagswahrscheinlichkeit</dt><dd>{row.labels.probability}</dd></div>
                <div><dt>Sonnenscheindauer</dt><dd>{row.labels.sunshine}</dd></div>
                <div><dt>Wind / Böen</dt><dd>{row.labels.wind} / {row.labels.gust}</dd></div>
                <div><dt>Neuschnee · Tagesmenge</dt><dd>{row.labels.snowfall}</dd></div>
                <div><dt>UV-Index · Tagesmaximum</dt><dd>{Number.isFinite(row.day.uvMax)?formatUvi(row.day.uvMax):'–'}</dd></div>
              </dl>
              <p>{row.labels.probabilityDescription}</p>
              {renderDayDetail?.(row.date)}
            </div>}
          </div>;
        })}
      </div>
      <details className={ui.disclosure}><summary>Werte als Tabelle</summary>
        <div className={ui.tableScroll} role="region" aria-label="Tabellarische Prognosedaten" tabIndex={0}>
          <table><caption>Dieselben Tageswerte · {horizon} Tage</caption><thead><tr><th scope="col">Tag</th><th scope="col">Tief / Hoch</th><th scope="col">Niederschlag</th><th scope="col">Neuschnee</th><th scope="col">Wahrscheinlichkeit</th><th scope="col">Wind / Böen</th><th scope="col">Sonne</th></tr></thead>
            <tbody>{rows.map(row => <tr key={row.date}><th scope="row"><button type="button" onClick={() => {onSelectDay?.(row.date); if (expanded === row.date) document.getElementById(id + row.date)?.focus(); else {pendingFocus.current = row.date; setExpanded(row.date);}}} aria-expanded={expanded === row.date}>{forecastDate(row.date)}</button></th><td>{row.labels.min} / {row.labels.max}</td><td>{row.labels.amount}</td><td>{row.labels.snowfall}</td><td title={row.labels.probabilityDescription}>{row.labels.probability}</td><td>{row.labels.wind} / {row.labels.gust}</td><td>{row.labels.sunshine}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
      {renderProfessionalAnalysis && <section className={ui.professional} aria-label="Weitere Diagramme"><h3>{horizon === 7 ? 'Stundenverlauf' : 'Ensemble-Diagramme'}</h3>
        <button type="button" className={ui.action} aria-expanded={analysisOpen} aria-controls={analysisOpen ? id + '-additional-charts' : undefined} onClick={() => setAnalysisOpen(value => !value)}>{analysisOpen ? 'Weitere Diagramme schließen' : 'Weitere Diagramme öffnen'}</button>
        {analysisOpen && <div id={id + '-additional-charts'}>{renderProfessionalAnalysis()}</div>}
      </section>}
      {experience === 'pro' && <section className={ui.professional} aria-label="Profi-Informationen"><div><p className={ui.eyebrow}>Profi-Ansicht</p><h3>Modelle & Datenherkunft</h3></div><p>Die Linien zeigen verfügbare Tageswerte. Ersatzwerte ohne MID-Punktprognose sind als Ensemble-Mittel gekennzeichnet. P10–P90 beschreibt vorhandene Ensemblewerte und ist keine Trefferwahrscheinlichkeit der Punktprognose.</p></section>}
    </>}
    <footer className={ui.source}>{source}</footer>
  </section>;
}

export {ExperienceSettings} from './ExperienceSettings';
