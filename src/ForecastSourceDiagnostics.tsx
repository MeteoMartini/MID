import type {ForecastFusionResult,ForecastFusionWeightContributor} from './forecastFusion';
import {weatherRegimeLabel,type ForecastVerificationReport,type WeatherRegime} from './forecastVerification';

type Props={fusion?:ForecastFusionResult|null;twinReport?:ForecastVerificationReport|null;date?:string;canonicalNowcast:boolean;twinActive?:boolean};

function factorText(row:ForecastFusionWeightContributor){
 const f=row.factors,parts=[`Horizont ×${f.horizonFactor.toFixed(2)}`,`Region ×${f.regionalFactor.toFixed(2)}`,`Lage ×${f.regimeFactor.toFixed(2)}`,`Frische ×${f.freshnessFactor.toFixed(2)}`];
 if(row.rapidUpdate)parts.push(`Rapid Cycle ×${f.rapidFactor.toFixed(2)}`);
 return parts.join(' · ');
}

function weightText(row:ForecastFusionWeightContributor){
 const all=[row.normalizedWeight,row.windWeight??row.normalizedWeight,row.gustWeight??row.normalizedWeight].map(Math.round);
 return all.every(value=>value===all[0])?`${all[0]} %`:`T ${all[0]} · Wind ${all[1]} · Böe ${all[2]} %`;
}
const CHANGED={temperature:'Temperatur',wind:'Wind',gust:'Böen'};

// Server regimes without a counterpart in the local learning labels.
const SERVER_REGIME:Record<string,string>={convection:'Gewitter',storm:'Sturm',winter:'Winterwetter',showers:'Schauer',precipitation:'Regenwetter','high-pressure':'Hochdruck',changeable:'wechselhaft'};
function regimeLabel(value:string){return SERVER_REGIME[value]??(weatherRegimeLabel(value as WeatherRegime)||value)}

/** Collapsed by default: detailed provenance without crowding the operative forecast. */
export function ForecastSourceDiagnostics({fusion,twinReport,date,canonicalNowcast,twinActive=false}:Props){
 const serverRows=fusion?.diagnostics?.weightingByDate??[],server=date?serverRows.find(row=>row.date===date):serverRows[0],localDate=date??server?.date,local=localDate?twinReport?.currentForecasts.find(row=>row.date===localDate):twinReport?.currentForecasts[0];
 if(!server&&!local)return null;
 return <details className="forecast-source-diagnostics">
  <summary><span style={{display:'inline-flex',alignItems:'center',minHeight:32}}>Quellen &amp; Gewichtung</span></summary>
  <div className="forecast-source-diagnostics-body">
   <p><b>Kanonischer Ablauf:</b> kohärentes Best-Match-Wetterbündel → Modellvergleich und gegebenenfalls MOSMIX → optional lokal geprüfte Temperaturkorrektur → qualifizierte Beobachtungen, Radar und Nowcast → die finale Stundenprognose und die 15-Minuten-Wetter- und Niederschlagsreihe.</p>
   {server&&<section><header><strong>{server.date.split('-').reverse().join('.')} · {regimeLabel(server.regime)} · +{server.horizonDays} Tag{server.horizonDays===1?'':'e'}</strong><small>{server.independentFamilies} Modellgruppen · Varianten einer Familie teilen genau ein Budget. Heuristische Vergleichsgewichte; keine Anteile an der gesamten Hauptprognose und kein Nachweis statistischer Unabhängigkeit.{server.changed?` An diesem Tag ${server.changed.length?`verändert der Vergleich: ${server.changed.map(field=>CHANGED[field]).join(', ')}`:'verändert der Vergleich keinen Wert'}.`:''}</small></header><div className="forecast-source-weight-list">{[...server.contributors].sort((a,b)=>b.normalizedWeight-a.normalizedWeight).map(row=><article key={`${server.date}:${row.id}`}><span><b>{row.label}</b>{row.rapidUpdate&&<em>{/ruc/i.test(row.id)?'RUC':'Rapid'}</em>}</span><strong>{weightText(row)}</strong><small>{factorText(row)} · Gruppe {row.independenceGroup}</small></article>)}</div></section>}
   {local&&<section><header><strong>Lokaler Lernvergleich · Diagnosegewichte</strong><small>{local.ready?`${regimeLabel(local.regime)} · +${local.horizon} h · ${local.confidence==='high'?'hohe':local.confidence==='medium'?'mittlere':'vorläufige'} Datengrundlage`:local.reason}</small></header><p>{twinActive?'Lokale Temperaturkorrektur in der Hauptprognose aktiv.':'Lernvergleich ohne aktive Nachkorrektur der Hauptprognose.'} Die angezeigten Lerngewichte sind Diagnosewerte; sie ersetzen das operative Wetterbündel nicht.</p>{local.weights.length?<div className="forecast-source-weight-list local">{local.weights.slice(0,6).map(row=><article key={`${local.date}:${row.id}`}><span><b>{row.label}</b></span><strong>{Math.round(row.weight)} %</strong><small>{row.days} Vergleichstage · gemeinsame Gruppenobergrenze {Math.round(row.maxWeight)} % · Gruppe {row.independenceGroup}</small></article>)}</div>:<small>Noch keine berechenbaren lokalen Lerngewichte; Best Match bleibt Kontroll- und Hauptpfad.</small>}</section>}
   <small className="forecast-source-contract">{canonicalNowcast?'In der finalen Stundenreihe wurde mindestens eine qualifizierte Beobachtungs-, Radar- oder Konvektionskorrektur angewandt.':'Lokale und kurzfristige Korrekturen hängen von den verfügbaren qualifizierten Daten ab; aus ihrer Nichtanwendung folgt kein fehlender Korrekturbedarf.'} Niederschlagsmenge, -art, Wahrscheinlichkeit, Wettercode, Bewölkung und Sonnenschein werden nicht aus widersprüchlichen Einzelmodellen zusammengesetzt.</small>
  </div>
 </details>;
}
