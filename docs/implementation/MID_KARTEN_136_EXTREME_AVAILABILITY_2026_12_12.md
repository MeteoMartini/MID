# MID-Karten 1.36 – Extremwetter: Datenlücken und positive Signale eindeutig darstellen

## Anlass und begrenzter Scope

Fortsetzung des vorhandenen Extremwetter-Drafts #1173 und des Fachbacklogs #422. Der frühere Neun-Dateien-Donor `792a600c8f24e7ce4ec051c673d10e93ebaa161f` erhält seine Herkunft. Dieses Folgepaket ergänzt einen fachlichen Statusfehler und die bisher fehlende tatsächliche React-/MapLibre-Abnahme. Overview/Schnee #1043, Fluggebietskarten und die überlappenden Umfeld-/Core-Donoren #937/#889 bleiben eigenständige vorhandene Owner.

Im Ausgangsstand stellte `assessExtremeOutlookPeriod` kurzfristige Daten immer als auswertbar dar, auch bei `assessedCells=0`. Vollständig fehlende oder ungültige Wahrscheinlichkeitsfelder konnten dadurch als fehlendes Gefahrensignal mit grünem Haken erscheinen. Die angezeigte Metadatenabdeckung hatte zusätzlich einen unbelegten 100%-Default.

Ein zweiter tatsächlich ausgeführter Gegenfall zeigte 25 vollständige Regenfelder `[80,70,0,0]` mit zwei gerenderten Konturen, aber ohne separate `hazards`-Zusammenfassung. Der alte Status zählte null Signale. Beide Gegenbeispiele sind durch fehlgeschlagene Prüfungen vor der jeweiligen Korrektur dokumentiert.

## Verbindliche Bedeutung

- Ein vollständiges I1–I4-Überschreitungsfeld besitzt genau vier eigene, primitive endliche Zahlen in 0–100 und ist nicht zunehmend. Echte `[0,0,0,0]` bleiben Daten. Löcher, geerbte Werte, falsche Typen und physikalisch widersprüchliche Folgen beweisen keine vollständige Abdeckung.
- Kurzfristige Verfügbarkeit besteht bei wenigstens einem gültigen Feld oder einem gültigen positiven Signal. Fehlende neue Feldmetadaten dürfen ein bestehendes echtes positives Altsignal nicht verstecken.
- `visibleCount` zählt Zellen, nicht die Anzahl einzelner Gefahren: höchstens einmal je Zelle, wenn ein gültiges Feld oder ein bekanntes gültiges Altsignal die unveränderte normale bzw. I4-Ausnahmeschwelle erreicht. Ein seltenes I4 unter seiner Schwelle verdeckt kein sichtbares I2.
- Gesamtansicht: fünf bekannte Kurzfristgefahren, drei bekannte Langfristgefahren. Unbekannte Schlüssel erzeugen keinen Abdeckungsnachweis. Einzelauswahl bezieht sich auf die ausgewählte Gefahr.
- Die bestehende Langfrist-Zulassung ab 65 % bleibt erhalten. Zulassung und vollständige Abdeckung sind getrennt. Unbekannter oder widersprüchlicher Rasterumfang beweist keine vollständige Abdeckung; es wird keine neue Kurzfrist-Prozentschwelle eingeführt.
- Datenlücken werden auch bei vorhandenen positiven Signalen angezeigt. Ohne vollständige ausgewählte Abdeckung erscheint kein grüner Nullbefund. Positive Felder ohne benannte Region werden als vorhandene Modellsignale ausgewiesen.
- Fehlende/ungültige Prozentmetadaten erscheinen als „nicht verfügbar“; echte Zahlen einschließlich 0 bleiben erhalten.

Die Prüfung bleibt ein Rasterdurchlauf mit höchstens fünf Gefahren pro Zelle. Sie verändert weder Originalwerte noch Konturbildung, Gefahrenschwellen, Warnpolygone, Worker, Datenabrufe oder Renderer. Die Anzeige nutzt vorhandene Styles und die bestehende Daten-/Zeitraum-/Gefahrauswahl-Memoisierung.

## Tatsächliche Rendererabnahme des erhaltenen #1173-Donors

Der isolierte Browser importiert die echten React-/MapLibre-/Canvas-Komponenten. Ein ausdrücklich synthetisches Feld mit 55 % außen und 80 % im Kern prüft die lokale Schraffur; es wird nicht als Wettervorhersage oder Original-DWD-Nachweis ausgegeben.

