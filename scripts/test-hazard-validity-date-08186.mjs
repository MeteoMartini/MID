import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import assert from 'node:assert/strict';

const [app,pkg,baseline]=await Promise.all([
  readAppFeatureSources(),
  readFile(new URL('../package.json',import.meta.url),'utf8'),
  readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];
const need=(label,text,token)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};

for(const token of [
  "dateKey=(value:number)=>localDateInZone(displayTimeZone(timezone),value)",
  "tomorrow=addForecastDays(today,1)",
  "startDate===tomorrow?`Morgen, ${date(start)} · `",
  "`${date(start)} · `",
  "const localSuffix=localTimeDisambiguationSuffix(),suffix=localSuffix?` ${localSuffix}`:''",
  "Uhr${suffix}"
])need('Datumsdarstellung',app,token);
need('Package-Test',pkg,'test:hazard-validity-date');
need('Baseline-Test',baseline,'scripts/test-hazard-validity-date-08186.mjs');

const match=app.match(/function hazardValidityLabel\([\s\S]*?\n}\n(?=function )/);
if(!match)failures.push('hazardValidityLabel konnte nicht extrahiert werden.');
else{
  const source=match[0].replace(/validFrom:string\|undefined/g,'validFrom').replace(/validTo:string\|undefined/g,'validTo').replace(/timezone\?:string/g,'timezone').replace(/value:number/g,'value');
  let mode='local';
  const displayTimeZone=zone=>mode==='zulu'?'UTC':zone||'UTC';
  const formatInZone=(value,timeZone,options)=>new Intl.DateTimeFormat('de-DE',{...options,timeZone:displayTimeZone(timeZone)}).format(new Date(value));
  const localTimeDisambiguationSuffix=()=>mode==='zulu'?'':'LT';
  const calendarSource=await readFile(new URL('../src/forecastPeriods.ts',import.meta.url),'utf8');
  const {addForecastDays}=await import('data:text/javascript,'+encodeURIComponent(stripTypeScriptTypes(calendarSource)));
  const localDateSource=app.match(/function localDateInZone[^\n]+/);
  assert.ok(localDateSource,'Canonical local date helper must exist');
  const localDateInZone=new Function(stripTypeScriptTypes(localDateSource[0])+';return localDateInZone;')();
  const label=new Function('formatInZone','localTimeDisambiguationSuffix','localDateInZone','displayTimeZone','addForecastDays',`${source};return hazardValidityLabel;`)(formatInZone,localTimeDisambiguationSuffix,localDateInZone,displayTimeZone,addForecastDays);
  const daySource=app.match(/function hazardDayKey[^\n]+\nfunction hazardDayHeading[^\n]+/);
  assert.ok(daySource,'Actual hazard heading must be tested with shared calendar semantics');
  const ClockDate=class extends Date{constructor(...args){if(args.length)super(...args);else super(Date.now())}};
  const heading=new Function('formatInZone','localDateInZone','displayTimeZone','addForecastDays','Date',stripTypeScriptTypes(daySource[0])+';return hazardDayHeading;')(formatInZone,localDateInZone,displayTimeZone,addForecastDays,ClockDate);
  const originalNow=Date.now;
  try{
    Date.now=()=>Date.parse('2026-07-29T12:00:00Z');
    const tomorrow=label('2026-07-30T06:00:00Z','2026-07-30T10:00:00Z','Europe/Berlin');
    const later=label('2026-07-31T06:00:00Z','2026-07-31T10:00:00Z','Europe/Berlin');
    const today=label('2026-07-29T15:00:00Z','2026-07-29T18:00:00Z','Europe/Berlin');
    const overnight=label('2026-07-29T20:00:00Z','2026-07-30T02:00:00Z','Europe/Berlin');
    if(tomorrow!=='Morgen, 30.07. · 08:00–12:00 Uhr LT')failures.push(`Morgen-Darstellung falsch: ${tomorrow}`);
    if(later!=='31.07. · 08:00–12:00 Uhr LT')failures.push(`Späteres Datum falsch: ${later}`);
    if(today!=='17:00–20:00 Uhr LT')failures.push(`Heutige kompakte Darstellung falsch: ${today}`);
    if(overnight!=='29.07., 22:00 – 30.07., 04:00 Uhr LT')failures.push(`Datumswechsel falsch: ${overnight}`);
    // Exact calendar labels at DST transitions, including the two original 24h counterexamples.
    const cases=[
      ['Europe/Berlin','2026-03-28T22:30:00Z','2026-03-29T10:00:00Z','2026-03-29T11:00:00Z','29.03.'],
      ['Europe/Berlin','2026-10-24T22:30:00Z','2026-10-26T10:00:00Z','2026-10-26T11:00:00Z','26.10.'],
      ['America/New_York','2026-03-08T04:30:00Z','2026-03-08T16:00:00Z','2026-03-08T17:00:00Z','08.03.'],
      ['America/New_York','2026-11-01T04:30:00Z','2026-11-02T16:00:00Z','2026-11-02T17:00:00Z','02.11.'],
      ['Australia/Lord_Howe','2026-10-03T13:00:00Z','2026-10-04T01:00:00Z','2026-10-04T02:00:00Z','04.10.'],
      ['Europe/Berlin','2028-02-28T22:30:00Z','2028-02-29T10:00:00Z','2028-02-29T11:00:00Z','29.02.'],
      ['Asia/Kathmandu','2026-12-31T17:45:00Z','2027-01-01T05:00:00Z','2027-01-01T06:00:00Z','01.01.'],
      ['UTC','2026-03-28T23:30:00Z','2026-03-29T10:00:00Z','2026-03-29T11:00:00Z','29.03.']
    ];
    for(const [zone,now,start,end,date] of cases){
      Date.now=()=>Date.parse(now);mode='local';
      assert.equal(heading(start,zone),`Morgen · ${date}`,zone+' heading');
      const interval=label(start,end,zone);
      assert.ok(interval.startsWith(`Morgen, ${date} · `),zone+' validity: '+interval);
      assert.ok(interval.includes(formatInZone(Date.parse(start),zone,{hour:'2-digit',minute:'2-digit'}))&&interval.includes(formatInZone(Date.parse(end),zone,{hour:'2-digit',minute:'2-digit'})),zone+' unchanged clocks');
      assert.equal(heading(now,zone).split(' · ')[0],'Heute');
    }
    Date.now=()=>Date.parse('2026-03-28T23:30:00Z');mode='zulu';
    assert.equal(heading('2026-03-29T10:00:00Z','Europe/Berlin'),'Morgen · 29.03.');
    assert.equal(label('2026-03-29T10:00:00Z','2026-03-29T11:00:00Z','Europe/Berlin'),'Morgen, 29.03. · 10:00–11:00 Uhr');
    Date.now=()=>Date.parse('2026-03-29T01:30:00Z');mode='local';
    assert.equal(label('2026-03-29T00:30:00Z','2026-03-29T02:30:00Z','Europe/Berlin'),'jetzt–04:30 Uhr LT');
    assert.equal(heading(undefined,'Europe/Berlin'),'Weitere Zeitfenster');
    assert.equal(label(undefined,undefined,'Europe/Berlin'),'');
    assert.equal(label('2026-03-29T12:00:00Z','2026-03-29T11:00:00Z','Europe/Berlin'),'');
  }finally{Date.now=originalNow}
}

if(failures.length){console.error('Warnzeit-Datumsprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Warnzeit-Datum geprüft: Warnungen ab morgen tragen Datum; heutige Warnungen bleiben kompakt, Datumswechsel vollständig.');

