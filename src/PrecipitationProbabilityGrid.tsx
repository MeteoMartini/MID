import type {Day,EnsembleDay,PrecipitationProbabilityWindow} from './weather';
import css from './PrecipitationProbabilityGrid.module.css';

const probability=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100;
export function probabilityGridWindows(windows?:PrecipitationProbabilityWindow[]){
 return [0,6,12,18].map(start=>{
  const rows=(Array.isArray(windows)?windows:[]).filter(row=>row&&typeof row==='object'&&row.startHour===start);
  const row=rows.length===1&&rows[0].endHour===start+6&&Number.isInteger(rows[0].memberCount)&&rows[0].memberCount>=2?rows[0]:undefined;
  const p=row&&probability(row.probability)?row.probability:null;
  return {start,p,significant:row&&p!==null&&probability(row.probabilitySignificant)&&row.probabilitySignificant<=p?row.probabilitySignificant:null,members:row?.memberCount};
 });
}
type Props={day:Pick<Day,'probability'|'probabilityAvailable'|'probabilitySignificant'|'probabilityWindows'|'probabilitySource'|'probabilityMemberCount'>;estimated?:boolean};
/** Missing quality is unknown provenance, never an implicit native-member claim. */
export function ensembleProbabilityGridProps(row:Pick<EnsembleDay,'precipitationProbability'|'precipitationProbabilitySignificant'|'precipitationProbabilityWindows'|'precipitationProbabilityQuality'|'memberCount'>):Props{
 return {estimated:row.precipitationProbabilityQuality==='estimated-spread',day:{probability:row.precipitationProbability,probabilitySignificant:row.precipitationProbabilitySignificant,probabilityWindows:row.precipitationProbabilityWindows,probabilitySource:row.precipitationProbabilityQuality==='native-members'?'ensemble-members-dwd':undefined,probabilityMemberCount:row.memberCount}};
}
/** Native event probabilities are never reconstructed by adding/maxing window probabilities. */
export function PrecipitationProbabilityGrid({day,estimated=false}:Props){
 const native=day.probabilitySource==='ensemble-members-dwd'&&!estimated;
 const hourly=day.probabilitySource==='hourly-max-fallback'&&!estimated;
 const known=day.probabilityAvailable!==false&&probability(day.probability),daily=known?day.probability:null;
 const significant=daily!==null&&probability(day.probabilitySignificant)&&day.probabilitySignificant<=daily?day.probabilitySignificant:null;
 const label=(value:number|null)=>value===null?'–':(estimated?'≈ ':'')+Math.round(value)+' %';
 return <figure className={css.grid} aria-label="Niederschlagswahrscheinlichkeit nach Zeitfenster" data-mid-probability-grid={native?'native':estimated?'estimated':hourly?'hourly-fallback':'unqualified'}>
  <figcaption><strong>Niederschlagswahrscheinlichkeit</strong><small>{native?'MID-Ensemble':estimated?'Geschätzte Modellverteilung':hourly?'Max. Stundenwahrscheinlichkeit':'Modellwert · Zeitbezug offen'}</small></figcaption>
  <div className={css.daily}><span>{native||estimated?'Gesamter Tag · 00–24 h':hourly?'Stundenmaximum':'Vorhandener Modellwert'}</span><b>{native||estimated?'>0,2 mm ':''}{label(daily)}</b>{(native||estimated)&&<span>&gt;5 mm <b>{label(significant)}</b></span>}</div>
  {native&&<div className={css.tableScroll} role="region" tabIndex={0} aria-label="Zeitfenster der Niederschlagswahrscheinlichkeit"><table><caption className={css.srOnly}>Wahrscheinlichkeit einer Überschreitung der jeweiligen Menge je Zeitfenster. Fehlende Werte sind keine Null.</caption><thead><tr><th scope="col">Menge</th>{[0,6,12,18].map(start=><th key={start} scope="col">{String(start).padStart(2,'0')}–{String(start+6).padStart(2,'0')}<small>Uhr</small></th>)}</tr></thead><tbody>{(['p','significant'] as const).map(field=><tr key={field}><th scope="row">{field==='p'?'>0,2 mm':'>5 mm'}</th>{probabilityGridWindows(day.probabilityWindows).map(row=><td key={row.start}><span className={field==='significant'?css.heavy:css.bar} aria-hidden="true"><i style={{width:(row[field]??0)+'%'}}/></span><b>{label(row[field])}</b></td>)}</tr>)}</tbody></table></div>}
  <small className={css.note}>Wahrscheinlichkeit ist keine Mengen- oder Zeitanteilsprognose.</small>
  <details><summary>Datenbasis</summary><p>{native?'MID-Auswertung von Ensemble-Mitgliedern nach Mengenschwellen; keine amtliche DWD-Vorhersage.':estimated?'Aus Mittel und Streuung geschätzt; keine native Memberzählung.':hourly?'Höchste verfügbare Stundenwahrscheinlichkeit; keine Tages- oder 6-Stunden-Ereigniswahrscheinlichkeit.':'Herkunft und Zeitraumbezug sind nicht belegt; daraus werden keine Tages- oder 6-Stunden-Ereigniswahrscheinlichkeiten abgeleitet.'}{native&&Number.isInteger(day.probabilityMemberCount)&&Number(day.probabilityMemberCount)>=2?' Tagesbasis: '+day.probabilityMemberCount+' Mitglieder.':''}</p>{native&&<p>{probabilityGridWindows(day.probabilityWindows).map(row=>`${String(row.start).padStart(2,'0')}–${String(row.start+6).padStart(2,'0')} Uhr: ${row.members??'keine'} Mitglieder`).join(' · ')}</p>}</details>
 </figure>;
}
