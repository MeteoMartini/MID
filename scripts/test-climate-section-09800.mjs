import fs from 'node:fs';
const app=fs.readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const modules=fs.readFileSync(new URL('../src/dashboardModules.ts',import.meta.url),'utf8');
const panel=fs.readFileSync(new URL('../src/ClimatePanel.tsx',import.meta.url),'utf8');
const travel=fs.readFileSync(new URL('../src/travelPlanner.ts',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../src/styles-src/30-modern.css',import.meta.url),'utf8');
const checks=[
 ['Modul ist standardmäßig geschlossen',app.includes('id="climate"')&&app.includes('title="Klima"')&&app.includes('defaultOpen={false}')],
 ['Modul ist konfigurierbar',modules.includes("|'climate'")&&modules.includes("id:'climate'")],
 ['Abruf erfolgt erst beim Mount/Öffnen',panel.includes('if(!active)return')&&panel.includes('fetchTravelClimatology(location,false')],
 ['Jahresübergreifende Auswahl vorhanden',panel.includes('(start-1+index)%12+1')&&panel.includes("['Winter',12,2]")],
 ['Kernparameter vollständig',['<dt>Tmax</dt>','<dt>Tmittel</dt>','<dt>Tmin</dt>','Niederschlag</h3>','Bewölkung</strong>'].every(token=>panel.includes(token))&&panel.includes('Windrose')],
 ['Werteoverlay vorhanden',panel.includes('className={styles.values} role="status"')&&panel.includes('Monat antippen für Werte')],
 ['Bedeckungsanteile vorhanden',panel.includes('CLOUD_CLASSES')&&panel.includes('Anteil der Tage je Bedeckungsgrad')],
 ['Windrose zählt echte Tage 1991–2020 nach Geschwindigkeitsklassen',panel.includes("mode==='gust'?GUST_BINS:WIND_BINS")&&panel.includes('selectClimateDayFrequencies(data?.dayFrequencies,months)')&&panel.includes('Häufigkeit der Tage 1991–2020 nach vorherrschender Windrichtung')&&panel.includes('% der Tage aus dieser Richtung')&&panel.includes('keine stündliche Häufigkeitsverteilung')&&panel.includes('nicht nach der tatsächlichen Böenrichtung')],
 ['Ein Tagesabruf mit Windrichtung',travel.includes("'wind_direction_10m_dominant'")&&travel.includes("'wind_speed_10m_mean'")&&travel.includes('circularMean')],
 ['Responsive Layout vorhanden',css.includes('@media(max-width:620px)')&&css.includes('orientation:landscape')&&css.includes('.climate-panel')]
];
for(const[label,ok]of checks){if(!ok)throw new Error(`Klima-Regression fehlgeschlagen: ${label}`);console.log(`✓ ${label}`)}
