# MID-Karten 1.36 – Extremwetter: Datenlücken und positive Signale eindeutig darstellen

## Anlass und begrenzter Scope

Fortsetzung des vorhandenen Extremwetter-Drafts #1173 und des Fachbacklogs #422. Der frühere Neun-Dateien-Donor `792a600c8f24e7ce4ec051c673d10e93ebaa161f` erhält seine Herkunft. Dieses Folgepaket ergänzt einen fachlichen Statusfehler und die bisher fehlende tatsächliche React-/MapLibre-Abnahme. Overview/Schnee #1043, Fluggebietskarten und die überlappenden Umfeld-/Core-Donoren #937/#889 bleiben eigenständige vorhandene Owner.

Im Ausgangsstand stellte `assessExtremeOutlookPeriod` kurzfristige Daten immer als auswertbar dar, auch bei `assessedCells=0`. Vollständig fehlende oder ungültige Wahrscheinlichkeitsfelder konnten dadurch als fehlendes Gefahrensignal mit grünem Haken erscheinen. Die angezeigte Metadatenabdeckung hatte zusätzlich einen unbelegten 100%-Default.

Ein zweiter tatsächlich ausgeführter Gegenfall zeigte 25 vollständige Regenfelder `[80,70,0,0]` mit zwei gerenderten Konturen, aber ohne separate `hazards`-Zusammenfassung. Der alte Status zählte null Signale. Beide Gegenbeispiele sind durch fehlgeschlagene Prüfungen vor der jeweiligen Korrektur dokumentiert.

## Verbindliche Bedeutung

- Ein vollständiges I1–I4-Überschreitungsfeld besitzt genau vier eigene, primitive endliche Zahlen in 0–100 und ist nicht zunehmend. Echte `[0,0,0,0]` bleiben Daten. Löcher, geerbte Werte, falsche Typen und physikalisch widersprüchliche Folgen beweisen keine vollständige Abdeckung.
- Kurzfristige Verfügbarkeit besteht bei wenigstens einem gültigen vollständigen Feld oder einem gültigen Altsignal, das die bestehende Darstellungsschwelle erreicht. Fehlende neue Feldmetadaten dürfen ein bestehendes sichtbares Altsignal nicht verstecken.
- `visibleCount` zählt Zellen, nicht die Anzahl einzelner Gefahren: höchstens einmal je Zelle, wenn ein gültiges Feld oder ein bekanntes gültiges Altsignal die unveränderte normale bzw. I4-Ausnahmeschwelle erreicht. Ein seltenes I4 unter seiner Schwelle verdeckt kein sichtbares I2.
- Gesamtansicht: fünf bekannte Kurzfristgefahren, drei bekannte Langfristgefahren. Unbekannte Schlüssel erzeugen keinen Abdeckungsnachweis. Einzelauswahl bezieht sich auf die ausgewählte Gefahr.
- Die bestehende Langfrist-Zulassung ab 65 % bleibt erhalten. Zulassung und vollständige Abdeckung sind getrennt. Unbekannter oder widersprüchlicher Rasterumfang beweist keine vollständige Abdeckung; es wird keine neue Kurzfrist-Prozentschwelle eingeführt.
- Datenlücken werden auch bei vorhandenen positiven Signalen angezeigt. Ohne vollständige ausgewählte Abdeckung erscheint kein grüner Nullbefund. Positive Felder ohne benannte Region werden als vorhandene Modellsignale ausgewiesen.
- Fehlende/ungültige Prozentmetadaten erscheinen als „nicht verfügbar“; echte Zahlen einschließlich 0 bleiben erhalten.

Die Statusprüfung bleibt ein Rasterdurchlauf mit höchstens fünf Gefahren pro Zelle. Originalwerte, Gefahrenschwellen, Konturinterpolation, Warnpolygone, Worker, Datenabrufe und Renderer bleiben unverändert. Die anschließende Integrationskorrektur verhindert zusätzlich, dass fehlende Eingänge als numerische Null in die Konturvorbereitung gelangen oder Metadaten eine andere Gefahr beziehungsweise Stufe beschreiben. Die Anzeige nutzt vorhandene Styles und die bestehende Daten-/Zeitraum-/Gefahrauswahl-Memoisierung.

## Historische Rendererabnahme des erhaltenen #1173-Donors

Der isolierte Browser importiert die echten React-/MapLibre-/Canvas-Komponenten. Ein ausdrücklich synthetisches Feld mit 55 % außen und 80 % im Kern prüft die lokale Schraffur; es wird nicht als Wettervorhersage oder Original-DWD-Nachweis ausgegeben.

