import {useEffect, useId, useMemo, useRef, useState, type ReactNode} from 'react';
import {ChevronDown, Droplets, Sun, Thermometer, Wind} from 'lucide-react';
import type {Day, EnsembleDay, Hour, WindUnit} from '../weather';
import {WeatherPictogram} from '../WeatherPictogram';
import {HorizonSignalChart} from '../HorizonSignalChart';
import {DailyPrecipitationValue} from '../DailyPrecipitationValue';
import {ForecastAmountValue} from '../ForecastAmountValue';
import {parameterTemperatureTone} from '../temperatureTone';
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
  expandedDate?: string | null; onExpandedDateChange?: (date: string | null) => void;
  temperatureColors?: boolean;
  renderDayDetail?: (date: string) => ReactNode;
  renderDaySupplement?: (date: string) => ReactNode;
  renderDayWind?: (date: string) => ReactNode;
  renderProfessionalAnalysis?: () => ReactNode;
};
const parameters = [
  {id: 'temperature', label: 'Temperatur', icon: Thermometer},
  {id: 'precipitation', label: 'Niederschlag', icon: Droplets},
  {id: 'wind', label: 'Wind & Böen', icon: Wind},
  {id: 'sunshine', label: 'Sonne', icon: Sun},
] as const;

/** One renderer for both horizons and experiences. The parent owns canonical data and navigation. */
export function ForecastWorkspace({forecastContext, days, ensemble, hours, unit, horizon, onHorizonChange, experience = 'premium', summary, source, loading, error, contextKey = '', onSelectDay, showHorizonSwitch = true, expandedDate, onExpandedDateChange, temperatureColors = false, renderDayDetail, renderDaySupplement, renderDayWind, renderProfessionalAnalysis}: Props) {
  const [parameter, setParameter] = useState<ForecastParameter>('temperature');
  const [localExpanded, setLocalExpanded] = useState<string | null>(null);
  const expanded = expandedDate === undefined ? localExpanded : expandedDate;
  const setExpanded = (date: string | null) => {if (expandedDate === undefined) setLocalExpanded(date); onExpandedDateChange?.(date);};
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const pendingFocus = useRef<string | null>(null);
  const previousContext = useRef(contextKey);
  const id = useId();
  const rows = useMemo(() => forecastRows(days, ensemble, hours, horizon, unit, forecastContext), [days, ensemble, hours, horizon, unit, forecastContext]);
  const chart = useMemo(() => forecastSeries(rows, parameter, unit, temperatureColors), [rows, parameter, unit, temperatureColors]);
  const active = parameters.find(item => item.id === parameter)!;
  const precipitationValue = (row: (typeof rows)[number], compact = true) => <><DailyPrecipitationValue date={row.date} location={forecastContext?.location} timeZone={forecastContext?.timeZone ?? 'UTC'} point={row.amount} evidence={row.ensemble?.precipitationRange} now={forecastContext?.now} compact={compact}/>{typeof row.day.snowfall === 'number' && Number.isFinite(row.day.snowfall) && row.day.snowfall > 0 && <> · ❄ <ForecastAmountValue value={row.day.snowfall} parameter="snowfall"/></>}</>;
  const toggleDay = (date: string) => {onSelectDay?.(date); setExpanded(expanded === date ? null : date);};
  useEffect(() => {
    if (previousContext.current === contextKey) return;
    previousContext.current = contextKey;
    setExpanded(null); setAnalysisOpen(false); pendingFocus.current = null;
  }, [contextKey]);
  useEffect(() => {setAnalysisOpen(false);}, [experience]);
  useEffect(() => {if (expanded && !rows.some(row => row.date === expanded)) setExpanded(null);}, [rows, expanded]);
  useEffect(() => {
    if (!expanded || pendingFocus.current !== expanded) return;
    pendingFocus.current = null;
    document.getElementById(id + expanded)?.focus();
  }, [expanded, id]);
  return <section className={ui.workspace} aria-labelledby={id + '-title'} data-mid-recoding-forecast="true">
    <header className={ui.workspaceHead}>
      <div><p className={ui.eyebrow}>Wetterverlauf</p><h2 id={id + '-title'}>Die nächsten {horizon} Tage</h2></div>
      {showHorizonSwitch && <div className={ui.segmented} role="group" aria-label="Prognosezeitraum">
        {([7, 14] as const).map(value => <button key={value} type="button" aria-pressed={horizon === value} onClick={() => onHorizonChange(value)}>{value} Tage</button>)}
      </div>}
    </header>
    {summary && <p className={ui.lead}>{summary}</p>}
    {loading && <p className={ui.status} role="status">Verfügbare Prognose wird gezeigt. Weitere Daten werden geladen.</p>}
    {error && <p className={ui.status} role="status">Zusatzdaten nicht verfügbar: {error}</p>}
    {!rows.length ? <p role="status">{loading ? 'Prognose wird geladen …' : 'Keine Prognosedaten verfügbar.'}</p> : <>
      <div className={ui.parameters} role="group" aria-label="Diagrammparameter">
        {parameters.map(item => <button key={item.id} type="button" aria-pressed={item.id === parameter} onClick={() => setParameter(item.id)}><item.icon size={17} aria-hidden="true"/>{item.label}</button>)}
      </div>
      {parameter === 'temperature' && <p className={ui.eyebrow}>{temperatureColors ? 'ECMWF-Temperaturfarben' : 'Tmin blau · Tmax rot'}</p>}
      <div className={ui.chart} role="region" aria-label={active.label + ' im Zeitverlauf'}>
        <HorizonSignalChart series={chart.series} unit={chart.unit} bars={chart.bars} connectDaily={!chart.bars} zero={parameter !== 'temperature'} label={`${horizon} Tage ${active.label}. Fehlende Werte bleiben Lücken; Spannen nur aus vorhandenen Ensembles.`} formatValue={parameter === 'sunshine' ? undefined : value => parameter === 'precipitation' ? formatWeatherValue(value, 'precipitation') : formatWeatherValue(value, parameter === 'temperature' ? 'temperature' : 'windSpeed', 'overview')}/>
      </div>
      <div className={ui.dayList} aria-label="Tagesprognosen">
        {rows.map(row => {
          const open = expanded === row.date;
          return <div key={row.date} className={ui.dayEntry}>
            <button type="button" className={ui.day} onClick={() => toggleDay(row.date)} aria-expanded={open} aria-controls={open ? id + row.date : undefined}>
              <span className={ui.date}><strong>{forecastDate(row.date)}</strong><small>{row.character.label || 'Wetterlage offen'}</small></span>
              <span className={ui.symbol}>
                {Number.isFinite(row.character.code) ? <WeatherPictogram code={row.dayVisual.code} title={row.dayVisual.title} intensity={row.dayVisual.intensity} phenomenon={row.dayVisual.phenomenon} cloud={row.dayVisual.cloud} lowCloud={row.dayVisual.lowCloud} midCloud={row.dayVisual.midCloud} highCloud={row.dayVisual.highCloud} day size={34}/> : '–'}
                {row.nightVisual && <span className={ui.nightSymbol}><WeatherPictogram code={row.nightVisual.code} title={'Nacht: ' + row.nightVisual.title} intensity={row.nightVisual.intensity} phenomenon={row.nightVisual.phenomenon} cloud={row.nightVisual.cloud} lowCloud={row.nightVisual.lowCloud} midCloud={row.nightVisual.midCloud} highCloud={row.nightVisual.highCloud} day={false} size={22}/></span>}
              </span>
              <span className={ui.temperatures}><strong style={{color: parameterTemperatureTone(row.max ?? NaN, 'max', temperatureColors).textColor}}>{row.labels.max}</strong><small style={{color: parameterTemperatureTone(row.min ?? NaN, 'min', temperatureColors).textColor}}>{row.labels.min}</small></span>
              <span className={ui.rain}><strong>{precipitationValue(row)}</strong><small title={row.labels.probabilityDescription}>{row.labels.probability} Niederschlagsrisiko</small></span>
              <span className={ui.wind}>{renderDayWind ? renderDayWind(row.date) : <><strong>{row.labels.wind}</strong><small>Böen {row.labels.gust}</small></>}</span>
              <ChevronDown size={18} aria-hidden="true" className={open ? ui.rotated : undefined}/>
            </button>
            {renderDaySupplement && <div className={ui.supplement}>{renderDaySupplement(row.date)}</div>}
            {open && <div id={id + row.date} className={ui.dayDetail} tabIndex={-1}>
              <h3>{forecastDate(row.date, true)}</h3>
              <dl className={ui.metrics}>
                <div><dt>Niederschlagsmenge</dt><dd>{precipitationValue(row, false)}</dd></div>
                <div><dt>Niederschlagsrisiko</dt><dd>{row.labels.probability}</dd></div>
                <div><dt>Niederschlagsdauer</dt><dd>{row.labels.duration}</dd></div>
                <div><dt>Sonnenscheindauer</dt><dd>{row.labels.sunshine}</dd></div>
                <div><dt>Wind / Böen</dt><dd>{row.labels.wind} / {row.labels.gust}</dd></div>
              </dl>
              <details className={ui.disclosure}><summary>Datenbasis der Wahrscheinlichkeit</summary><p>{row.labels.probabilityDescription}</p></details>
              {renderDayDetail?.(row.date)}
            </div>}
          </div>;
        })}
      </div>
      <details className={ui.disclosure}><summary>Werte als Tabelle</summary>
        <div className={ui.tableScroll} role="region" aria-label="Tabellarische Prognosedaten" tabIndex={0}>
          <table><caption>Dieselben Tageswerte · {horizon} Tage</caption><thead><tr><th scope="col">Tag</th><th scope="col">Tief / Hoch</th><th scope="col">Niederschlag</th><th scope="col">Wahrscheinlichkeit</th><th scope="col">Wind / Böen</th><th scope="col">Sonne</th></tr></thead>
            <tbody>{rows.map(row => <tr key={row.date}><th scope="row"><button type="button" onClick={() => {onSelectDay?.(row.date); if (expanded === row.date) document.getElementById(id + row.date)?.focus(); else {pendingFocus.current = row.date; setExpanded(row.date);}}} aria-expanded={expanded === row.date}>{forecastDate(row.date)}</button></th><td>{row.labels.min} / {row.labels.max}</td><td>{precipitationValue(row)}</td><td title={row.labels.probabilityDescription}>{row.labels.probability}</td><td>{row.labels.wind} / {row.labels.gust}</td><td>{row.labels.sunshine}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
      {experience === 'pro' && <section className={ui.professional} aria-label="Profi-Informationen"><div><p className={ui.eyebrow}>Profi-Ansicht</p><h3>Modelle & Datenherkunft</h3></div><p>Die Linien zeigen die MID-Punktprognose. P10–P90 beschreibt vorhandene Ensemblewerte und ist keine Trefferwahrscheinlichkeit der Punktprognose.</p>
        {renderProfessionalAnalysis && <><button type="button" className={ui.action} aria-expanded={analysisOpen} onClick={() => setAnalysisOpen(value => !value)}>{analysisOpen ? 'Modellanalyse schließen' : 'Modellanalyse öffnen'}</button>{analysisOpen && renderProfessionalAnalysis()}</>}
      </section>}
    </>}
    <footer className={ui.source}>{source}</footer>
  </section>;
}

export {ExperienceSettings} from './ExperienceSettings';
