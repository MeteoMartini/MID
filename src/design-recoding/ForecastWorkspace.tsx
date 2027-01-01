import {PrecipitationProbabilityGrid} from '../PrecipitationProbabilityGrid';
import {useEffect, useId, useMemo, useRef, useState, type ReactNode} from 'react';
import {ChevronDown, Droplets, Snowflake, Sun, Wind} from 'lucide-react';
import {DailyPrecipitationValue} from '../DailyPrecipitationValue';
import {dwdWindWarningLevelKt} from '../dwdWarnings';
import {formatUvi} from '../format';
import {ecmwfTemperatureColor,parameterTemperatureTone} from '../temperatureTone';
import type {Day, EnsembleDay, Hour, WindUnit} from '../weather';
import {WeatherPictogram} from '../WeatherPictogram';
import {forecastDate, forecastRows, type Experience, type ForecastHorizon, type ForecastContext} from './forecastModel';
import ui from './DesignSystem.module.css';

type Props = {
  forecastContext?: ForecastContext;
  days: Day[]; ensemble: EnsembleDay[]; hours: Hour[]; unit: WindUnit;
  horizon: ForecastHorizon; onHorizonChange: (value: ForecastHorizon) => void;
  experience?: Experience; summary?: string; source: ReactNode;
  loading?: boolean; error?: string;
  contextKey?: string; onSelectDay?: (date: string) => void; showHorizonSwitch?: boolean;
  expandedDate?: string | null; onExpandedDateChange?: (date: string | null) => void;
  ecmwfTemperatureColors?: boolean; renderWindDirection?: (day: Day) => ReactNode; renderDayStrip?: (date: string) => ReactNode;
  renderDayDetail?: (date: string) => ReactNode;
  renderPrimaryChart?: () => ReactNode;
  renderProfessionalAnalysis?: () => ReactNode;
};
/** The list repeats the unit fourteen times; the table and the accessible name keep it. */
const degrees = (label: string) => label.replace(/\s*°C$/, '°');

