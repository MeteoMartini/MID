import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [app,styleSource,styles,pkgRaw,baselineRaw]=await Promise.all([
 read('src/App.tsx'),
 read('src/styles-src/30-modern.css'),
 read('src/styles.css'),
 read('package.json'),
 read('MID_BASELINE.json')
]);

// Der Kopf trennt aktuelle und anstehende Hinweise; Inhalte öffnen standardmäßig (C20).
for(const token of [
 "const[closed,setClosed]=useState<Set<string>>(()=>new Set()),[expanded,setExpanded]=useState(true)",
 'hazardCurrentItems(sortedData)',
 'summaryData=current.length?current:sortedData',
 'expanded={expanded} onToggle={()=>setExpanded(value=>!value)}',
 "return`Aktuell kein MID-Hinweis${future}`",
 'return`Aktuell: ${state}${future}`',
 "if(item.kind==='heat')return/^Extreme\\b/i.test(title)?'extrem':/^Starke\\b/i.test(title)?'stark':'erhöht'"
])assert.ok(app.includes(token),`Aktueller Warnzustandsvertrag fehlt: ${token}`);
assert.ok(!app.includes("'Nächstes Signal'"),'Die kompakte Warnkarte darf keinen zukünftigen Zustand als aktuellen Zustand ausgeben.');
assert.ok(!app.includes("<em>{data.length} {data.length===1?'Zeitfenster':'Zeitfenster'}</em>"),'Zeitfensteranzahl darf im geschlossenen Warnkopf nicht mehr erscheinen.');

// Inhalte sind standardmäßig offen und weiterhin manuell einklappbar.
for(const token of [
 '{expanded&&<div className={warningListClass}',
 'expanded={!closed.has(id)} onToggle={()=>toggleItem(id)}',
 'MID · PROGNOSEHINWEIS'
])assert.ok(app.includes(token),`Disclosure-/Detailvertrag fehlt: ${token}`);

assert.ok(!app.includes('Automatisch aus der kanonischen MID-Ortsprognose abgeleitet.'),'Entfernter Hilfstext darf nicht in die Warnkarte zurückkehren.');
assert.ok(!app.includes('Amtliche Warnungen bleiben autoritativ und werden separat gekennzeichnet.'),'Entfernter Warnkarten-Fußtext darf nicht zurückkehren.');

// Amtliche Stufenfarben bleiben exklusiv bei amtlichen Karten; MID-Hinweise nutzen Parameterfarben.
const card=await read('src/design-recoding/WarningCard.tsx'),cardCss=await read('src/design-recoding/WarningCard.module.css');
for(const token of ["&[data-level='yellow']{--level:#e0b92e}","&[data-level='orange']{--level:#ef8d32}","&[data-level='red']{--level:#e74a4a}","&[data-level='purple']{--level:#a866df}","&[data-kind='wind']{--level:var(--param-wind)}","&[data-kind='heavyRain']",'border-left:4px solid var(--level)'])assert.ok(cardCss.includes(token),`Hybrid-Farbvertrag fehlt: ${token}`);
assert.ok(card.includes('data-level={official?level:undefined}'),'MID-Hinweise dürfen keine amtliche Warnstufe tragen.');
assert.ok(!/\.(official-alert|hazards)\b[^{]*\{[^}]*(--official-level|--mid-hazard-color)/.test(styles+styleSource),'Der frühere Warnkarten-Stil darf nicht parallel zurückkehren.');

// Amtliche CAP-Warnungen stehen im Hybrid-Zentrum zuerst und bleiben unverändert vollständig.
assert.ok(app.includes('function WarningCenter('), 'Gemeinsames Hybrid-Warnzentrum fehlt.');
assert.ok(app.includes('<MemoOfficialWarnings key={`official:${disclosureRevision}`} alerts={relevantOfficial}'), 'Amtliche Warnungen müssen im Hybrid-Zentrum zuerst erscheinen.');
assert.ok(app.includes('<MemoHazards key={`mid:${disclosureRevision}`} data={relevantAutomatic}'), 'MID-Hinweise müssen nach den amtlichen Warnungen folgen.');
for(const token of ['<p>{a.description}</p>','a.instruction&&<p className="instruction">'])assert.ok(app.includes(token),`Amtlicher Warninhalt fehlt: ${token}`);

const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),test='scripts/test-warning-current-summary-disclosure-09657.mjs';
assert.equal(pkg.version,baseline.releaseVersion,'Paket- und Baseline-Version müssen synchron sein.');
for(const key of ['requiredRegressionTests','regressionTests','requiredFiles'])assert.ok(baseline[key].includes(test),`${test} fehlt in ${key}.`);
console.log(`MID v${pkg.version}: aktueller Warnzustand, Warnstufenfarbe, Disclosure und amtliche Folgewarnungen geprüft.`);
