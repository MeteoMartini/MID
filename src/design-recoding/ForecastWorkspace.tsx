import {useEffect, useId, useMemo, useRef, useState, type ReactNode} from 'react';
import {ChevronDown, Droplets, Sun, Thermometer, Wind} from 'lucide-react';
import type {Day, EnsembleDay, Hour, WindUnit} from '../weather';
import {WeatherPictogram} from '../WeatherPictogram';
import {HorizonSignalChart} from '../HorizonSignalChart';
import {formatWeatherValue} from '../weatherValueFormat';
import {forecastDate, forecastRows, forecastSeries, type Experience, type ForecastHorizon, type ForecastParameter} from './forecastModel';
import ui from './DesignSystem.module.css';

type Props = {
  days: Day[]; ensemble: EnsembleDay[]; hours: Hour[]; unit: WindUnit;
  horizon: ForecastHorizon; onHorizonChange: (value: ForecastHorizon) => void;
  experience?: Experience; summary?: string; source: ReactNode;
  loading?: boolean; error?: string;
  renderDayDetail?: (date: string) => ReactNode;
  renderProfessionalAnalysis?: () => ReactNode;
};
const parameters = [
  {id: 'temperature', label: 'Temperatur', icon: Thermometer},
  {id: 'precipitation', label: 'Niederschlag', icon: Droplets},
  {id: 'wind', label: 'Wind & Böen', icon: Wind},
  {id: 'sunshine', label: 'Sonne', icon: Sun},
] as const;