/** One renderer for both horizons and experiences. The parent owns canonical data and navigation. */
export function ForecastWorkspace({forecastContext, days, ensemble, hours, unit, horizon, onHorizonChange, experience = 'premium', summary, source, loading, error, contextKey = '', onSelectDay, showHorizonSwitch = true, expandedDate, onExpandedDateChange, ecmwfTemperatureColors = false, renderWindDirection, renderDayStrip, renderDayDetail, renderPrimaryChart, renderProfessionalAnalysis}: Props) {
  const [localExpanded, setLocalExpanded] = useState<string | null>(null);
  const expanded = expandedDate === undefined ? localExpanded : expandedDate;
  const setExpanded = (next: string | null | ((current: string | null) => string | null)) => {const date = typeof next === 'function' ? next(expanded) : next; if (expandedDate === undefined) setLocalExpanded(date); onExpandedDateChange?.(date);};
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const pendingFocus = useRef<string | null>(null);
  const previousContext = useRef(contextKey);
  const id = useId();
  const rows = useMemo(() => forecastRows(days, ensemble, hours, horizon, unit, forecastContext), [days, ensemble, hours, horizon, unit, forecastContext]);
  const extrema = rows.flatMap(row => [row.min, row.max]).filter((value): value is number => value !== null);
  const low = extrema.length ? Math.min(...extrema) : 0, span = extrema.length ? Math.max(1, Math.max(...extrema) - low) : 1;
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
    {renderPrimaryChart && <section className={ui.primaryChart} data-mid-primary-forecast={horizon === 7 ? 'hourly' : 'ensemble'} aria-label={horizon === 7 ? '7-Tage-Stundenverlauf' : 'Ensemble-Übersicht'}>{renderPrimaryChart()}</section>}
    {!rows.length ? <p role="status">{loading ? 'Prognose wird geladen …' : 'Keine Prognosedaten verfügbar.'}</p> : <>
      <div className={ui.listHeading}><h3>Tag für Tag</h3><span>Antippen für Details</span></div>
      <div className={ui.dayList} aria-label="Tagesprognosen">
        {rows.map(row => {
          const open = expanded === row.date, [weekday, dayMonth] = forecastDate(row.date).split(', ');
          return <div key={row.date} className={ui.dayEntry}>
            <button type="button" data-mid-forecast-day-row="true" className={ui.day} onClick={() => toggleDay(row.date)} aria-expanded={open} aria-controls={open ? id + row.date : undefined}>
              <strong className={ui.date}><span>{weekday}</span> <span>{dayMonth}</span></strong>
              <span className={ui.meta}>
                <span className={ui.note}><span data-mid-forecast-weather="true">{row.character.label || 'Wetterlage offen'}</span>{row.snowfall!==null&&row.snowfall>0&&<span><Snowflake size={12} aria-hidden="true"/>Neuschnee {row.labels.snowfall}</span>}{experience==='pro'&&<span><Sun size={12} aria-hidden="true"/>{row.labels.sunshine}</span>}{row.day.weatherSourceId==='ensemble-fallback'&&<span data-mid-forecast-basis="ensemble">Ensemble-Mittel</span>}</span>
                <span className={ui.wind} data-wind-level={row.gust===null?undefined:dwdWindWarningLevelKt(row.gust)}><strong>{renderWindDirection?.(row.day)??<Wind size={14} aria-hidden="true"/>}{row.labels.wind}</strong><small>Böen {row.labels.gust}</small></span>
              </span>
              <span className={ui.symbol}>{Number.isFinite(row.character.code) ? <WeatherPictogram {...row.dayVisual} code={row.dayVisual.code} title={row.dayVisual.title} day size={34}/> : '–'}{row.nightVisual.available&&<span className={ui.night}><WeatherPictogram {...row.nightVisual} day={false} size={19} compact/></span>}</span>
              <span className={ui.temperatures} aria-label={`Tiefstwert ${row.labels.min}, Höchstwert ${row.labels.max}`}><small data-mid-forecast-temperature="min" style={{color:parameterTemperatureTone(row.min??NaN,'min',ecmwfTemperatureColors).textColor}}>{degrees(row.labels.min)}</small><span className={ui.temperatureTrack} aria-hidden="true">{row.min!==null&&row.max!==null&&row.min<=row.max&&<i style={{left:`${(row.min-low)/span*100}%`,width:`${Math.max(2,(row.max-row.min)/span*100)}%`,...(ecmwfTemperatureColors?{background:`linear-gradient(90deg,${ecmwfTemperatureColor(row.min)},${ecmwfTemperatureColor(row.max)})`}:{})}}/>}</span><strong data-mid-forecast-temperature="max" style={{color:parameterTemperatureTone(row.max??NaN,'max',ecmwfTemperatureColors).textColor}}>{degrees(row.labels.max)}</strong></span>
              <span className={ui.rain}><span className={ui.rainValue}><Droplets size={14} aria-hidden="true"/><DailyPrecipitationValue date={row.date} timeZone={forecastContext?.timeZone??'UTC'} point={row.amount} evidence={row.ensemble?.precipitationRange} now={forecastContext?.now} compact/></span><small title={row.labels.probabilityDescription}>{row.labels.probability}<span className={ui.probabilityWord}> Wahrscheinlichkeit</span></small></span>
              <ChevronDown size={18} aria-hidden="true" className={open ? ui.rotated : undefined}/>
            </button>
            {renderDayStrip&&<div className={ui.skyStrip}>{renderDayStrip(row.date)}</div>}
            {open && <div id={id + row.date} data-mid-forecast-day-detail="true" className={ui.dayDetail} tabIndex={-1}>
              <h3>{forecastDate(row.date, true)}</h3>
              <dl className={ui.metrics}>
                <div><dt>Niederschlagsmenge</dt><dd><DailyPrecipitationValue date={row.date} timeZone={forecastContext?.timeZone??'UTC'} point={row.amount} evidence={row.ensemble?.precipitationRange} now={forecastContext?.now}/></dd></div>
                <div><dt>Niederschlagswahrscheinlichkeit</dt><dd>{row.labels.probability}</dd></div>
                <div><dt>Sonnenscheindauer</dt><dd>{row.labels.sunshine}</dd></div>
                <div><dt>Wind / Böen</dt><dd>{row.labels.wind} / {row.labels.gust}</dd></div>
                <div><dt>Neuschnee · Tagesmenge</dt><dd>{row.labels.snowfall}</dd></div>
                <div><dt>UV-Index · Tagesmaximum</dt><dd>{Number.isFinite(row.day.uvMax)?formatUvi(row.day.uvMax):'–'}</dd></div>
              </dl>
              <PrecipitationProbabilityGrid day={row.day}/>
              {renderDayDetail?.(row.date)}
            </div>}
          </div>;
        })}
      </div>
      <p className={ui.listNote}>Tagesmengen: Spanne aus Modellen (P10–P90) und MID-Punktprognose, seltener auch mehr. Ab Tag 8 nur Orientierung; Wind ab Tag 11 gröber gerundet.</p>
      <details className={ui.disclosure}><summary>Werte als Tabelle</summary>
        <div className={ui.tableScroll} role="region" aria-label="Tabellarische Prognosedaten" tabIndex={0}>
          <table><caption>Dieselben Tageswerte · {horizon} Tage</caption><thead><tr><th scope="col">Tag</th><th scope="col">Tief / Hoch</th><th scope="col">Niederschlag</th><th scope="col">Neuschnee</th><th scope="col">Wahrscheinlichkeit</th><th scope="col">Wind / Böen</th><th scope="col">Sonne</th></tr></thead>
            <tbody>{rows.map(row => <tr key={row.date}><th scope="row"><button type="button" onClick={() => {onSelectDay?.(row.date); if (expanded === row.date) document.getElementById(id + row.date)?.focus(); else {pendingFocus.current = row.date; setExpanded(row.date);}}} aria-expanded={expanded === row.date}>{forecastDate(row.date)}</button></th><td>{row.labels.min} / {row.labels.max}</td><td>{row.labels.amount}</td><td>{row.labels.snowfall}</td><td title={row.labels.probabilityDescription}>{row.labels.probability}</td><td>{row.labels.wind} / {row.labels.gust}</td><td>{row.labels.sunshine}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
      {renderProfessionalAnalysis && <section className={ui.professional} aria-label="Ergänzende Einordnung"><h3>Einordnung & Wetterphasen</h3>
        <button type="button" className={ui.action} aria-expanded={analysisOpen} aria-controls={analysisOpen ? id + '-additional-charts' : undefined} onClick={() => setAnalysisOpen(value => !value)}>{analysisOpen ? 'Einordnung schließen' : 'Einordnung öffnen'}</button>
        {analysisOpen && <div id={id + '-additional-charts'}>{renderProfessionalAnalysis()}</div>}
      </section>}
      {experience === 'pro' && <section className={ui.professional} aria-label="Profi-Informationen"><div><p className={ui.eyebrow}>Profi-Ansicht</p><h3>Modelle & Datenherkunft</h3></div><p>Die Linien zeigen verfügbare Tageswerte. Ersatzwerte ohne MID-Punktprognose sind als Ensemble-Mittel gekennzeichnet. P10–P90 beschreibt vorhandene Ensemblewerte und ist keine Trefferwahrscheinlichkeit der Punktprognose.</p></section>}
    </>}
    <footer className={ui.source}>{source}</footer>
  </section>;
}

export {ExperienceSettings} from './ExperienceSettings';
