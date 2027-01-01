/** Explicit visual fixture. Never imported by the application or used as live weather. */
import React, {useState, type CSSProperties} from 'react';
import {createRoot} from 'react-dom/client';
import {Settings2, Moon, Sun} from 'lucide-react';
import type {Day, EnsembleDay} from '../../src/weather';
import {WeatherPictogram} from '../../src/WeatherPictogram';
import {ForecastWorkspace, ExperienceSettings} from '../../src/design-recoding/ForecastWorkspace';
import type {Experience, ForecastHorizon} from '../../src/design-recoding/forecastModel';
import ui from '../../src/design-recoding/DesignSystem.module.css';
import lightLogo from '../../public/mid-logo-light-horizontal.png';
import darkLogo from '../../public/mid-logo-dark-horizontal.png';
import foundationText from '../../src/styles-src/00-foundation.css?raw';

// Read only the canonical parameter tokens as data. Do not load any historical
// layout selectors and do not define a competing meteorological palette.
const foundationSheet = new CSSStyleSheet();
foundationSheet.replaceSync(foundationText);
function parameterTokens(theme: 'light' | 'dark'): CSSProperties {
  const tokens: Record<string, string> = {};
  for (const selector of theme === 'light' ? [':root', ':root[data-theme=light]'] : [':root']) {
    for (const rule of foundationSheet.cssRules) {
      if (!(rule instanceof CSSStyleRule) || !rule.selectorText.split(',').map(value => value.trim().replace(/\[data-theme=(['"])light\1\]/g, '[data-theme=light]')).includes(selector)) continue;
      for (let index = 0; index < rule.style.length; index++) {
        const property = rule.style.item(index);
        if (property.startsWith('--param-')) tokens[property] = rule.style.getPropertyValue(property).trim();
      }
    }
  }
  return tokens as CSSProperties;
}

const values = [8, 7, 5, 6, 9, 10, 8, 6, 4, 3, 5, 6, 7, 8];
const days: Day[] = values.map((max, index) => ({
  date: new Date(Date.UTC(2026, 11, 20 + index)).toISOString().slice(0, 10),
  code: [2, 3, 61, 61, 2, 1, 3][index % 7], max, min: max - 5,
  precipitation: index === 8 ? NaN : [0, .2, 8.6, 4.2, 0, 0, 1.1][index % 7],
  probability: index === 8 ? NaN : [15, 40, 85, 70, 20, 10, 55][index % 7],
  sunshineDuration: [3, 1, 0, 1, 4, 6, 2][index % 7] * 3600,
  wind: 7 + index % 4, gust: 14 + index % 7, direction: 230, uvMax: 1,
}));
// ForecastWorkspace accepts real Day/EnsembleDay values; this fixture intentionally has
// no ensemble values. A preview must not invent scientific quantiles or model runs.
const ensemble: EnsembleDay[] = [];
function Preview() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [experience, setExperience] = useState<Experience>('premium');
  const [settings, setSettings] = useState(false);
  const [horizon, setHorizon] = useState<ForecastHorizon>(7);
  return <main className={ui.scope} data-theme={theme} style={parameterTokens(theme)}>
    <p className={ui.previewLabel}>Designvorschau · synthetische Beispieldaten · keine aktuelle Wettervorhersage</p>
    <div className={ui.shell}>
      <header className={ui.top}><img className={ui.brand} src={theme === 'light' ? lightLogo : darkLogo} alt="MID"/><div className={ui.topTools}>
        <button type="button" aria-label={theme === 'light' ? 'Dunkle Ansicht' : 'Helle Ansicht'} onClick={() => setTheme(value => value === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button>
        <button type="button" aria-expanded={settings} onClick={() => setSettings(value => !value)}><Settings2 size={18} aria-hidden="true"/> Einstellungen</button>
      </div></header>
      <section className={ui.location}><div><p className={ui.eyebrow}>Nordrhein-Westfalen · Beispielort</p><h1>Niederkassel-Rheidt</h1><p>Sonntag, 20. Dezember</p></div><div className={ui.notice}><strong>Warnstatus separat</strong><p>Im Produkt erscheinen hier geprüfte amtliche Warnungen und gekennzeichnete MID-Hinweise.</p></div></section>
      {settings && <ExperienceSettings value={experience} onChange={setExperience}/>}
      <section className={ui.current} aria-label="Aktuelles Wetter im Designbeispiel"><div className={ui.currentMain}><WeatherPictogram code={2} day size={80} title="Wolkig"/><div><p className={ui.eyebrow}>Aktuell · Designbeispiel</p><div className={ui.currentValue}>8°</div><p>Wolkig · gefühlt 5 °C</p></div></div><dl className={ui.metrics}>
        <div><dt>Niederschlag</dt><dd>0 mm/h</dd></div><div><dt>Wind / Böen</dt><dd>7 / 14 kt</dd></div><div><dt>Luftfeuchte</dt><dd>72 %</dd></div><div><dt>Luftdruck</dt><dd>1014 hPa</dd></div>
      </dl></section>
      <ForecastWorkspace days={days} ensemble={ensemble} hours={[]} unit="kn" horizon={horizon} onHorizonChange={setHorizon} experience={experience}
        summary="Zum Wochenbeginn wechselhaft. Zur Wochenmitte freundlicher."
        source="Designbeispiel · keine Modelllauf- oder Aktualitätsbehauptung. Fehlende Angaben bleiben als – erkennbar."
        renderDayDetail={date => <p>Hier wird in der App das vorhandene kanonische Stundenprofil für {date} eingebunden. Die Vorschau erzeugt dafür keine erfundenen Stundenwerte.</p>}
        renderProfessionalAnalysis={() => <p>Keine Modelldaten in dieser Vorschau. Die Produktintegration übernimmt das bestehende Ensemble-, Quellen- und Modelllaufmodul.</p>}/>
    </div>
  </main>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><Preview/></React.StrictMode>);
