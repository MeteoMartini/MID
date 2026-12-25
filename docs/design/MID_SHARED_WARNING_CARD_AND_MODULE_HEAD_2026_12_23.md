# Gemeinsame Warnkarte, Modulkopf und Bereichsreiter

Stand 23.12.2026. Folgepaket zu #1325, darauf gestapelt. Keine Fachlogik, Schwellen, Warnkriterien, Datenautoritäten, Workflows, Budgets oder CI-Planer geändert.

## Umfang

- **R6, `WarningCard`/`WarningSection`:** Amtliche Warnungen und MID-Hinweise nutzen denselben Aufbau, bleiben aber getrennte Abschnitte mit ausgeschriebener Herkunft. Nur amtliche Karten tragen eine Warnstufe. MID-Hinweise behalten die Farbe ihres Wetterparameters und haben eine gestrichelte Kante.
- **Quellenstörung:** Der Status sagt jetzt ausdrücklich, dass eine Störung keine Entwarnung ist.
- **Ereignis-Zeitleiste:** Sie erscheint erst ab zwei Ereignissen. Bei einem einzelnen Ereignis wiederholte sie nur die Karte.
- **R7–R10, `ModuleHead`:** Ein Kopf für 46 Tage, Saison, Wochenentwicklung, Klima, Lüftung, Reise, Event und Prognosegüte. Wiederholte Bereichstitel und die Zwischenköpfe der Langfristansicht entfallen; die Quellenangaben stehen im Kopf.
- **R9, `ModuleTabs`:** Eine Reiterleiste für Reise und Event.
- **R8:** Temperaturen im Bergwetter nutzen den vorhandenen lesbaren Textton. Werte und Skala sind unverändert.
- **Tippflächen:** Trefferfläche der Info-Symbole, Extremwetter-Einstieg, -Reiter und -Kartensteuerung 44 px.

## Style-Eigentümer

`src/design-recoding/WarningCard.module.css` und `ModuleHead.module.css` sind die einzigen Eigentümer. 367 frühere Regeln (rund 41 KB) sind aus der Kaskade entfernt. `tests/unit/shared-module-parts.test.ts` verhindert ihre Rückkehr.

## Angepasste Regressionen

Rund 30 Prüfungen schrieben früheres Markup, Klassennamen oder 36/40-px-Maße fest. Sie prüfen jetzt den neuen Vertrag. Erhalten bleiben: amtlicher Originaltext und Handlungsanweisung, Stufenfarben nur bei amtlichen Karten, Zeitfenster und Schwerpunkt, niedrigere Stufe, Windrichtung im Text, Quellenstörung, Datenabrufzeit und Quellen.

## Offen

Periodendiagramm, Eingabefelder und Nachweisbausteine liefert das Folgepaket `MID_PERIOD_CHART_FIELDS_AND_EVIDENCE_2026_12_23.md`. Dort steht auch der aktuelle Restumfang. Echte Geräte, VoiceOver, WidgetKit und native Builds sind nicht geprüft.