- Chromium 141.0.7390.37, React 19.3.1, MapLibre 6.20.0, WebGL2 über ANGLE/SwiftShader.
- 12/12 Profile: 320/390/834/1024/1440 px in Light/Dark bei DPR 1, zusätzlich 390/Dark und 834/Light bei DPR 2.
- Native GPU- und Canvas-Außenpixel sind geschraffiert, alle geprüften 80%-Kernpixel unverändert. Kein Anspruch auf allgemeine RGBA-Gleichheit zwischen den beiden Renderern.
- Quellenfehler lösen echten React-Fallback aus. Vier eigene native Paintdeckkräfte werden null; fremde Quellen-Recovery heilt den betroffenen Fehler nicht. Erst eigene vollständige Reloadfolge gibt frei.
- Nach vollständiger Wiederherstellung sind 901.728 native Framebufferpixel bytegleich zum ursprünglichen nativen Bild: null Abweichungen.
- Ein zusätzlicher Resizefall 390→834→390 bei tatsächlich unsichtbarer Hatch-Ebene erhält passende Canvas-/Mapflächen, Zentrum und Zoom. Anschließende native Recovery bestanden.
- Keine externen Browserrequests, Page- oder Consolefehler in den finalen Rendererläufen.

Diese 12 Rendererprofile und der zusätzliche Recovery-/Resizefall gehören ausschließlich zur historischen `.604`-Donorabnahme. Der frühere Handoff verwies für den Übergang zu `.605` auf unveränderte Quell- und Dependency-Hashes; dieser Abschnitt enthielt jedoch kein vollständiges Hashmanifest. Daraus wird hier weder eine eigenständige `.605`-Rendererabnahme noch ein `.606`-Nachweis abgeleitet. Die unten beschriebene Panelprüfung auf `.605` bleibt eine getrennte tatsächliche Prüfung. Für `.606` gelten die anschließend ausdrücklich an Head, Tree und Originalruns gebundenen Nachweise.

Frühe fehlgeschlagene Harnessannahmen bleiben als Historie erhalten: MapLibre kann durch eigene Opazitäts- und Viewportänderungen echte Source-Reloadfolgen auslösen. Die finalen Prüfungen kontrollieren deshalb den tatsächlichen Ereignisablauf und halten für den Resizefall einen realen Layerfehler offen; keine Produktinvariante wurde gelockert.

## Präzise gebundene .606-Abnahme vor dem zweiten Integrationsreview

Die folgende Abnahme wurde tatsächlich am Quellhead **`132a6fbaf06ba6044cbe513e7edf63b4ba0c5b03`**, Tree **`dee952da1e85f0923127a313af69cc468fb5b5d8`**, auf Main/Stable `.605` **`a5d9d4606a8ee954ce418fd4ba75f737d088ad2e`** ausgeführt. Sie ersetzt für diesen Head jeden bloßen Übertragungsanspruch aus der älteren Donorhistorie.