/** One renderer for both horizons and experiences. The parent owns canonical data and navigation. */
export function ForecastWorkspace({days, ensemble, hours, unit, horizon, onHorizonChange, experience = 'premium', summary, source, loading, error, renderDayDetail, renderProfessionalAnalysis}: Props) {
  const [parameter, setParameter] = useState<ForecastParameter>('temperature');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const pendingFocus = useRef<string | null>(null);
  const id = useId();
  const rows = useMemo(() => forecastRows(days, ensemble, hours, horizon, unit), [days, ensemble, hours, horizon, unit]);
  const chart = useMemo(() => forecastSeries(rows, parameter, unit), [rows, parameter, unit]);
  const active = parameters.find(item => item.id === parameter)!;
  const toggleDay = (date: string) => setExpanded(current => current === date ? null : date);
  useEffect(() => {
    if (!expanded || pendingFocus.current !== expanded) return;
    pendingFocus.current = null;
    document.getElementById(id + expanded)?.focus();
  }, [expanded, id]);
  return <section className={ui.workspace} aria-labelledby={id + '-title'} data-mid-recoding-forecast="true">
    <header className={ui.workspaceHead}>
      <div><p className={ui.eyebrow}>Wetterverlauf</p><h2 id={id + '-title'}>Die nächsten {horizon} Tage</h2></div>
      <div className={ui.segmented} role="group" aria-label="Prognosezeitraum">
        {([7, 14] as const).map(value => <button key={value} type="button" aria-pressed={horizon === value} onClick={() => onHorizonChange(value)}>{value} Tage</button>)}
      </div>
    </header>
    {summary && <p className={ui.lead}>{summary}</p>}
    {loading && <p className={ui.status} role="status">Verfügbare Prognose wird gezeigt. Weitere Daten werden geladen.</p>}
    {error && <p className={ui.status} role="status">Zusatzdaten nicht verfügbar: {error}</p>}
    {!rows.length ? <p role="status">{loading ? 'Prognose wird geladen …' : 'Keine Prognosedaten verfügbar.'}</p> : <>
      <div className={ui.parameters} role="group" aria-label="Diagrammparameter">
        {parameters.map(item => <button key={item.id} type="button" aria-pressed={item.id === parameter} onClick={() => setParameter(item.id)}><item.icon size={17} aria-hidden="true"/>{item.label}</button>)}
      </div>
      <div className={ui.chart} role="region" aria-label={active.label + ' im Zeitverlauf'}>
        <HorizonSignalChart series={chart.series} unit={chart.unit} bars={chart.bars} connectDaily={!chart.bars} zero={parameter !== 'temperature'} label={`${horizon} Tage ${active.label}. Fehlende Werte bleiben Lücken; Spannen nur aus vorhandenen Ensembles.`} formatValue={value => parameter === 'precipitation' ? formatWeatherValue(value, 'precipitation') : formatWeatherValue(value, parameter === 'temperature' ? 'temperature' : 'windSpeed', 'overview')}/>
      </div>
      <div className={ui.dayList} aria-label="Tagesprognosen">
        {rows.map(row => {
          const open = expanded === row.date;
          return <div key={row.date} className={ui.dayEntry}>
            <button type="button" className={ui.day} onClick={() => toggleDay(row.date)} aria-expanded={open} aria-controls={open ? id + row.date : undefined}>
              <span className={ui.date}><strong>{forecastDate(row.date)}</strong><small>{row.character.label || 'Wetterlage offen'}</small></span>
              <span className={ui.symbol}>{Number.isFinite(row.character.code) ? <WeatherPictogram code={row.character.code} title={row.character.label} day size={34}/> : '–'}</span>
              <span className={ui.temperatures}><strong style={row.max === null ? {color: 'var(--text)'} : undefined}>{row.labels.max}</strong><small style={row.min === null ? {color: 'var(--text)'} : undefined}>{row.labels.min}</small></span>
              <span className={ui.rain}><strong>{row.labels.amount}</strong><small title={row.labels.probabilityDescription}>{row.labels.probability} Niederschlagsrisiko</small></span>
              <span className={ui.wind}><strong>{row.labels.wind}</strong><small>Böen {row.labels.gust}</small></span>
              <ChevronDown size={18} aria-hidden="true" className={open ? ui.rotated : undefined}/>
            </button>
            {open && <div id={id + row.date} className={ui.dayDetail} tabIndex={-1}>
              <h3>{forecastDate(row.date, true)}</h3>
              <dl className={ui.metrics}>
                <div><dt>Niederschlagsmenge</dt><dd>{row.labels.amount}</dd></div>
                <div><dt>Niederschlagswahrscheinlichkeit</dt><dd>{row.labels.probability}</dd></div>
                <div><dt>Sonnenscheindauer</dt><dd>{row.labels.sunshine}</dd></div>
                <div><dt>Wind / Böen</dt><dd>{row.labels.wind} / {row.labels.gust}</dd></div>
              </dl>
              <p>{row.labels.probabilityDescription}</p>
              {renderDayDetail?.(row.date)}
            </div>}
          </div>;
        })}
      </div>
      <details className={ui.disclosure}><summary>Werte als Tabelle</summary>
        <div className={ui.tableScroll} role="region" aria-label="Tabellarische Prognosedaten" tabIndex={0}>
          <table><caption>Dieselben Tageswerte · {horizon} Tage</caption><thead><tr><th scope="col">Tag</th><th scope="col">Tief / Hoch</th><th scope="col">Niederschlag</th><th scope="col">Wahrscheinlichkeit</th><th scope="col">Wind / Böen</th><th scope="col">Sonne</th></tr></thead>
            <tbody>{rows.map(row => <tr key={row.date}><th scope="row"><button type="button" onClick={() => {if (expanded === row.date) document.getElementById(id + row.date)?.focus(); else {pendingFocus.current = row.date; setExpanded(row.date);}}} aria-expanded={expanded === row.date}>{forecastDate(row.date)}</button></th><td>{row.labels.min} / {row.labels.max}</td><td>{row.labels.amount}</td><td title={row.labels.probabilityDescription}>{row.labels.probability}</td><td>{row.labels.wind} / {row.labels.gust}</td><td>{row.labels.sunshine}</td></tr>)}</tbody>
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

export function ExperienceSettings({value, onChange}: {value: Experience; onChange: (next: Experience) => void}) {
  const name = useId();
  return <fieldset className={ui.experience}><legend>Ansicht</legend><p>Premium ist die Standardansicht. Profi ergänzt fachliche Informationen.</p>
    <div className={ui.experienceOptions}>{([{id: 'premium', title: 'Premium', text: 'Wetter auf einen Blick'}, {id: 'pro', title: 'Profi-Ansicht', text: 'Mehr Parameter und Modellanalysen'}] as const).map(item => <label key={item.id}><input type="radio" name={name} value={item.id} checked={value === item.id} onChange={() => onChange(item.id)}/><span><strong>{item.title}</strong><small>{item.text}</small></span></label>)}</div>
  </fieldset>;
}