- Chromium 141.0.7390.37, React 19.3.1, MapLibre 6.20.0, WebGL2 über ANGLE/SwiftShader.
- 12/12 Profile: 320/390/834/1024/1440 px in Light/Dark bei DPR 1, zusätzlich 390/Dark und 834/Light bei DPR 2.
- Native GPU- und Canvas-Außenpixel sind geschraffiert, alle geprüften 80%-Kernpixel unverändert. Kein Anspruch auf allgemeine RGBA-Gleichheit zwischen den beiden Renderern.
- Quellenfehler lösen echten React-Fallback aus. Vier eigene native Paintdeckkräfte werden null; fremde Quellen-Recovery heilt den betroffenen Fehler nicht. Erst eigene vollständige Reloadfolge gibt frei.
- Nach vollständiger Wiederherstellung sind 901.728 native Framebufferpixel bytegleich zum ursprünglichen nativen Bild: null Abweichungen.
- Ein zusätzlicher Resizefall 390→834→390 bei tatsächlich unsichtbarer Hatch-Ebene erhält passende Canvas-/Mapflächen, Zentrum und Zoom. Anschließende native Recovery bestanden.
- Keine externen Browserrequests, Page- oder Consolefehler in den finalen Rendererläufen.

Diese 12 Rendererprofile und der zusätzliche Recovery-/Resizefall wurden auf dem integrierten `.604`-Arbeitsstand ausgeführt. Ihre Übernahme auf `.605` ist an zehn unveränderte Renderer-/Abhängigkeits-Quellhashes und identische Dependency-Einträge gebunden; sie werden nicht als erneute `.605`-Rendererläufe ausgegeben. Die unten beschriebene vollständige Panelprüfung wurde dagegen tatsächlich auf `.605` neu ausgeführt.

Frühe fehlgeschlagene Harnessannahmen bleiben als Historie erhalten: MapLibre kann durch eigene Opazitäts- und Viewportänderungen echte Source-Reloadfolgen auslösen. Die finalen Prüfungen kontrollieren deshalb den tatsächlichen Ereignisablauf und halten für den Resizefall einen realen Layerfehler offen; keine Produktinvariante wurde gelockert.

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
- Nur bei fehlendem oder unvollständigem Feld bleibt ein eigenständig gültiges I1–I4-Legacy-Signal als Ersatznachweis erhalten. Es verbessert niemals den Zähler vollständiger Originalfelder oder deren Abdeckungsstatus. Ungültige Werte werden weder zu Wahrscheinlichkeiten coerziert noch monoton zurechtgeschnitten.
- Die Gesamtansicht bildet die vorhandene Maximumregel pro Intensitätsstufe über bekannte Gefahren. Sie berücksichtigt dabei jede gültige Einzelgefahr samt zulässigem Legacy-Ersatz. Eine niedrige I4-Wahrscheinlichkeit verdrängt kein sichtbares I2; die repräsentative Region folgt der tatsächlich gezeichneten Gefahr.
- Status und Karten-Metadaten nutzen denselben `extremeSignalVisible`-Schwellenvertrag. Normalgrenzen und I4-Ausnahme sowie Konturinterpolation, Farben, Schraffur und die 65%-Langfristzulassung bleiben unverändert. Eine fehlende Renderkomponente ist kein gemessener Nullbefund; dafür bleibt ausschließlich der getrennte Abdeckungsstatus maßgeblich.

Der bestehende Modelled-Areas-Test führt die Gegenfälle mit dem tatsächlichen Konturbuilder aus: vollständige Nullfelder mit altem I4-Summary; I2 neben I4 bei vollständigen, fehlenden, leeren und partiellen Feldern; unveränderte gültige Originalwahrscheinlichkeiten; unzulässige Felder mit und ohne unabhängiges I4-Ersatzsignal; unbekannte Gefahren sowie exakte Normal-/I4-Grenzen. Der ursprüngliche Integrationsstand scheitert an den belegten Null-/Legacy-Gegenfällen. Die explizite Hatch-Unitprüfung verlangt nun zusätzlich mindestens einen tatsächlich gezeichneten Schraffurstrich, bevor sie dessen Stil prüft. Die ursprünglichen fachlichen und Geräte-QA-Grenzen gelten weiterhin.