- [Draft-Browser 49041797541/1](https://github.com/MeteoMartini/MID/actions/runs/49041797541), Originaljob [150849723546](https://github.com/MeteoMartini/MID/actions/runs/49041797541/job/150849723546): zwölf Profile erfolgreich, einschließlich tatsächlicher Quellenfehler-/Recovery-/Missing-/Overflowprüfung.
- [Source 49046160833/1](https://github.com/MeteoMartini/MID/actions/runs/49046160833), Browserjob [150863951989](https://github.com/MeteoMartini/MID/actions/runs/49046160833/job/150863951989): erneute echte Polygonpixelprüfung erfolgreich am 13.12.2026 um 00:34:53 UTC. Der vollständige Source endete um 00:46:07 UTC mit 15 erfolgreichen Jobs und einem vorgesehenen RUC-Scope-Skip; die drei Original-DWD-Läufe wurden im getrennten Datenjob geprüft.
- [A/B 49041797634/1](https://github.com/MeteoMartini/MID/actions/runs/49041797634): 25 erfolgreiche Jobs, 2.212 tatsächliche Ausführungen. A/B-Diagnostik, Browserprüfung und Produktionsfreigabe bleiben verschiedene Nachweise.

Die zehn folgenden Git-Blob-IDs gehören ausdrücklich zum genannten **132a-Head**, nicht zum historischen `.604`-Arbeitsstand:

| Quellpfad | Git-Blob an 132a |
| --- | --- |
| `src/ExtremeOutlookAreaOverlay.tsx` | `8f0c9a76735f8a760d886835436eb738d32944b7` |
| `src/extremeOutlookAreaCanvas.ts` | `7d97a0e770271a895b3482ff45a122e5cc10a17f` |
| `src/extremeOutlookRenderHealth.ts` | `a6dfab068490f2f0c42ef9a27933fb4feea95c68` |
| `src/extremeOutlookModelledAreas.ts` | `ab4fc5ce1649314e6e96d36a865c94345479faa2` |
| `src/extremeWeatherOutlook.ts` | `38420629dcf9c3576e8dfef03eaa5fca5bb62d37` |
| `src/extremeOutlookAssessment.ts` | `52dcad49d43cf33754dac49e90f4906d6935e66b` |
| `src/ExtremeWeatherOutlookPanel.tsx` | `d07f1955e40aaa13a08d0af77770aea44ced28d8` |
| `tests/visual/extreme-outlook-qa.tsx` | `5ba14954817bc3abfc69e6ce2d313ec8e683c405` |
| `scripts/verify-extreme-outlook-pixels-browser-0985309.mjs` | `44e078e9d6e7f4f8e3a960dd9dbf7ae57381d45b` |
| `scripts/test-extreme-outlook-browser-contract-0985309.mjs` | `097e71c5933ff5a75c549045acfa2f8dfb83816f` |

Am 13.12.2026 um 00:43:10 UTC trafen elf neue Reviewbefunde zu 132a ein. Der darauf folgende [Publisher 49047439623/1](https://github.com/MeteoMartini/MID/actions/runs/49047439623) hielt korrekt vor Merge. Deshalb belegt der erfolgreiche Source ausdrücklich **keine Promotion**. Änderungen nach 132a, insbesondere an Signalresolver, Missing-Evidenz und Kartenmetadaten, müssen am neuen vollständigen Head erneut nativ qualifiziert werden. Diese Tabelle überträgt weder alte Quellhashes noch bestandene Runs auf spätere Reparaturen. Die jeweils neuen Originalruns und deren Head/Tree werden im kanonischen PR #1179 und seinem Leit-Handoff gebunden; so entsteht keine zirkuläre Selbstattestierung durch einen weiteren Dokumentationscommit.

## Regressionen, Review und Oberfläche

Der bestehende Pflichtfall `scripts/test-extreme-outlook-modelled-areas-096618.mjs` enthält nun die Missing-/Null-/Teilabdeckungs-, Sparse-/Typ-/Monotonie-, Known-Hazard-, Legacy-/Feldpositiv- und Rasterumfang-Gegenproben. Alte 75%-gegen-50%-Langfristfälle bleiben erhalten. App- und Node-TypeScript sowie der bestehende Original-EPS-Mitglieder-Fixture-Test wurden am finalen Statusdelta ausgeführt.

Ein unabhängiger ausführender Review prüfte 14 Fallgruppen, einschließlich exakter 65%- und I4-5%-Grenzen, Periodenwechsel, mehrfacher Signale und des Feldpositiv-Gegenbelegs. Die tatsächliche Panel-Browserprüfung ist getrennt von der Rendererprüfung geführt und bindet ihre Nachweise an die konkreten Sourcehashes.

Nach der tatsächlichen Promotion auf `.605` (`a5d9d4606a8ee954ce418fd4ba75f737d088ad2e`) wurde das vollständige Panel erneut ausgeführt: 12 Profile mit jeweils 9 Zuständen, insgesamt 108 bestandene Prüfungen. Die Breiten 320/390/844/834/1024/1440 px decken Smartphone, Tablet und Desktop einschließlich Querformat in Light/Dark ab. Nullbefund, fehlende/partielle/ungültige Felder, Einzelauswahl, erhaltenes Altsignal, unbekannte Gefahr, positives Feld ohne Altsignal und Tastaturwechsel werden tatsächlich bedient. Keine Pagefehler oder horizontalen Seitenüberläufe. Der Panelharness liefert synthetische API-Daten lokal und blockiert externe Basiskartenabrufe; er belegt keine Online-Kachelauslieferung. Die eigenständige Rendererprüfung bleibt davon getrennt.

Die gemeinsame Regression erkannte außerdem die veraltete pauschale Textforderung „Flächen aus dem vollständigen Wahrscheinlichkeitsfeld“. Der bestehende Feldkonturtest führt jetzt den tatsächlichen JSX-Statusausdruck für vollständige, partielle und fehlende Evidenz mit und ohne positive Signale aus. Alle bisherigen Geometrie-, Schwellen-, Worker- und Baselineprüfungen bleiben erhalten; ein unzutreffender Vollständigkeitsanspruch bei Teilabdeckung ist ausdrücklich ausgeschlossen.

OpenRouter MID lieferte eine vollständige öffentliche synthetische Reviewantwort (`gen-1797110674-2TIkZTEf2Qv7bL3cdh9M`, Meta, `meta/muse-ember-1.1-20261208:free`, `stop`) mit eigenständig zurückgelesenem verifiziertem 0-USD-Beleg. Dessen Forderung, die bestehende Langfrist-Zulassung allein bei abweichender Zellanzahl zu sperren, würde den bisherigen 65%-Vertrag verschärfen und wurde nicht übernommen. Die externe Antwort ist eine geprüfte Teilhilfe, keine vollständige fachliche Freigabe und keine Releaseautorität.

## Bekannte Grenzen und koordinierter Anschluss

Dies ist eine Prüfung der eingegangenen Feldstruktur und der dargestellten Aussage. Sie attestiert nicht die Herkunft oder Vollständigkeit sämtlicher vorgelagerter Wetter-/GRIB-Eingänge. Die bestehende Konturpipeline und ihr Umgang mit partiell fehlenden Feldern benötigen eine gesonderte Originalmasken-/Geometriequalifikation; dieses Paket behauptet dafür keine neue Maskentreue.

Physische iPhone-/iPad-/Android-, Hardware-GPU-, WebKit-, WidgetKit-, VoiceOver- und Dynamic-Type-Abnahmen bleiben offen. Einzelne lokale Testlaufzeiten oder Software-WebGL-Erfolge sind keine Produkt-Performance-P50/P95. Keine Budgetanhebung, neue Abhängigkeit, Versionsreservierung, Queue-/Claim-/Ready-Aktion oder zusätzlicher Publisher.

Der endgültige Head/Tree, die tatsächlich promovierte Integrationsbasis, aktuelle CI-Runs/Attempts und die verifizierten Handoffs werden im vorhandenen Owner-Kommentar zu #1173 und im Leit-Handoff zu #422 festgehalten. Nach jeder weiteren Promotion müssen die exakten Ausgangsidentitäten erneut geprüft werden.

## Vorgeschlagener Nutzer-Changelog

Der Extremwetterausblick unterscheidet fehlende Daten, belegte Nullwerte und positive Modellsignale zuverlässiger. Unvollständige Abdeckung wird auch bei vorhandenen Gefahren sichtbar; fehlende Prozentmetadaten erscheinen nicht mehr als 100 %. Die Ersatzdarstellung erhält lokale Wahrscheinlichkeitsschraffuren und kehrt nach Quellenfehlern kontrolliert zur nativen Karte zurück.

## Integrationsreview #1179: gleiche Evidenz für Status und gezeichnete Felder

Die tatsächlichen Gefahrenflächen entstehen in `buildExtremeOutlookContourSet` aus allen I1–I4-Feldern; `buildMapData` liefert ergänzende, nahezu transparente Hitflächen für Metadaten. Die Statuszahl zählt Rasterzellen mit einem oberhalb der unveränderten Schwelle liegenden Signal, weder Konturen noch Hitflächen. Bei vollständigen Feldern mit Regen I4/1 % und Sturm I2/70 % sind die I1-/I2-Konturen bereits vorhanden; eine Zählung allein nach dem ranghöchsten Legacy-Summary würde das echte Sturmsignal verdecken.

Die zusätzliche Gegenprobe belegte jedoch zwei echte Widersprüche: Ein vollständiges Nullfeld wurde im Status durch ein veraltetes positives Summary überstimmt. Ohne neue Felder konnte außerdem ein unsichtbares I4-Summary ein sichtbares I2 einer anderen Gefahr aus der tatsächlichen Kontur-Fallbackbildung verdrängen. Beides ist jetzt quellgebunden vereinheitlicht:

- Der gemeinsame Validator verlangt unverändert vier eigene, primitive, endliche, monotone Werte in 0–100. Ein vollständiges Feld hat für seine Gefahr Vorrang vor dem Legacy-Summary; echte Null bleibt Null. Treffer-Metadaten übernehmen die Wahrscheinlichkeit ihrer Stufe ebenfalls aus diesem vollständigen Feld.
- Nur bei fehlendem oder unvollständigem Feld bleibt ein eigenständig gültiges positives I1–I4-Legacy-Signal als Ersatznachweis erhalten. Es verbessert niemals den Zähler vollständiger Originalfelder oder deren Abdeckungsstatus. Ohne solchen Nachweis bleibt das Wahrscheinlichkeitsfeld `null` und wird vor der numerischen Konturvorbereitung ausgelassen. Ein Nullwert im Legacy-Summary belegt keine vier vollständigen Nullfelder. Ungültige Werte werden weder zu Wahrscheinlichkeiten coerziert noch monoton zurechtgeschnitten.
- Die Gesamtansicht bildet die vorhandene Maximumregel pro Intensitätsstufe über bekannte Gefahren. Sie berücksichtigt dabei jede gültige Einzelgefahr samt zulässigem Legacy-Ersatz; fehlende andere Gefahren vergiften bekannte Felder nicht. Für jede Einzelgefahr und die Gesamtansicht brauchen beschriftete Flächen Metadaten zur tatsächlich maßgeblichen Gefahr am Maximum innerhalb derselben Kontur. Fehlen diese, bleiben die Rohkonturen sichtbar. Weder eine andere Kontur noch eine schwächere Zelle innerhalb derselben Kontur darf Messwert, Akkumulationsfenster oder Schwelle für einen unbelegten Feldpeak liefern; ein schwächeres Regen-Summary darf insbesondere keinen stärkeren Windpeak übernehmen.
- Der gemeinsame Signalresolver wählt die höchste tatsächlich sichtbare Stufe anhand der mitgelieferten Datenschwellen. Eine niedrige oder nicht belegte I4-Wahrscheinlichkeit verdrängt kein sichtbares I2. Trefferflächen, Popup, Intensitätslabel, Wahrscheinlichkeitsband und Schwellenmetadaten folgen derselben Stufe. Messwerte einer anderen Stufe werden ohne passende stufenbezogene Evidenz nicht übernommen; echte gelieferte Nullwerte bleiben erhalten.
- Status und Karten-Metadaten nutzen denselben `extremeSignalVisible`-Schwellenvertrag. Normalgrenzen und I4-Ausnahme sowie Konturinterpolation, Farben, Schraffur und die 65%-Langfristzulassung bleiben unverändert. Eine fehlende Renderkomponente ist kein gemessener Nullbefund; dafür bleibt ausschließlich der getrennte Abdeckungsstatus maßgeblich.

Der bestehende Modelled-Areas-Test führt die Gegenfälle mit dem tatsächlichen Konturbuilder und dem aus dem Panel kompilierten `buildMapData` aus: vollständige Nullfelder mit altem I4-Summary; I2 neben I4 bei vollständigen, fehlenden, leeren und partiellen Feldern; unveränderte gültige Originalwahrscheinlichkeiten; unzulässige Felder mit und ohne unabhängiges I4-Ersatzsignal; unbekannte Gefahren sowie exakte Normal-/I4-Grenzen. Die zweite Reviewrunde ergänzt den falschen Gefahrenpeak innerhalb einer Zelle und über benachbarte Zellen, Missing ohne Nullverfälschung, datenabhängige Darstellungsschwellen und stufengenaue Popup-Metriken. Positive Kontur- und Flächenfälle müssen ausdrücklich nicht leer sein, bevor ihre Eigenschaften geprüft werden. Der ursprüngliche Integrationsstand scheitert an den belegten Gegenfällen. Die explizite Hatch-Unitprüfung verlangt zusätzlich mindestens einen tatsächlich gezeichneten Schraffurstrich, bevor sie dessen Stil prüft. Die ursprünglichen fachlichen und Geräte-QA-Grenzen gelten weiterhin.

Die anschließende Reviewkorrektur reproduziert zusätzlich für alle fünf Einzelgefahren eine getrennte Kontur ohne eigene Metadaten sowie ein verbundenes Regenfeld mit Metadaten nur an einer schwächeren Innenzelle. Im ursprünglichen Code erhalten diese sechs Fälle fremde Messwerte oder Akkumulationsfenster; passende eigene Peakmetadaten dienen als sechs erhaltene Positivkontrollen. Die gemeinsame Innen-/Maximum-Bindung verhindert die unbelegte Beschriftung und bewahrt die Rohkonturen. Der bestehende RUC-/Schwellenguard verlangt zudem den tatsächlichen Aufruf des gemeinsamen Resolvers im Hit-Target-Pfad: Ersetzen oder Entfernen ausschließlich dieses Aufrufs wird in zwei gezielten Mutationsgegenproben erkannt, während alle ursprünglichen Assertions erhalten bleiben. Diese lokale Ursachenprüfung ersetzt keine neue native Qualifikation des konsolidierten Heads.
