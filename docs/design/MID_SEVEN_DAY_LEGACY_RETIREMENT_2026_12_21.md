# R2 – ungenutzte 7d-Ansicht entfernen

Basis: promovierte MID .653 7e0f83f095fe2aabe783b0ada399bb6197a1c7ef / Tree1ca452fd73793cf1d67d85a338bfb49b77d2ef35. Bestehender Design-Draft #1300 am gesicherten f27ceaafd7b02cbb9840c9f50fb96ff765195d90 / Tree813b4b3eea6763a4866d4eed9ce2f91e141edddb. Native Draft50816751489/1 einschließlich Unit/Coverage und gezielterRegression vollständigSUCCESS. Die eigentliche R4-/Skybar-Veröffentlichung bleibt offen; P0#1301 ist der einzige aktive Source-Train. Diese Bereinigung bleibt im vorhandenen Designfokus.

## Reichbarkeit und Entfernung

SevenDayDesignModes.tsx hatte keinen Produktimport mehr. Seine einzige CSS-Datei midDesignWeSeven.css wurde ausschließlich von dieser toten Komponente geladen. Alle verbliebenen Importe waren Testfixtures; die Laufzeit verwendet seit .648 ForecastWorkspace. Entfernt:13617B TSX/118Zeilen und20662B CSS/214Zeilen. Keine Änderung des tatsächlich ausgelieferten Wetterrenderers oder meteorologischer Werte. Keine Start-/Renderbeschleunigung behauptet: diese Dateien waren bereits außerhalb des Produktbundles.

Das erforderliche Dateiinventar ersetzt genau diese zwei toten Produktionspfade durch ForecastWorkspace.tsx und DesignSystem.module.css. Sämtliche Pflichtregressionen bleiben eingetragen. Die Dormant-Ausnahmeliste entfernt nur die jetzt gelöschte Datei; sie würde ein erneutes unbenutztes Einführen erkennen. Historische Commits/Dokumente unverändert.

## Übertragene Prüfzwecke

| Alter Zweck | Aktuelle Prüfung |
|---|---|
| TSX/CSS-Syntax | tatsächlich verwendete ForecastWorkspace-/DesignSystem-Dateien |
| Stunden-/Skybar-/Ensemblewissenschaft | reale SevenDayBand-Montage mit ursprünglichen Detail- und Kurvenpfaden |
| Tageskarten, Missing, Tagesdetails | sieben tatsächliche Tagescontrols, ein explizit geöffneter Tag, NoData statt NaN/0 |
| A/B/C-Schalter | überflüssige alte Modusannahmen entfernt; tatsächliche optionale fünf Diagramme und aktuelle Tabelle sowie44px/Fokus/Responsive geprüft |
| Regen/PoP/Sonne Missing vs0 | forecastRows/forecastSeries, Originalpunktwerte unverändert |
| ECMWF-/Kontrastfarben | echte ForecastWorkspace-Diagrammsegmente und Tmin/Tmax-Text in beiden Farbeinstellungen |
| Quantile/Windeinheiten | reale Population, geordnete Quantile, fehlende Bounds und genau einmalige Umrechnung |

Die sieben vorhandenen Unit-Prüfgruppen bleiben im bisherigen registrierten Testfile und prüfen den aktuellen Renderer. Keine zweite Wetterlogik und kein test-only Wiederaufbau des alten Renderers. Niederschlags- und Temperaturkontrast-Browserfixtures verwenden für die bisherigen 7d-Fälle jetzt denselben ForecastWorkspace. Tabellenfälle öffnen die tatsächliche native Tabelle; vorhandene 14d-/Widget-/Klima-/Originalkurvenfälle bleiben erhalten. Kein Testfall, Grenzwert oder Browserprofil entfernt. Signer-/Sicherheits-/Quellenprüfungen der ursprünglichen .414-Regressionsdatei bleiben unverändert.

## Abnahme

- Beide TypeScript-Projekte PASS.
- Gesamte Unit-Suite1667PASS/5bedingteSKIP,131DateienPASS/3SKIP.
- Baseline-Funktionsvertrag, .414-Fach-/Quellenvertrag und vollständige Produktions-Reichbarkeitsprüfung PASS.
- Niederschlags-Browserverifier80/80ProfilePASS:4Breiten320/390/844/1440,Light/Dark,100%/200%Text, aktuelle7d-Liste/Tabelle, erhaltene14d-/Widgetfälle. Quelle synthetisch, kein Live-Daten-Gütenachweis.
- Temperatur-/Regen-/Böen-Kontrast60/60ProfilePASS,1174sichtbareTextläufe,Mindestkontrast5,296:1. Standard/ECMWF,Light/Dark,320/1440,originaleTestwerte−45…55°C; tatsächlicheneueListe/Tabelle,Originalkurve,Widget undKlima erhalten. ChromiumHeadless141.0.7390.37,Playwright1.56.1.
- Regulärer lokaler ProduktionsbuildPASS;13/13unveränderteBudgetsPASS,153Assets,Initial-CSS1759144/1760000B,Initial-JS2375385/2400000B,Gesamtgzip7107963B. Keine Netto-Laufzeiteinsparung behauptet. Temporäre Build-/Versionsausgaben zurückgenommen; ausschließlich geprüfte Quelländerungen übertragen.
- Frische Nativeabnahme des neuen kombinierten Heads bleibt erforderlich; ältere Native-PASS bleiben historisch.

## Folge und Integration

Kein zusätzlicher PR, keine Queue/Ready-/Publisher-/Workflow-/Budgetänderung. Nach tatsächlicher P0-Promotion neue Stable-Ancestry und Target requalifizieren, frische kombinierte Draft-/Source-/Produktionsgates über die bestehende Leit-Integration. Donoren erst nach Stable-Transfer schließen. R2 wird schlanker; dies schließt weder R4 noch R0/R1/R3/R5/R6–R11 vollständig ab. Physische Geräte/VoiceOver/WidgetKit ungeprüft.
