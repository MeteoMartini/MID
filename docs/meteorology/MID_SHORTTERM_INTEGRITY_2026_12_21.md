# ShortTerm – NoData und native Schneemengen

## Leit-Integration auf tatsächlicher Stable .650

LC2612.4 übernimmt die vier ursprünglichen Donorpfade aus
`08e3929fc1473fafa727860a542146e0cbca2efa` selektiv auf
`c621d3121839f0bdb4a4e3c8f3b10b91e5c46f92`, Tree
`aedcf16ca5c2c4981e194fb51fe1e2b3eca1861f`. Der unveränderte Fachkern des Donors wird durch eine enge Radar-PoP-Erhaltung ergänzt: Bereits bekannte Radarevidenz bleibt bei fehlender Modell-PoP sichtbar. Drei zusätzliche echte Builderfälle schützen diese Grenze und fehlende Radarcoverage. Die Baseline registriert den neuen Pflichttest in beiden aktiven Inventaren. Zwei überholte Textguards behalten die ursprünglichen Cloud-/Intervallprüfungen hinter der neuen Feldzulassung. Release-Target/Notizen bilden das kleine .651-Paket.
Die folgenden .648-Identitäten und lokalen Ergebnisse sind historische
Donorevidenz, keine neue native .650/.651-Abnahme. Vollständige aktuelle
Draft-/Source-/Produktionsgates müssen am integrierten Head nachgewiesen werden.

P1-Teilpaket für #1147 / Meteorologie1.17, 21.12.2026. Basis promovierte .648
`a289e2e0c6e4335bb7e5005fc40af9225b458995`, Tree
`3ec26193ff7fb3f157528e59984055b1b2d27ca9`. Main separat
`6e4f302faa1b72a4b18b33bce1e81b8c86209871`, Tree
`45e6bf904d43e60125349ff5597977495ec80c9a`. Data-Main
`b802f605d45a1bc8bc43e89c83025b433f999e41`, Tree
`fdb4215e1bc0012df96d80bcc4f969a26a9d2332`; keine Data-Aktivierung.

## Änderung und Abnahme

Der bestehende öffentliche Kurzfrist-Builder prüft Akkumulationsfelder vor der
Arithmetik strikt numerisch, endlich, nichtnegativ und unter Beachtung vorhandener
Verfügbarkeitsmasken. Die öffentliche Ausgabe erhält Missing als NaN statt der
durch die bestehende Reconciliation erzeugten Nullplatzhalter. Komponenten und
Wahrscheinlichkeit bleiben unabhängig; fehlende Wahrscheinlichkeit darf eine
bekannte Menge nicht durch die Nullwahrscheinlichkeitsregel unterdrücken. Der
Wettertext bezeichnet eine fehlende Gesamtmenge als unvollständig.

Die Komponentenskalierung verwendet das dimensionslose Verhältnis aus neuer
Gesamtwassermenge zu ursprünglicher Gesamtwassermenge. Sie addiert keine
Neuschnee-cm zu Regen-/Schauer-mm. Bei fehlender positiver Wasserbasis bleibt der
Skalierungsfaktor1; daraus wird insbesondere keine Schneemenge aus Wasser-mm
erfunden. Der bisherige temperaturbasierte mm-als-cm-Fallback entfällt. Unbekannte
Komponenten bleiben unbekannt. Das ist Datenintegrität, keine neue Kalibrierung.
Radar-/Ankergewichte, Zeiten, Codeschwellen und die gemeinsame zentrale
Reconciliation werden nicht geändert. Ein fehlender Modellbetrag erhält in
diesem begrenzten Paket auch durch einen Radarblend keine neue Mengenautorität.

Prüfbarer Sollvertrag: Missing bleibt Missing; gültige Null bleibt Null; gültige
Menge und unbekannte Wahrscheinlichkeit bleiben unabhängig; native2cm bleiben
2cm bei1mm Wasser; bekannte Schnee-cm bleiben bei unbekanntem Wasser verfügbar;
Eingaben unverändert. Kein zweiter Forecast-Owner, Fetch, CSS, Dependency,
Versionsreservierung, Workflow, Autoritätswechsel oder neuer Release-Train.

## Nachweise und Grenzen

- Ursprüngliche zwölf echte Builderdiagnosen auf Stable: zehn verletzte Verträge,
  zwei erfüllte Kontrollen. Dieselben zwölf Fälle auf der Korrektur: zwölf erfüllt.
- Neuer Pflichtregressionstest `node scripts/test-shortterm-precipitation-integrity.mjs`:
  34 reale Builderfälle PASS. Derselbe Test auf unveränderter Stable scheitert
  bereits an Missing undefined; keine nachgebaute Ersatzfunktion.
- Beide TypeScript-Projekte PASS. Originale Intervall-, Vorwärtsslot-, Schnee-/
  WMO-/Kurzfrist-/Piktogrammregressionen PASS.
- Bestehende echte ShortTerm→ForecastCockpit-SSR:199/199 PASS. React meldet
  dabei Arrays in SVG-title-Kindern; kein falscher Browser-/Accessibility-PASS.
- Vollständige Vitest-/Source-/Originalprovider-/Browser-/Geräte-/Widget-/
  VoiceOver-/Produktionsgates fehlen. Die vorherige lokale Vitest-Installation
  fehlt; hier kein vermeintlicher vollständiger Unit-PASS.

Die zusätzlichen nicht zum Fixentwurf verwendeten Integritätsfälle prüfen unter
anderem spätere Stunden, bekannte40/200mm, fehlendes Wasser bei bekanntem Schnee
und komponentenspezifische Masken. Synthetische Softwareprüfung ist keine
unabhängige meteorologische Prognoseverifikation. MAE/CRPS/Skill, Stichproben auf
Live-Ereignissen und regionale Forecastgüte: n/a. Bestehende Traceunterdrückung und
250mm-Grenze im allgemeinen Assimilationshelper sind nicht durch diesen Fix
qualifiziert; ein erster zusätzlicher0,001mm-Sollfall scheiterte an dieser
vorbestehenden Tracepolitik. Er wurde aus der Integritätsabnahme herausgenommen,
nicht durch Lockern einer bestehenden Pflichtprüfung grün gemacht; getrennt
fachlich zu prüfen. Das Paket behauptet keine allgemeine Extrem-/Spurgüte.

Normativ: MID_PRECIPITATION_INTERVAL_CONTRACT.md,
MID_PRECIP_PICTOGRAM_SNOW_DEPTH_CONTRACT.md,
MID_FORECAST_CONSISTENCY_CONTRACT.md. Keine neue Dichte-, WMO- oder
Unsicherheitsannahme. Rücknahme durch Gegenrelease/selektiven Revert des Pakets
über die geschützte bestehende Kette, niemals direkt auf Main/Stable.

## Integration

Ref-freier Fachdonor im bestehenden R3-/Meteorologieschwerpunkt. Der gelesene
R3–R11-Vorbereitungshead `d364b263858ac6ec9c7c0207677b1a7afaea32f6`
ändert ShortTermForecast.tsx nicht; vor Übernahme erneut prüfen. Kein Patch in
Inventar-Recovery1286. Leit-Work übernimmt nach erneuter aktueller Stableprüfung
selektiv die vier Pfade und führt vollständige Pflichtgates bis zur Promotion.
Implementiert und lokal teilqualifiziert ist nicht gemergt oder veröffentlicht.
