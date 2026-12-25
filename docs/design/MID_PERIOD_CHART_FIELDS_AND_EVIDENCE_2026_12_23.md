# Periodendiagramm, Eingabefelder und Nachweisbausteine

Stand 23.12.2026. Folgepaket zu #1326, darauf gestapelt. Keine Fachlogik, Schwellen, Warnkriterien, Datenautoritäten, Workflows, Budgets oder CI-Planer geändert.

## R7: ein Zeichner für Wochen und Monate

`PeriodChart` ersetzt fünf getrennte Zeichner: absolute Wochenwerte (Temperatur und Einzelgröße), Saison-Anomalien, SEAS5-Mitglieder und Modellvergleich.

- **Datenlücken:** Die Wochenkurven verbanden bisher die Nachbarwerte über eine fehlende Woche hinweg. Jede Lücke beendet jetzt Linie und Band. Fehlende Zeiträume heißen „keine Daten“, nie 0.
- **Touch und Tastatur:** Jeder Zeitraum ist antippbar und zeigt Mittel, P25–P75, P10–P90, Klimamittel und Einzelmodelle. Saisonwerte gab es zuvor nur beim Überfahren mit der Maus.
- **Farben:** Das Multi-Modell-Mittel ist neutral, damit es keiner Modellfarbe gleicht. Punkte behalten die Anomaliefarbe.
- **Legende:** Sie zeigt nur, was gezeichnet ist.

Wertebereiche, Einheiten, Quantile und Gewichtung sind unverändert. Das Jahresdiagramm im Klima zeigt zwölf Monatsnormalen mit Niederschlagsbalken und bleibt eigenständig. Die Wochenabweichungen nutzen weiter den Zeichner der 7/14-Tage-Ansicht.

## R9: ein Eingabefeld, eine Ortssuche

`Field`, `FieldGrid` und `PlaceField` gelten für Reise und Event. Felder sind 44 px hoch und haben 16 px Schrift, damit iOS nicht hineinzoomt. Die zuvor doppelt vorhandene Ortssuche gibt es nur noch einmal.

## R10: ein Nachweisbaustein

`EvidenceSection`, `EvidenceFacts` und `EvidenceValues` ersetzen elf Kastenarten der Prognosegüte. Die Einordnungen zu Brier-Score und Kontrollvergleich waren nur als Tooltip erreichbar und lassen sich jetzt aufklappen.

## Abbau

- 283 ersetzte CSS-Regeln (rund 27 KB) entfernt. `horizonInstruments.css` folgt jetzt der gemeinsamen Schriftskala und wird mitgeprüft.
- Vier veraltete Browserprüfungen, die in keiner CI liefen und an der früheren Seitenaufteilung scheiterten, sind durch `scripts/verify-period-charts-browser.mjs` ersetzt.
- `test-subseasonal-unused-parameter-09778` entfällt: Die Funktion gibt es nicht mehr, ungenutzte Parameter meldet der Compiler.

## Offen

- **R8:** gemeinsame Profilbausteine für Berg, Wasser und Lüftung.
- **R9:** Ergebnis- und Übersichtsansichten von Reise und Event.
- **R11:** Exportbausteine.
- Reste in R0, R1, R4 und R5.
- Nicht geprüft: echte Geräte, VoiceOver, WidgetKit, native Builds.
