## MID v2027.1.2.7 · 2027-01-02 · Schnelleres Radar und stimmiger Regenbeginn

- Enthält #1714, #1715, #1716, #1717 und #1718.
- Worker-Änderungen in #1715 und #1717.

## MID v2027.1.2.6 · 2027-01-02 · Neu laden führt zur aktuellen Version

- Kartengrenze, Extremwetter-Ausblick und StartupGuard aktivieren vor dem Neuladen eine neuere Version.
- Enthält #1712.

## MID v2027.1.2.5 · 2027-01-02 · Höchstwerte auf den Niederschlags- und Schneekarten

- Der veröffentlichte 1-km-Höchstwert wird mit Originalwert an seinem Ort gezeigt, wenn er im Ausschnitt liegt und das Anzeigeraster übersteigt.
- Enthält #1709.

## MID v2027.1.2.4 · 2027-01-02 · Neuer Startbildschirm, Glätte bei überfrierender Nässe, Karten ohne Lücken

- DWD-Summenkacheln werden mit Rand angefordert und zugeschnitten.
- Startbildschirm blendet über der ersten App-Darstellung aus; Start- und Logoverträge angepasst.
- Enthält #1704, #1705 und #1706.

## MID v2027.1.2.3 · 2027-01-02 · Flugwetter und Saisonprognose wieder da, klarere Niederschlagssymbole

- Worker: fehlende Definitionen ergänzt (Gefahrenbezeichnungen, Ländercode außerhalb Deutschlands, NetCDF-Leser).
- Niederschlagsart: Zeichen in verankertem Raster; gefrierender Regen und Graupel/Hagel haben Vorrang. Einteilung unverändert.
- Enthält #1701 und #1703.

## MID v2027.1.2.2 · 2027-01-02 · Reiseplaner ohne Duplikate, lesbare Widget-Karten, ehrlichere Geländedaten

- Vier ungenutzte Kartenfunktionen entfernt.
- Der Regressionsläufer schließt die Ausgabe 10 s nach Testende, damit verwaiste Kindprozesse das Gate nicht bis zum Job-Limit aufhalten. Der Test bleibt rot.
- Worker geändert. Enthält #1696, #1697, #1698, #1699 und #1700.

## MID v2027.1.2.1 · 2027-01-02 · Sparsamere erste RUC-Abfrage

- Aus latest.json wird nur der Snapshot-Verweis ausgewertet; parallele Anfragen teilen einen geprüften Snapshot. SHA-256 und Herkunftsregeln unverändert. Worker geändert.
- Enthält #1694.

## MID v2027.1.1.24 · 2027-01-01 · Nur aktuelle Blitze auf der Karte

- Worker: Sortierung nach GROUP_END_TIME, Zeitfilter 120 min; leere Antwort ohne aktuelle Blitze nach einer Abfrage.
- Enthält #1692.

## MID v2027.1.1.23 · 2027-01-01 · Niederschlagsart in beiden Karten, schnellere Prognosefusion, ruhigere Hinweise

- Neues Lesemodell ?mode=mountain-forecast (mid.mountain-forecast.v1); Index und Snapshot je Prüfsumme einmal gelesen. Worker geändert.
- DWD-Ersatzserver fragt die RV-Ebene ab; Kartenbilder laden mit CORS.
- Enthält #1686, #1688, #1689 und #1690.

## MID v2027.1.1.22 · 2027-01-01 · Sichtweite, gefühlte Temperatur in der Sonne, lesbare Klimadiagramme

- forecastVisibility() ersetzt die unveränderte Modellsicht; Stationskorrektur im Verhältnis.
- Stunden tragen solarSine statt thermalUv; UV-Index und is_day sind für UTCI nicht mehr nötig. Ohne Sonnenhöhe gibt es keinen Wert.
- Enthält #1680, #1682 und #1672.

## MID v2027.1.1.21 · 2027-01-01 · Radar-Nowcast in Radarfarben, DWD-Intensitätsstufen

- precipitationLevels in src/precipitation.ts ist die eine Tabelle der Intensitätsgrenzen; der Worker nutzt dieselben Werte.
- Nowcast-Achse, Balken und Spanne in mm/h; Unsicherheit nur als Schraffur; Band der Niederschlagsart in den App-Standardfarben.

## MID v2027.1.1.20 · 2027-01-01 · Häufiger aktualisierte Widgets

- widget-export.yml prüft halbstündlich (17,47 * * * *) und rendert erst ab 4 h Paketalter; workflow_dispatch rendert immer.
- Der neue Prüfjob hat nur contents: read; Render und Publikation sind unverändert.

## MID v2027.1.1.19 · 2027-01-01 · Genauerer UV-Index

- UV aus GFS-DUVB mit Sonnenstandskorrektur 1,15 · sin(h)^0,92; Tagesmaximum aus denselben Stunden; UTCI rechnet unverändert mit thermalUv.
- OPERA- und HX-Rückfallmodule werden erst bei Bedarf geladen; das Haupt-JS bleibt ohne Budgetänderung unter 1.500.000 B.

## MID v2027.1.1.18 · 2027-01-01 · Verlässlichere Karten und Radarwerte

- Worker: 15 Originalfarben der DWD-RV-Ebene mit Klassenmitte in mm/h; halbdurchsichtige und fremde Farben sind kein Echo.
- Kartenkacheln: höchstens zwei Einzelwiederholungen bei 429, 502, 503, 504 oder Netzfehler; nach sechs Fehlern in Folge keine Einzelwiederholung.
- Radartext des Workers nennt die Intensität nach DWD-Wetterlexikon (2,5 / 10 / 50 mm/h).

## MID v2027.1.1.17 · 2027-01-01 · Ruhigere Warnseite, ehrlicher Pollenausblick

- WarningOverview in WarningCard.module.css besitzt den Seitenkopf allein und ersetzt Regeln aus mehreren CSS-Dateien.
- Pollen-Reichweite nach Kalendertagen heute bis übermorgen; fehlende Tage innerhalb der Reichweite gelten als Lücke.

## MID v2027.1.1.16 · 2027-01-01 · Wind an kanadischen Flugplätzen

- SWOB-Wind: Perioden pst10mts, pst2mts und pst1mt in dieser Reihenfolge; Richtung aus derselben Periode.
- Die Mittelungsdauer wird je Periode mit 10, 2 oder 1 Minute ausgewiesen statt pauschal mit 10 Minuten.

## MID v2027.1.1.15 · 2027-01-01 · Niederschlagsart im Nowcast-Diagramm und im DWD-Radar

- Übernahme von #1666 ohne Anhebung des JavaScript-Budgets.
- HymecNG wird im Radar-Worker entpackt und gemittelt.
- Frühere Messtermine gelten nur als gemessen, wenn ihre Datei gelesen wurde.
- Regen ohne Abruf nur, wenn jeder Termin eine Temperatur ab 10 °C hat; fehlende Temperatur zählt nicht als 0 °C.
- ICON-D2 mit gefrierendem Regen bei Frost erscheint nicht mehr als Regen.

## MID v2027.1.1.14 · 2027-01-01 · Schnelle Reaktion auf Tippen, Niederschlagssummen klar lesbar

- Radardateien (RADOLAN, HX, OPERA) werden im Worker einmal statt zweimal entpackt; im Speicher bleibt je RADOLAN-Datei nur der Ortswert.
- Gleiche Datums- und Zahlenformatierer, Ortszeiten und Sonnenzeiten werden nur einmal berechnet.
- Übernahme von #1664.

## MID v2027.1.1.13 · 2027-01-01 · Richtige Stationsmessungen in den USA, Kanada und Schweden

- Übernahme von #1661, #1662 und dem Restumfang von #1650 (doppelte Dunkelmodus-Regeln).

## MID v2027.1.1.12 · 2027-01-01 · Bergwetter ohne veraltete Messwerte, Sonnenschein am Polartag

- Übernahme von #1650: Kartenregeln ohne Verwender entfernt, rund 5 KB weniger CSS-Quelltext.
- Befunde aus #510 (Alter der Bergmesswerte) und #374 (Polartag) behoben.

## MID v2027.1.1.11 · 2027-01-01 · Eigene Wetterstation: nur frische Messwerte

- Übernahme von #1656.

## MID v2027.1.1.10 · 2027-01-01 · Warnungen im Ausland genauer, Lüften und Wassersport richtig bewertet

- Übernahme von #1648 (Restcommit), #1652, #1653, #1654 und #1655.
- Nicht mehr genutzte Wolkenbild- und Speicherfunktionen der Karten entfernt.

## MID v2027.1.1.9 · 2027-01-01 · Radarzeiten ab jetzt, richtige Niederschlagsart in Hinweisen, genauere Messkarte

- Übernahme von #1642, #1643, #1645, #1646, #1647, #1648 und #1649.
- Nicht mehr eingebundenes Niederschlagsart-Radar samt drei Worker-Abrufen und zugehörigen Prüfskripten entfernt.
- Datenteile (Messsumme, Summenfelder, Publisher-Warnung) wirken erst mit dem Wissenschafts-Pin in MID-Data.

## MID v2027.1.1.8 · 2027-01-01 · Niederschlagsart korrigiert, Karten und Planer verbessert

- #1634 464dba4b5da9fec8af3d0249abdc1408d6d8ec90, #1636 277b9848aca586f5d1f0a803e088d569b80a2b4b, #1640 26f66a2981ea285f3fe414ea098a31f525b4a90e übernommen; CSS-Herkunft von MapWorkspace.css für beide Änderungen zusammengeführt.
- RUC-Phasenregel aus #1641 in Worker und 15-Minuten-Reihe entfernt, kein Produzentenumbau. Nachweis: docs/science/MID_RUC_PHASE_20270101.md.

## MID v2027.1.1.7 · 2027-01-01 · Schneeregen und genauere Regenzeiten

- Phasenregel wie tools/ruc/precipitation_sleet.py (Anteil 10 bis 90 %, 2 m -2 °C, überwiegender Graupel nur bis 3 °C). Fusionierte Menge unverändert. Reichweite: +6 h ab Modelllauf, weil nur dort native Viertelstundenphasen vorliegen. Messreihe Niederkassel: docs/science/MID_RUC_PHASE_20270101.md.
- #1637 feea0fb5bfccf32d90cbde9cd4f51a05f026b027, #1638 2f211ec763ca1ddc72123b7f64467198b223351c, #1639 db2a7b9fb7d96c9799fc3607665eca0d3ee4f004, #1635 d214b518ec91d8cf906522ee474ea2ae43ef5d57 übernommen.
- Nicht geprüft: echtes iPhone-Widget, Radartexte bei laufendem Regen.

## MID v2027.1.1.6 · 2027-01-01 · Mehr passende Regionalmodelle und stabilere Vorhersage

- #1629 d0e39b0b9a9876a98240ddb8d8151848965f8705 ohne die bereits veröffentlichten Teile aus #1624. Modellkennungen, Gebietsumrisse und Laufprüfung an der API gemessen. Gewichtskoeffizienten unverändert, Gütegewinn durch AROME nicht nachgewiesen.
- Vier Regressionsskripte enthielten die falschen Kennungen oder Gebiete und prüfen jetzt die gemessenen.

## MID v2027.1.1.5 · 2027-01-01 · Klarere Auswahl, lesbare Windkarten und Reisewetter für die richtige Höhe

- #1617 533791e81b2826d4ce2dc9c096c7f46068a34cff mit Prüfkorrektur 2f38b139b46abed56f8d5a341107c74d692a5c9f: gesendete Felder statt Schreibweise geprüft. Höhen- und Zonenabgleich live für 16 Orte bestätigt.
- #1628 ff5ca7c77c7a81d2619003d25cd7f0cf2a9e7602 (enthält #1622) und #1627 42abfa9d26d573b4502d0c0b2e0d961d71c8e8a5: Alt-CSS und unerreichbare Kartenmodule entfernt.
- Worker-, Wetter- und CSS-Aggregate neu erzeugt. Keine neuen Schwellen, Budgets oder Workflows.

## MID v2027.1.1.4 · 2027-01-01 · Schnellere Veröffentlichung bei gleichem Prüfumfang

- #1414 7dabdfa1a349b2653200fb8f25a094b39186c475 unverändert übernommen: Der Installer rechnet Tests des grünen Source-Gates für denselben Git-Tree an, nur bei nachgewiesener Ausführung mit Exit-Code 0, gleichem Plan, gleichen Testbytes und gleichem Build-Input. Sonst laufen alle Tests.
- Eigener Build, Audits, iOS-Prüfung, Signatur, Payloadprüfung, Budgets, Worker, Pages, Stable, Katalog und die vollständige Testrunde nach der Promotion bleiben. install-mid.yml ist bytegleich.
- Freigabe des Projekteigentümers vom 01.01.2027 (#526), bekanntes Risiko dort beschrieben. Dieses Release läuft selbst noch vollständig.

## MID v2027.1.1.3 · 2027-01-01 · Gemessener Niederschlag am richtigen Ort und ehrlichere Modellgewichte

- #1626 6ded5783e5428c422c0160e7e013102c885548dd: Rasterlage aus der Projektion der DWD-Datei, sonst Ablehnung; RW r 0,57 auf 0,94, SF 0,73 auf 0,92 gegen Stationsmessungen (je ein Zeitpunkt, Winter). Kein Nachweis besserer Prognosen.
- #1624 3b5a0fb7288707b16d565d6966ab814bf5f52ebd: Gruppenbudget je Feld, Feldherkunft der MOSMIX-Ersatzwerte. Böenfehler gegen Messungen unverändert 3,66 kt (661 Stationstage).
- #1620 b19af7e562e8a09b69058d88465649d67bb594bb und #1623 188a63caf22602648f2666a8a79fa6d262aa41db unverändert übernommen. Worker-Aggregate neu erzeugt.
- Keine neuen Schwellen, Quellen, Abrufe, Budgets oder Workflows.

## MID v2027.1.1.2 · 2027-01-01 · Aktuelle Build-Werkzeuge und strengere Höhenprüfung im Flugwetter

- #1395: feste, gemessene Plätze für 23 langsame Core-Tests, übrige nach Namenshash. Testbestand unverändert.
- #1413: Teil A des Gate-Belegs; ohne Teil B (#1414) wirkungslos, alle Tests laufen weiter.
- #1621: Node 24.24.0 in den acht restlichen Workflows (#1475, #1460, #1065); Vite 8.4.6, Rolldown 1.6.0, @vitejs/plugin-react 6.4.0, Lucide 1.96.0 (#1512). Der A/B-Vergleich bleibt auf 22.23.5.
- tools/ruc/build_flight_area_fields.py: layer_centres verwirft Säulen, in denen eine Grenze in Auswertungshöhe unter der Schicht liegt, die sie abschließen soll. Test zuerst rot, danach 17/17 grün.

## MID v2027.1.1.1 · 2027-01-01 · Flugwetter: fehlende Höhenangaben gelten nicht mehr als Entwarnung

- tools/ruc/build_flight_area_fields.py: wind_shear und icing behandeln fehlende und vertauschte Schichthöhen als Lücke, auch wenn erst die Mittelung sie verdecken würde oder eine spätere Höhe wieder unter die Auswertungsgrenze fällt. Karten einer früheren Berechnung werden über flightAlgorithm nicht weiterverwendet. Befund aus MID-Data #32 und Copilot-Review zu #1619; neue Tests zuerst rot, danach grün.
- Keine Änderung an Kartenleser, Abhängigkeiten, Gewichten, Schwellen, Budgets oder Workflows. #1512 bleibt ein eigenes Paket, weil es den Bündler Rolldown von 1.5 auf 1.6 hebt.
- Offen: Eine Lücke verdeckt weiterhin eine in derselben Säule schon belegte Gefahr (Anzeige „keine Daten“). Das getrennt auszuweisen braucht ein neues Feld in Daten und Leser.

## MID v2026.12.31.3 · 2026-12-31 · Wetter im Umfeld: aktuelle, nachvollziehbare Wolkenbilder und robuste Karten-Fallbacks

- Verlustfreier Transfer exakt sieben qualifizierter Fachblobs/Modes aus #1610, kein Datenreader-/Publisher-, Worker-, Fusionsgewichts-, Schwellen-, Releaseworkflow- oder Budgetwechsel. RUC höchstens 4 h, sonst qualifizierter nativer D2-Paarfallback vor geeigneten regionalen/globalen Originalen; vorhandene harte 18 s, echte Abort-Semantik und anteilige Restfrist; Provenienz und INIT des tatsächlich gehaltenen Bildes, Katalog-Teilergebnisse. Temperaturwerte bleiben eigenständige Best-Match-Verbraucher. Keine neue Modellautorität.
- Fachoriginal: 35/35 SHA-validierte Rasterreplays (28/28 identische Digests), 11/11 Kontroll-Host, 6/6 Katalog, 8/8 Verhalten; native Draft 52951075725/1 SUCCESS 2477 Unit PASS/3 SKIP auf .31.1. Vollständige ursprüngliche native Frühqualifikation 52982044763/1 10/10 Regressionsshards inklusive Karten/GPU/Browser und Core-Budget, SHA, CodeQL und CI verify. Alte Evidenz ist keine Freigabe auf neuem Head; frische vollständige QA, Source, Installer, Signer, Consumer, Worker, Pages, Stable und Katalog bleiben verpflichtend.
- Unabhängige echte Mobil-P95, Live-Wirkung, physische Geräte-, WidgetKit-/VoiceOver-QA und empirische Prognosegüte nicht aus kontrollierten Replays ableiten. #795 ist breites Sammelissue; nur nach belegter tatsächlicher Erledigung schließen.

## MID v2026.12.31.2 · 2026-12-31 · Flugwetter: aktuelle, historische und unvollständige Gefahrenlagen klar unterscheiden

- Transfer der neun Blobs aus #1611; anschließend verlustfreie Entduplizierung in src/eventAviation.ts (native Budgetüberschreitung 193 B, 464 Vorher-/Nachher-Vergleiche, 25 kontrollierte Replays). lokale RUC-/Decken-Plausibilität vor amtlicher Übernahme, exakte Raum-/Zeitfenster, getrennte aktuelle/partielle/historische Evidenz und 10/60-Minuten-Cache-Provenienz. CAPE/LI/CIN nur zeitgleich, KNMI-Aliasse und unabhängige positive Signals erhalten. Keine Änderung an Fusion, Schwellen, Worker, Datenautoritäten, CI, Kosten oder Rechten; Target und Release-Notes neu; ausschließlich genannte Entduplizierung im Produktpfad.
- 38/38 kontrollierte tatsächliche Quellcode-Replays, 24/24 neue native Unit-Tests; GitHub-Original 52974205653/1: 2499 PASS/3 SKIP, 431 gezielte Regressionen einschließlich Chromium. SHA 52974205676/1 SUCCESS am Donor-Head, nicht finaler Target-Nachweis. Die vollständige native QA-Begleitrevision, unabhängige Prüfung, Source-/Installer-/Signer-/Consumer-/Worker-/Pages-/Stable-/Katalog-/Live-Gates bleiben zwingend; keine empirische Prognose- oder amtliche Vollabnahme aus Fixtures.
- Keine tatsächliche Geräte-/WidgetKit-/VoiceOver-QA aus Browser/CI ableiten; #1045 Sammelissue bleibt für weitere Fachaufträge offen.

## MID v2026.12.31.1 · 2026-12-31 · Sichtweite und Nebel: zuverlässige Angaben bei fehlenden Daten

- Nur vier Produktpfade (Sichtphänomen- und Nebelrisikomodul, Kurzfristbuilder, Cockpit) sowie fünf bestehende Regressionen. Keine neue Modell-/Gewichtskalibrierung, keine amtliche Warnänderung, keine RUC-, Worker-, Pages-, Datenautoritäts-, Workflow-, Kosten- oder Rechteänderung. Native/optionale Viertelstunden-Provenienz getrennt; strikte NoData/0m/Zeitlückenbehandlung und zusammenhängend bewerteter Fensterpräfix; vorhandene vollständige Risikoeingaben in 69.632 Kombinationen identisch außer assessmentComplete.
- RED→GREEN am tatsächlichen lokalen Node24-TS-Kern und 69.632 Paritätsfällen; unabhängige Gegenprüfung erfasste unvollständiges 24h-Ende und synthetisch materialisiertes optionales undefined. Original-Native-RED 52918853062/1. Frühe spätere native Draft-Stagingfehler: 52922039293/1 Job163844215980 Whitespace (gezielter Fix); 52922672211/1 Job163846321116 isolierter Science-Harness (gemeinsame skalare Admission erhalten); 52922842388/1 Job163846983604 bestehende A11y-Bezeichnung (korrekt qualifiziert); 52923079804/1 Job163847739847 historisches statisches RUC-Fallback-Token (drei bestehende RUC-Schutzassertionen stärker an tatsächlichen Native-/NoData-Vertrag gebunden, alle bisherigen übrigen Assertions erhalten). Vollständige frische native Draft-/Browsermatrix, Source-/Installer-/Signer-/Consumer-/Worker-/Pages-/Stable-/Katalog-/Live-Gates vor Release verpflichtend. Weitere Native-Stagingbefunde 52923372233/1 Job163848687208 (CSS-Module-Ausgabepfad) sowie Job163848687567 (bestehende UTCI-Ankerprovenienz, 2474 PASS/3 SKIP/1 FAIL): `thermalAnchorRequested` erfasst aktive rohe angeforderte Beobachtung ungeachtet abgelehnter numerischer Assimilation, bestehende UTCI- und Fallback-Assertions unverändert; Testadapter eigenes outfile/write:false und separate JS-Auswahl, keine CSS-/Produktänderung dafür.
- Unabhängige Kontrollserie 7: Modellabhängige Nebel-/Niederschlags-Ursachenklassifikation und Saisonfaktor separat wissenschaftlich qualifizieren; keine globale empirische Gütebehauptung aus diesem NoData-Fix. Keine reale Geräte-/WidgetKit-/VoiceOver-QA aus lokalen oder Chromium-Tests.

## MID v2026.12.30.7 · 2026-12-30 · Prognose-Cockpit: zuverlässige Detailansichten bei Offlinebetrieb und Updates

- Nur die bestehende Vite-Offline-Shell und zwei bereits vorhandene Regressionstests werden erweitert: drei Cockpit-Lazy-Wurzeln, rekursiv vorhandene JS-/CSS-Abhängigkeiten; keine eager Ausführung, kein neuer Testjob, keine Änderung an SW, Fusion, Worker, Datenautoritäten, Rx oder Budgets.
- TDD RED am echten .5-Build-HTML; GREEN mit tatsächlichem Vite-Transform in kontrollierter Bundle-Fixture, tatsächlichem .5 Service-Worker cacheShell/fetch mit kontrollierter Bulk-Netzgrenze: 47→52 Shell-URLs, fünf 404/5 Netzwerkrequests→fünf 200/0. Auf .5 geschätzte +23.329B roh, im tatsächlichen Build zu bestätigen; unabhängiger Review und zwei Mutationen eager Script/einfach quotierter Preload erkannt, keine fest codierten Hashes; echter Vite-/Browser-/Native-Volltest vor Ready verpflichtend. Bereits installierte alte Caches werden nicht rückwirkend ergänzt.
- Erster Draft52860762621/1: 2474 PASS, 3 SKIP, 1 FAIL ausschließlich echte Rollup-Fixture mid-ventilation-on-demand.test.ts (fehlende drei neue Pflichtwurzeln). Ergänzung der drei Roots, statische gemeinsame/radar-spezifische JS- und CSS-Closure, deduplizierte Ausgabe und fehlende Roots/JS-Abhängigkeit, alle bestehenden Ventilation-/Workspace-Tests erhalten. Lokale exakte Fixture RED→GREEN via Node24 TS-Strip und tatsächlichem Vite-Hook; neuer Head muss vollständig frisch nativ qualifizieren, alter Lauf keine Freigabe.

## MID v2026.12.30.6 · 2026-12-30 · Mobile Navigation: stabiler Abstand zum unteren Bildschirmrand

- Nur der gemeinsame mobile iOS-/PWA-Runtime-Anker und die bestehende C56-Regression werden geändert; keine Wetterdaten, Warnungen, CSS/Rx, Layout- oder Safe-Area-Verträge. Fokuswechsel werden über denselben requestAnimationFrame coalesced, normale CSS-Position und fremde Inline-Stile bleiben erhalten.
- Lokaler isolierter Test: exakte Originaldatei mit aktualisierter C56-Regressionslogik RED (456px statt keiner Inline-Korrektur); Kandidat GREEN, neun gezielte Mutationen erkannt. Node24 native TS-Strip als Ersatz für lokal fehlendes esbuild; kein Vollsuite-/Browser-/Gerätenachweis. Verpflichtende frische Native-, Source-, Installer-, Signer-, Consumer-, Worker-, Pages-, Stable- und Kataloggates bleiben erforderlich.
- Erster Draft52850652214/1: 2474 PASS, 3 SKIP, 1 FAIL ausschließlich bestehender C56-Ausgabevertrag (Vitest mid-design19-mobile-nav-inset-stability; erwartete Kennzeichnungen other inline owners und initial bottom and cleanup). Lokaler Originalwrapper-RED→GREEN nach Wiederherstellung des bisherigen Erfolgstexts (neue Prüfaussagen angehängt), keine Testlockerung/Runtime-Änderung; alter Head und seine Läufe werden nicht als Freigabe genutzt. Frische Vollqualifikation am korrigierten Head.

## MID v2026.12.30.5 · 2026-12-30 · Niederschlag: konsistente Intensität in Stundenansicht und Wetterpiktogrammen

- Exakter Transfer von #1597, fünf Produkt-/Testblobs; im LC-Target-Commit ausschließlich Target und Release Notes. Expliziter unärer map-Aufruf und benannte Intervalloption im gemeinsamen Klassifikator, legitime Dauern in Skybar und lokaler Beobachtungsverankerung bleiben unverändert. Kein Eingriff in Fusionsgewichte, Warnschwellen, RUC-Pin, MID-Data, Partnerschnittstelle oder Rx. Keine nachgewiesene Prognosegüteverbesserung: historischer Vergleich 3848 Regen-/Trockenpaare, 12 beobachtete >4 mm/h (5→0 Treffer, 68→0 Fehlalarme); prospektives Manifest #1597/8233967904 nach Beobachtungsreife getrennt unverändert auswerten. Kein willkürlicher Schwellenwechsel oder Extremkappung.
- Echte Intervalle und WMO82 in unabhängiger Gegenprobe erhalten. Vor Ready vollständige native Revision des endgültigen Target-Heads und formelle Review-, Pfad-, Queue- und Provenienzprüfung; QA-only Begleiter ungemergt schließen. Verbindliche Source-/Installer-/Signer-/Consumer-/Promotion-/Katalog-Gates unverändert. Kein historischer Gate-Reuse.

## MID v2026.12.30.4 · 2026-12-30 · Temperatur: konsistenter Stundenverlauf bei unveränderten Tagesextrema

- Exakter Transfer von #1593 (zwei Produkt-/Testblobs), keine weitere Produktcodeänderung im LC-Target-Commit. Identitätszweig in dayFusionAdjustment; keine Änderung von Gewichten, Fusionsankern, Wind/Böen, Nachbartagesblendung, amtlichen Warnungen, RUC-Pin, MID-Data, Partnerschnittstelle oder Rx. Keine globale Verbesserung der Prognosegüte behauptet: Proxy-Resultate gemischt. #422 (weitere Widget-/RUC-Tagesgangparität) bleibt getrennt; #1536 separat auf späterer tatsächlicher Stable erneut qualifizieren.
- Keine historische Source-/A/B-Laufevidenz wiederverwenden. Vor Ready vollständige native Revision des endgültigen Target-Heads und formelle Review-, Pfad-, Queue- und Provenienzprüfung; QA-only Begleiter ungemergt schließen. Verbindliche Source-/Installer-/Signer-/Consumer-/Promotion-/Katalog-Gates bleiben unverändert.

## MID v2026.12.30.3 · 2026-12-30 · Niederschlag: verlässliche Mengen und eindeutige Datenverfügbarkeit

- Exakter Transfer des vollständigen, fachlich abgegebenen #1589-Produkttrees (10 Blobs) auf unveränderter promovierter Stable; keine Produktcodeänderung im LC-Target-Commit. Teilstunden als separate optionale weatherFallbackHours mit feldbezogener Herkunft/Verfügbarkeit; weatherHours-Vollbündelvertrag bleibt unverändert. Tages-DTO bewahrt fehlende optionale Felder, echte Nullen bleiben erhalten.
- RUC-native Viertel nur bei exaktem Intervallbezug und erhaltener Provenienz; keine globale Umgewichtung, Warnlogik, RUC-Pin-, Daten-, Partnerzulassungs- oder Rx-Änderung. #1536 separat und nach Promotion auf tatsächlicher Stable erneut qualifizieren.
- Keine historische Source-/A/B-Laufevidenz wiederverwenden. Vor Ready vollständige native Qualifikation des endgültigen Target-Heads, formelle Review-/Pfad-/Queue-/Provenienzprüfung und ungemergter Abschluss des QA-only Begleiters. #1045 weiterhin offener Gesamtscope; neue P1-Befunde #422 getrennt.

## MID v2026.12.30.2 · 2026-12-30 · Widget-Diagramme: klare Niederschlagsphasen und Legenden

- Exakter Transfer aus #1584 auf die promovierte .1, anschließend Gegen-Theme-, Legendenkontrast- und Tastaturkorrekturen im bestehenden #1587 mit kanonischen CSS-Tokens und konsistenten generierten CSS-Spiegeln. Keine neuen Requests, keine Daten-/Worker-/Rx-Änderung.
- Vor Ready vollständige native Pflichtqualifikation des endgültigen Target-Heads, QA-only #1588 ungemergt schließen und jede Source-/A/B-Assoziation anschließend exakt auf #1587/main prüfen. Keine alte QA wiederanrechnen. Geschützte Source-/Installer-/Live-Kette unverändert.

## MID v2026.12.30.1 · 2026-12-30 · Modellstand: klare Herkunft der Wetterprognose

- Exakter Transfer aus #1581 auf .10 und gezielte Statuskorrektur in #1585: Modell-Freshness nur aus zugeordnetem Init/Verfügbarkeit; numerisch eingeflossene Modelle, unbekannte Provenienz, Anbieterinventar und Quellfehler getrennt. Bestehende ausführbare Regression erweitert, keine zusätzlichen Requests oder Produktpfade. Keine Aktivierung von C-LAEF, kein Worker-/Data-/Rx-Scope.
- Vor Ready vollständige native Browser- und weitere Pflichtqualifikation des endgültigen Target-Heads, QA-only #1586 ungemergt schließen und jede Source-/A/B-Assoziation anschließend exakt auf #1585/main prüfen. Keine alte QA wiederanrechnen. Geschützte Source-/Installer-/Live-Kette unverändert.

## MID v2026.12.29.10 · 2026-12-29 · Verlässliche Browser-Prüfungen für Ensemble-Diagramme

- Exakter Zwei-Pfad-Transfer aus #1580 (#1560) auf .9: gemeinsamer fail-closed Stable-/Event-Reader statt duplizierter Browser-Identitätslogik; Quellpin und erneute Identitätsprüfung vor Abschluss der realen Browser-QA. Git-Fixture prüft gültige Revisionsidentität sowie abweichende Pins und ungültige Kontexte. Keine Änderung der eigentlichen Wetterlogik, Oberfläche, Pflichtgates, Reuse-Autorität oder Publisher. Frische vollständige native Draft-, Source-, Signer-, Installer- und Live-/Nightly-Qualifikation auf dem finalen Head bleibt zwingend.
- P0: vorhandener Capacitor-CLI-tar-Override 8.0.2 → 8.2.3, isolierter npm-Lock-Knoten, bestehende exakte Pin- und echte CLI-Kompatibilitätsprüfungen, keine Gate-/Budgetlockerung. Native Draft- und vollständige Source-Qualifikation vor Veröffentlichung erforderlich.

## MID v2026.12.29.9 · 2026-12-29 · Markante Niederschlagsformen in Wetterpiktogrammen zuverlässiger priorisieren

- Exakter Zwei-Pfad-Transfer aus #1577: zentrale Rangmatrix der kanonischen Wettercodes vollständig für alle 49 bereits akzeptierten nassen WMO-Codes; 22 zuvor nicht explizit priorisierte Wet-Codes, 528 frühere Paarrelationen ohne Inversion, code 98 als nicht gesichert nass weiterhin getrennt. Keine Veränderung der Modellgewichte, Niederschlags- oder Temperaturmengen, Zeitsemantik, Quellautorität, Publisher oder amtlichen Warnungen. Fach-RED/ GREEN, 164 gezielte Tests, 2467 Unit-Tests mit 5 vorgesehenen Skips, TypeScript und nativer Pilot auf Donor; der unabhängige Rawcode-Replay änderte keinen Tagesgewinner und enthält keine seltenen neuen Codes. Kein empirischer Skillgewinn belegt. Frische vollständige native Draft-, Source-, Signer-, Installer- und Live-Gates auf der tatsächlichen .8 sind zwingend.

## MID v2026.12.29.8 · 2026-12-29 · Verlässliche Erkennung veröffentlichter MID-Versionen

- Nur der lesende Promotion-Wakeup und sein bestehender Test werden korrigiert: der bisher fehlende native git-tree-v2-Identitätskontext wird aus dem SHA-gebundenen Stable-Commit, dessen kanonischem Tree und dem verifizierten Identitätsblob über den vorhandenen Reader gewonnen. Historisches ZIP-Profil bleibt eigenständig; fehlende oder inkonsistente Identität sperrt. Keine Änderung an Publisher, Scheduler, Rechten, Workflows, Daten oder Pflichtgates.
- Exakte .7-Basis: 39/39 lokale Modul-/Fixture-Blobs gegen .7 und Donor verifiziert, 549/549 kombinierte Node24-Tests ohne Skip. Zweites Original .7 Timing 52591581042/1 Artifact 18173899648 SHA256 afd6c62d8a5453d0265d65bf607c31fd5ccd858d6d548d77c8297b8c240ac9e4 meldet HOLD_INSTALLER_GATES_UNVERIFIED trotz Installer 52589270883/1 SUCCESS. Originalreplay RED HOLD (9 GET) → GREEN PROMOTION_OBSERVED_BACKLOG_REFRESHED (18 GET, 23 Jobs, Pages2, alle Autorisierungen false), Discover-Teil synthetisches explizit leeres Backlog. Keine Behauptung tatsächlicher Backlog-Aktualisierung oder natürlicher Latenzersparnis. Frische native Draft-, Source-, Signer-, Installer- und Live-Gates zwingend; #526 bis Original-Wakeup-Nachweis offen.

## MID v2026.12.29.7 · 2026-12-29 · Verständliche Niederschlagsphasen in Diagrammen

- Vorhandene fünf semantische Farbgruppen werden in rollendem 24h-Profil, 7-Tage-Ansicht und Meteogramm konsistent verwendet; keine neue Farbe, Datenabfrage, Modellgewichtung, WMO-Klassifikation, Menge, Einheit oder Warnlogik.
- Canonical source ist die exakt geprüfte Vierpfad-Änderung aus #1569: vorhandene Legendenfelder und Meteogramm-Farbzuordnung, bestehende Unit-Regressionsdatei. Originaltests 22/22, Wetterregressionen 337/337 in 20 Dateien, unabhängige 56/56 isolierte Typ-/Farbprüfungen, App/Export SSR. Frische kombinierte native und vollständige Source-/Produktgates sind erforderlich. Keine Behauptung empirischer Vorhersagegüte.

## MID v2026.12.29.6 · 2026-12-29 · Kohärente Wolkenschichten in der Wetterfusion

- Nur bei kompatiblem unverändertem Best Match derselben Zeit und Sky-Werte können vorhandene Wolkenschichten ergänzt werden. Native Differenzen zwischen Gesamt- und Schichtbewölkung bleiben unverändert; keine Modellgewichte, zusätzlichen Requests oder Datenautoritäten geändert.
- Regressionen decken Quellen-/Zeitwechsel, Missing Data, explizite Nullen, native Gesamt-/Schichtdifferenzen und die angepasste veraltete Vertragserwartung ab. Keine Behauptung empirischer zusätzlicher Prognosegüte.
- Unabhängige LC-Review erkennt Teilwechsel mittlerer/hoher Schichten bei unverändertem Total/Low: jede explizite Schicht muss gültig und identisch sein, sonst keine Übernahme anderer fehlender Schichten. RED 29/37, GREEN 37/37; 640/640 Properties, frische native Vollqualifikation erforderlich.

## MID v2026.12.29.5 · 2026-12-29 · Evidenzgebundene Temperaturkorrektur und robustere Windrichtung

- Verlangt mindestens sechs passende abgeschlossene lokale Temperatur-Kontrolltage je veränderter Extremgröße, die bekannte Zielhöhe und passende Wetterlage/Prognosehorizont; begrenzt die Korrektur auf ±2,5 °C und prüft vollständige stündliche Profile sowie unabhängige Modellgruppen.
- GeoSphere C-LAEF/Seamless, ČHMÚ-Gitter und AROME-Geschwister nutzen gemeinsame Familienobergrenzen bei getrennter Lernhistorie. Alpine und ungarische Regionalmodellstudien nur als Diagnose; keine neue operative Modellgewichtung, Datenautorität oder CI-Abhängigkeit.

## MID v2026.12.29.4 · 2026-12-29 · Robustere Worker-Veröffentlichung und konsistente Modelldaten

- Recovery von #1556 über #1561 und versionierten Kandidaten #1562: begrenzte zusätzliche Leseprüfung ausschließlich bei bestätigter Vorgängerversion im exakt gebundenen 0-Prozent-Override.
- Native Zulassung für das exakt belegte Originalereignis, unveränderte signierte Claims, vollständige Job- und Schrittinventur sowie erfolgreiches automatisches Rollback; Owner-Pin und neue persönliche Freigabe bleiben vorgeschrieben.
- Pages-Basis und A/B-Hostkonfiguration bleiben an vorhandenen qualifizierten Originalbelegen und identischen Workflowprofilen gebunden; keine neue Datenautorität oder Änderung der Meteorologiegewichte.

## MID v2026.12.29.3 · 2026-12-29 · DMI DINI: regionaler Modellbezug und eindeutige HARMONIE-Quellen

- Fachpaket #1554: natives DINI-Lambert-Gitter 1906 × 1606 bei 2 km, nominal 60 h; gemeinsame UWC-West-Gruppe in App, Worker, Phasen- und Bergwetterauswahl.
- LC-Review und reproduzierte Regressionen: ausschließlich exakt angefragte UWC-West-Provider-Suffixe im Mehrmodellabruf; Einzelabruf erhält gültige unabhängige Stundenwerte bei fehlender Bewölkung, ohne vollständiges Wetterbündel vorzutäuschen.
- DMI-Livebeobachtung Akureyri: stündliche PoP nicht verfügbar; deterministische Tagesdaten bleiben verwendbar, kein künstlicher PoP-Ersatz und keine unqualifizierte Wetterbündel-Zulassung. Keine neue Modellgewichtung, Datenautorität oder Science-Pin.

## MID v2026.12.29.2 · 2026-12-29 · Belastbare Ensemble-Bandbreiten aus Modellmitgliedern

- Fachpaket #1549: Entfernung der synthetischen Mean/Spread-Tagesverteilung, echte Mitglieder im Schnellstart; separate zeitgebundene Diagnose ohne Tagesstimme.
- Unabhängiger LC-Review: nach diagnostischem oder fehlgeschlagenem Start regulärer Mitgliederabruf auch bei leerem Cache; Stundenanzeige mit Gültigkeitsdatum, Ortszeitoffset und nicht belegtem Modelllauf. Bestehende Regression reproduziert beide Fehler und schützt die Korrekturen.
- Alte Cache-Semantik getrennt; Szenarien, akkumulierte Niederschlagsfenster, Modellfamilien und Herkunft erhalten. BOM ACCESS-GE entfällt; Saisonprodukte bleiben.
- Keine neue Modellgewichtung, Datenautorität oder Science-Pin; weitere regionale Modelle separat qualifizieren.

## MID v2026.12.29.1 · 2026-12-29 · Aktualisierte technische Prüfungen der Wetterdaten

- Teilübernahme aus #1545 (vier aktive lesende RUC-Prüfungen mit identischen Workflowspiegeln): Node.js 24.24.0 statt 22.23.5.
- Die Bezeichnungen der Telemetrie- und Snapshot-Prüfschritte stimmen mit der tatsächlichen Laufzeit überein. Keine Änderung der Rechte, Trigger, Tests, Recovery- oder Publisherlogik.
- Historische Einzelbranch-Piloten, deaktivierter Legacy-Publisher, ICON-/Joint-Site-Prüfungen, signiertes Browserimage und native Capacitor-Abnahme bleiben getrennt. Keine neue Datenautorität oder Science-Pin.

## MID v2026.12.28.6 · 2026-12-28 · Konsistente Wetterfusion für den gewählten Standort

- Exakte Übernahme der28 Fachblobs aus#1537,e1dc0a0ecab319d653a3ecc8bc49f1097d65b371,Tree da2fbdc4dc1a8696686c8969ebc0666e7b32a2f7; neue vollständige Qualifikation auf Stable.5.
- Gemeinsamer Feuchtezustand mit vorhandenen DWD-Helfern; fehlender Taupunkt bleibt fehlend, Referenz und Ziel werden gleich qualifiziert.
- Cachev11 bindet Standort/Höhe/Land; explizite Stundenpaketaktivität, endliche Tageskonfidenz48–100 und kanonische finale UTCI-Berechnung.
- Keine neue Formel, Gewichtungsfreigabe, Datenautorität, Testdatei, Workflow- oder Budgetänderung; keine empirische Prognosegütebehauptung.

## MID v2026.12.28.5 · 2026-12-28 · Nächtliche Prüfung des veröffentlichten Stands

- Der ShortTerm-Browserprüfer unterscheidet im bestehenden lesenden Revisionsjob den aufgelösten Stable-Checkout vom auslösenden Main-Event (#1522).
- Repository, Event, Workflow, Run/Attempt, qualifizierte Laufzeit und exakter Checkout bleiben gebunden; Source-, Installer-, Signatur-, Wiederverwendungs- und Releaseautorität werden nicht erweitert.
- Zwei Prüfpfade, Beleg und bestehendes Release-Runbook sowie Target/Notes; keine Änderung an Workflows, fünf geschützten Planern, Wetterlogik oder Datenautoritäten.
- Vor-Merge-Inventardrift durch eine nachträgliche PR-Textkorrektur dokumentiert; Metadaten vor kombinierter Qualifikation abschließen, vollständige Drift-Sperre erhalten.

## MID v2026.12.28.4 · 2026-12-28 · Amtliche Warnungen passend zum Standort

- Vier geprüfte DWD-Diffs #1531, WORKER_VERSION .3 erhalten; gemeinsame CAP-, MeteoAlarm- und Luftfahrthelferschnittstellen unverändert.
- Strukturelle Ringprüfung, keine vollständige OGC-Topologievalidierung; offizielle DWD-GeoServer-Topologie vorausgesetzt.

## MID v2026.12.28.3 · 2026-12-28 · Wetterfusion und höhengerechtes Lernen

- Exakte Übernahme des fachlich geprüften 72-Pfade-Pakets #1488; keine neuen globalen Gewichtungskoeffizienten, Anbieter oder dauerhaften Anfragen.
- Gemeinsamer XYZ-Kontext für App, Ereignisplanung, Startvorladung und Wetterzwilling; bekannte, fehlende, echte Null- und negative Höhen werden unterschieden.
- Erneute vollständige Qualifikation auf tatsächlich promovierter Stable erforderlich; globale empirische Kalibrierung bleibt offen.

## MID v2026.12.28.2 · 2026-12-28 · Verlässlicher Release-Abschluss und Pages-Provenienz

- Vorfallsgebundene Gegenrelease für Installer52237425263/1; strikte Identitäts- und Main-Drift-Prüfung, keine zusätzliche Schreibwiederholung.
- Fünf identische Workflowspiegel und exakte native/Pages-Profilregistrierungen; vollständige Pflichtgates unverändert.
- Exakte A/B-Containertrennung der Widgetprüfung; native Swift-RED/GREEN-Ausführung auf dem Host bleibt zwingend, sämtliche JS-/Wire-Prüfungen in beiden Armen bleiben erhalten.
- Rootpin und persönliche native Freigabe bleiben zwingend; dieses Target allein ist keine Aktivierung.
- Exakte Pages-Provenienz der veröffentlichten Basis nach erfolgreicher Stable-Promotion und fehlgeschlagenem Finalizer; Originaljobs, signierte Claims, Archivdigest und öffentliche Bytes bleiben verpflichtend.
- Neue vorfallsgebundene Gegenrelease #1517 nach drei vor Build/Deploy fehlgeschlagenen Versuchen von52273261914; alle45 Originaljobs, neuer Owner-Rootpin und persönliche native Freigabe bleiben zwingend.
- Vorhandene Draft-Testzuordnung führt bei nativen Zulassungsänderungen den bestehenden Swift-Hosttreiber aus; echte Legacy-RED/Current-GREEN-Prüfung vor Ready, keine Container- oder frühere-Head-Anrechnung.
- Gezielter Originaljob-Logabruf erfasst Kontrollbytes mit aktueller Runner-CLI ausschließlich im Speicherpuffer; keine Terminalausgabe, neue Rechte oder Wiederverwendung verbrauchter Freigaben.
- Vorfallsgebundene äußere Start-/Finish-Paarung entfernt redundante verschachtelte Vorfallsabrufe:144 Rootrequests weniger; vollständige frische Grenzen, dreifacher Recheck und Restbudgetprüfung vor Mutation bei unveränderter475-Requestgrenze.
- Qualifiziert unabhängige App-Archive prüfen ihre Webidentität/version/index bytegenau und dürfen keinen RUC-Namensraum tragen; Legacy-RUC-Belege und separate Daten-/Issuer-/Readergates bleiben vollständig.

## MID v2026.12.28.1 · 2026-12-28 · Verlässliche MOSMIX-Winddaten

- #422: strenge MOSMIX-Windaufnahme, keine aus Mittelwind abgeleitete Böe, keine fiktive Windrichtung, Berliner Tagesgrenzen und lückenlose Parameterabdeckung.
- Native RED 52205664363/1 FAILURE; GREEN 52212467970/1 SUCCESS am vorqualifizierten Produktbaum. Kanonischer Target-Head benötigt erneut eigene vollständige Qualifikation.
- Keine Änderung von Temperatur-/PoP-Fusion, Gewichten, Höhenlogik oder Requests; keine empirische Forecast-Skill- oder Gerätefreigabe.

## MID v2026.12.27.8 · 2026-12-27 · Verlässliche Winddaten für Wetter-Widgets

- #422 / #1503: optionale v1-Verfügbarkeit, strenge Windaufnahme vor Fusion, numerische Rückwärtskompatibilität, sichere vorbereitete Swift-Böenanzeige und Anzeigeeinheiten.
- Tatsächliche Swift-Codable-/Formatter-Gegenprobe: ursprünglicher Legacyguard RED, korrigierter Snapshot GREEN mit 60 Assertions. Vollständige kombinierte kanonische Qualifikation erforderlich.
- Unabhängiger Gesamtbranchreview: bekannte Böe bei unbekanntem Mean durch Math.max(NaN,gust) verworfen; finiteMeanGuard an beiden vorhandenen Gust-Transformationen, neun echte gewichtete Responsekontrollen RED→GREEN; Gewichte und Requests unverändert.
- Web-/Worker-Veröffentlichung und native Quellvorbereitung; keine TestFlight-/AppStore-/WidgetKit-/Geräte-/VoiceOver-Freigabe. Alte Clients ohne Maskenauswertung werden nicht rückwirkend korrigiert.

## MID v2026.12.27.7 · 2026-12-27 · Verlässliche Sonnenscheindauer

- #374 / #1493: sechs unverändert übernommene Produkt- und QA-Pfade; keine Favoriten-, Datenautoritäts- oder Modellgewichtungsänderung.
- Strengere verhaltensbasierte Mapper- und Labeltests statt veralteter Strukturannahmen.

## MID v2026.12.27.6 · 2026-12-27 · Ortsfavoriten zuverlässig speichern

- Favoritenpersistenz mit transaktionaler Spiegelgruppe, Revisions- und Tombstone-Abgleich, Hydration-Barriere und konfliktfesten Mutationen; keine neue Datenautorität oder Abhängigkeit.
- Bestehende Regressionen und reale Favoriten-Browserprüfungen erweitert; keine physische iPhone-/iPad-Abnahme.

## MID v2026.12.27.5 · 2026-12-27 · Amtliche Warnungen im Ortsvergleich zur richtigen Zeit

- Zeitprojektion der amtlichen Warnungen von den stündlichen Wettermetriken getrennt; gemeinsamer Timer berücksichtigt Empfang, CAP-Beginn und CAP-Ablauf ohne zusätzliche Netzabrufe. Wetterfenster, Profilranking und amtliche Quellen bleiben erhalten.
- Vier SHA-identische Produkt-/Regressionsblobs aus #1489, keine Änderung an App.tsx, Datenautoritäten, Warnschwellen oder bestehenden Browserassertionen. Historischer .4-Favoriten-Scrolltimeout bleibt dokumentierter, nicht ursächlich behobener Befund.

## MID v2026.12.27.4 · 2026-12-27 · Verlässliche Sonnenscheindauer in der Prognose

- Zentrale Sonnenschein-Zulassung akzeptiert endliche Zahlen und bestehendes dezimales/exponentielles NUM-Altformat, keine implizite JavaScript-Konvertierung von Booleans, Arrays, Objekten, leeren oder ungeeigneten Strings. Bestehende physikalische Grenzen bleiben unverändert.
- Drei SHA-identische fachliche Blobs aus Vorbereitung #374; bestehende Helper- und Original-Mapper-Regressionsprüfungen erweitert. Keine neuen Tests, Netzabrufe, Quell- oder Science-Pins; separat vorab konvertierender Current-Mapper und Zeitachsen-/Live-Restumfang nicht Bestandteil.

## MID v2026.12.27.3 · 2026-12-27 · Verlässliche Warnlage für alle Favoriten

- Vorhandene 6-Minuten-Empfangsalter-Validierung wird gemeinsam verwendet. Ein einziger Timer aktualisiert den sichtbaren Warnstatus bei Ablauf; Offline-/Resume-Prüfung macht keine neuen periodischen Warnrequests.
- Der bestehende begrenzte Mehrort-Ladevorgang fragt pro Ort einmal amtliche Warnungen ab, auch wenn der unabhängige Prognoseabruf fehlschlägt. Exakte Anfrageidentität schützt gleichnamige/verlegte Favoriten; bisherige Prognose-/Ensemble-Ranking- und Quelllogik bleiben erhalten.
- Bestehende Ortsvergleichsregression und Browserprofile um zeitabhängige Warnzustände, kontrollierte Teilantworten, Wiederverbindung, exakte Ortsidentität und Textstress ergänzt.

## MID v2026.12.27.2 · 2026-12-27 · Verlässlicher amtlicher Warnstatus

- #1481 + ec326ae288f65318cf07bcc9941d318b17f1fb75: Transport-Receipt bis App und Refresh; Ablauf sechs Minuten, Wiederabruf fünf Minuten ab Empfang; bestehender Drei-Minuten-Cache und Retry-Kadenz bleiben.
- Acht fachliche Pfade plus Erweiterung der vorhandenen Browserprüfung und Anpassung der veralteten Ortskopf-Textassertion sowie des Favoriten-VM-Scopes an die verifizierte Receipt-Semantik. App-Warnhunks auf .1 übertragen, Bergwetter und C-LAEF-Scope unverändert. Kein Eingriff in amtliche Warnschwellen, neue Datenautoritäten oder API-Last.

## MID v2026.12.27.1 · 2026-12-27 · Bergwetter passend zum gewählten Skigebiet

- #1474: 2,0-km-Liftabstand und Vorrang für die Talstation am Ort (3 km), einmalige Profilrevision. Vorhandene Stationsauswahl und Meteorologielogik unverändert.
- 7 originalgetreue Donor-Blobs, gezielte Sölden/Mandarfen- und Persistenztests. Die räumliche Gebietsabgrenzung bleibt heuristisch; bestehende Pflichtgates unverändert.

## MID v2026.12.26.7 · 2026-12-26 · App-Bauumgebung: Node-24-Sicherheitsstand

- Teilpaket #1065 / #1460 / #1475: 16 allgemeine Workflow-Paare, Installer-/Deploy-Spiegel und exakte Runtime-Verträge mit Node 24.24.0. Das signierte Browserabbild bleibt vorerst Node 22.
- 12 dedizierte wissenschaftliche Workflows und ihre offenen Originaldatenbefunde bleiben unverändert; keine Änderungen an Datenautorität oder Science-Pin.

## MID v2026.12.26.6 · 2026-12-26 · Kompaktere Wetterphasen im 14-Tage-Trend

- Nachbesserung der in Stable 2026.12.26.5 beobachteten mobilen Regression (51976648770/1, Core 1): Abstände und explizite Zeilenhöhe der Wetterphasen.
- Isolierter Produktfix aus dem unveränderten Claude-Donor #1475; Node-24-Runtimewechsel separat zurückgestellt, bis Originaldaten-Piloten qualifiziert sind.

## MID v2026.12.26.5 · 2026-12-26 · Flugwetter mit Gefahren auf einen Blick

- #1464 (zu #446): neue Datei ft und Feld echoTop im Datenbau; braucht einen neuen Wissenschafts-Pin in MID-Data.
- #1463: ungenutzte 14-Tage-Ansicht, zweites Diagramm und vier Stylesheets entfernt.

## MID v2026.12.26.4 · 2026-12-26 · Klima und Langfristtrend klarer aufgebaut

- #1457: 258 alte CSS-Regeln ersetzt oder entfernt; Berechnungen, Quellen und Schwellen unverändert.
- #1459 (#1065): Installer-Datei für Node.js 24.24.0 vorab registriert, noch ohne Wirkung.

## MID v2026.12.26.3 · 2026-12-26 · Niederschlagsarten klar unterscheidbar, Fluggefahren in Stufen

- #1451 (zu #446): Grenzen 2500/1500/700/300/200 ft über Grund; Nebel gilt als RED und bleibt schraffiert.
- #1453 (zu #446): eine Gefahrenskala, Vektorkacheln für Küsten, Grenzen und Orte.
- #1454: Farbpalette der Niederschlagsarten, Einblendung in Heute, Schneehöhe bis 600 m Höhenabstand nur innerhalb von 5 km und ab 2000 m, Klimatabelle.
- #683: Zwölf Abrufe bleiben für ICON-EU und ICON Global reserviert. Randzellen mit Gitterpunkt, aber ohne RUC-Wert, brauchten das Limit bisher auf.
- #1458: Dependabot bündelt alle Capacitor-Pakete.

## MID v2026.12.26.2 · 2026-12-26 · Technische Korrektur für künftige Updates

- #1456: Die einmalige Merge-Reservierung lässt jetzt auch Datumsversionen zu (Folgefehler aus #1446). Vorfallprofil claimName2 für #1455.

## MID v2026.12.26.1 · 2026-12-26 · Niederschlagsart auch am Rand des Modellgebiets

- #683: RUC und ICON-D2 teilen dasselbe native Gitter. Bestätigt außerhalb liegende Zellen werden bei den D2-Modellen nicht mehr angefragt; vorher erschöpften die Teilabrufe das Limit, bevor ICON-EU antworten konnte. Unbekannte Zellen gelten nie als außerhalb.
- Erstes Release mit Datumsversion (#1446).

## MID v0.9.85.703 · 2026-12-26 · Vorbereitung auf Versionsnummern nach Datum

- #1446: Die Release-Werkzeuge kennen Datumsversionen JJJJ.M.T.n; einzige Regel ist isNextMidVersion. Dies ist das letzte Release der Reihe 0.9.85.
- Zwei Vergleiche behoben, die Versionen ab 2027.1 als älter eingestuft hätten.
- 24 alte Prüfungen auf die Reihe 0.9.85 entfallen, die fachlichen Prüfungen bleiben.

## MID v0.9.85.702 · 2026-12-26 · Glatteis bleibt erhalten, Extremwetter-Ausblick sofort

- #1442: Der Glatteiscode bleibt nur, wenn das Ersatzmodell kein Glatteis melden kann, flüssigen Niederschlag zeigt und unter 3 °C liegt; es entsteht nie neues Glatteis.
- #1444 (#1045): Der ältere Stand wird nur auf Anforderung geliefert und nicht gespeichert; Gewitter und Starkregen können darin fehlen, der Hinweis sagt das.
- #1443: reine Links, keine Übernahme von Betriebsdaten; ersetzt #1440.
- Tiroler Stationsdaten: vorgeschriebene Quellenangabe „Land Tirol - data.tirol.gv.at“ und eigene Kennung beim Abruf.
- Nicht geprüft: echte Geräte, VoiceOver, Safari.

## MID v0.9.85.701 · 2026-12-26 · Jetzt am Berg: gemessene Werte je Höhenstufe

- #1439 (#510, #1045). Quellen: lawinen.report, SLF, Wetterdienst Südtirol; keine zusätzlichen Abrufe.
- Niederschlagsart (#683): Open-Meteo hat die ICON-Metadaten umbenannt und leitet weiter. Der Phasendienst folgt jetzt genau einer Weiterleitung auf derselben Adresse, im bestehenden Abruf- und Zeitbudget; vorher fielen alle Ersatzmodelle aus.
- Mittelwind und Maximum exakt 0 bei höchstens 2 °C gelten als unbekannt, nicht als Windstille.
- Deutschland hat hier noch keine Messwerte. Nicht geprüft: echte Geräte, VoiceOver, Safari.

## MID v0.9.85.700 · 2026-12-26 · Fluggebietskarten vorbereitet

- #1361 (#446). Zusammenführung mit dem Datenbau je Modell: Die Flugfelder entstehen im ICON-D2-Prozess mit eigenem Zeitlimit; ein Ausfall lässt alle anderen Karten unberührt. Echter Lauf 26.12., 06 UTC: 27 von 27 Stunden, 9 von 9 Vereisungsterminen.
- Sichtbar erst nach neuem Wissenschafts-Pin in MID-Data mit persönlicher Zulassung.
- Nicht enthalten: allgemeine Sichtweite, Turbulenz in der Höhe, Gebirgswellen, Jetstream. Kein Vergleich mit Beobachtungen; echte Geräte, VoiceOver, Safari nicht geprüft.

## MID v0.9.85.699 · 2026-12-26 · Exportstudio und Klima klarer geordnet

- #1438 vollständig. Wirkungsgleichheit des CSS-Abbaus je gebauter Datei unabhängig nachgeprüft (67.429 Angaben); Unterschiede nur bei Klima, Export-Formular und der ungenutzten Komponente MidInsight.
- #1393: lucide-react 1.94.0 auf 1.95.0, Versionsprüfungen nachgezogen.
- Nicht geprüft: echte Geräte, VoiceOver, Safari.

## MID v0.9.85.698 · 2026-12-26 · Ruhigere Ansicht „Aktuell“ und einheitliche Info-Knöpfe

- #1435. Rund 55 KB weniger ausgeliefertes CSS (unkomprimiert, 25 Dateien, 1.202.401 auf 1.147.396 Byte).
- Wirkungsgleichheit des CSS-Abbaus je gebauter Datei unabhängig nachgeprüft (67.730 Angaben); Unterschiede nur bei Info-Knöpfen, Messwertzeilen, ungenutzten Klassen und zwei unsichtbaren Unschärfe-Regeln.
- Nicht geprüft: echte Geräte, VoiceOver, Safari.

## MID v0.9.85.697 · 2026-12-26 · Vorhersage kompakter und klarer lesbar

- #1432 vollständig; Folgestände von #1421, #1424 (nur Dokumentation), #1429 (ganze Tage beim Einzelabruf der Prognosefusion, NOAA NAM als eingestellt markiert) und #1430.
- Von #1430 entfällt die zweite Korrektur des Tempo-Felds, weil v0.9.85.695 dieselbe Überdeckung bereits behebt.
- Symbolrangfolge gebündelter Stunden: Gewitter, gefrierender, dann starker, mäßiger und leichter Niederschlag; WMO-Codenummern sind keine Rangfolge. Das Tagessymbol nutzt jetzt dieselbe Rangfolge: Ein leichter Schneeschauer verdeckt starken Schneefall nicht mehr.
- Nicht geprüft: echte Geräte, VoiceOver, Safari.

## MID v0.9.85.696 · 2026-12-25 · Gemessene Schneehöhen je Höhenstufe, 14-Tage-Diagramm in voller Breite

- #1422 (Entfall der Einzeldiagramme einschließlich Wind und Sonne vom Projekteigentümer am 25.12.2026 bestätigt), #1426.
- Schneemessungen: Lawinenwarndienst/Hydrographischer Dienst Tirol, GeoSphere, SLF, DWD (CC BY 4.0), Südtirol über Open Data Hub (CC0).
- Schneehöhenprognose geprüft mit GEFS an 42.010 Fällen; für das Modell der App n/a. Stationsabdeckung lückenhaft.
- Nicht geprüft: echte Geräte, VoiceOver, Rechenzeit im Cloudflare-Betrieb.

## MID v0.9.85.695 · 2026-12-25 · Amtliche Warnungen für jeden Ort, klare Kartenlegende

- #1429, #1430.
- Außerhalb Deutschlands hängt die Landbestimmung bei fehlender Angabe weiter am Geodienst im Browser.
- Nicht geprüft: echte Geräte, Safari, VoiceOver.

## MID v0.9.85.694 · 2026-12-25 · Pollenflug für ganz Deutschland, Extremwetter-Ausblick antwortet sofort

- Der erste Installationslauf hielt vor dem Build an, weil GitHub Pages bei v0.9.85.693 einen Zwischenversuch abgelehnt hatte. Dieses Gegenrelease erkennt genau diesen einen, vollständig belegten Stand an; die allgemeine Prüfung bleibt streng.
- Enthält auch v0.9.85.693 (#1425, #1407): „Heute“ ohne seitliches Scrollen und lesbares 24-Stunden-Profil. Diese Version ist live, hat aber keinen eigenen Katalogeintrag.
- #1421, #1424, #1423. Die Erneuerung im Hintergrund kann nach einem Abbruch durch Cloudflare wieder anlaufen.
- #1423: Modellkarten werden auf mehreren Kernen berechnet; wirkt erst nach einer eigenen Zulassung der Datenversorgung.
- Pollenstufen über „keine“ sind mangels aktueller Belastung nur mit Testdaten geprüft. Nicht geprüft: echte Geräte, VoiceOver.

## MID v0.9.85.693 · 2026-12-25 · Heute: 90 Minuten ohne Scrollen, lesbares 24-h-Profil

- #1407: rund 75 konkurrierende Stilregeln durch einen Eigentümer ersetzt.
- Meteorologie, Schwellen, Warnlogik und Datenquellen unverändert.
- Nicht geprüft: echte Geräte, VoiceOver.

## MID v0.9.85.692 · 2026-12-25 · Aktueller Niederschlag, Klimahäufigkeiten und Flugdiagnosen fachlich korrigiert

- #1416, #1417, #1418, #1419.
- Turbulenz und Tropopause sind eigene Diagnosen von MID, keine amtlichen Flugwetterprodukte. Trefferquote gegen Pilotenmeldungen: n/a.
- Nicht geprüft: echte Geräte, VoiceOver, Windows PowerShell.

## MID v0.9.85.691 · 2026-12-25 · ICON-Karten bis +180 h, Ausblick nach DWD-Schwellen

- #1405, #1411 (Nachtrag), #1404, #1406.
- Die drei DWD-Originalläufe werden im Source-Gate einmal statt doppelt geprüft und gleichzeitig gerechnet; die Pflichtprüfung bleibt.
- Nicht geprüft: echte Geräte, VoiceOver, Widgets auf dem Gerät.

## MID v0.9.85.690 · 2026-12-25 · Extremwetter-Ausblick repariert, Warnmengen und Schneemengen richtig

- #1408, #1409, #1411. Warnschwellen unverändert.
- Kein Nachweis einer besseren Prognosegüte; es sind Einheiten-, Zeit- und Lagefehler behoben.
- Nicht geprüft: der neue Ausblick-Worker im Dauerbetrieb, echte Geräte, VoiceOver, Widgets auf dem Gerät.

## MID v0.9.85.689 · 2026-12-25 · Lesbare 7-Tage-Kurve, 14-Tage-Ensembles im Widget-Export

- #1401, #1402: rund 290 unbenutzte CSS-Klassen entfernt, Start-CSS etwa 125 kB kleiner.
- manifest.json des Widget-Exports bleibt rückwärtskompatibel (12 Standardbilder, Ensembles getrennt).
- Nicht geprüft: echte Geräte, VoiceOver, Widgets auf dem Gerät, PowerShell-Downloader unter Windows.

## MID v0.9.85.688 · 2026-12-25 · Karten bleiben bei DWD-Ausfall sichtbar, kürzerer Release-Ablauf

- #1397: Kartenausfall, Darstellung und fehlende Termine.
- #1400: Browserprüfungen laufen nur noch im einzigen erreichbaren Design „next“; der Vergleich einer nicht ausgelieferten Komponente entfällt. Breiten, Hell/Dunkel, Zeitlimits und Gates unverändert.
- Nicht geprüft: echte Geräte, VoiceOver, Widgets auf dem Gerät.

## MID v0.9.85.687 · 2026-12-25 · Höhenangaben bei amtlichen Warnungen, genauere Windwerte, Satellit neben Radar

- #1390, #1391, #1398. Zwei frühere Kartenfestlegungen (kein Satellit im Nowcast, keine H/T im Synoptik-Komposit) auf Nutzerbefund geändert, Prüfungen angepasst.
- Datenleser rucDataCatalog.ts wieder exakt auf dem von MID-Data qualifizierten Stand; die Änderung aus .682 ließ dort jede Abnahme scheitern. Ein Test schützt die Datei.
- Warnstufe, amtlicher Text, Zählung und Sichtbarkeit unverändert; andere Länder ohne Höhenangabe, weil die Einheit nicht geprüft ist.
- Nicht geprüft: echte Geräte, VoiceOver, Widgets auf dem Gerät.

## MID v0.9.85.686 · 2026-12-25 · Radar-Nowcast außerhalb Deutschlands wieder da, Bergwetter lesbarer

- #1392: neue amtliche OPERA-Adresse mit ECMWF-Sicherung; DWD RV bis 130 km Abstand zu einem DWD-Radar. Die alte Adresse lieferte live HTTP 502.
- #1387, #1388, #1394: Schwellen und Berechnungen im Bergwetter unverändert, nur die Rangfolge der Symbole; 576 alte CSS-Regeln entfernt.
- Beide Änderungen an MountainWeather.tsx sind einzeln über Prüfsummen belegt.
- Nicht geprüft: echte Geräte, VoiceOver, Widgets auf dem Gerät.

## MID v0.9.85.685 · 2026-12-25 · Aktuelle Karten- und Build-Bibliotheken

- #1309, #1318: MapLibre 6.23.1, Vite 8.4.5, TypeScript 7.1.2, PostCSS 8.5.35, Lucide 1.94.0, @types/react 19.3.4.
- Exakte Versions- und Prüfsummenverträge gemeinsam nachgezogen; Budgets, Security-Overrides und Capacitor unverändert.
- Kein eigener Leistungsgewinn gemessen. Nicht geprüft: echte Geräte, VoiceOver, Widgets auf dem Gerät.

## MID v0.9.85.684 · 2026-12-25 · Einheitliche Gestaltung für Reise, Flug, Events, Suche und Einstellungen

- #1335, #1340, #1347, #1380, #1381: gemeinsame Bausteine statt Einzellösungen; ersetzte CSS-Regeln entfernt.
- Die Fokusprüfung der Favoriten misst jetzt das sichtbare Element statt einer ausgeblendeten Altleiste.
- Nicht geprüft: echte Geräte, VoiceOver, Widgets auf dem Gerät.

## MID v0.9.85.683 · 2026-12-25 · Einheitliche Gestaltung, reparierte Kopfleiste, schnellerer Start

- #1325, #1326, #1329, #1331: gemeinsame Bausteine statt Einzellösungen; rund 3.700 ersetzte oder unerreichbare CSS-Regeln entfernt.
- Sieben Prüfungen entfernter Ansichten entfallen, weitere an den neuen Aufbau angepasst; Begründung in docs/design.
- Absturzschutz für den Kartenbereich (Idee aus #868).
- Vier langsame Browserprüfungen laufen mit begrenzter Parallelität statt nacheinander; Fälle, Prüfungen und Zeitlimits unverändert.
- Nicht geprüft: echte Geräte, VoiceOver, Widgets auf dem Gerät.

## MID v0.9.85.682 · 2026-12-25 · Fehlende Wetterdaten ehrlich anzeigen, Modelldaten zuverlässiger laden

- Gesamtaudit C1 und C2. Datenkatalog: höchstens drei Versuche, nur bei 404, Prüfsumme unverändert Pflicht.
- Ohne Windrichtung entsteht kein lokaler Frontkandidat.
- #1333 und #1376: Rollen von Spezial- und Leit-Chats, Arbeitsprinzipien für Codeänderungen in AGENTS.md.
- Offen: Fehlen Wettercode und Bewölkung gleichzeitig, bleibt „Bedeckt“.

## MID v0.9.85.681 · 2026-12-25 · Events und Reisen aktuell, klare Wetterlegende, einheitliche Rundung

- #1370 (#1045): Automatik startet bei freier Abrufschlange; fällt eine Quelle aus, bleibt der letzte Stand.
- #1375: Legende, Farben und Texte nach DWD-Codeliste; nie gezeichnete Wetterzeichen entfernt.
- #1377: Nutzerentscheidung vom 24.12.2026 zur Anzeige; Rohwerte, Schwellen, Warnstufen und Exporte unverändert.
- Favoritenleiste: Der vom Browser nachgereichte Klick wird auch an seiner Position erkannt, wenn die Leiste inzwischen gerollt ist.
- Radar-Browserprüfung leitet App-Importe aus App.tsx ab; fehlende Importe brechen das Gate nicht mehr.
- Nicht geprüft: echte Geräte, VoiceOver. Bei geschlossener App gibt es keine Aktualisierung.

## MID v0.9.85.680 · 2026-12-25 · Glatteis sichtbar, Regenende erkannt, Modellläufe richtig datiert

- #1369 (#1045): gemeinsame Regel für Tag, Nacht, Kurzwort, Event und Bergwetter; nur Gewitter geht vor.
- #1374: aktuelle Open-Meteo-Laufverzeichnisse; GEM Global erhielt mit einem Lauf vom Mai zu wenig Gewicht im Konsens.
- #1378: trockener Rest der laufenden Stunde zählt nur bei lückenlosen 5-Minuten-Werten.
- Offen: Im Bergwetter kann Glatteis ein schwaches Gewitter knapp überstimmen (Nacharbeit an #1369).
- Nicht geprüft: echte Geräte, Widgets auf dem Gerät.

## MID v0.9.85.679 · 2026-12-25 · Kein Quellenausfall erscheint mehr als Entwarnung

- #1373: Leere Liste nur bei vollständigen Quellen; DWD-CAP bis 40 Dokumente, Polygon mit Aussparung entscheidet.
- Eigene Gegenprobe des Leit-Chats: 16 Orte im Normalbetrieb identisch zu .678; bei simuliertem MeteoAlarm-Ausfall Störungsmeldung statt leerer Liste.
- Folge: Fällt außerhalb Deutschlands eine der beiden MeteoAlarm-Quellen aus, erscheint dort öfter „nicht bestimmbar“.
- Nicht geprüft: echter Ausfall im Betrieb, echte Geräte.

## MID v0.9.85.678 · 2026-12-25 · Umgebungskarte ohne leere Bilder

- #1319 (#853): Das vorige Bild bleibt nur mit eigener Zeit und Quelle sichtbar, bis das nächste gezeichnet ist.
- #1336 (#889): Renderer weit entfernter Karten werden freigegeben und rechtzeitig neu gestartet.
- Kartentest: Der neue Renderer-Test läuft einmal je Durchlauf auf Teil 2/3.
- Nicht geprüft: Safari, echte Geräte, VoiceOver, echte OPERA-Dateien.

## MID v0.9.85.677 · 2026-12-24 · Bewölkung folgt den Meldungen in der Nähe

- #1360 (#1045): gewichtetes Mittel naher Meldungen statt verschobenem Modellwert; keine Wolkenschicht über der Gesamtbewölkung.
- 197 DWD-Stationen: mittlerer Fehler der aktuellen Bewölkung -20 % (ICON-EU) und -21 % (ECMWF).
- Vorab-Kriterium in einer Klasse verfehlt: klare Stunden bei +1 h mit ECMWF 2,5 % schlechter, mit ICON-EU 8 % besser. Vom Projekteigentümer am 24.12. in Kenntnis entschieden.
- Kartentest: Teil 3/3 riss am 24.12. in 3 von 15 Läufen das 13-min-Limit. Breitenunabhängige Prüfungen laufen jetzt einmal je Durchlauf, das 1440-px-Paar teilt sich einen Browser. Alle Fälle, Prüfungen und Limits bleiben.
- Nicht geprüft: ICON-D2, METAR/CAVOK, Ausland, echte Geräte.

## MID v0.9.85.676 · 2026-12-24 · Amtliche Warnungen laden schneller

- #1368: Zweiter DWD-Server nach 1,5 s oder sofort nach einem Fehler; erste gültige Antwort zählt, Gesamtlimit 8 s. Kein Zwischenspeicher.
- Eine Antwort ohne Warnliste gilt als Fehler, nicht als warnfrei.
- Vergleich an 9 Orten mit echten DWD-Daten: gleiche Warnungen, 2,9 bis 12,1 s vorher, 1,7 bis 2,5 s nachher (24.12., je ein Lauf).

## MID v0.9.85.675 · 2026-12-24 · Messungen in der Nähe wirken stärker und länger

- #1348, #1350, #1354 (#1045): an DWD-Stationen kalibrierte Gewichtung; das Nachtgewicht je Station ist ausgemustert. Vom Projekteigentümer am 24.12. entschieden.
- Mittlerer Fehler Temperatur -9 bis -13 %, Taupunkt -16 bis -23 %.
- Bekannter Nachteil: nachts etwas mehr Fehler über 5 K (0,85 auf 1,03 %).
- Nicht geprüft: ICON-D2, private Stationen, Ausland, echte Geräte.

## MID v0.9.85.674 · 2026-12-24 · Amtliche Warnungen bleiben bei offener App aktuell

- #1366: Eigene Schleife nach dem Erstabruf auf Basis von createForecastFusionRefresh; Wiederholung nach 5, 15 und 60 s, danach alle 5 min, nur im Vordergrund.
- Echter Build mit zwei HTTP-502-Antworten: .673 bleibt auf nicht bestimmbar, .674 erholt sich nach 5 s.
- Nicht geprüft: echte Geräte, aktive amtliche Warnung live.

## MID v0.9.85.673 · 2026-12-24 · Event-Center wieder vollständig sichtbar

- #1363: Die Ortsleiste liegt auf Ebene 990 statt 1900, also über den Seiteninhalten und unter dem Kopf. Feste Versatzwerte des Event-Centers entfallen.
- Neue Prüfung: Die Ortsleiste muss unter jeder Kopf-Ebene liegen.
- Nicht geprüft: echte Geräte, VoiceOver, native Builds.

## MID v0.9.85.672 · 2026-12-24 · Sommer- und Winterübersicht, Schneeregen in den Karten

- #1343 (#724): Alle Ebenen eines Termins in einer geprüften Datei; Phase aus DWD-Mengen desselben Zeitraums. Ohne Übersichtsdaten bleibt die bisherige Feldpaar-Karte.
- #1353 (#683): Schneeregen als zusätzliche Liste; der DWD-Wettercode bleibt unverändert. Ältere Daten bleiben lesbar.
- Kartentest im Vergleich zu .670 nicht langsamer: 53,3 statt 59,1 s und 71,0 statt 70,7 s (je ein Lauf, lokal).
- Nicht geprüft: Safari, echte Geräte, VoiceOver, vollständiger Datenlauf. Schneeregen-Schwellen aus einer Winterlage.

## MID v0.9.85.671 · 2026-12-24 · Gefühlte Temperatur ohne Lücke, Böen der letzten Stunde

- #1358 (#1045): Die Stunde trägt die Herkunft ihres UV-Index (uvSourceId); interpoliert wird nur innerhalb derselben UV-Quelle.
- #1356 (#1045): Höchstwert aus sechs 10-Minuten-Meldungen der bereits geladenen DWD-Datei, kein zusätzlicher Abruf; −999 bleibt fehlend. Die Anzeige liegt im Mittel knapp 2 kt höher.
- Kartentest: Die beiden 1024-px-Fälle eines Teils laufen parallel wie schon 844 px. Alle Fälle und Zeitgrenzen bleiben. Anlass: Source-Gate 51622328445 erreichte auf einem langsamen Rechner die 13-min-Grenze.
- Nicht geprüft: echte Geräte, VoiceOver, WidgetKit.

## MID v0.9.85.670 · 2026-12-24 · Niederschlag als Spanne, Sturmwerte am Berg

- #1321 (#1147): P10–P90 der nativen Ensemblemitglieder, erweitert um die MID-Punktprognose; Zulassung ab zwei Modellfamilien, zehn Mitgliedern und 65 % der erwarteten Mitglieder. Punktprognose, Quantile, Schwellen und Warnlogik unverändert.
- Gemessene Trefferquote der Spannen (ECMWF- und NOAA-Ensembles gegen DWD-Stationen): 82 bis 93 % innerhalb. Bei Starkregen ab 10 mm liegt die Messung an Tag 2 in 47 % der Fälle darüber.
- #1338 (#1045): UTCI über 17 m/s Wind als Obergrenze gekennzeichnet, gemeinsame Zulassungsprüfung, Zusatzabfrage überschreibt keine Höhenwerte mehr.
- Nicht geprüft: echte Geräte, VoiceOver, WidgetKit.

## MID v0.9.85.669 · 2026-12-24 · Schnellere Datenaufbereitung

- #1337 (#541): Exakte Quantile mit einer Sortierung je Block statt np.nanquantile. Mit einem kompletten DWD-Lauf (560 GRIB-Dateien) bytegleich; EPS-Produkte 406,5 auf 14,8 s, Extremzeiträume 86,3 auf 2,4 s (je ein Lauf, kein GitHub-Rechner).
- Im Betrieb kostete die bisherige Rechnung im Median 443 s je vollem Datenlauf (n = 7). Der Gewinn dort ist noch nicht gemessen.
- #1342 (#541): Fertige Karten eines unveränderten Modellzyklus werden je Modell parallel direkt von MID-Data geladen. Unabhängig nachgemessen am 24.12.: 89,2 auf 9,1 s (je ein Lauf, kein GitHub-Rechner), 179 Dateien und Index bytegleich. Hash-, Größen-, Alters- und Vollständigkeitsprüfung unverändert.
- Vier überholte Prüf- und Kandidatendateien sind entfernt. Keine Änderung an App oder Worker.

## MID v0.9.85.668 · 2026-12-24 · Ortsleiste und Flug-Streckenbriefing korrigiert

- #1346: officialCoverage wertet den mitgelieferten Quellenstatus aus; fehlender oder unbekannter Status gilt als nicht geprüft. Keine Schwellen, Diagnosen oder Worker geändert.
- #1341: Eine Kopfleiste mit einem Stil-Eigentümer (ContextBar.module.css), gemessene Höhe --mid-context-bar für Sprungziele, 55 alte CSS-Regeln entfernt.
- Nicht geprüft: echte Geräte, VoiceOver, WidgetKit.

## MID v0.9.85.667 · 2026-12-24 · Zuverlässigere Veröffentlichung

- 9 von 59 Installerläufen scheiterten vor der Auslieferung; jeder brauchte eine Recovery mit zwei persönlichen Freigaben. Die Selbstheilung griff nie, unter anderem weil die GitHub-CLI jede Protokollzeile mit UNKNOWN STEP kennzeichnet.
- Neue Regel: genau eine vollständige Wiederholung, wenn derselbe Git-Tree sein Source-Gate bestanden hat und noch nichts ausgeliefert wurde. Build, Signatur und alle Prüfungen laufen neu; ein zweiter Fehler führt immer zum HOLD.
- Rückrechnung mit den echten GitHub-Daten: 9 von 9 früheren Abbrüchen hätten die Bedingungen erfüllt.
- Grenzen: Keine Wiederholung nach begonnener Auslieferung, bei Abbruch, bei Recovery-Merges oder abweichendem Tree. Keine neuen Rechte. Die Wiederholung selbst ist im echten Betrieb noch nicht belegt.

## MID v0.9.85.666 · 2026-12-24 · Mehr ICON-Karten: Wind, Böen, Wolken und Schnee

- Zusammengeführt aus #1330 und #1339 (#446, #724). Jeder Kartenpunkt bekommt den Wert der nächsten DWD-Originalzelle; fehlende Zellen bleiben leer, eine fehlende Schneefallgrenze wird nie 0 m.
- Builder und Veröffentlichungsprüfung nutzen eine gemeinsame Dateiliste. Bei Speichermangel entfallen die neuen Karten zuerst.
- Prüflauf mit DWD-Originaldateien 51531495232 bestanden.
- Wirkt in MID-Data erst nach einem neuen Wissenschafts-Pin mit Zulassung. Geschätzt rund 59 MB mehr Daten je Lauf; alle neuen Bodenkarten sind auf 7 Minuten begrenzt.
- Grenzen: Gletscher führt das Modell mit festen 40 m. Keine Neuschneesumme, keine Lawinen- oder amtliche Warnaussage. Safari und echte Geräte nicht geprüft.
- Gegenrelease #1344: Installer 51540096024 baute und signierte erfolgreich, ein einziger Browsertest verlor Stylesheet-Belege beim Neuladen. Die Sicherung ist jetzt lückenlos; die Anforderungen an die Belege sind unverändert.

## MID v0.9.85.665 · 2026-12-24 · Starkregen an Messstationen wird erkannt

- Teilpaket aus #1045 (#1327): Die Schranke von 60 mm/h galt für den hochgerechneten Stundenwert und verwarf schon 10,4 mm in 10 Minuten. Neu ist eine gemeinsame Grobfehlergrenze von 400 mm/h; darüber gilt der Wert als fehlend und wird nicht gekappt.
- Die Station mit dem höchsten Gewicht bleibt innerhalb von 5 km immer im Mittel, ob nass oder trocken.
- Geprüft mit DWD-10-Minuten-Werten (Weglassen je einer Station, Mai bis September 2026): CSI ab 6 mm/h 0,108 auf 0,125, ab 30 mm/h 0,016 auf 0,034; MAE unverändert.
- Grenzen: Geprüft ist die räumliche Schätzung der aktuellen Regenrate, nicht die Vorhersage. Kurze Schauer bleiben schwer erfassbar. Amtliche Warnungen, Abrufe und Abhängigkeiten sind unverändert.

## MID v0.9.85.664 · 2026-12-24 · Gefühlte Belastung nur aus vollständigen Daten

- Teilpaket aus #1045 (#1320): Prognosefusion und Bergwetter rechneten fehlende Eingaben als 0. Beispiel Berg, 2500 m, −10 °C, 15 kt: ohne Windwert −9,6 statt −35,0 °C, jetzt kein Wert.
- Eine gemeinsame Zulassung in utciFromOutdoorState mit den Grenzen von „Aktuell“ und 90 Minuten. Anbieterwerte bleiben als solche gekennzeichnet; Lufttemperatur ersetzt keinen fehlenden gefühlten Wert.
- Polynom, Strahlungsschätzung, Belastungsstufen und Warnungen sind unverändert. Kein neuer Abruf, keine neue Abhängigkeit.
- Grenzen: Sturm im Bergwetter wird weiter mit 17 m/s gerechnet, ohne dass die Anzeige darauf hinweist. Prognosegüte und Häufigkeit der Fälle sind nicht gemessen.

## MID v0.9.85.663 · 2026-12-23 · ICON-Karten auf die neue DWD-Quelle umgestellt

- #1328 (#446): Der DWD hat die bisherigen Dateien von ICON-D2 und ICON-EU auf regelmäßigem Gitter nach dem 30.11.2026 eingestellt. tools/ruc/dwd_icon_v1.py ist jetzt die einzige Stelle für Pfade, Laufkoordinaten und Gitterzuordnung.
- Jeder Kartenpunkt erhält den Wert der nächsten Originalzelle, ohne Mittelung oder Extrapolation; ohne nahe Zelle bleibt er leer. Lauf, Gültigkeitszeit, Einheit, Gitterkennung und Zellzahl werden geprüft. Schemas unverändert.
- Der entfallene regelmäßige ICON-Global-Umweg und ein defektes Altskript sind entfernt, auch aus der Pflichtdateiliste.
- Grenzen: Der Synoptikschritt dauert im Prüflauf 640 s. Wirksam werden die ICON-Daten erst, wenn MID-Data seinen Wissenschafts-Pin auf diese Stable setzt und der Projekteigentümer das zulässt. Physische Geräte nicht geprüft.
- Gegenrelease #1332: Installer 51432842116 baute und signierte erfolgreich, fünf Prüfjobs stoppten vor ihren Regressionen, weil GitHub den Lauf beim Jobwechsel kurz als wartend meldete (Ursache durch Ausschluss bestimmt). Ein aktiver Lauf ohne Ergebnis gilt jetzt als aktiv; alle übrigen Prüfungen sind unverändert.

## MID v0.9.85.662 · 2026-12-23 · Gemessener Niederschlag in voller Höhe

- Teilpaket aus #1045 (#1317): Die Hyperlokalanalyse verrechnete auf 60 Minuten normierte Stationswerte mit einer 15-Minuten-Modellsumme. Beispiel: Station und Modell einig bei 4 mm/h ergab 2,23 mm, jetzt 4 mm.
- Niederschlag stammt nur noch aus Messungen amtlicher und professioneller Stationen. Das Stationsmittel rechnet jede Menge zuerst mit ihrem Messintervall auf 60 Minuten um. Gemessene 0 bleibt 0, fehlende Werte bleiben fehlend.
- Der Modellhintergrund fragt keine Menge mehr ab; alte Zwischenspeicher mit Menge werden einmal neu geladen. Kein neuer Abruf, keine neue Abhängigkeit, keine Änderung an Warnungen.
- Zwei Prüfungen, die das alte Verfahren festlegten, folgen der neuen Regel. Neuer Test führt die ausgelieferte Analysefunktion aus.
- Grenzen: Eine bessere Prognosegüte ist nicht nachgewiesen. 10-Minuten-Werte werden weiter auf eine Stunde hochgerechnet und überschätzen kurze Schauer.
- Gegenrelease #1323: Der Merge von #1317 stand auf Main, der Installer startete wegen einer unbestätigten Reservierung nie. Das Rücklesen darf jetzt höchstens zweimal wiederholt werden, das Anlegen bleibt einmalig. Der Grund eines Halts wird protokolliert. Die konkrete Ursache des Vorfalls ist nicht belegt.

## MID v0.9.85.661 · 2026-12-23 · „Ab jetzt“ im einheitlichen Design

- Design-Block R3 (#1277): gemeinsames Modul ShortTermWorkspace.module.css; abgelöste Regeln sind entfernt statt überlagert. Initiales CSS 1.749.894 auf 1.734.324 Byte roh.
- Aktuell: „Niederschlagsrisiko jetzt“ auf der Skala der übrigen Aktuell-Werte.
- P1 aus #1147: modelAgreementSummary behauptet bei Lücken, Ensemblerand oder schwacher Datenbasis keine durchgehende Konfidenz. Berechnung und Schwellen unverändert.
- Fünf Regressionen prüfen dieselbe Absicht am neuen Stylemodul; neue Tests vergleichen die Skala mit dem 7/14-Tage-Bereich und decken die 14-Tage-Zusammenfassung ab.
- 24-h-Diagramm: Die Auswahlknöpfe brechen auf schmalen Geräten um, statt abgeschnitten zu scrollen. Source 51341673978/1 fand das bei 320 px mit breiterer Ersatzschrift. Die Browserprüfung deckt es jetzt schriftunabhängig über Zeichenabstand nach WCAG 1.4.12 ab.
- Offen bleiben die kleinen Beschriftungen im 24-h-Diagramm. Keine Änderung an Workflows, Abhängigkeiten, Datenautoritäten oder Budgets.

## MID v0.9.85.660 · 2026-12-23 · Niederschlagsphasen nennen ihren Tag

- clockWithDayLabel in src/timeDisplay.ts ergänzt „morgen“ oder den Wochentag nach dem Kalendertag der angezeigten Zeitzone; verwendet für alle sieben Zeitangaben des Kurzfrist-Niederschlagstexts.
- Neuer Test deckt Folgetag, Mitternacht, UTC, 23- und 25-Stunden-Tage und Jahreswechsel ab. In test-precipitation-prealert-095356 wurde nur der im Quelltext gesuchte Funktionsname angepasst.
- Erster Release aus der Zone claude/* nach Aktivierung des Rulesets „MID Claude Agent Branches“ (30310749); zugleich operative Abnahme der Zone.
- Keine Änderung an Berechnung, Schwellen, Warnungen, Datenautoritäten, Abhängigkeiten, Workflows oder Testbudgets.

## MID v0.9.85.659 · 2026-12-23 · Gleichberechtigte Agentenzone in der geschützten Releasekette

- claude/* wird in allen aktiven Stufen der bestehenden Releasekette nach denselben Regeln wie chatgpt/* und codex/* zugelassen (Grundlage #1312, enthält #1311).
- Zusätzliche Sperre: Der Publisher hält claude/*-Releases mit HOLD_ZONE_UNPROTECTED, bis ein Repository-Ruleset die Zone gegen Anlegen, Ändern, Löschen und Force-Push schützt. Die Veröffentlichung dieses Pakets öffnet die Zone daher nicht allein.
- Neue Prüfung tools/ci/agent-branch-zones.test.mjs hält die Zonenlisten aller Stufen gleich.
- Koordinationsvertrag: ChatGPT und Claude koordinieren gleichberechtigt; genau ein produktiver App-Release-Train bleibt.
- Keine Änderung an App-Code, Meteorologie, Datenautoritäten, Rulesets, Tokenrechten, Pflichtgates oder Testbudgets.
- Integration durch Claude im ausdrücklichen Auftrag des Projekteigentümers vom 23.12.2026 über die bestehende geschützte Releasekette.

## MID v0.9.85.658 · 2026-12-23 · Amtliche Warnlage punktgenau und unabhängig von der Prognose

- Selektiver Transfer des geprüften Pakets #1307, Head a525517a1226abb6ad13d43572351c2eb233612b / Tree ac316c0c32cee84edd1e0fe7ef88c3d3e2088c85, konfliktfrei auf promovierte .657 zusammengeführt.
- Fixturekorrektur 8f9644f031b598540578e24afbe27101e2e237ca: verify-radar-forecast-browser-0985139 bindet das ausgelieferte CurrentNowcards-CSS-Modul, useRadarTickLayout und die echte WeatherWorkspace. Bestehende Assertions unverändert, zusätzliche Wirksamkeitsprüfung der Modul-Styles.
- Doppelter 650-m-Warncache der App entfernt; der vorhandene Worker-Client bindet Warnantworten an die vollständige Anfrage. Kein Rückfall auf abgelaufene Warnantworten, unvollständige Antworten und unbestätigte Quellen gelten nicht als leere Warnlage.
- Sicherheitskorrektur: transitive Produktionsabhängigkeit es-toolkit 1.46.1 → 1.53.2 (GHSA-mc5p-3gj7-h877, HIGH, behoben ab 1.53.1), reine Lockfile-Änderung innerhalb der von Recharts 3.11.3 erlaubten Spanne. Die betroffene Funktion template wird von Recharts nicht importiert; keine nachgewiesene Ausnutzbarkeit in MID.
- Radar-Zeitachse: Bei großer Schrift erhält die Einheit eine eigene Zeile, und die erste Stunde verzichtet nur bei Platzmangel auf das wiederholte „Uhr“. Ursache des Core-1-Befunds in Source 51265350540/1 war ein echter Layoutfehler bei breiten Ersatzschriften, kein Testfehler. Neue Prüfungen: Überdeckung mit den Achsentexten und Zeichenabstand nach WCAG 1.4.12; Zeitmarken und Fünf-Minuten-Daten unverändert.
- Keine Änderung an Warnschwellen, amtlichen Texten, Schweregraden, Modellen, Datenautoritäten, direkten Abhängigkeiten, Workflows oder Testbudgets.
- Integration durch Claude im ausdrücklichen Auftrag des Projekteigentümers vom 23.12.2026 über die bestehende geschützte Releasekette.

## MID v0.9.85.657 · 2026-12-22 · Umfeldkarten zügiger wechseln und Originalbilder wiederverwenden

- Selektiver Transfer genau der acht geprüften Source-/QA-/Dokumentblobs aus Donor #1304, Head 6947555908a82719092fd6ab152a276934cfc798 / Tree cb24032a726a0b7877b5a586255cc3fe5dd2ed7d.
- Alle acht .655-Preimages sind auf promovierter .656 unverändert; vollständiger übriger .656-Baum einschließlich Browserparität, CSS-Lifecycle-Barrieren, Plist-Kompatibilität, Schutzverträgen und Datenautoritäten erhalten.
- Maximal drei bereits verifizierte PNGs je frischem Katalog und Ort, bestehendes 24-MiB-UTF16-URLbudget; keine Vorabdownloads oder neue Persistenz.
- Unveränderte WMO-Pixel und nearest-cell-Zellzuordnung; Frame-Retry behält die ausgewählte UTC-Stunde, Katalog-Retry bleibt getrennt.
- Neue exakte kombinierte Draft-/Source-/Signer-/Consumer-/Originaldaten-/Produktions-/Deploy-/Stable-/Kataloggates bleiben erforderlich. Historische Vorqualifikation 50862335582/1 wird nicht als neue Head-Abnahme ausgegeben.

## MID v0.9.85.656 · 2026-12-21 · CodeQL-Sicherheitsprüfung konsistent aktualisiert

- CodeQL init/analyze gemeinsam auf offiziellen4.39.7-Commit536ab0cf61cdc964bbc218ac93b5274e7c297b2c; aktive und kanonische Workflowspiegel sowie Sync-Generator konsistent.
- Vorhandene Pin-/Regenerations-/Maintenance-Erwartungen auf Originalpin fortgeschrieben; keine Assertion, Negativprobe, Inventar- oder Gateentfernung.
- Vollständiger .655-Produkt-/Versions-/Worker-/Datenautoritätsbaum erhalten. Unabhängige Source- und Produktionsgates bleiben zwingend.
- Regulärer koordinatorgeführter Source-Einstieg gemäß promovierten Verträgen; ursprüngliche fehlgeschlagene .655-Nachfolgerqualifikation unverändert erhalten. Keine behauptete automatische Anschlussabnahme und keine Wiederholung.
- Recovery: vollständige Wetterkartenprofile auf8/8/8 ausgeglichen; alle24 regulären Profile, achtUmfeldfälle und die vollständige20-Zyklen-Probe bleiben erhalten.
- Die native Werkzeugkette verwendet den originalen korrigierten Plist-Parser mit kleiner Git-gebundener CommonJS-/Buffer-Kompatibilität; unveränderte HIGH-/CRITICAL-Audits, exakte unabhängige Owner-Pins und vollständige native Gates bleiben zwingend.

## MID v0.9.85.655 · 2026-12-21 · Aktuell, Orte und Pollen: gemeinsame responsive Wetteransichten

- Exakter R4-/Skybar-/7d-Bereinigungs-Transfer des gesicherten Designheads53ac1765ab087df3cc8c1022e874cf54051ca916 auf tatsächlicher.654; vollständiger Stable-Baum und Karten-P0 erhalten.
- Historische CSS-Regressionsverträge bleiben erhalten; gezielte Stilllegung nachgewiesener Altregeln und gemeinsame WeatherWorkspace-Komponente.
- Keine Datenautoritäts- oder Dependencyänderung. Ausschließlich das gemeinsame Draftjobfenster nach Original-Laufzeitabbruch20→25Minuten; alle Einzelprüfungs-, Qualitäts-, Source-/Installer- und Größenbudgets erhalten.
- Ungenutzte historische Skybar-Schienenregel entfernt; strikter historischer CSS-Vergleich bleibt über exakten Blob-Inversschritt erhalten.
- Ungenutzte alte 7d-A/B/C-Komponente und 20.662 Byte zugehöriges CSS entfernt; verbleibende Unit-, Niederschlags- und Kontrastprüfungen auf den gemeinsamen ForecastWorkspace übertragen.
- Zusätzlicher Latenzdonor nach P1-Review wieder herausgenommen und SHA-verifiziert als eigenständige pfaddisjunkte Vorbereitung#1304 gesichert. Alle Umfeld-/Kartenhelfer und ihre Pflichtprüfungen in dieser Release entsprechen tatsächlicher.654.

## MID v0.9.85.654 · 2026-12-21 · Karten nach Grafikunterbrechungen zuverlässig wiederherstellen

- P0-Korrektur der in .653-Postrevision50807905933/1 belegten Reihenfolge webglcontextlost → style.load → webglcontextrestored.
- Bestehenden Cleanup erst nach beiden Signalen seit letztem Kontextverlust genau einmal abschließen; Schutz alter Instanzen, referenzierter Quellen und Cleanupfehler erhalten.
- 13 gezielte Unitfälle prüfen den tatsächlichen Produktcallback einschließlich Negativmutation. Keine Timeout-, Matrix-, Budget-, Workflow-, Datenautoritäts- oder Dependencyänderung.

## MID v0.9.85.653 · 2026-12-21 · Aktuelle Umfeldkarten: Originalbilder laden und Grafikfehler abfangen

- Selektive Übernahme des gesicherten Kartenpakets #1297 auf promovierter .652, inklusive unabhängig geprüftem OPERA-Cleanup-Fix.
- Echte Nullwerte und gepaarte NoData, originale Modellläufe/Gültigkeiten, native Radar-Viertelstunden, bestehende Radarkatalog-Timeouts und Foreground-Refresh erhalten.
- Deterministische React-/MapLibre-Gegenproben für Resolve/Abort/Continuation, Moduswechsel, Retry und Unmount; keine Datenautoritäts-, Abhängigkeits-, Budget-, Planner- oder Workflowänderung.

## MID v0.9.85.652 · 2026-12-21 · Niederschlag grafisch und Tagesprognosen angemessen präzise

- Ein gemeinsames Wahrscheinlichkeitsraster und gemeinsame horizonabhängige Formatter ersetzen redundanten Tooltip-Fließtext.
- Explizite native, geschätzte, Stundenmaximum- und unbekannte Herkunft; defensive Fensterprüfung, unveränderte Rohwerte/Plotgeometrie und erhaltene zugängliche Quantil-/Extrembeschreibungen.
- 85 zusätzliche Consumer-/SSR-Assertions im bestehenden Pflichttest, vollständige bestehende Inventare und fünf geschützte Planer unverändert; tatsächliche Stable .651 als Basis.

## MID v0.9.85.651 · 2026-12-21 · Kurzfristprognose: fehlende Niederschlagswerte und native Schneemengen erhalten

- Selektive Übernahme des ref-freien Fachdonors08e3929fc1473fafa727860a542146e0cbca2efa/Tree7a0bd7b63847fb5ad384c57f118850d75d0c4e56 auf tatsächliche promovierte .650. Der frühere .648-Donor ist Herkunft, keine aktuelle Releasebasis.
- Strikte numerische Feldzulassung einschließlich Verfügbarkeitsmasken vor Arithmetik; öffentliche Missing-Werte bleiben NaN. Dimensionslose Wassermengenquotienten ersetzen die Addition von Regen-mm, Schauer-mm und Neuschnee-cm. Keine neue Dichteannahme, keine Änderung von Radar-/Ankergewichten oder globaler Reconciliation.
- Neuer Pflichtregressionstest führt 37 Fälle am tatsächlichen öffentlichen Builder aus und prüft Missing, Null, unabhängige PoP, native cm, Masken, unveränderte Eingaben und 40/200mm. Drei zusätzliche Radargrenzfälle erhalten bekannte Radar-PoP unabhängig vom Modell und verwerfen fehlende Radarcoverage. Zwei historische Textguards werden auf die identische Cloud-/Intervallprüfabsicht hinter expliziter Feldzulassung aktualisiert; beide aktiven Regressionsinventare ergänzt. Fünf geschützte Planner, Workflows, Budgets, Datenautoritäten und Abhängigkeiten bleiben unverändert.
- Begrenzte Datenintegritätskorrektur, keine empirische Forecast-Skill- oder vollständige APR-Abnahme. #1147 und der grafische Tagespräzisionsdonor6ed5c4afcbc023eb4492eccba5aabb7404cd5734 bleiben eigenständig offen.

## MID v0.9.85.650 · 2026-12-21 · Thermisches Empfinden per Touch und Tastatur erklären

- Gesichertes R4-Delta 47e2f31967c15699b568a624df1dbc947230221f/Tree0f9279e6d395e7350ff386d4b4cec77537f104b3 selektiv auf tatsächliche promovierte .649-Basis übernommen; kein alter Vollbaum.
- CurrentUtciHighlight verwendet vorhandenes AppInfoHint/AppPortalPopover mit 44px-Touchziel. Derselbe Beschreibungstext, UTCI, Providerfallback, Missing, Klassifikation, Rundung und Windfloor bleiben unverändert. Kein neuer Overlay-, Wetterdaten- oder Abhängigkeitspfad.
- Vorhandene C21-Browsermatrix prüft den neuen Zugang innerhalb der tatsächlichen Current-Sektion zusätzlich in ihren bisherigen 36 Profilen. Eigene Drei-Zustands-Komponentenmatrix ergänzt den Vergleich zur exakten .649-Basis. Keine Pflichtfälle, Budgets, Planner oder Workflowspiegel geändert.
- Dieses Paket schließt nur den bedienbaren R4-Erklärungszugang. R4 insgesamt, R5–R11 und vollständige Ab-jetzt-Neugestaltung bleiben offen. Native Geräte-, WidgetKit- und VoiceOver-Abnahme wird aus Browserprüfungen nicht abgeleitet.

## MID v0.9.85.649 · 2026-12-20 · Originale Prognoseübersichten, optionale Diagramme und klarer Modellvergleich

- Gezieltes Delta cb6daa3fdf6edb481e7b709f5cf3994f4a8ed0a7..f3e029db3296b8ed6a5028c2098c34a796d1bc86 auf tatsächliche .648-Stable a289e2e0c6e4335bb7e5005fc40af9225b458995/Tree3ec26193ff7fb3f157528e59984055b1b2d27ca9 integriert.
- Zwei überlappende Harness-Pfade semantisch zusammengeführt: tatsächliche CSS-Module und JS-Ausgabewahl bleiben erhalten; Provider-DST weiterhin auf tatsächliche Forecast-Zeilen beschränkt und nur die ausdrücklich geänderte Mengenpräsentation angepasst.
- Neueste Nutzerpräzisierung ersetzt die stets geöffnete Diagrammgalerie: originale Primärübersicht vor den optionalen Diagrammen, getrennte Aufklappzustände je Horizont und Reset bei Orts-/Zeitzonenwechsel. Keine Diagrammberechnung oder Plot-Mounts für geschlossene Einzeldiagramme.
- Kompakte Modellspannen bleiben innerhalb des unveränderten 125px-Vertrags: redundante vertikale Abstände entfernt, Modellkern P25–P75 und keine Grenzen der Punktprognose sichtbar bewahrt; alle160 Originalbrowserfälle übervierWindeinheiten sowie1643Unitprüfungen lokalPASS.
- Keine neue Abhängigkeit, Workflow-, Publisher-, Datenautoritäts-, Rechte-, Kosten- oder Budgetänderung. Alle 1103 Regressionen und historischen Shards unverändert erhalten.
- Vollständige frische kombinierte Draft-, Source-, Signer-, Consumer-, Produktions-, Deployment-, Stable- und Kataloggates erforderlich. R4–R11 und vollständige Ab-jetzt-Neugestaltung sind nächste autorisierte Arbeit, kein Abschluss aus diesem Paket.
- Lange Original-Ensemblelegenden umbrechen innerhalb ihrer Fläche auchbei200%Textvergrößerung; keineSchriftverkleinerung undkeineGrenzlockerung. Original40RegulärkontexteamvorherigenHeadPASS;gezieltebeide200%-KontexteamFixPASS;gesamtefrische42-/96-AbnahmeamfinalenHeadnochpflichtig.
- OriginalerSource50689220127/1 erreichte inCore4 undNativeMap jeweils die unveränderte13-Minuten-Schrittgrenze ohnebislanggemeldetenAssertionsfehler. Der neue42-/96-SVG-Browserlauf führte unabhängigeKontexte seriell aus. Derselbe vollständigeSzenariobody mitallen41Assertions/48Interaktionen/18Matrizen läuftjetztmaximalzweifachCPUseitig begrenzt, mitfrischemBrowserjeKontext undvollständigerBereinigung. Karten-/WebGL-Prüfungen/GPU-Limits, fünfPlanner,1103Einträge,Workflow-/TestfristenundBudgetsbleibenunverändert. NeuevollständigeNativeGatesamkorrigiertenHeadpflichtig;keinneuerReady-/Queue-/Claim-/Retryvorgang.
- Originalinstaller50693372451/1FAIL einzigCore2Consumer156426148131 vorQuittung/Regression: INVENTORY_ARTIFACTS_COUNT_MISMATCH. UnabhängigerSignerundneunandereProduktionsgruppenSUCCESS;allezehnnachgelagertenCommit/Worker/Pages/Stable/KatalogjobskorrektSKIP. KeinReplay. RecoveryPR1286erhälteigenständigeninventory649OwnerpinmitgenauelfgeändertenPfaden,frischemHead/TreeundneuerpersönlichernativerFreigabe. Alte623/634Profile/Originalclaimsbleibenunverändert.
- BestehendehöchstensdreiGET-Inventarproben(1s/3s)auchfürtypisierteZeilenüberschüssebeibehalten;keineMischung/Normalisierung/partiellenErfolge. Duplikate/ungültigeIDs/CountsoderZeilen>=100/fremdeEndpunktekeinRetry. NachAusschöpfungnurbegrenzteZähldiagnose,alleStrict-,Signatur-,Originalbytes-,Chronologie-undPflichtgateserhalten. OriginalAPIantwortfehlt;konkreteUrsachenheilungnichtbewiesen. FrischevolleNativeDraft/Source/A-B/Signer/zehnConsumer/Produktion/Deployment/Stable/Katalogabnahmeverbindlich.

## MID v0.9.85.648 · 2026-12-20 · Gemeinsamer Premium-Wetterausblick für sieben und vierzehn Tage

- Einziger Runtime-Kandidat1284, ursprüngliche Design-Quellen89482da20775d1a0cc3cbde38de725b45a1f0104 und additive Neuschnee-/Harness-Quellen e8bf279c38c1aa273a63c534573d347ba19b6700/f4ee685e3e2c898425822b369bbfaf6e4fac437d erhalten. Kein konkurrierender R2-PR oder Publisher.
- Gezielt auf tatsächlicher Stable647 requalifiziert. Alle .647-App-/Kurzfrist-/Radar-/Berg-/Planungs-/Wassersport-Mengenklassen erhalten; normativer Farbgeber, Zeit-/Feld-/Einheiten-/NoData-Semantik und Rohsummen bleiben verbindlich.
- Gemeinsames CSS-Modul wird verzögert geladen und in den bestehenden Offline-Artefaktbaum aufgenommen. Vollständige erforderliche native A/B-, Build-/Signer-/Consumer-/Produktionsgates sind neu zu erfüllen.
- Vorherige gezielte NativeDraft-Fehler bleiben historisch FAILURE. Das Tageslicht-Harness fordert beide JavaScript-Einstiege und interpretiert die zusätzlich erzeugte CSS-Datei nicht als JavaScript; numerische Sonnenauf-/untergangs-, Missing- und Intervallassertions bleiben unverändert.
- Alle1103 bestehenden Regressionen und ihre historische Shard-Zuordnung bleiben erhalten. Keine Budgetanhebung, neue Abhängigkeit, Workflow-, Datenautoritäts-, Rechte- oder Kostenänderung.
- R2 ist ein kohärenter Runtime-Baustein. R4–R11 und vollständige weitere Ab-jetzt-Neugestaltung bleiben offen. Keine vollständige App-, physische Geräte-, Native-Build-, WidgetKit- oder VoiceOver-Abnahme aus Chromium ableiten.
- Der überlappende LC2.52-Prototyp061c9314c412baa12098fcd818f53057d1bb7e32 bleibt inaktiver Donor; nur der optionale mean.displayValue-Verbraucher und gezielt geprüfte Interaktionsideen wurden übernommen. Kein gesamter Transfer seines unvollständigen Diagnosezustands.
- NativeDraft50667256329/1 auf092f16141bd9ef4f62da657c6cb5117a16cafd71 hielt nach213 vorherigen Skripten an einer veralteten lokalen expanded-State-Namensbindung an. Die konkrete Prüfung fordert nun weiterhin geschlossenen lokalen und Parent-Default sowie die explizite kontrollierte Tagesauswahl. Alle anderen Layout-/Skybar-/Fachassertions bleiben unverändert. Verbleibende338 Originalskripte lokal gesammelt diagnostisch bestanden, fünf reine tsc-PATH-Umgebungsfehler mit unverändertem Original-PATH korrigiert; kein vollständiger Native-PASS und kein Retry daraus. Normaler testgebundener Draft-Fast-forward mit sämtlichen frischen Gates.
- Erster vollständiger Source50671487489/1 amcb6 blieb historischFAILURE: Provider-Zeitbrowser wartete auf entfernte alte7d-Karten; Offlinebrowser forderte einen aus dem Appbaum entfernten alten14d-Export. Präzise Harness-Korrektur bindet echte gemeinsame Tageszeilen/-details sowie die tatsächlich importierten ForecastWeatherPhases undForecastWorkspace. Alle30DST/Providerfälle, unveränderte23/25h-Akkumulationsassertions und sämtliche ursprünglichen Computed-/SVG-/Pixel-/Cold/Warm-/Mixed-Coverage-Prüfungen bleiben verpflichtend. Offlineprüfung fordert zusätzlich beide tatsächlichen Renderer samtCSS bei real abgeschaltetem Server; Originallauf wird nicht wiederholt. Normaler Source-FF vorMerge und alle frischen Gates erforderlich.
- Vollständige Sammlung des ersten Source50671487489/1: dreiCoregruppen, alledreiUnifiedMap-Gruppen undMountainSUCCESS; NativeMap/BrowserState/Core2historischFAIL, insgesamtvierbetroffeneWrappertests. Core2-HauptprüfungderWidgetstandorte/54PNG-Fällebestand, erstderverschachtelteAPR-BrowserbundlerbrachwieWidget-KurvenabstandmangelsCSS-Ausgabepfadab. Zwei präzise Esbuild-Konfigurationen kompilieren und übernehmen die tatsächlichen CSS-Module und wählen JavaScript ausdrücklich als JavaScript; alle numerischen, Kontrast-, Missing-, Geometrie- und Interaktionsassertions bleiben unverändert. Lokal:30Provider-DST-Fälle,96Forecast-Windeinheitenkontexte,48ChromiumCSS-/SVG-/Layout-/Pixel-/Cachefälle inklusivebeiderOffline-Renderer,10Widget-AbstandsprofilemitvierWindeinheiten und80APR-Profilemit100/200ProzentTextPASS. WebKit bleibt dem vollständigen frischen nativen Gate vorbehalten; keine Geräte-/Live-Datenabnahme. InsgesamtfünfTest-/Notizenpfadegegen initialencb6, keinerleiProduktcodeänderung.

## MID v0.9.85.647 · 2026-12-20 · Einheitliche Regen- und Neuschneeklassen in den Prognoseansichten

- Vorhandenes aprAmountClass wird über gemeinsame DOM- und String-/SVG-Verbraucher aus ungerundeten Daten angesprochen; keine neue Modellfusion, API, Dependency oder CSS-Schicht.
- Meteorologie-Donor30f67be996f27f650907a279d51bbd23d033ced4/Tree97798d1295dd448363c79f4dafa97d1b63e07005 selektiv übernommen und vier App-Anschlüsse plus Nachsicht7890536248 ergänzt.
- Historischer Mountain-Vollquellvergleich erhält sein Originalgolden; acht exakte, beidseitig blobgebundene inverse Anzeigehunke gelten ausschließlich auf der Vergleichskopie. Numerische Summen, Phasen, Messschnee, Layout und wirklicher Browser bleiben separat Pflicht.
- Veraltete wortwörtliche Helper-/Einzelwert-UI-Assertions wurden gezielt auf die beauftragten gemeinsamen Verbraucher umgestellt. Numerische DST-, Akkumulations-, NoData-, PoP-, Kontrast-, Originaldaten- und Layoutprüfungen bleiben erhalten.
- R2-ForecastWorkspace weiterhin außerhalb des produktiven App-Importgraphs, #1277 und übrige Redesignblöcke offen. Keine vollständige App-Redesign-/APR-Adapter-/Geräte-/VoiceOver-Abnahme behauptet.
- NativeDraft50654338681/1 hielt zwei weitere alte Anzeige-Assertions in test-precipitation-form-snow-units an. Ausschließlich die Wassersport-/Inline-Helperbindung ist auf den vorhandenen gemeinsamen phasentreuen Klassenverbraucher angepasst; ursprüngliche ausführbare Niederschlags-/Schneeeinheiten-/WMO-Phasentests unverändert. Kein GesamtPASS oder Ready aus dem Fehllauf.
- NativeHost50657982601/1 stoppte vor jeder privilegierten Aktion mit PR_EVENT, weil Donor1282 noch auf einem generischen Vorbereitungsbranch lag. Der neue Kandidat verwendet unverändert denselben Produktivcode auf dem vertraglichen chatgpt/v0.9.85.647-forecast-amount-classes-Zweig und erhält eine eigenständige frische Gate-Abnahme. Kein647Producer-Recheck/Ready/Claim/Dispatch aus dem alten Fehlversuch; Der spätere kanonische Recheck wurde separat einmalig verbraucht: Owner7891720969, Host50660265685/1, Originalproducer156299625022 einmal, Root50653336797/2 mit unabhängigen Verifiern und Controller erfolgreich; niemals wiederholen.
- Source50660890272/1 hielt vor Merge eine weitere obsolete Mountain-Schnee-Helperassertion in Core4Job156323169026 an. Der gemeinsame Klassenverbraucher wird nun mit korrektem snowfall-Parameter geprüft; alle ursprünglichen Akkumulations-/Vollständigkeitsassertions bleiben unverändert. Normaler Fast-forward am selben Ready-PR, keine Queue-/Claim-/Ready-/Producerwiederholung und vollständige neue Source-Gates.
- Derselbe Source meldete Core2Job156323168955: Das Radar-Extraktionsharness lud die aktualisierte reale App-Komponente ohne deren neuen ForecastAmountValue-Import. Der echte gemeinsame Verbraucher wird im Browserharness mitgebündelt, kein Stub und keine Lockerung von Browserpixel-, Coverage-, Originalsumme-, Szenario-, NoData- oder Overflowassertions.

## MID v0.9.85.646 · 2026-12-20 · Einheitliche Niederschlagsklassen und präzise Kontrastabnahme

- Die bestehende aprAmountClass-Primitive liefert die kompakte Primärausgabe des gemeinsamen DailyPrecipitationValue; der vorhandene APR-Resolver und seine unveränderten Zulassungs-/Zeit-/Quellenregeln bleiben für echte Modellspannen maßgeblich.
- Die vorbereitete R2-Projektion verwendet dieselben Klassen, unveränderte numerische Diagrammwerte und zugelassene Quantilgrenzen. R2-Workspace noch nicht produktiv eingebunden; übrige Redesignblöcke bleiben offen.
- Produktive Revision50645183997/1 auf Stable645 hat einen Kalibrierungsfehler der Hintergrundmessung offengelegt: ausgeblendete Textfüllung ließ Textkontur und Schatten stehen. Jetzt werden alle Textpaints kurz maskiert und vollständig einschließlich Priorität restauriert; Farb-/Flächenlayout, ursprüngliche Profile und4.5:1 bleiben unverändert. Schwarzer Text auf weißem Grund mit schwarzer Kontur: vorher1:1, nachher21:1. Beide Original-Lowcontrast-Kontrollen bleiben Pflicht.
- Nur neue native kombinierte Draft-/Source-/Signer-/Consumer-/Installer-/Deployment-/Stable-/Revisionsgates können dieses Paket abnehmen. Keine physischen Geräte-, VoiceOver- oder Live-APR-Nachweise.
- Source50649409716/1 bewahrte korrekt die23-/25-Stunden-Summen, erwartete im nativen Provider-Zeitbrowser aber noch sichtbarePunktmengen. Der Browser prüft weiterhin exakte numerische Summen, eindeutige Stunden und Epochabstände; zusätzlich jetzt identische sichtbareMengenklasse und genaueBest-Match-Summe in beiden tatsächlichenVerbrauchern, geschlossen undgeöffnet. Numerische DST-/Originaldatenprüfungen bleiben unverändert; Klassen- und zugängliche Genauigkeitsprüfungen sind getrennt.

## MID v0.9.85.645 · 2026-12-20 · Design Evolution und Premium-Profi-Grundlage mit originaltreuen Niederschlagsfenstern

- Selektive Integration von Design1274 auf tatsächlicher Stable644; Reflow-, Fokus-, gemeinsame Formatter- und Widget-Fixes bleiben erhalten.
- Radar d328075 und Ensemblefenster32b9f046 kombiniert; tägliche Cache-/NoData-Integrität aus dem neueren Design bleibt erhalten. weather.ts wird aus kanonischen Fragmenten erzeugt.
- R0/R1/R3 aus1277: CSS-Module und echte Premium/Pro-Einstellungen integriert, abbestelltes Wolkenbild entfernt. R2-Workspace noch nicht produktiv verkabelt; vollständige Funktionsparität und übrige Updateblöcke bleiben offen.
- Im neuen Workspace ersetzt der bestehende tägliche APR-Resolver die allein auf Memberzahlen gestützte Niederschlagsrange. Ohne qualifizierte Originalfenster/Provenienz keine Bandaktivierung; Punktwerte bleiben erhalten. Sieben neue semantische Gegenproben.
- Lokale1598UnitPASS/5Umgebungsskips, beideTypeScriptprojektePASS vor finaler Metadatenbindung. Native kombinierte Draft-/Source-/Installer-/Deploymentgates bleiben erforderlich. Kein Geräte-/Live-APR-/empirischer Forecast-Skill-Nachweis.
- Qualifizierten Chromium-Pfad an ältere CDP-Consumer weitergeben; native Prüfung der vier produktiven Revisionsfehler bei unveränderten Pflichtgates.
- Source-Befund50634900701: Bergwetter-Neuschnee über zentralen Overview-Kontext wieder in ganzen cm mit <1-cm-Spuren; ursprüngliche visuelle Assertions erhalten. Gemeinsame Mengenformatierer wählen künftig die echte Bergwetter-Browserabnahme samt frischem Build explizit aus.
- Isolierte Read-only-Source-/Installer-Container erhalten absichtlich keinen Host-GITHUB_ENV-Kanal. Browserpfad nur über tatsächlich vorhandenen Actions-Kanal weiterreichen; beide echten Engine-/DOM-Prüfungen bleiben immer Pflicht. Sieben funktionale Prozessgrenztests decken beide Modi und Fehlerfälle ab.
- Vollständige Source50636172450: Temperaturgruppen passen ihre Spalten an schmale Ansichten und größere Schrift an; originale strenge Reflow-Assertions bleiben erhalten. Beide Standortvergleichs-Fixtures verwenden den echten Ensemblecache-Schreiber statt eines duplizierten alten Cacheformats. Draft wählt bei Cache-/Verbraucheränderungen beide Browserprüfungen explizit aus. Historische Testannahmen auf den abwärtskompatiblen Formatterkontext und tatsächlichen numerischen Vollständigkeitsguard aktualisiert.
- Favoriten: Die breite Switch-Transition animierte auch die Tastaturfokus-Kontur von 0 auf 2px. Animation auf Hintergrund und Randfarbe begrenzt; Fokus wird sofort sichtbar. Originale Fokus-, AX-, Tastatur-, Touch- und Persistenzassertions bleiben unverändert streng.
- Historischer CSS-Cascadevergleich: geprüfte Fokus-/Temperaturkorrekturen werden nur in der Vergleichskopie über vollständige neue→vorige Blobbindungen und exakte inverse Hunks rekonstruiert. Bisherige Kandidatenpins, Stable-Blobs und .169-Golden unverändert; tatsächliche Produktions-CSS und originale echte Browserprüfung bleiben separat. Draft wählt bei kanonischem CSS/Projektions-Sidecar diese vollständige Prüfung ausdrücklich aus.
- Native Source50638377259 erkennt zusätzlich einen fontabhängigen Niederschlag-Labelüberlauf in Classic320. Mobile Definitionszeilen erlauben echten flexiblen Umbruch für Label, Symbol und lange Werte; Schriftgrößen/Assertions bleiben unverändert. Historische Vergleiche binden auch diese exakten CSS-Hunks, reale breite/narrow Classic/Next- und Textstress-Abnahme erneut erforderlich.
- Der obligatorische originale GitHub-CSS-Browseraufruf bleibt wortgleich erhalten; die zusätzliche explizite Draft-Abnahme folgt im getrennten exklusiven else-Zweig. Historischer Pollen-/CSS-Unitvertrag und alle ursprünglichen Assertions bleiben unverändert.

## MID v0.9.85.644 · 2026-12-20 · Revisions-Python im Container zuverlässig starten

- Die tatsächliche Revision50623051308/1 auf Stable .643 scheiterte in allen zehn Shards vor den Regressionen an actions/setup-python: dessen optionaler Pip-Cache startet einen nicht ausführbaren Host-Shebang-Launcher unter /__t/Python/3.12.16/x64/bin/pip (ENOENT). Originale Joblogs156204867094 und156204867112 belegen dieselbe Ursache; CI-Finalizer verweigert korrekt den Abschluss.
- Nur den optionalen setup-python-Pip-Cache im Container entfernen. Die qualifizierte Python3.12-Laufzeit und sämtliche Original-RUC-Anforderungen bleiben erhalten; python -m pip bleibt der bereits erfolgreiche Modulpfad. Kein Launcher-Rewrite, Symlink, anderer Interpreter, neuer Imagepin, Retry oder ausgefallener Pflichtgate.
- Die tatsächliche Native-Probe und alle zehn Revisionsshards haben nun exakt denselben Python-Setupblock. Native Probe muss realen Modulstart sowie einen absichtlich fehlerhaften Host-Launcher prüfen. Neue Paritäts-/Negativfälle und die bisherigen18Runtimefälle sind über den bestehenden Pflichtguard dauerhaft registriert.
- Keine lokale Testabnahme dieses neuen Heads: Arbeitsumgebung offline. Vollständige frische native Draft-, Source-, Signer-, Consumer-, Regressions-, Worker-/Pages-/Stable-/Kataloggates sowie danach die tatsächliche produktive Revision bleiben erforderlich.
- Native Probe156208342842 bestand den realen Pip-Modulstart, scheiterte danach aber an einem neu hinzugefügten unnötigen Cache-API-Aufruf bei nicht schreibbarem Container-HOME. Dieser reine Probe-Abhängigkeitsrest entfällt; ein dritter Negativfall verbietet Cache-API-Aufrufe auch in der Probe. Originalanforderungen und Browserprüfungen bleiben vollständig erhalten; kein HOME-Chmod oder neuer Cache.

## MID v0.9.85.643 · 2026-12-20 · Revisionsbrowser ohne wiederkehrende Systeminstallation

- Ursprüngliche Revisionen50604583180/1 und50607579509/1 scheiterten in einzelnen unveränderten Pflichtshards anAPT300s/220MB. Originalfehler erhalten. Kein blinder Retry, keine Zeit-/Test-/Budgetlockerung. Alle zehn Core-/Heavy-/Karten-Shards, Quell-SHA-Auflösung, unabhängigen CI-/Nightly-Finalprüfungen und alle ursprünglichen Browserfälle bleiben unverändert erforderlich.
- Nur der vorhandene Revisions-Regressionsjob nutzt das bereits qualifizierte öffentliche unveränderliche Image1a95f0b6386920ce7704484cfc7e4cebd311cd05856091821f51208bf2127fe3 mit tatsächlicher Node-/OS-/Arch-/vollständiger Paketinventarprüfung gegen den promovierten Pin. Originalpreparer prüft weiterhin beide Browser und verweigertAPT im unveränderlichenProfil. Bash-/SharedMemory-Einstellungen sind explizit. Keine neuen Rechte, Secrets, Scheduler, Imagebuilds oder App-Buildwiederverwendung.
- Gezielter zusätzlicher Native-Container-Verbraucher im vorhandenen Draft-Workflow wird nur bei exakten Laufzeit-/Workflow-/Pinänderungen ausgewählt. Originales npm/Python3.12-Setup, Originalbrowser und bestehende Revisionsguards müssen vor jeder Source-Aktivierung nativ bestehen. Lokale37 kombinierte Laufzeit-/Auswahltests, originale Revisionsmatrix mit10ausführbarenShellfixtures und24vollständigenBrowserfällen,18Runnerfixtures und Workflow-/Security-/SpiegelschutztestsPASS; keine tatsächliche lokaleDockerabnahme behauptet.
- OpenRouterOriginalreviewmid-lc250-revision-browser-image-20261220-01 ist HTTP200BODY_TIMEOUT/OUTCOME_UNKNOWN ohneAntwort/Kostenbeleg. Kein externesReviewPASS, keinInferenzreplay. EigeneQuellprüfung undnativePflichtgates entscheiden.
- Keine Nutzer-CWV-/P50/P95-/Nettoperformanceverbesserung aus Setupfixtures ableiten. Produktive Originalrevision nach tatsächlichem Stabletransfer separat abnehmen; vorherige fehlgeschlagene Läufe nicht überschreiben.

## MID v0.9.85.642 · 2026-12-20 · Bestehenden Pflichtaudit bereits im Entwurf prüfen

- Exakter Zwei-Dateien-Transfer aus Donor1255/8d17b2e8ac1f8c0c1a26b7836a1e22431fd3f4e8. Beide Preimages636→640→tatsächliche641 sind bytegleich; keine alte Vollbaumübernahme. Nur die beiden dependency-audit.yml-Workflowspiegel wählen den unveränderten historischen Pflichtaudit zusätzlich bereits in Draft-QA aus. Andere bestehende Bootstrap-/Runtime-/Workflow-Sync-/Source-/Produktionsgates bleiben erforderlich.
- 19 unveränderte und erweiterte Auswahltests lokal bestanden; exakte native Donor-DraftQA50478987228/1 SUCCESS. Tatsächlicher neuer Head benötigt frische kombinierte Draft-/Source-/erforderliche A/B-/Signer-/Consumer-/Core-/Heavy-/Worker-/Pages-/Stable-/Katalogkette. Keine Testauslassung, neue Workflows, Scheduler, Reuse oder Budgetänderung.
- Keine gemessene P50/P95-/Nettoeinsparung behauptet. Issue997 bleibt für übrige Audit-Orchestrierung offen. Donor1255 erst nach nachgewiesenem tatsächlichem Stabletransfer schließen.

## MID v0.9.85.641 · 2026-12-20 · Modellfusion: fehlende Werte, Böen und Radarvorrang erhalten

- Selektiver Intake der13 gesicherten Pfade aus c8a77216e23713d1f5aab90089276bd2c79881a7 / Treec322d8dc500bccabf53b4fce1e52a4e159e34059 auf tatsächliche .640-Stable e8f3fd3b5bbfeaba5778e472b32668fb3a0fc91d / Treec19c1c2b1f5cb8f7b52af87908822956a043cc88. Sämtliche13 Ausgangspfade zwischen alter638undaktueller640unverändert, vollständiger neuerStablebaum bewahrt. KanonischerMapper und erzeugtesweather.ts gemeinsam, keine alteVollbaumübernahme.
- Vorqualifikation:59 identischeMapper-/Fusionsfälle auf alterStable26FAIL/33PASS, danach59PASS. NativeOriginal50590796110/1amc8a77216SUCCESS:1436UnitPASS/3bedingteSKIP,2324InfraPASS/2SKIP. Lokal196/196unverändert geplanteRegressionsfälle,beideTypeScriptprojekte undVitePASS. Diese Originalbelege ersetzen keine neue kombinierteDraft-/Source-/erforderlicheA/B-/Signer-/Consumer-/Originaldaten-/Deployment-/Stable-/Katalogkette.
- Keine zusätzlichen Modellgewichte, Qualitätsgrenzen, Horizonte, Radar- oder amtlichenWarnregeln. UTCI-Domäne begründet; Originalextreme werden nicht zurBerechnung passendgekappt. FehlendeBöe nicht ausWind erfinden, gust>=windbei zwei bekanntenWerten erhalten.
- Der externe Originalreviewmid-meteo116-fusion-priority-review-20261220-01bleibtHTTP429/OUTCOME_UNKNOWN ohneAntwort/Kostenbeleg. KeinReplay undkeinexternesReviewPASS. EigeneQuellprüfung undneueNativePflichtgates entscheiden.
- Keine Forecast-Skill-/CRPS-/FSS-/MAE-/Bias- oderPerformanceverbesserung aus Softwaretests ableiten. Feldzeiten, nativeAkkumulationsdeckung,LegacyRadarzulassung und empirischeKalibrierung bleiben separat offen.

## MID v0.9.85.640 · 2026-12-20 · Bergwetter: echte Schneehöhen mit klarer Stationsherkunft

- Selektiver Intake der23 gesicherten Quellpfade aus #1269 Head d15a9340b9f62d5445b3960f5d1e69fadce4dfe2 / Tree3970e820c4cb76ef5e568043395ae8d88819b768 auf tatsächliche .639-Stable c45a4a721cc088f8dc69dae29ff80fab9401ad1f / Treee93d19073ca123ce79b7e196c31b51cd6da1c43b. Keine alte Vollbaumübernahme.20 Ausgangspfade unverändert, drei Workerpfade ausschließlich um die echte .639-Version rebasiert; reverse Git-Blobprüfung des aktuellen Gesamtworkers bestätigt ansonsten bytegleiche Vorgängerbasis.
- ALBINA/HD-LWD Tirol opt-in und CC BY4.0, strikte Zeit-/Geometrie-/Einheiten-/Höhen-/Rohdatenprüfung; GeoSphereSCHNEE bleibt separater validierter Pfad. Keine beobachtete Schneehöhe für Schwarze Schneid selbst behaupten: Daunferner-Kontext mit tatsächlicher Station/14,84km/250m Höhendifferenz ist keine bewiesene lokale Repräsentativität. Keine Schneemultiplikatoren, HSD24 ist kein HN.
- Historischer exakter .638-Draft50551443316/1:1384UnitPASS/3bedingteSKIP,2324Infrastrukturtests,29gezielteEinstiege einschließlich6Viewports×2Themes. Diese Originale bleiben Vorqualifikation; vollständige neue kombinierte Draft-/Source-/gegebenenfalls A/B-/Signer-/Consumer-/Originaldaten-/Deployment-/Stable-/Katalogkette am neuen Head erforderlich.
- .639-Dependencies, aktuelle Sicherheitsfloors, Kartenpartition8/9/7 und alle fünf geschützten Planner bleiben erhalten. Keine Workflow-, Rechte-, Ruleset-, Kosten-, Datenpublisher- oder Datenautoritätsänderung. App- und Data-Releases bleiben unabhängig.

## MID v0.9.85.639 · 2026-12-19 · Kartenunterbau aktualisieren und schlanker ausliefern

- Selektiver Intake aus #1266 Head235965018af64895dc48b413fac064cd5973a012 / Treea96f7cc75f703aaa66a5531634ad1b9b65dabd6c; ursprünglicher #1183 Heada17c7c68ea69b53f429f5578be590d557a7c7899. Nur22 nicht-root Paketrecords plus MapLibre-/Vite-Manifestdeklarationen und18 gekoppelte Guard-/Policy-/Budgetpfade. Die neue Stable-Version638 und sämtliche Securityfloors bleiben erhalten; kein alter Vollbaum oder Semver-Downgrade.
- MapLibre6.22.0 mit Style-Spec27.4.0, Vite8.4.2/Rolldown1.4.0/Oxc0.161.0 und Lucide-Lock1.89.0 bei unverändertem Manifestbereich^1.87.0. Statische Original-SRIs, Plattformbindings, Peer- und Overridegrenzen gemeinsam fortgeschrieben; keine Guardentfernung.
- Originaler Core-Budget-FAIL bleibt dokumentiert. Vergleichbare ursprüngliche .637-Laborbuilds: vollständige MapLibre-Familie1746238→1724077B roh,475141→469937B gzip-9,390741→386218B Brotli-11. Kleine Core-Neukalibrierung1129000B bei engerem Worker527000B und engeren Familiengrenzen1729000/472000/388000B; Split-/Missing-/Invalid-/Grenze+1-Gegenproben erhalten. Keine behauptete Geräte-, Feld- oder Laufzeitverbesserung aus Buildbytes.
- Historische .637-Vorqualifikation: native Draft50546965433/1SUCCESS, SHA50546965385/1SUCCESS und RUC50546965502/1SUCCESS; lokal14 Guard-/Policychecks,22 echte Mutationsläufe,1379VitestPASS/5SKIP und je vier reguläre Chromiumprofile plus separate20Zyklen auf Stable und Zielgraph. Diese Ergebnisse ersetzen keine neue kombinierte .638-basierte Draft-/Source-/A-B-/Signer-/Consumer-/Produktionsabnahme.
- Der komplette .638-Sicherheitsstand, die aktuelle Kartenpartition und fünf geschützte Planner bleiben erhalten. Keine Workflow-, Rechte-, Ruleset-, Kosten-, Datenautoritäts- oder Wetterlogikänderung. Capacitor9 bleibt eine getrennte gemeinsame Major-Migration nach #1065; die drei inkompatiblen Einzel-PRs werden nicht importiert.
- Source-of-Truth und Changelog werden durch die vorhandene Notes-/Target-Projektion fortgeschrieben; kein zusätzlicher manueller Vorbereitungskopf im großen historischen Register. #1266/#1183 erst nach tatsächlichem Stabletransfer disponieren.

## MID v0.9.85.638 · 2026-12-19 · Verbleibende Fehlerdetails und JSON-Testantworten absichern

- Requalifizierte Übertragung von #1265 (Head 68480ce69, Basis .636) auf tatsächliche Stable .637: 13 Code-/Test-/Doku-Pfade blobidentisch übernommen; .637 hat keinen dieser Pfade verändert (pfaddisjunkt). Enthält zugleich die vier noch offenen Code-Pfade von Donor #1261.
- CodeQL-Restbefunde #104/#105: QA-API-Antworten explizit application/json mit nosniff; Reflektion bleibt ausschließlich JSON-Dateninhalt.
- CodeQL #176/#177: rohe Exception-Meldungen in Router-, Stations-, Radar-, Modell-, Aviation-, OAuth- und Push-Diagnosepfaden durch feste sichere Meldungen ersetzen; Rückgabefelder, Fallbacks, Status und vorhandene Grenzen erhalten.
- Interne Niederschlagsphasen-Klassifikation für 400/429 behält den Originalfehler nur zur Entscheidung; öffentliche Diagnostik verwendet feste Hinweise. Kanonische Worker- und Direct-Outlook-Aggregate neu erzeugt.
- Keine Scanregel, Workflow-, Review-, Signatur-, Budget-, Ruleset- oder Datenautoritätsänderung. Schlussabnahme der vier offenen Alerts erst nach tatsächlicher Promotion und frischen Scans.
- Vor-Merge-Korrektur des Source-Timeouts 50506867763/1: vollständige 1024/dark-Fälle von Gruppe 2 nach 3, vollständige 390/dark-Fälle von 3 nach 2. Alle 24 Kartenfälle, acht Umfeldfälle, separate 20-Zyklen-Probe, GPU-Parallelität, drei Gruppen, fünf Stable-Planner und Zeitbudgets erhalten. Neue vollständige Source-/A-B-Abnahme erforderlich; additive Laufzeitprojektion ist keine natürliche Messung.

## MID v0.9.85.637 · 2026-12-19 · Kalendertagslabels und lesbare Wetterwerte

- Beide letzten offenen Punkte des Wissensregister-Audits: kanonische Zeitzonen-/Kalendertagsarithmetik statt 24-Stunden-Addition; echte Textrollen lokal kontrastieren statt globale meteorologische Paletten umzufärben.
- 26 verifizierte Pfade aus #1262, Head5a25424b530551047af7f4714543f3a05a7a2aab / Treea3bd77e874759b8401d812c91b164586f5436200. Native Draft50474050174/1 SUCCESS auf .635 ist Herkunftsevidenz; neuer kombinierter Head auf .636 muss frisch bestehen.
- Registrierte Datumsregression prüft beide echten Implementierungen, internationale DST-/Halbstunden-/UTC-/Jahres-/Schaltjahrgrenzen und ursprüngliche Fehler unabhängig. Browserprüfung: 60 tatsächliche Vite-/Lazy-CSS-Profile und 1118 sichtbare Textläufe, lokale Chromium141-Messung mindestens4.690636:1; native CI-Abnahme getrennt.
- Alt-PR#661: zwölf unveränderte illustrative Original-PNGs (17770649 Bytes), Originalnamen/Dimensionen/SHA256/Git-Blobs und sechs byteidentische Dubletten im Manifest; drei Bestandsdokumente konsistent. Headbc0067e963b563dfb3cd1f9d07505356ec5b4d23 / Tree5486c3f37785bbdfb5fe86c3fccff710ff5b9538. Historische Bilder sind keine aktuellen meteorologischen Daten oder Geräte-QA.
- Die Source-/Snapshotübertragung enthält die Originale zusätzlich. Genaue frische native Artefaktgröße und sämtliche unveränderten 64-/128-MiB-Grenzen prüfen; keine Budgetanhebung oder aus alten Artefakten abgeleitete Freigabe.
- Alle actual .636-P0-Securitydateien, Worker-Versionen, fünf unveränderlichen Planner-/Observer-Module sowie übrige Stable-Dateien erhalten. Keine neuen Abhängigkeiten, Scheduler, Datenautoritäten, Rechte oder Gate-/Review-/Budgetlockerung.
- Donoren#1262/#661 bis belegtem tatsächlichem Stabletransfer offen. #523 bleibt breiterer Designauftrag; keine pauschale App-/WCAG-/physische iOS-/Android-/WidgetKit-/VoiceOver-Abnahme.

## MID v0.9.85.636 · 2026-12-19 · Code-Scanning-Funde beheben und Fehlermeldungen absichern

- 26 verbleibende Code-Scanning-Funde aus #490/#1261 beheben: gebundene und begrenzte Dateideskriptoren, sichere Metadaten-/Temporärdateien, vorab geladene Fixture-Styles, feste HTTP-Fehlerausgaben, exakte Mirror-Hostnamen und einmalige DWD-Entity-Decodierung.
- Shared reader verwendet O_NOFOLLOW/O_NONBLOCK, tatsächliche Dateityp-/Größen-/Inode-/Metadatenprüfung und abschließenden Zustandsvergleich; bestehende Digests, Signaturen, Hardlink-, Manifest-, Root- und Autoritätsprüfungen bleiben erhalten.
- Öffentliche Worker-Antworten enthalten keine rohen Exceptions. Beide bestehenden Barcelona-/Punktgeometrie-Regressionen erwarten die sichere Meldung und schließen interne Details explizit aus; Zählungen, Polygonautorität, Severity, Sprache und Fallbacks bleiben unverändert.
- Exakt gesichertes Delta des Donors e4112df94df357fac6e2ed7d36e229861dae6c18 selektiv auf tatsächliche Stable635 übertragen. Worker-Mirrors aus kanonischen Quellen auf Version635 neu erzeugt; sämtliche promovierten Widget-/Textmess-/Historienprojektionskorrekturen bewahrt.
- Keine Workflow-, Ruleset-, Rechte-, Scheduler-, Datenautoritäts-, Signatur-, Pflichtgate- oder Budgetlockerung. Alle fünf unveränderlichen Planner-/Observer-Module bytegleich zu Stable635.
- Historische vollständige Donor-A/B-Abnahme50467176725/1 SUCCESS25/25 auf Basis634 ersetzt keine frische kombinierte Draft-/Source-/A-B-/Produktionsabnahme. Verbleibende26Alerts erst nach tatsächlichem Stabletransfer und aktuellem Scan bzw. präzisem aktuellen Mitigationsnachweis schließen.

## MID v0.9.85.635 · 2026-12-19 · Widget-Temperaturen klarer und lückentreu darstellen

- Neun exakt gesicherte Widget-/CSS-/Testblobs aus1257/1252/1136 selektiv auf die tatsächliche Stable634 übertragen; sämtliche634Recovery-/Security-/Kartenänderungen bleiben erhalten.
- Gemeinsamer weatherValueFormat statt doppelter Rundungslogik, keine Temperaturtönung fürMissing/null/nonfinite. Sieben vorhandeneCSS-Regeln ersetzt, keine zusätzlichenFonts/Requests/CSS-Owner oder gelockertenBudgets.
- BestehendeSSR-/Export-/numerischeTests bleiben erhalten. TatsächlicherChromium-Widgetverifier prüft144Profil/Ort/Theme/Viewportkombinationen plus10langeOrte/3–7Tage/Gegenthemefälle einschließlichgemalterTextboundsundberechnetem4.5:1-Kontrast.
- HistorischeDraft-/C21-/Horizont-QAistkeine neueSource-/A-B-/Produktionsabnahme. AufdiesemfrischenHeadalleerforderlichenGatesausführen; Geräte-/WidgetKit-/VoiceOver-QAseparatnichtalsbestandenbehaupten.
- HistorischeCSS-EinzelersparnisistkeinallgemeinerNetto-/Laufzeitgewinn; neuevergleichbareBudgetsundLaufzeitenbleibenmaßgeblich. KeineVersionreservierungdurcheinenDraft.

## MID v0.9.85.634 · 2026-12-18 · Automatische Darstellungsprüfungen absichern

- Drei vorhandene Prognose-Browserfixtures trennen HTTP-URL-Lookup baulich von einmaligem CSS-Dateizugriff. Blattnamen, Symlink-Grenzen, private Byte-Snapshots und unbekannte URLs werden geprüft.
- Unveränderte Fixture-Daten durch echten esbuild-JSON-Loader statt JavaScript-/JSX-Interpolation; adversariale HTTP-, Pfad-, Byte- und JSON-Buildtests nativ ausgeführt.
- Sämtliche vorhandenen Browserfälle und Assertions, Daten, fünf Stable-Planner und Budgets bleiben erhalten. Originale24Skybar-Browserfälle zusätzlich im bestehenden CI-Prädikat angebunden.
- Scope: ursprüngliche fünf offene Testharness-Alerts aus #490. Keine konkrete Ausnutzbarkeit oder Scanbehebung aus grüner Draft-QA abgeleitet; Alertinstanzen nach tatsächlichem Scan/Stable erneut prüfen.
- Source50333893552/1 scheiterte vor Merge am unveränderten780-s-Kartenbudget:8/9 reguläre Fälle in Gruppe3 bestanden,1440/dark/classic unfertig. Ganzen Fall auf gemessen kürzere Gruppe2 verlagert:8/8/8 statt8/7/9. Vollständige frische native A/B- und Source-Abnahme erforderlich; keine Budget-, Coverage-, Planner- oder Retry-Ausnahme.
- Post-Merge-Originalinstaller50343795849/1 scheiterte vor Core3-Regression an generischem MID_INSTALLER_REUSE_INVENTORY. Diagnosevorbereitung trennt ausschließlich feste Jobs-/Artefakt- und Count-/Array-/Mismatch-/Duplikatcodes; vollständige strenge Ablehnung, API-Lese- und Retrypolitik unverändert. Verworfenes Original-API-Payload unbekannt; keine bewiesene Ursachenbehebung oder Recovery-Autorität.

## MID v0.9.85.633 · 2026-12-18 · Copilot-Einsatz lokal und kostenbewusst vorprüfen

- Reine Node-Entscheidungsfunktion und auf 16 KiB begrenzte JSON-CLI aus #1161/#1159; kein Netzwerk, Prozessstart, Dateischreiben, SDK-Login oder Zugriff auf Umgebungs-Secrets im Helper.
- Vorhandener vollständiger adversarialer Node-Test mit Vitest-Wrapper. Fehlendes Fusion High sperrt verfügbaren Copilot nicht; Plattformauswahl bleibt möglich.
- Jedes Ergebnis dispatchAuthorized=false. Eingaben sind unbestätigte Evidenz; keine Livequote, kein automatischer Agentenauftrag und keine Kosten-/Rechteänderung.

## MID v0.9.85.632 · 2026-12-18 · Automatische Wartungsprüfungen absichern und verschlanken

- Nur den ungenutzten zweiten Python-/Browser-Setup im Nightly-Abschluss entfernen; alle zehn tatsächlichen Regressionsgruppen und nachgelagerten unabhängigen Prüfungen erhalten.
- CI-/Nightly-Fan-in durch expliziten Fehlerexit absichern;32 tatsächliche Bash-Ergebniskombinationen und7Stablepin-/Checkoutfixtures.
- DependencyAudit an einmalig gelesene40hexStable-SHA/exaktenCheckout/persistcredentialsfalse/HEADreadback binden; ursprüngliche Schedules/Rechte/Budgets/Tests unverändert.
- Keine gemessene Netto-/P95-Verbesserung behauptet; gesamte frische native Gates einschließlich erforderlicher A/B-Abnahme zwingend.

## MID v0.9.85.631 · 2026-12-18 · Favoritenauswahl bei verzögerten Klickereignissen stabilisieren

- 240ms-Klicksperre durch einmaligen ereignisgebundenen Verbrauch ersetzt; bei Callbackfehlern Sperre sofort löschen und Fehler weiterreichen.
- Alle24ursprünglichen Browserprofile und Originalzeitbudgets erhalten, sechs verzögerte Clickproben und unmittelbare Callback-Erholung ergänzt.
- Vollständige neue native Draft-/Source-/gegebenenfalls A/B-/Signer-/Consumer-/Produktionsgates erforderlich; Diagnose ist keine Produktionsfreigabe.

## MID v0.9.85.630 · 2026-12-18 · Sieben-Tage-Temperaturkurven mit echten Stundenwerten

- Langzeit-Donor #1137 selektiv auf tatsächliche Stable .629 komponiert; vier fachliche Pfade, keine historischen Gesamtdateien oder Versionsmetadaten übernommen.
- Gemeinsamer Renderer für App, Web-Widget und PNG; synthetische 06/15-Uhr-Ersatzpunkte und unbeschränkte kubische Glättung entfernt, vorhandener linearer Pfad wiederverwendet.
- Alle neuen kombinierten Draft-/Source-/gegebenenfalls A/B-/Signer-/Consumer-/Produktionsgates erforderlich. Donor erst nach nachgewiesenem Stabletransfer schließen; breitere Design-/Geräte-/Export-Abnahmen bleiben separat offen.

## MID v0.9.85.629 · 2026-12-18 · Kartenausschnitt und manuellen Neustart stabilisieren

- Fünf exakte Originalblobs aus gesichertem Karten-Donor #1243 selektiv auf tatsächliche Stable .628 übernommen; bestehende native Größenüberwachung erhalten.
- Frische kombinierte Draft-/Browser-/Source-/gegebenenfalls A/B-/Signer-/Consumer-/Produktionsgates erforderlich. Keine Änderungen an Wetterwerten, Quellen, Datenautoritäten, Abhängigkeiten oder Budgets.

## MID v0.9.85.628 · 2026-12-18 · Info-Dialoge und Meteogramm-Bedienung verbessern

- 13 selektiv übernommene UI-/Test-/Dokublobs aus gesicherter Komposition8918bc210444303c7de55fd1ef54620f098be530: UI1234(3), Design1150(7), Altissue951(3). Alle13 Preimages auf tatsächlich promovierter627 unverändert; disjunkt zu Karten1243. Keine erneute Implementierung und kein Import eines alten Gesamtbaums.
- Historische Einzel-/Kombinationsprüfungen sind keine neue native Freigabe. Frische kombinierte Draft-/Browser-/Source-/gegebenenfallsA-B-/Signer-/Consumer-/Deployment-/Stable-/Katalog-Abnahme zwingend.
- Unveränderte Wetterwerte, Missing-/Null- und physikalische Semantik, Budgetfamilien, Pflichtgates, Rechte und Releaseautorität. Versionsspiegel nur durch bestehenden Installer; Donoren erst nach tatsächlichem Stabletransfer schließen.

## MID v0.9.85.627 · 2026-12-18 · Unzulässige Release-Vorbereitungen früher erkennen

- Selektiver siebenpfadiger Donor fa2dc678eb501794cbbda7a00aa0ce63e832728e auf tatsächlich promovierter .626; alle sieben Originalpreimages unverändert. Kein kompletter Donorbaum übernommen.
- Früher read-only Vergleich der fünf geschützten Planner-Module im vorhandenen A/B-Basisjob, vor Builds und zwanzig Regressionsslots. Originale spätere unabhängige Prüfung und separate Recovery-Pins bleiben erforderlich.
- Source-Claim und A/B-Admission protokollieren feste START/PASS-Stufen; unveränderte Fehlerbehandlung, Einzelreservation, Ref-Fences und Unknown-Outcome-Regeln.
- Exakt identifizierter Draft erhält HOLD_DRAFT; ungültige Identitäten bleiben HOLD_PR. Statische Actions-Zusammenfassung trennt Beobachtung/Vorprüfung von Veröffentlichung und übernimmt keine ungeprüften Texte.
- Gemeinsamen Releasevertrag fortgeschrieben; historischen .607-Bezug als allgemeine Betriebsanweisung entfernt. Keine neue Lane, Trigger, Berechtigung, Wiederholungsautorität oder Testauslassung.
- Frische kombinierte Draft-/A/B-/Source-/Signatur-/Consumer-/Deployment-/Stable-/Katalog-Abnahme zwingend. Keine gemessene Nettoersparnis oder erreichte P95 behauptet.

## MID v0.9.85.626 · 2026-12-17 · Release-Anschluss und Kartenprüfungen beschleunigen

- Neun byteidentische Folgeblobs aus gesichertem Commit c303651401711f2b901ecec27641ebe34fc9367b auf tatsächlicher Stable .625; unveränderte Preimages, keine Überschneidung #1234.
- Geschützte immutable GET-Abfragen im Nachfolgercontroller begrenzt parallel sammeln; 76/76 gezielte lokale Tests. Keine Claim-/Ready-/Mutation-/Recheck-Regellockerung.
- A/B-Matrix max-parallel 8→12, unveränderte 20 Regressionen und Runner-Klasse; zwei originale A/B-Projektionen zeigen potenziell 319/371 s, kein gemessener Nettovorteil.
- 1024/light/classic bleibt in Gruppe1; 1440/dark/classic zurück in Gruppe3, nach gemessenen A/B-Suiten 694.9/834.4s für Gruppe1 und 375.8/384.2s für Gruppe3. 8/7/9, alle 24 Fälle, acht Surroundings, 20-Zyklen-Probe, GPU-Parallelität und Budgets unverändert; Projektion, kein bewiesener Nettovorteil. Native-Map-Abbruch A/B50167539313/1 ohne Stufenprotokoll; START/PASS-Diagnostik für alle sieben vorhandenen sequenziellen Stufen; zusätzliche Live-Weiterleitung im geschützten Runner bleibt separat, dessen Stable-Blob unverändert. Keine Test- bzw. Timeoutänderung.
- Frische kombinierte Draft-, A/B-, Source-, Signatur-, Consumer-, Worker-/Pages-/Daten-, Stable- und Kataloggates sowie Review und geschützte Nachfolgeraktivierung bleiben erforderlich.

## MID v0.9.85.625 · 2026-12-17 · Release-Prüfungen parallelisieren und CI stabilisieren

- Exakter Transfer von 14 CI-, Test- und Vertragsblobs aus Draft #1237 und den gesicherten Folgecommits d740b29ada6571ef60b812ae1d4440ea8f22e5c6 und 8b876ad0eaabc65b094c8fdea13f3cac1004b782.
- Kartenshards ausbalancieren, Browser-Kindprozesse begrenzen und Draft-Preflight abschließen. Historische native A/B-QA 50140734893/1 25/25 auf altem Head; Nettovorteil noch nicht belegt.
- Unabhängige Source-/A/B-Beobachtung parallel sammeln; getrennte Fehlerschranken, originale Signer- und Consumer-Gates, keine Berechtigungsänderung. Geschützte GitHub-GETs tatsächlich asynchron mit fester Grenze 4, ohne Cache/Retries.
- Neue kombinierte Draft-, A/B-, Source- und sämtliche Produktionsgates auf tatsächlicher Stable .624 erforderlich; keine Versionsspiegel vor Installer, Donor erst nach Stable-Transfer schließen.

## MID v0.9.85.624 · 2026-12-17 · Stable-Revision während App-Veröffentlichungen ermöglichen

- Exakter Transfer der fünf disjunkten CI-/Test-/Dokumentblobs aus #1230 (8a0e26a32c624ef70da42d0b63397f29f528313f), Originaldonor #1225.
- Ausschließlich Main-GET und Main==Stable-Vorbedingung aus der rein lesenden revision_source-Auflösung entfernen; geprüfte Stable-/Event-SHA, Stale-Push-/Invalid-SHA-/API-Fail-closed und alle nachgelagerten zehn Shards/Build-/Sicherheits-/Budgetgates erhalten.
- Bisherige native Draft-QA50086389322/1 einschließlich zehn echter Shell-Gegenproben ist historische Vorqualifikation. Neuer kombinierter Head auf tatsächlicher .623-Stable verlangt frische Draft-QA, Reviews, Source- und sämtliche Produktionsgates.
- Keine Datenautorität, Rechte, Scheduler oder Pflichtgates ändern. Versionsspiegel ausschließlich durch den etablierten Installer synchronisieren.
- Historische Source-Prüfung 50124935576/1: veraltete V7-Sync-Assertion an den dokumentierten rein lesenden Stable-/Event-SHA-Vertrag angepasst; Fail-closed und alle Workflow-Pins/Spiegel weiterhin verpflichtend.
- Donoren #1225/#1230 erst nach tatsächlichem Stable-Transfer schließen.

## MID v0.9.85.623 · 2026-12-17 · Schneespuren und fehlende Schneehöhen korrekt anzeigen

- Selektiver Transfer der fünf byteidentischen Quell-/Testdateien aus #1228 (9247d33d37a434fe536159695ea9e8b7e2907de9, Tree 3d168e3a1866a6eb3b419e7ea07c49e4f2f2b154), Originaldonor #1221.
- Native Meterwerte genau einmal in cm umrechnen; negative, nichtendliche, leere und ungeeignete Eingaben sowie Überlauf bleiben Missing. Gemeinsamen Wetterwertformatter für Menge und Einheit verwenden.
- Native Draft-QA 50083407154/1 auf dem fünfteiligen .622-Kandidaten erfolgreich. Endgültiger kombinierter HEAD verlangt frische Draft-QA, Reviews, Source- und sämtliche nachgelagerten Releasegates; historische Donor-QA ist keine Produktionsfreigabe.
- Versionsspiegel ausschließlich durch den etablierten Installer synchronisieren. Keine neue Datenautorität, kein zusätzlicher Train und keine Gate-/Budgetlockerung.
- Donoren #1221/#1228 erst nach belegtem tatsächlichem Stable-Transfer schließen; breitere #1148/#1150 bleiben bei Restscopes offen.
- Ursprünglicher nativer Installer50091752239/1 scheiterte vor zwei Core-Regressionen an unvollständigem Inventarabgleich; Originalsource/Bot/Build/Signer und acht Consumer bleiben unverändert historische Evidenz. Originalantworten nicht gespeichert; zeitweilige API-Inkonsistenz bleibt eine Hypothese.
- Eng begrenzte GET-only Count-deficit-Nachlese 1s/3s; höchstens drei vollständige Originalantworten, persistente oder semantische Fehler bleiben gesperrt. Keine Signatur-/Digest-/Provenienz-/Consumer-/Regressionslockerung.
- Gegenrelease nur über unabhängig owner-gepinnten bestehenden Wartungsroot und persönliche native Environment-Freigabe, frische Source-/vollständige A/B-/Signer-/zehnConsumer-/Deploymentgates. Keine Wiederholung alter Claims/Installer und keine neue Scheduler-/Publisherautorität.
- Lesende GitHub-Ruleset-Antworten dürfen laut GitHub REST API das schreibgeschützte bypass_actors-Feld auslassen. Wie in bisherigen qualifizierten Prüfern nur sichtbare Actors auf Widerspruch prüfen; Root-Ref/Policies/Owner-Pins und persönliche native Approval bleiben zwingend. Inventar-Fehlernamespace im CLI-Diagnosefilter sichtbar erhalten; keine neuen Rechte oder Änderungen am Ruleset.

## MID v0.9.85.622 · 2026-12-17 · Doppelte Layoutverarbeitung bei Karten abbauen

- Einziger Source-Nachfolger aus Donor1220/head3d730b86fd3cfd3c8f6f06cc7ad5b3b98e988d8c,Tree034f3df82985a49066bea1accf96556a50587071;drei exakt übernommene pfaddisjunkte Pfade.
- Den zusätzlichen Wrapper-ResizeObserver entfernen und vorhandenes natives MapLibre6.20 trackResize verwenden; Renderer, Cleanup und Events erhalten.
- Originale28Chromium-A/B-Szenarien auf620 und65MapTests sowie vier bestehende Regressionen vorqualifiziert;336→184LaborResizeCalls und2→1Observer,keinFeld-/Akku-/NativeGerätenachweis.
- Nach frischerStable621-Übernahme bestehende Quellen-/Build-/Budget-/Browser-/Signer-/Consumer-/Installer-Gates amneuenHead zwingend; keineBudgetänderung,keineDaten- oderPublisherautorität.
- Donor1220 undbreiterDonor889 nichtvorbelegtemStableTransfer schließen;889umfangreicher alsdieserTeiltransfer.
- Kanonisches Drei-Feld-Release-Ziel erhalten; derselbe strenge Installer-Validator sperrt fehlerhafte Nachfolger jetzt bereits vor dem Ready-Claim. Originaler Capture-Fehllauf bleibt als unveränderliche Evidenz erhalten; Gegenrelease nur über eng gepinnte native Owner-Recovery mit vollständigen Gates.

## MID v0.9.85.621 · 2026-12-17 · Wartungswerkzeuge sicher und konsistent aktualisieren

- CodeQL init/analyze gemeinsam auf offiziellen Commit819595899d1cfe1cc8699600736abce75d59edb3 (v4.39.6), aktive und kanonische Workflowspiegel sowie Generator konsistent.
- Fünf bestehende registrierte Regressionen und aktuelle Dependency-/GitHub-Verträge migriert; alle sonstigen Assertions und historische Evidenz erhalten.
- Konsolidiert Donoren #1187/#1188 und QA #1218; vor Stable-Transfer keine Donor-Schließung. Keine neue Scheduler-/Publisher-/Datenautorität oder behauptete Laufzeitersparnis.
- Lokales npm ci und fünf vorhandene Regressionseinstiege bestanden. Native Vorqualifikation49982478196/1 (Unit/V8 und gezielte Regression) und SHA49982478186/1 erfolgreich auf d5e7aedd; der kombinierte Head einschließlich Normvertrag/Target/Notes benötigt eigene Gates.
- Semver7.8.5 im Capacitor-CLI-Unterbaum durch kompatibles7.8.6 ersetzen (GHSA-rfgr-cjwv-66j6). npm erzeugt Lockdaten samt Integrität; alle übrigen Paketdatensätze unverändert, keine neue Override-Regel oder Major-Migration. Reproduzierbares npm ci, tatsächliche CLI-Auflösung/Versionsbereiche, Capacitor-/tar/PostCSS-Verträge und npm audit ohne Befunde lokal bestanden.
- Original Source49987051364/1 traf im Karten-Shard3/3 das unveränderte780s-Limit ohne fachlichen Assertionfehler; Shard2/3 bestand in456s. Einen vollständigen1024px-Light/Next-Fall(134.2s) zu2/3 verschieben und die1024-Zuordnung vereinfachen:9/10/5 statt9/9/6, alle24Profile,20Memoryzyklen,Concurrency undPflichtbudgets unverändert; kein zusätzlicher Job. VollständigeNativeRequalifikation amneuenHead erforderlich, nochkeinbelegterLaufzeitgewinn.

## MID v0.9.85.620 · 2026-12-16 · Prognosedatenalter und Karten-Wiederanlauf absichern

- Konsolidierter Data-Donor #1180: strikte Zeit- und räumliche Provenienz für gemeinsame Analysis-, Worker-, Core- und Fusion-Caches; fehlende oder nicht rekonstruierbare Zeitbasis bleibt unverifiziert.
- Erwerbs-, Erzeugungs-, Modelllauf- und Gültigkeitszeiten bleiben getrennt. Bestehende Frischegrenzen und Wetterparameter, Missing-Data- und Warnsemantik bleiben unverändert.
- GDPS-Kachelstatus an den aktuellen Verbraucher-Kontext binden; vorhandene Quellen und Bildpuffer erhalten. Fehlerstatus erst nach Bestätigung beider aktueller Komponenten löschen.
- Keine neue Dependency, CI-Konfiguration, Datenautorität oder Veröffentlichungskette. Automatische Versionsspiegel nur über den bestehenden Installer.

## MID v0.9.85.619 · 2026-12-16 · Unabhängige RUC-Publisher-Autorität qualifizieren

- Aktivierungsfähiger, unveränderlicher Publisher-Signer-Pin bei ansonsten unverändertem Vertrag; keine allgemeine Main-Freigabe.
- Originale Full-/Fast-Publikationen, unabhängiger GitHub-OIDC-Probe und Browser-/Altclient-Abnahme erfolgreich. D2-Originalkandidat unabhängig signatur- und feldgeprüft, noch keine D2-Produktionsautorität.

## MID v0.9.85.618 · 2026-12-16 · Unabhängige RUC-Datenversorgung absichern

- Exakt begrenztes statisches Bootstrap-Profil für den Data-Watchdog-Korrekturstand; ersetzt nur den überholten vorbereiteten Schedule-Kandidaten. Dynamischer Signer bleibt deaktiviert bis zur produktiven E2E-Abnahme.
- Full/Fast-Originale 04 UTC, unabhängiger Installer/Proxy und Browser-Abnahme erfolgreich. Keine Absenkung von Aktualität, Herkunft, Rollback oder Release-Sicherheit.

## MID v0.9.85.617 · 2026-12-16 · MID-Releases mit weniger doppelten Nebenprüfungen

- Rein lesender PR-Cleaner: ein Runner und Stable-Checkout statt zwei. Bei Main-/Stable-Abstand WAIT ohne Intake-Artefakt oder Freigabesignal; echte fehlerhafte Ref-/Checkout-/Readback-Identitäten bleiben fail-closed.
- Reine GitHub-PR-Titel- und Body-Änderungen ohne Basewechsel starten keinen Cleaner-Runner; jobbezogene Concurrency lässt echte PR-Prüfungen ungestört. Zielbranchwechsel und unklare Änderungen laufen weiterhin.
- Keine App-Funktion, Sicherheitsautorität, meteorologische Prüfung, Source-/Installer-/Signer-/Consumer-/Deployment-/Stable-Gates oder Datenpublikation geändert. Offline 22/22 Tests; tatsächliche GitHub-Akzeptanz ausschließlich nach regulärer Gate-Abnahme.

## MID v0.9.85.616 · 2026-12-15 · Datenpublisher-Autorisierung vorbereiten und Kartenprüfungen besser verteilen

- Vier exakt geprüfte statische Publikationsprofile für bisherige und vorbereitete MID-Data-Workflows. Unabhängige, unveränderlich gepinnte GitHub-OIDC-Autorisierung als inaktiver Kandidat, ohne laufende Änderungen am Herausgeber oder Scheduler. Aktivierung erst nach produktiver statischer Qualifikation, tatsächlicher Owner-Freigabe und unabhängigen Originalproben.
- Kartenmatrix: vollständig unveränderte 24 Desktop-Fälle, ein vollständiger Tausch zwischen Shards 1 und 3. Keine Budget-, Browser- oder Gate-Reduktion; tatsächlicher Zeitgewinn ungemessen.
- Geschützte Gegenrelease nach Originalinstaller 49515866348/1: ausschließlich der Browser-State-Shard verwendet das bereits attestierte unveränderliche Systemimage in getrenntem nichtprivilegiertem Container; echte Host-/Engine-Qualifikation und sämtliche unabhängigen Signatur-, Consumer-, Regressions- und Deployment-Gates bleiben verpflichtend.
- Strukturelle Korrektur des nachgeschalteten Signer-Snapshot-Transports: getrenntes 128-MiB-Ressourcenfenster und exakt größen-/digestgebundene sequenzielle Verifikation, unveränderte Web-/TAR-/Datei-/Signatur-/Consumer-/Deployment-Gates. Originalinstaller 49575470231/1 bleibt terminal fehlgeschlagen.

## MID v0.9.85.615 · 2026-12-15 · Wetterdatenprüfungen gezielter und Release-Prüfungen schlanker ausführen

- Beide Source-Originaldatenprüfungen verwenden einen gemeinsamen SHA-gebundenen Änderungsplaner. Nur die reine Änderung der genau bezeichneten vorhandenen regulären Watchdog-README ist von den beiden Originalproben ausgenommen; reale RUC-, Decoder-, Abhängigkeits- und Gate-Änderungen lösen weiterhin die vollständigen Prüfungen aus.
- Der abschließende CI-Revisionsjob installiert keine redundanten Browser- und Python-Testlaufzeiten mehr. Alle zehn Regressionsteile, eigenständiger Build, Abhängigkeitsaudit, Worker-Syntax und Größenbudget bleiben verpflichtend.
- Erstzulassung des Planers erzwingt beide Originalproben. Kein Wechsel der Datenproduzenten-, Signatur-, Consumer-, Deployment- oder Release-Autorität; keine verkürzte Postpromotion-Vollmatrix.

## MID v0.9.85.614 · 2026-12-15 · Einheitlicher Betrieb der unabhängigen Wetterdatenversorgung

- Aktive Daten-, Release- und Agentenverträge verweisen auf die native MID-Data-Produktion; frühere Staging-Angaben sind ausdrücklich historisch abgegrenzt.
- Der Betriebs- und Verknüpfungsnachweis unterscheidet produktive Full-/Fast-Scheduler, unabhängige Publikation, Same-Origin-Leser, historische Artefakt-/Issuerprüfer, lesende Beobachtung und die gesonderte R2-Vorbereitung.
- Die frühere Cloudflare-Watchdog-Anleitung bleibt vollständig als Historie erhalten und verweist vor neuen Betriebsaktionen auf den geprüften MID-Data-Weg. Die README beschreibt die getrennten tatsächlichen GitHub-Pages-Ziele und Cloudflare-Worker korrekt.
- Keine Änderung an wissenschaftlichem Pipelinevertrag, Wetterwerten, Decoderlogik, Triggerfrequenzen, Datenbudgets oder Releasegates. Der konservative wissenschaftliche Fingerprint bleibt bytegeprüft gleich; neue Software- und ursprüngliche Datenproduzentenidentitäten bleiben getrennt. Nach Promotion erfolgt die tatsächliche Lese- und Kompatibilitätsnachabnahme, ohne ein älteres Siegel umzubenennen.

## MID v0.9.85.613 · 2026-12-14 · Native Wetterdatenversorgung und zuverlässige Datenprüfung

- Ein eigener MID-Client-User-Agent verhindert Cloudflare-Fehler 1010 bei der öffentlichen Python-Abnahme. Redirect-, Herkunfts-, Snapshot-, Frische- und Byteprüfungen bleiben verpflichtend.
- Die Publisherbindung wechselt auf den regulär integrierten nativen MID-Data-Produzenten. Während des Übergangs bleibt ausschließlich die konkret bereits geprüfte alte Fast-Originalidentität bis zu ihrem unveränderten Vierstundenablauf zulässig. Jede alte und neue Proof benötigt ihre originale GitHub-Signatur.
- Installer 49392855635/1 bestand Build, Signatur, zehn ausführende Consumer und produktive Worker-Umschaltung. Beide tatsächlichen Pages-Versuche scheiterten vor Deployment an HTTP 403/Cloudflare 1010. Stable und Katalog blieben auf .610.
- Der unveränderte promovierte DWD-Verzeichnisselektor erhält eine getrennte, streng validierte JSON-Grenze im Datenpublisher. Diagnoseausgaben werden separat archiviert; wissenschaftliche Zulassungen bleiben unverändert.

## MID v0.9.85.612 · 2026-12-14 · Unabhängige DWD-Datenversorgung sicher freischalten

- Der unabhängige Cloudflare-Worker enthält das für strikte Redirect-Ablehnung erforderliche Kompatibilitätsflag fetch_redirect_error. Die bestehende Remote-Kompatibilitätsversion, alle anderen Flags und alle geschützten Prüf- und Rollbackschritte bleiben erhalten.
- Installer 49376242214/1 für .611 stoppte im 0-Prozent-Smoke-Test vor der Pages-Veröffentlichung und stellte den Worker der .610 wieder her. Dieses Gegenrelease repinnt weder den Datenpublisher noch den wissenschaftlichen Decoder.

## MID v0.9.85.611 · 2026-12-14 · DWD-Modelldaten unabhängig von App-Updates bereitstellen

- Die versionierte Authority bindet den geprüften MID-Data-Publisher 93e01f1bb3316011626eb0f1709132647c450704. Der bestehende Installer prüft die Worker-Bindings, beide Same-Origin-Routen sowie unabhängige Full- und Fast-Daten, bevor GitHub Pages die App ohne eingebettete RUC-Daten veröffentlicht.
- Originale DWD- und Issuer-Identitäten, vierstündige Laufzeitgrenze, native Achsen, Missing-Semantik und Rollback aus verifizierten Originalarchiven gelten weiter. Datenpublikation und App-Release verwenden getrennte Leases.

## MID v0.9.85.610 · 2026-12-14 · Vollständige Wetterdatenläufe und Kartenprüfungen absichern

- Original 49320771863/1 wurde nach 2400.009s mit deadline/SIGTERM während optionaler Felder beendet; kein Datenartefakt qualifiziert. Kernfrist 50 Minuten, Calculate-Job 55 Minuten, Prepare weiterhin 45 Minuten. Vollständigkeit, Quellen-, Python-/JS-/Codec- und Vier-Stunden-Frischegates bleiben erforderlich.
- Geprüfter MID-Data-Publisher 83553ade19b6b9d8de30658f67bd1b19d2d11616 und dessen reale Browserzulassung im Quellspiegel konsistent vorbereitet; activationQualified=false und bestehender Betriebsmodus bleiben aktiv.
- Tatsächliche .609-Promotion und Installerprofil a241273f6ec08b3d69c0efcc4c74813ed4f87379 dokumentiert. Historische Nachweise erhalten.
- Originale Source49332000734/1 Karten1/3 erreichte780s nach zehn vollständigen Ansichten beim separaten Speicherprofil; vollständiges1440pxDark/Next-Profil(179.3s) nach freierGruppe3 verschoben. Alle24 Ansichten, beideDesigns,20Speicherzyklen, sämtlicheAssertions und13min/900000ms-Grenzen bleiben erhalten. Neue vollständige Source-/A-B-Abnahme erforderlich.
- Original Source 49337209597: vollständiger nativer Lauf 15Z benötigte 937.05s; drei Läufe mit weiterhin höchstens zwei isolierten Prozessen benötigen mindestens zwei Wellen. Ausführungsfrist des originalen Drei-Lauf-Steps auf 35 Minuten wie die bestehende separate Codec-Abnahme, Source-Job auf 60 Minuten (35+15+8 Minuten Setup/Paketierung) kalibriert. Keine Änderung an Testzahl, Eingabedaten, Frische, Physik, Bytebudgets oder Freigabegates.
- Push-Browserstart verwendet die vorhandene 45s-Kaltstartfrist von Search/Mountain/Dialog mit 2s-HTTP-Probe und getrennten Startstufen. Alle UI-/CDP-Wartefristen bleiben 12s und alle zwölf Interaktionsprofile bleiben Pflicht; zweimaliges Scheitern blockiert weiterhin.

## MID v0.9.85.609 · 2026-12-14 · Worker-Version vor Veröffentlichung zuverlässig bestätigen

- Begrenzte lesende Worker-Visibility-Barriere für den Originalfehler 49289628674/1 (Cloudflare 100146). Exakte Konto-/Worker-/Upload-ID-/Release-Tag-Bindung, zwei aufeinanderfolgende GETs, acht Reads/60 Sekunden maximal; keine Upload- oder Deployment-POST-Wiederholung.
- Korrigierter Cutover-Installer samt Pfad-/Rollback-/Pages-Semantik übernommen; neuer exakter Profilhash a241273f6ec08b3d69c0efcc4c74813ed4f87379. Alle Signatur-, zehn Consumer-, Worker-, Pages-, Daten- und Promotionsgates bleiben erforderlich.
- Tatsächliche installierte, nicht promovierte Main-Basis ca957d0899ccb6b84c7fff307e7b273b3c924361; Stable bleibt b9ec2e1413b58fe59d6aa17ae1b98e9100d47683. .608-Source/A-B/Build-Signatur/zehn Consumer sind historische Provenienz, keine .609-Abnahme.
- Datenautorität bleibt activationQualified=false und der bestehende Betriebsmodus aktiv. Produktive Datenumschaltung benötigt eigene reale Full-/Fast-/Consumer-/Originalbytes-/Rollback-/Konkurrenzabnahme.

## MID v0.9.85.608 · 2026-12-14 · Unabhängige Wetterdatenversorgung und schlankere Release-Zulassung

- A+C+D: separates öffentliches MID-Data-Repository mit eigener Data-Pages-Lease, versionsunabhängigem ruc-schema-v1 und atomarem vollständigem latest.json auf SHA-256-gebundenen unveränderlichen Snapshots. Originale Runs, GRIB-/UTC-/Feld-/NoData-Semantik und verlustfreie Datenbytes bleiben erhalten.
- Voll- und Fast-Lane verwenden promovierte wissenschaftliche Producer und Decoder. Die unabhängige native Fast-Signatur v2 ist auf das exakte Publisher-Commit, Repository, Workflow, Run/Attempt, Manifest und Decoder gebunden. Legacy-Vertrauen bleibt getrennt; unbekannte Autorität oder korrupte Bytes führen zu HOLD.
- Versionierte Publisher-Autorität activationQualified=false. Keine produktive Umschaltung durch diesen Release. Reale Full-/Fast-Veröffentlichung, alte und neue Consumer, Überschneidung mit App-Releases sowie ursprünglicher Archiv-Rollback müssen vor der separaten Aktivierung nachgewiesen werden.
- Bestehende Source-/Bot-/Installer-/Worker-/Pages-/Stable-/Katalog-Gates bleiben verbindlich. Vier Installer-Spiegel verwenden das bereits vorregistrierte exakte Profil. Im später qualifizierten Modus verbleiben keine RUC-Daten im App-Artefakt; aktive Endpunkte werden vor und nach dem App-Build unabhängig geprüft.
- Bestehende Preprocess- und Watchdog-Trigger delegieren nur im qualifizierten Modus an den fest gepinnten Datenpublisher. Kein neuer Scheduler, App-Publisher, Secret, bezahlter Dienst oder breiter Repository-Zugriff.
- Der ausgelieferte Worker prüft Fast-Chunkpfade relativ zum bereits fest zugelassenen Datenursprung. Dadurch werden gültige /MID-Data/fast/pages/-Objekte im unabhängigen Modus nicht mehr durch den geerbten /ruc/-Präfix abgewiesen. Fünf additive Prüfungen verwenden den echten ausgelieferten Worker, echte lokale RSA-Signaturen und den unveränderten nativen Binärdecoder: 7/73/25-Zeitachsen, Missing und echte Nullwerte, fremde Ursprünge, unsichere Pfade, korrupte Bytes sowie die Ablehnung von manuellem Hash-/R2-Ersatzvertrauen. Alle bisherigen Legacy-Gegenfälle bleiben erhalten. Dies ist lokale Vorqualifikation, keine produktive Fast- oder Aktivierungsabnahme.
- Gemeinsame Integration auf tatsächlich promovierter v0.9.85.607 b9ec2e1413b58fe59d6aa17ae1b98e9100d47683. Originale A+C+D- und Workflow-Vorbereitung bleiben als Elternprovenienz erhalten; installierte Versionsspiegel und Buildartefakte werden nicht durch alte Vorbereitungsbäume ersetzt.
- Der bestehende serielle Publisher verbindet Source- und erforderliche A/B-Abschlüsse zunächst rein lesend vor dem Bot-Schreibtoken. Tatsächlicher Source-Run und Attempt sowie neuester Source-Versuch bleiben bis zum letzten Preclaim-Fence gebunden. Keine zusätzliche Pipeline, kein Scheduler und keine Gate-Abschwächung.
- Das reine Versionsziel löst keine Architektur-A/B-Matrix mehr aus; gemeinsame Zulässigkeitsprüfung und Workflowfilter stimmen überein. Architektur-, Build- und Transportänderungen einschließlich dieses Releases benötigen weiterhin vollständige Original-A/B- und ausführende Consumerabnahme. ECMWF reagiert nicht mehr auf sachfremde Workflow-Synchronisation; seine ursprünglichen Fachtests bleiben Pflicht.
- Unabhängig erkannte Diagnose-Regressionsfälle des neuen A/B-Weckgrunds und der vorgezogenen Checkout-Reihenfolge sind korrigiert: echte Source-Identität separat authentifiziert, exakte historische/aktuelle Verbraucherprofile, unveränderte Akteursbindung und diagnostische Nichtautorität. Reale Nettoersparnis und P50/P95 bleiben bis produktiver Messung n/a.
- Zwei unabhängige Reviewbefunde vor Source-Freigabe behoben: tatsächlicher Datenpublisher PR4 regulär nach 34 nativen Python-Tests auf db3d797a7f312df892778e274993fbfbc7185c18 gemergt, ursprüngliche Pages-Archive explizit zwei Tage erhalten; Worker-Metadaten des unabhängigen Ursprungs lehnen Weiterleitungen und abweichende endgültige URLs vor dem Lesen ab, ohne Legacy-Semantik zu verändern. Tatsächlicher No-Budget-Transport, budgetierter Pfad und alter Proxy sind durch fünf ausführende Gegenproben abgedeckt. Aktivierungsautorität bleibt false.
- Native Draft-QA deckte eine ungeschützte Shell-Expansion im unveränderten Legacy-Standardfall des Watchdogs auf. Default/unset und leer bleiben nun ausdrücklich Legacy, auch unter set -u; die tatsächliche Bash-Regression prüft beide Zustände, Main/Stable-Drift und ungültige SHA weiterhin strikt. Ursprünglicher Fehlbefund bleibt erhalten; neuer exakter Kopf benötigt vollständige neue native Abnahme.
- Die vollständige native A/B-Matrix 49259645799/1 erkannte zwei weitere veraltete positive Katalog-Fixtures: Synoptik-/Kartenkomponententests lieferten nur einen Teilbaum ohne reales äußeres mid.dwd.ruc.grid.v2-Schema. Beide Originalfehler lokal reproduziert, ausschließlich diese positiven Fixture-Metadaten ergänzt. Alle wissenschaftlichen Horizont-/Zyklus-, Missing-/Null-, Integritäts-, Cache-/Offline- und Lifecycle-Gegenproben bleiben erhalten; Produktionsdecoder und Schemaablehnung unverändert. Der korrigierte genaue Head benötigt frische vollständige native QA.

## MID v0.9.85.607 · 2026-12-13 · Klare Herkunft gefühlter Temperaturen und aktualisierte Release-Werkzeuge

- Die gesicherten Fach- und Infrastruktur-Donoren sind selektiv auf die tatsächliche promovierte .606 integriert. Zwei bestehende Testverträge, vollständige native Browserbelege und gezielte Reviewkorrekturen werden gemeinsam qualifiziert. Kein älterer Gesamtbaum ersetzt neuere Releasekorrekturen; historische fehlgeschlagene Kandidaten bleiben als solche dokumentiert.
- Current prüft ursprüngliche numerische Eingaben, Wind-Einheit, Tagstatus, Höhe, UTCI-Anwendungsbereich und verfügbare Feldzeiten. Der kleine Raw-Time-Guard prüft vollständige Zeitform, Kalender- und Uhrzeit-/Offsetbereiche vor der bisherigen Zeitkonvertierung. Der gemeinsame Parser und seine Zeitzonenbehandlung bleiben unverändert. Die ausgewiesene Zeitspanne von höchstens 30 Minuten ist eine MID-Zulassungsregel, kein Beleg synchroner Messungen oder vollständiger Mischbeitragsprovenienz.
- uv_index wird in den vorhandenen Current-Abfragen des kanonischen Client- und Worker-Fragments ergänzt; erzeugte Wetter-/Worker-Aggregate bleiben an die Fragmente gebunden. Es gibt keinen zusätzlichen Request und keine neue Cacheidentität. Alte Antworten ohne UVI bleiben lesbar; ohne ausreichende Eingänge wird kein lokaler UTCI aus erfundenen Nullwerten berechnet.
- ShortTerm erhält die Methodenkennung über Builder, bestehende Temperatur-Plausibilisierung und ForecastCockpit. UVI wird aus einer exakten gültigen Stundenstütze oder zwei unmittelbaren gültigen Stützen gleicher nichtleerer Quellenkennung mit höchstens einer Stunde Abstand verwendet. Lückenfüllung von nur einer Seite, Extrapolation und Quellenwechsel liefern keinen UVI-Ersatz. Nach gescheiterter UTCI-Ableitung wird weder ein alter UTCI noch Lufttemperatur plus alter Apparent-Abstand als neuer UTCI ausgegeben. Ein endlicher Anbieter-/Legacywert bleibt nur bei exakter Zeitpassung und unveränderten thermischen Feldern mit seiner vorhandenen Kennung erhalten.
- Der gemeinsame UTCI-Kernel, Polynom, Dampfdruckformel, Belastungsschwellen und Strahlungsnäherung bleiben unverändert. Current ist modellbasiert; UVI bleibt eine Strahlungsnäherung. Laut Providerdefinition ist stündlicher UVI rückwärts über die vorhergehende Stunde gemittelt. Passende Gültigkeitszeiten beweisen keine gleichen physikalischen Mittelungsintervalle; gleiche weatherSourceId beweist keinen gemeinsamen Modelllauf. Bereits vor diesem Consumer in Zahlen verwandeltes Missing, vollständige Feld-/Lauf-/Intervallprovenienz, bekannte UVI-/Höhenannahmen und empirische Validierung bleiben Restscope von #1045. Keine zusätzliche Extremwertglättung, Prognosegüte- oder Performancezusage.
- Infrastruktur zu #1111: setup-node 7.2.0 wird exakt auf 8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce gepinnt; 133 Pinwechsel in 57 Workflow-/Referenzdateien samt Sync-, Policy- und Regressionspflege bilden den ursprünglichen 66-Pfad-Donor. Die vier Kandidaten-Installerreferenzen entsprechen dem auf .606 im Dispatcher bereits vorregistrierten Profil 276f70cdf8e02c58b58a34c70200ca8b162cfeaf; der tatsächlich aktive Installer der .606 hatte noch Blob be39a205c29eef23481544b38c9b2534be924955. Source-/A-B-Browseruploads sind zusätzliche, gesondert geprüfte Workflowänderungen. Der MID-Node-Pin 22.23.5 sowie vorhandene Cache-, Berechtigungs-, Signatur-, Consumer- und Releasegrenzen bleiben erhalten.
- Der begrenzte CLI-Fix erkennt die gh-2.106-Hilfeform --allow-escape-sequences[=true|false] ebenso wie die alte tatsächliche Flagdeklaration. Erwähnungen im Fließtext oder ähnliche Flag-Namen gelten nicht als Unterstützung. Numerische Jobbindung, ein exakter privater GET, unveränderte Ausgabe-Bytes, 20-Sekunden-Frist, Größenlimit und strikte UTF-8-Prüfung bleiben erhalten.
- Die fünf vom geschützten Publisher geladenen Planermodule, das vollständige 1102er-Baseline-Inventar und alle ursprünglichen Test-/Shardzuordnungen bleiben bytegleich zur promovierten .606. Vier vollständige zusätzliche Prüfprogramme laufen über unbedingte statische Imports in vorhandenen Pflichtankern: Current-Caller über test-current-shortterm-temperature-consistency-095340.mjs (Core 1), Current-Query über test-openmeteo-update-audit-09540.mjs (Core 3), ShortTerm über test-cockpit-shortterm-insight-09171.mjs (Core 4), Browsermatrix über test-forecast-display-persistence-0985166.mjs (Heavy Browser State). Sämtliche alten Wrapperprüfungen und neuen Fälle bleiben erhalten; keine neue Hauptprogrammregistrierung. Der Artefaktwrapper liest und prüft alle sieben Originalausgaben; negative Mutationen sichern Importbindung, Leseschleife, Nichtleer- und PNG-Prüfung. Gepinnte Source-/A-B-Uploads erhalten sechs PNGs und results.json mit Run-/Attemptbindung. Jobzahl, Berechtigungen, Zeitlimits und Budgets bleiben unverändert; tatsächliche vollständige Browserfälle und Laufzeiten sind nativ zu belegen.
- Die bestehenden Design- und Current-Quellenverträge prüfen den gemeinsamen Produktionsformatter gegen echte Null und fehlende/ungültige Werte sowie die tatsächlichen benannten Laufzeitimporte und den Current-Caller einschließlich Raw-Zeitguard und Providerzeitzone. Alle übrigen Anforderungen bleiben erhalten. Historische Fehlversuche und lokal gezielte Gegenprüfungen sind extern SHA-/Tree-gebunden dokumentiert; vollständige native Qualifikation des konsolidierten Remote-Nachfolgers bleibt erforderlich.
- Reviewkorrektur am echten ShortTerm-Builder: Eine optionale Quarter-Eigenschaft fällt nur bei tatsächlicher Abwesenheit auf den Stundenwert zurück. Explizit ungültige Temperatur-, Feuchte-, Wind- und Wolkenwerte bleiben vor Zulassung und in der Anzeige fehlend. Der Minute15-Finalizer materialisiert fehlende cloud/lowCloud nicht bei fremden Feldänderungen. Die verhaltensbasierte Pflichtprüfung enthält 166 Fälle einschließlich der sieben bisherigen SSR-Fälle, der tatsächlichen Mapper-/Finalizer-/Builder-Kette, echter Nullwerte und unabhängig erhaltener Böen. Apparent-Guards werden auf ihre konkrete Funktion begrenzt; die gemischte Browserfixture verlangt exakt drei Teilpfade.
- Letzter begrenzter Consumer-Anschluss: aggregateProfileHour nimmt Böen ausschließlich über den bestehenden strengen validForecastWindValue-Validator in das Maximum auf. Eine vollständig fehlende Reihe bleibt NaN, bekannte Null und ungerundete gültige Spitzen bleiben erhalten. Das originale Stunden-Tooltip-JSX ruft Oktas-Formatter nur bei tatsächlicher endlicher Bewölkung im Bereich 0…100 % auf und hält UVI sowie Sonnenscheindauer unabhängig sichtbar. Der vorhandene Pflichtverifier erhält 20 zusätzliche echte Builder-/Profil-/Tooltipfälle und umfasst damit 186 Fälle; alle vorherigen 166 bleiben erhalten. Keine neue Registrierung, keine Änderung des gemeinsamen Validators, des Stundenmappers, der fünf Planermodule oder von Budgets.
- Abschließende Testkorrekturen erhalten alle bisherigen Fälle: Der Current-Harness extrahiert 14 Bindings in tatsächlicher Quellreihenfolge und weist explizite nachträgliche Writes beziehungsweise bekannte Mutation-/Aliasformen konservativ zurück. Unabhängige vollständige Feldsätze schützen Current (22), Minutely (7), Hourly (26) und Daily (19) auch vor gemeinsamem Feldverlust in Client und Worker. Der vorhandene Skybar-Test trennt explizites Missing vom tatsächlich abwesenden optionalen Feld und prüft beide Wege. Browserberichte binden den realen Git-Checkout, PR-Quellhead und Ereignis-SHA; gültige Draft-, synthetische Merge-, Dispatch-, Push- und Zeitplan-Kontexte bleiben getrennt. Negativproben erkennen falsche Metadaten und fehlende Pflichtausgaben. Keine allgemeine JavaScript-Sideeffect-Analyse und keine eigenständige Signatur-, Reuse- oder Releasefreigabe durch Berichtsfelder.
- Die abschließende Berichtskorrektur unterstützt die vorhandenen täglichen und wöchentlichen Prüfläufe bei unverändertem Checkout-/Ereignisabgleich. Konkrete Fehler-Matcher verhindern, dass fremde Git-/Einrichtungsfehler als erfolgreiche Negativprobe gelten. Die Ereignisdatei wird am selben nur lesend geöffneten Handle vor und nach einem tatsächlich begrenzten Lesevorgang geprüft; überschrittene Grenzen und Größenänderungen werden zurückgewiesen. Bisherige Driftgrenzen, alle 24 Browserprofile mit 168 Zuständen und sieben Originalausgaben sowie Job-, Workflow- und Releasebudgets bleiben unverändert. Der Skybar-Fallback verwendet einen eindeutigen Testwert; Worker-Queryfehler bleiben außerhalb des produktiven Catch sichtbar.
- Der nachträgliche Review deckte im echten ShortTerm-Builder einen verbliebenen Böenfallback auf. Die vorhandene strenge Quarter-Feldzulassung gilt nun auch für gust; explizit ungültige Werte bleiben Missing, nur abwesende optionale Felder nutzen die Stundenböe. Der bestehende Skybar-Vertrag schützt fehlende und abwesende Böen, einen eigenen gültigen Stundenfallback, ungültige Rohdatentypen und echte Nullwerte. Die Kurzfrist-Browserprüfung schließt ihre Ressourcen auch bei Startfehlern und erfasst Fehler aus der Browserkonsole. Der historische ShortTerm-Donorumfang ist vom gesamten kombinierten PR getrennt beschrieben. Alle Browserprofile und Zustände, Testregistrierung, Budgets sowie geschützte Releasegates bleiben erhalten; die native Qualifikation des tatsächlichen Folgeheads ist weiterhin erforderlich.
- Zweiter Vollreview: Der echte ShortTerm-Strip erhält sieben additive SSR-Fälle im bestehenden Pflichtverifier (193 statt 186; alle alten Fälle erhalten), einschließlich einer fehlenden Viertelstunde neben bekannten Stundenwerten. Die Browsermatrix prüft fehlende Stripwerte ausdrücklich. Die Vite-Wurzel ist an den Repositorypfad gebunden, Playwright folgt der vorhandenen begrenzten CLI-/Versionskonvention des Browser-Bootstraps, und jede fremde Ressource wird anhand der tatsächlichen Origin erfasst und abgewiesen. Keine neue Dependency, kein behaupteter Playwright-Lockfileeintrag und keine Änderung von Registry, geschützten Planern, Workflowgrenzen oder Budgets. Vollständige native Neuqualifikation des korrigierten Quellheads bleibt erforderlich.
- Vollreview am Draft: Die reale Stundenaggregation verdeckte spätere apparent-/apparentKind-Zustände einer Stunde hinter dem ersten Punkt. Die Gefühlstemperaturkurve und die zugehörigen thermischen Bänder verwenden deshalb die vorhandenen finalisierten Kurzfristintervalle mit erhaltener Methoden-/Missing-Segmentierung; Skala und Legende folgen dieser Reihe. Tatsächliche Start-/Endepochen begrenzen auch verkürzte Übergangsintervalle. Die bestehende stündliche Niederschlags-, Wind-, Gefahren- und Punktwertdarstellung bleibt erhalten. Zusätzliche reale Builder-/Renderer-Gegenfälle ergänzen vorhandene Pflichtprüfungen; sämtliche bisherigen Fälle, UTCI-Kernel und Domänen, Registry, Planer und Budgets bleiben unverändert. Exakte lokale und native Ausführungsnachweise werden am tatsächlichen Kandidatenhead separat gebunden.
- Native Source 49152831805/1 reached the unchanged 780 s limit in map group 2/3 after nine successful complete cases; group 3/3 completed its four cases in 409 s. Move the entire 1440 px dark/classic case 2→3, retaining all 24 exact profiles once, every browser-case/product assertion, browser engine/concurrency, 20 memory cycles and all existing time limits. Partition-contract assertions were updated to require that exact transfer and the complete case union. New exact-head native qualification is mandatory; no blind retry or timeout increase.
- Native A/B run 49154806573/1 exposed independent global/attempt updated_at values (20:05:32Z and 20:05:33Z) after all 25 jobs passed. The premerge and post-promotion association verifiers now preserve both original canonical timestamps, require each record’s causal interval and identical run/start/source/workflow/attempt identity, and retain every original job, archive, byte, review, signature and claim gate. No timestamp rewriting, tolerance window, replay, claim or merge authority is introduced. Original native metadata, positive and adversarial regression cases document the corrected API interpretation. The Source qualification must bind the new exact head.
- Der nachträgliche Review 4906268343 deckte eine zuvor nur mittelbar erzwungene Grenze auf. Beide nativen Zulassungspfade verlangen nun ausdrücklich, dass die Anlagezeit des Attempt-Datensatzes nicht nach der ursprünglichen globalen Abschlusszeit liegt. Unterschiedliche kanonische updated_at-Werte bleiben unverändert zulässig. Zwei präzise negative Gegenfälle reproduzierten die Lücke vor der Korrektur; zwei positive Grenzfälle schützen die zulässige Gleichheit der Anlage- und globalen Abschlusszeit. Der erfolgreiche Source 49164105534/1 bleibt historische Evidenz; Publisher 49166221583/1 hielt vor Reservierung/Merge am offenen Reviewthread. Keine Wiederholung dieses Publishers oder Claims; vollständige neue native Abnahme des direkten Folgeheads ist erforderlich.

## MID v0.9.85.606 · 2026-12-12 · Verlässlichere Extremwetterkarten und klare Datenverfügbarkeit

- Selektiver Stable-Transfer des Karten-Donors #1173, HEAD fbb0271a1f831684564ec78d9a045f65d774e757, Tree a2a2879e20533f62d5880d5a28722d766c1cbb94, exakt 13 Pfade auf .605. Modellwerte, Wahrscheinlichkeits- und Zulassungsschwellen bleiben erhalten.
- Bei der Integration reproduzierter Browserfehler behoben: Opazitätsänderungen ausgelöste Kachelereignisse sind kein Nachweis einer Quell-Erholung. Fehlerzustände erfordern nun dieselbe Quelle mit neuer Loading-/Contentfolge und anschließend vollständig geladenem Zustand; Abort und erneuter Fehler verwerfen den Nachweis. Alte Logik scheitert am gezielten Gegentest; Originalbrowserprüfung mit unveränderten zwölf Profilen und Limits sowie echter lokaler HTTP-503-/setData-Recovery bestehen.
- Der kanonische Integrationsbranch enthält extreme-polygons-fallback und aktiviert damit die bestehende tatsächliche WebGL-/Canvas-Pixelprüfung samt Source-Aggregatorpflicht. Kein Workflow-Gate wird geändert.
- Selektiver Transfer des Governance-Donors #1178, HEAD ae5c26a08ede2b476d7ec233c7e03d8037b7231a, Tree 6f1aa504eb3513735f94df73681e5ddf8f44476e, zwölf zu den Karten pfaddisjunkte Dateien. Registry, 38 aktive Verträge und 14 Projekteinstiege binden denselben promovierten Releasevertrag; historische Belege bleiben erhalten.
- Pfaddisjunkter Timing-Donor 71b774424ebec6d4794f6e628f8f387de2b13f34 aus #526 übernommen: kleinere ereignis-/statusgebundene API-Listen ohne unbenutzte PR-Erweiterungen, vollständige Attempt-/SHA-Prüfung vor Jobabfragen und obligatorischer achtfach identitätsgebundener Schlussreadback. 402 bestehende und erweiterte Timingtests bestanden; Messarithmetik, Fehlerdiagnosen, Budgets, Claims und Gates unverändert. Eine zusätzliche EOF-Leerzeile im Test wurde entfernt; kein Produktionsspeedup aus den kontrollierten Vergleichsdaten behauptet.
- Für #1111 wird das native Installer-Profil 276f70cdf8e02c58b58a34c70200ca8b162cfeaf vorregistriert: ausschließlich sechs upstream-verifizierte setup-node-7.2.0-Pins gegenüber be39a205c29eef23481544b38c9b2534be924955. Aktive und gespiegelte Workflows bleiben unverändert. Die eigentliche Action-Aktualisierung erfordert einen gesonderten Nachfolger nach erfolgreicher Promotion; alte Profile und sämtliche Signatur-/Claim-/Recovery-Grenzen bleiben erhalten.
- Der bestehende PR-Intake-Unit-Einstieg fordert das ohnehin geprüfte TAP-Ausgabeformat explizit an. Unter der bereits zugelassenen Node-24-Laufzeit bleibt damit dieselbe strikte Prüfung von 20 bestandenen Negativ-/Positivfällen gültig; weder Fälle noch Assertions werden gelockert. Die produktive Node-Version bleibt 22.23.5.
- Originaler Source-Lauf 49060065759/1 auf f7b8272f scheiterte vor Merge ausschließlich am Browser-APT-Bootstrap: 139 MB Pakettransfer in 4:23 Minuten ließen nach der Paketindexphase kaum Zeit zum Entpacken innerhalb des bestehenden 300-Sekunden-Limits. Wenn beide bisherigen Archivproben vollständig gültig sind, bevorzugt die Auswahl nun den zuerst vollständig geprüften Server. Zehn Requests, zwei feste Sechssekunden-Proben, signierte APT-Installation, sämtliche Fallbacks und Browser-/Regressionslimits bleiben erhalten; kein Retry und keine Timeout-Lockerung. Zwei kontrollierte Gegenfälle scheiterten am ursprünglichen Helper; alle 23 fokussierten Unit-Fälle waren danach erfolgreich. Welcher Auswahlzweig im ursprünglichen Fehllauf wirkte, ist nicht protokolliert; ein echter Geschwindigkeitsvorteil bleibt bis zur nativen Ausführung offen. Drei zusätzliche Vollreview-Befunde präzisieren Legacy-I4-Trefferzahl, Schema-Pflichtfeldmengenvergleich und Dokumentation ohne Schema- oder Produktänderung. Neue vollständige HEAD-gebundene QA erforderlich.
- Vollständige kombinierte Draft-, A/B-, Browser-, Source-, Signatur-, Consumer-, Worker-/Pages-/Daten-, Stable-, Katalog- und Postgates bleiben erforderlich. Donoren erst nach belegtem Stable-Transfer schließen.

## MID v0.9.85.605 · 2026-12-12 · Konsistenter Betrieb des nativen Update-Verfahrens

- Regulärer nativer Nachfolger auf tatsächlich promovierter .604; historische Legacy- und Recoverybelege bleiben unverändert.
- Aktive Projekt-/Copilot-/Vertragsverweise konsistent; Appfunktionen und drei bytegleiche Installer-Spiegel bleiben erhalten.
- Vier notwendige CI-Dateien korrigieren die getrennte Zeitbindung nativer A/B-Versuchsdatensätze vor Merge und nach Promotion: tools/ci/premerge-ab-admission.mjs, tools/ci/premerge-ab-admission.test.mjs, tools/ci/protected-build-ab.mjs und tools/ci/native-counterrelease-admission.test.mjs. Originalzeitstempel, SHA-/Tree-Identität, Signaturen, Kosten-/Rechte-/Qualitätsgates bleiben erhalten; keine Zeittoleranz oder Gateabschaltung.
- Strikt typisierte Installer-Namensprofile binden den nativen Workflow an die ursprüngliche v2-Releaseidentität und das exakte Event. Vorgängerabschluss, Produktionspayload und ausführende Gatebeobachtung erhalten diese Bindung; Legacy bleibt getrennt. Unveränderte Originaldaten des .604-Installers und Gegenproben sichern alle Pflichtgates.
- Vollständige Karten-QA nach belegtem Source-Timeout auf drei bestehende Shards10/10/4 verteilen: alle24Profile, achtSurroundingsfälle,20Speicherzyklen, Parallelität und780s-Grenze bleiben erhalten. Neue native QA/A-B/Sourcebelege erforderlich; Originalfehllauf bleibt erhalten.

## MID v0.9.85.604 · 2026-12-12 · Git-basierte Quellübertragung im geschützten Update-Verfahren

- Einziger nativer Cutover-Kandidat auf promovierter .603; drei Installer-Spiegel exakt be39a205c29eef23481544b38c9b2534be924955 und merge-gebundene git-tree-v2-Policy.
- Typisierte Event-/Merge-/Tree-/Projektionsidentität bleibt vom historischen Legacy-Paket getrennt. Historische ZIP-Belege und Recovery bleiben erhalten.
- Der Owner hat den finalen Cutover-Kandidaten für die normale geschützte Source-Kette freigegeben; alle nativen Produktions-, Signatur-, Consumer-, Claim-, Deployment- und Promotionsgates bleiben zwingend. Release-Notizen und Ziel sind keine Produktionsfreigabe. Keine behauptete native Produktion vor tatsächlicher Promotion.
- Explizite GET-only native Recovery-Beobachtung mit originalen signierten Claims, vollständiger Git-Projektion, typisiertem Receipt und wiederholtem Inventar-/Ref-Readback. Kein Redispatch, Claim-Refund oder Signatur-/Release-PASS aus Beobachtung; Legacy separat erhalten.

## MID v0.9.85.603 · 2026-12-11 · Verlässliche zeitnahe Qualifikation des neuen Update-Verfahrens

- Q3g: zwei exakte Originaldonorblobs #1157 auf .602; neu rekonstruierter Host, nicht der lokal nicht abrufbare LW-Commit. Ausschließlich GET, ursprüngliche Publisher-Claim-Prüfer, zwei begrenzte Adapter und wiederholte Provenienz-/Policy-/Katalogprüfung; alle Autoritätsflags false.
- Q3f: explizite versions- und Base-SHA-gebundene einmalige Qualifikationsabsicht innerhalb des bestehenden geschützten Verify-Jobs nach originaler unabhängiger Source-Signaturprüfung. Keine neue Job-/Publisher-/Scheduler-/Rechteautorität, keine Lockerung von Signatur-Freshness/Image-/Gate-Parität. Unabhängige Produktionsbelege bleiben offen bis echte Ausführung.
- Automatische Probe nur für nominierte aktuelle Version, exakter erfolgreicher Installer-Trigger/Attempt 1 und aktueller Protected-Workflow-Run; frühere nicht-inerte Qualifikationsläufe oder Wiederholung blockieren automatische Probe. Kein blindes Replay, keine Version durch Draft reserviert. Originale Signatur-/Review-/Source-/Installer-/Worker-/Pages-/Stable-Gates bleiben vollständig.
- Original Source48823607426: map2/3 timeout780s bei sieben erfolgreichen Cases, group3 SUCCESS425s, group1 SUCCESS534s. Vollständigen1440darkclassic-Fall2→3 verteilt:11/7/6 statt11/8/5, alle24Cases,Assertions,Surroundings,20Memorycycles,Concurrency und780sBudget erhalten. Keine behauptete Nettoeinsparung vor neuer nativer Messung.
- Native Bootstrap: typisierte Source-/Installer-/Consumer-/Stable- und Katalogleser gemeinsam vorbereitet; Legacy-Identitäten bleiben unverändert und dürfen nicht als native Identitäten umbenannt werden.
- Geschützter Vertrauensübergang: aktive Installer-Spiegel bleiben im .603-Bootstrap auf dem von .602 zugelassenen Blob. Native Installer-Bytes liegen exakt vorbereitet unter ci/github/staged/native-install-mid.yml mit geprüftem inertem Publisher-/RUC-Profil; Transportpolicy bleibt Legacy bis echter Gesamtqualifikation.
- LW 1.14 follow-up: Source48836612684/1 Core4 (150164993144) and A/B48835378185/1 both Core4 jobs rejected exact HEAD 0d2ea9e183a53e0fafb1aff4e1fa59dcfdce615e; the legacy Replit contract omitted the required explicit server-side ZIP clause. Restored the actual mode-specific contract rather than loosening its regression. Added exact registered workflow-blob fences, typed reference context and closure endpoint coverage, catalogue event tree/parent/version check, publisher workflow SHA binding, and negative tests; staged and active Installer bytes unchanged. No completed native qualification or release authorization inferred. Fresh exact-head QA and remaining review closure required.
- P0 review fixes: exact native promotion and source-inventory fixture intake; current Pages retry evidence binds the ordered deployment step and its success marker, rejecting ambiguous/missing markers; staged Installer refuses unsupported push-only completion before snapshot and retains explicit legacy workflow_dispatch emergency route. Exact native profile registration synchronized; active .603 mirrors and policy unchanged. Complete fresh native QA and review closure still mandatory.

## MID v0.9.85.602 · 2026-12-11 · Robustere Vorbereitung des Git-nativen Update-Verfahrens

- Selektiver Komponentenimport aus #1154/9d7edceabe0305681838e971391dbe2adfa0a2c2 auf Stable .601 5908efac038c60e16c05269fa7c2ba97e3a1ecf0. Die ursprünglichen 17 Donor-Endblobs wurden im Verlauf durch Reviewkorrekturen an neun Nicht-Dokumentdateien weiterentwickelt, insbesondere A/B-Triggerabdeckung, No-Authority-/Attempt-/Selector-Gegenproben und ursprüngliche Claim-Fixture. Aktuelle Fan-in-Korrektur bindet zusätzliche native Run-/PR-Identitätsfelder im vollständigen Readback. Keine Behauptung unveränderter Donorblobs im finalen Kandidaten; sämtliche Draft-/Source-/A/B-/Installer-Belege müssen zum tatsächlichen finalen HEAD gehören.
- Q3f Originalrun 48727033923/1: Nutzdatenparität 150 Dateien/13635308 Bytes, Git-Projektion 4343 Pfade/53057793 Bytes; Original HOLD ausschließlich Runner-Image. Geschützter Verifier jetzt ubuntu-24.04 wie Installer, tatsächliche ImageVersion gegen authentifizierte Referenz vor Git/npm/Build; Mismatch fail-closed, kein Build-/Paritätsclaim, kein künstliches Refresh; Originalvergleich, Signatur- und Katalog-Recheck unverändert. Workflowspiegel identisch.
- Q3g diagnostische Claim-Bridge und Publisher-Fan-in ohne operative Autorität; geteilter Signatur-Envelope und einmalige private Payload-Staging-Validierung je kompatiblem Legacy-Consumer; tatsächliche Aktivierung verifiziert staged/copied/installed bytes, legitimer Input-Mismatch verlangt Full Build, Integritätsfehler HOLD. Keine Regression/Testwiederverwendung, keine belegte Nettozeitersparnis vor realen Messungen.
- Donor #1154: SHA 48728264738 SUCCESS; Coverage/Draft 48728194677 SUCCESS, A/B 48728194413/1 25/25 SUCCESS, Abschlussjob149800386777 FULL_REGRESSION_AB_OBSERVED, 2212 Testausführungen. Kein Ersatz der neuen exakten QA. OpenRouter enges Intake-Review Meta Muse Ember 1.1 gen-1796972486-15Z0HNJO1QxnvZx2MQpb vollständig, USD0-Receipt; keine native Autorität.
- Nach .602-Promotion: neue Q3f-Produktionsprobe gegen frische authentifizierte .602-Referenz, striktes tatsächliches Image-Match. Q3g geschützte v2-Host-/Claim-/Recovery-/Signatur-/Consumer-/Fence-Abnahme und Q4 Produktions-/A/B-/Gate-/Verweisparität bleiben offen. Legacy-Pfad und normative Verträge bis qualifiziertem Cutover bindend. Kein zusätzlicher Publisher, Scheduler, Gate-Bypass oder vorzeitiges Schließen der Donors.

## MID v0.9.85.601 · 2026-12-10 · Geschützter Vergleich der Git-Quellprojektion

- LW1.14 Komponentenintegration aus verifizierter Stable a4f273073afe73dd12a0e28c589a86f2aea0417a (.600), QA-Donor #1149 7824ed73d2af9c8316358acb50ebe58010bd9252. Historische Q1–Q3e-Belege bleiben unverändert; echte .600 Referenz: Consumer149523549582 / CI48650060355 success. Keine Übernahme fremder UI-/APR-Donoren, keine native v2-Cutoverbehauptung.
- Q3f: ausdrücklich opt-in geschützter Produktionsprofilbuild nach Original-Source-Signer und unabhängigem Verifier, ein Direkt-Git-Build gegen vorhandene signierte Legacybytes. Keine neue Release-Autorität, Credentials in Buildprozessen, zweite Veröffentlichung, Testwiederverwendung oder wiederkehrende Zusatzbuilds. Original-Prüfungen und getrennte Quellidentitäten erhalten; Drift/Hold unverändert.
- Lokale gezielte Q3e/Q3f-Gegenproben 7/7; native-qualification offline 34 PASS/1 nativer historischer Test nicht ausgeführt, Runtime-/Workflow-Synchronisationsprüfungen success. Neue exakte kombinierte Draft-/Source-/Installer-QA und geschützte native Q3f-Ausführung erforderlich. OpenRouter-Zusatzreview abgeschnitten, kein Review-PASS.
- Veröffentlichungsziel .600→.601 wird ausschließlich durch den autorisierten Releaseprozess konsumiert; Versionsspiegel bleiben auf .600 bis zur Synchronisierung durch den autorisierten .601-Installer/Build. Donor #1149/#526 erst nach belegtem Transfer bzw. vollständiger Migration schließen. Vor Merge HOLD, danach ausschließlich vertragliche Recovery oder Gegenrelease.
- Vor Merge 21 Cubic-Hinweise vollständig qualifiziert: zwei P1-Annahmen durch Native-Originaldaten widerlegt; 19 Grenz-, Beleg-, Gegenproben- und Dokumentationskorrekturen gesammelt. Offline-Python-Git-/Manifestprüfungen in bestehenden Source-Evidence-Test eingebunden; keine Prüf- oder Rechteabschwächung. Alte Source-/A/B-Erfolge gelten nur für Parent82314f98, neue vollständige Gates zwingend.

## MID v0.9.85.600 · 2026-12-10 · Zuverlässigere Vorbereitung von App-Updates

- LW 1.14: P0-Reparatur auf Stable 2a8373d6e2fe8877509a1c7baf8fdc3d23807eda; Originaldonor #1151 44873d67f6ed67fe39d4eaa55c5918b6c6e222c7 plus Diagnose 513b29dd72f5748d8701432400bb3aca2a7e6603. Begrenzter privater Joblog-GET mit CLI-Escape-Capability; feste payloadfreie native JSON-Fehlerklassen, keine Lockerung von 404- oder Claim-Prüfungen.
- Native Discovery fragt ausschließlich den vollständigen Original-Qualifikationsscope workflow402176162/eventworkflow_run am exakten Stable ab statt sämtlicher irrelevanter Actions-Läufe. Vorhandene Vollständigkeits-, Identitäts-, Attempt-/Origin-/Driftprüfungen bleiben verpflichtend; Filterabweichungen werden abgelehnt.
- Vom Nutzer ausdrücklich autorisierter P0-Reparaturrelease über normalen Source-PR-Einstieg, vollständiger Source-/Review-/Bot-/Installer-/Pages-/Stable-Pfad. Keine direkte Ready-Aktivierung des gesperrten Designnachfolgers #1150. Dieser bleibt SHA-gesichert und wird nach Promotion auf tatsächlicher Stable erneut qualifiziert. Keine produktive Git-native-v2-Umschaltung oder Gesamtabschluss von #526.
- Lokale Node24.22.3-Recheck/Log/Aktivierungstests95/95, keine Skips. Vorherige native CI48634475441 und SHA48634544813 success gelten nur für Parent513b29dd. Neue exakte kombinierte Draft-/Source-/Installer-QA erforderlich. Vor Merge HOLD, danach nur regulärer Gegenrelease.

## MID v0.9.85.599 · 2026-12-10 · Verlässlichere Wetterwerte für Apple-Widgets

- LC 2.21: kumulativer Donor #1142 6d4c6eb704d5f01c29087e8d0283d42629b378c7, inklusive #1135, exakt zehn Pfade. .598 Stable aa952c418a2a9b431143c39b3829521a70b581a9; sieben unveränderte Preimages/freie Pfade, drei Worker-Preimages und Donor nur im jeweiligen einmaligen Versionsliteral .597 auf .598 angepasst. Beide Aggregate byteidentisch. Keine Übernahme eines alten Gesamtbaums.
- Historische Donor-QA: 108 Parser-, 10 referenzbasierte Feed- und 387 Swift-Linux-Prüfungen laut #1142/7575540352; keine Übertragung auf diesen HEAD. Neue vollständige Draft-/Source-/Review-/Installer-/Worker-/Pages-Gates erforderlich. WidgetKit, echte iOS-/watchOS-Geräte, VoiceOver und tinted bleiben separat unbestätigt.
- Optionale v1-Verfügbarkeitsmarker, alte Clients ohne Markerauswertung bleiben eingeschränkt. Keine neuen Requests; vorgelagerte Fusion, Wind-/Code-Missing und weitere fachliche Restaufgaben #1045/#374 bleiben offen. #1141 separater Vorbereitungsfokus. Vor Merge HOLD, danach nur qualifizierter Gegenrelease. Originaldonoren erst nach vollständiger Stable-Auslieferung schließen.
- LC 2.21 native Draft targeted regression 48479562837 failed on daily Tmin due to upstream single-model whitespace→0 coercion. Fix both actual model parser paths and strict daily Web consumer admission; preserve genuine signed values, JSON null and original valid-data behavior. Add native regression coverage; do not transfer historical PASS. #745 overlapping legacy donor retained.
- Review-Mitigation 1/4: Cubic-Threads zu verpflichtender numerischer Stunden-PoP im v1-Schema und kompaktem systemSmall/systemMedium-Layout. Exakte Ausgangsblobs, echte Schema-Draft-2020-12-Gegenproben 12/12 und Swift-Frontend-Syntax lokal bestanden; zwei höhenadaptive Layoutvarianten erhalten alle Tageswerte. Native QA am neuen HEAD und physische WidgetKit-/VoiceOver-Prüfung bleiben erforderlich. Publisher-Halt 48540815165/1 vor Merge.

## MID v0.9.85.598 · 2026-12-09 · Robustere Vorbereitung und Prüfung von App-Updates

- LC 2.17: exakt neun Original-Endblobs aus Draft #1143 41c9b76e06c816bc0cae9ed23acf57526b9bd8bc selektiv auf Stable 10deb7424ede743188a94da975a5f6cfde393f41 übernommen. Vollständige Git-Bäume ohne Trunkierung: fünf unveränderte Vorblobs und Modi, vier neue freie Pfade; zwei zusätzliche Release-Metadaten. Keine Übernahme eines alten Vollbaums, keine ZIP-/Versionsspiegeländerung.
- Historische exakte Draft-Evidenz #1143: Cleaner 48387728286 success, Vitest/gezielte Regressionen 48387669245 success (1169 Tests bestanden, 3 skipped; 17 Browser-Runtime-Admission-Tests). Neue kombinierte SHA-gebundene Draft-QA und vollständige Source-/Installer-/Review-Gates für den exakten neuen .598-HEAD auf der promovierten .597-Basis erforderlich.
- Native Recheck-Lane ausschließlich lesend; keine neue Schreibautorität, keine neue Scheduler-/Publisher-Route. APT-Transferproben sind begrenzte Transporthinweise, keine Authentizitäts- oder Laufzeitgarantie. Native Recheck-Wirkung und REUSE/SLO bleiben nach Promotion separat nachzuweisen. Historische Überschneidungen #1020 (Regression) und #1111 (Workflow) nicht importiert; keine konkurrierende Source-Aktivierung. #1142 bleibt eigener P0-Widget-Vorbereitungsfokus wegen Worker-Versionsdrift und gesonderter QA.
- Rollback vor Merge: HOLD, Originaldonoren unverändert erhalten. Nach Promotion ausschließlich qualifizierter Gegenrelease. #526/#983/#541 bleiben offen; #1143 erst nach vollständiger Stable-Auslieferung schließen.
- RC1.47 unabhängiger P1-Review (PR #1144 Kommentar 7565633592): Workflow-Level-Concurrency nutzt exakt die Job-Admission; fachfremde Label-/Recheck-Ereignisse erhalten eine eigene Run-ID-Gruppe, statt einen wartenden zulässigen Recheck zu verdrängen. Keine neue Scheduler-/Publisher-Route, keine Rechte- oder Claimänderung; statische Vertragsregression und frische native Draft-QA erforderlich.
- LC 2.19: vorheriger HEAD 96f2a37900bccd7cd36132634d851682eba03703 mit Draft-QA 48405919173/Cleaner 48406035304 PASS; Source 48419819073: 3/4 Core- und 6/6 Heavy-Gruppen success, Core-3/4 ein Chromium-Startfehler, kein Test übersprungen oder Timeout erhöht. Cubic P1×2/P2×2/P3×1: Default-Branch-Workflow via eng gebundenem Owner-Kommentar statt PR-Merge-Workflow, Protected-SHA-Guard vor Checkout, kein vorzeitiger Native-Host-Start, Nachweise auf .597 aktualisiert und historische Tests gekennzeichnet. Kein pull_request_target, keine Policy-Ausnahme, kein neues Schreibrecht/Publisher/Scheduler. Frische exakte Native-QA und Reviews erforderlich; spätere native Kommentar-Zustellung noch unbewiesen.
- LC 2.20: Source 48431664661 Attempt 1 on aa5bb2c4d8cf9c92a862629264a3be1ed7ec7adb fully successful, Publisher 48433661918 halted before merge on four new Cubic threads. Corrected comment-specific Concurrency groups (including malformed owner markers), .597→.598 and .598→.599 fixture coverage, and pre-APT time-bound wording. Existing pull-requests:read sufficient per official GitHub Get an issue comment permission contract; no added scope. Exact new Draft/Source/review qualification and native hosted observer acceptance remain required.

## MID v0.9.85.597 · 2026-12-09 · Zuverlässigere Erkennung bereits gestarteter Updates

- Exakte Übernahme von drei Endblobs aus #1139 eeae44e1c74dd833ebcd4acf07adcce5f9a4d6e8 auf .596. Vollständige untrunkierte Originalbaumprüfung: zwei Vorblobs und Modi identisch, neuer Dokumentationspfad frei. Alle 29 anderen offenen PR-Dateiinventare inkl. #868 (213 Pfade) auf Überschneidungen geprüft.
- Unveränderte vollständige Run-Identität; innerhalb der bestehenden drei GETs werden ausschließlich noch fehlende kompatible Zusatzmetadaten toleriert. Falsche oder fehlende Kernidentität, widersprüchliche Metadaten und nicht erlaubte HTTP-Fehler stoppen. Kein weiterer POST oder Claim-Refund; statische Diagnosecodes statt roher Antworten.
- Donor-Vitest und gezielte Regressionen 48325364955 erfolgreich; SHA-Prüfung 48325452079 stoppte mit MID_CLEANER_STABLE_DRIFT. Keine Übertragung auf den neuen HEAD. Frische native Draft- und vollständige Source-/Installer-Gates erforderlich. Der Publisher nutzt die geschützte Vorgängerbasis; produktive Wirkung des neuen Dispatchcodes erst bei nachfolgendem natürlichen Release nachweisbar.
- Rollback vor Merge durch HOLD; nach Promotion ausschließlich qualifizierter Gegenrelease. #526/#983/#541 bleiben offen; kein operativer REUSE-, SLO- oder Architektur-Gesamt-PASS.

## MID v0.9.85.596 · 2026-12-09 · Verlässlichere lokale Wetterdaten und Karten sowie abgesicherte Update-Abläufe

- Exakte Übernahme der elf Original-Endblobs aus #1132 a9342f503a574bbdfd65481e41f4c6eb422eb8c3 und #1133 339cb80a0bea0b6f984a337961034b40be63bc29; vollständige untrunkierte Basis-/Donor-/Stable-Bäume, alle elf Vorblobs und Modi identisch. Historischer #868-Aggregatpfad bleibt separater Scope; kein alter Vollbaum.
- Der alte statische Cache-Regressionstest scripts/test-source-quality-performance-08210.mjs wird an die strengere gemeinsame Altersprüfung angepasst und führt die tatsächliche Prädikatsfunktion mit Grenzen, negativer Zeitdifferenz und ungültigen Werten aus. Alle übrigen Assertions bleiben erhalten; native kombinierte QA ist erforderlich.
- APT-Optimierung ausschließlich Beschreibungstranslationen, signierte Index-/Authentifizierungs-/Timeout-Gates unverändert. Keine Behauptung gemessener Beschleunigung, vollständiger operativer Reuse-Abnahme oder live iOS-Freigabe. #526/#983/#1045/#422 bleiben mit Restscope offen.
- Rollback vor Merge durch Draft-Hold, danach ausschließlich qualifizierter Gegenrelease. Keine Änderung der Warn-, Sicherheits-, Kosten-, Produktions- oder Release-Berechtigungen.

## MID v0.9.85.595 · 2026-12-09 · Wissenschaftliche Prognoseprüfung vorbereiten

- Selektiver Intake von exakt drei additiven Originalblobs aus #922 HEAD 430ab01090b1a40114843af58b710bf5ea1249dc auf .594. Empirische CRPS, unabhängige qualitätsgesicherte Stationsmessungen, native Member und vollständige Intervalle als Zulassungsbedingungen; keine Verifikation durch Modellrückblick oder Missing=0.
- Historische native Draft-QA 48091135253 success; keine Übertragung auf diesen HEAD. Neue vollständige Draft-/Source-/Installer-/Worker-/Pages-/Stable-Abnahme erforderlich. Keine Laufzeitintegration oder Aussage über Skill, Modellgewichtung, tatsächliche Messdaten, UI oder Geräteabnahme. #422/#1045 wissenschaftliche Restaufgaben bleiben offen.
- Vor Merge Draft halten bei Abweichung; nach Merge ausschließlich normaler qualifizierter Gegenrelease. Keine Änderung der Release-/Security-/Kosten-/Warnverträge.

## MID v0.9.85.594 · 2026-12-08 · Zuverlässigere Prüfung von App-Updates

- Exakter selektiver Intake der vier Code-/Testblobs aus #1126 HEAD 037d93de16c2079f5516436c86ae8134e84844bf, Originalpatch #526/7525168202. Nur native GitHub-REST-Zeiten werden strikt kalendervalidiert in UTC normalisiert; Sekunden- und explizite Millisekundenpräzision bleiben erhalten. Signierte interne Evidenz bleibt strikt UTC. Keine neue Retry-/Fallback-/Freigabeautorität.
- Feste Slot-/Ursachencodes ersetzen undifferenziertes CORE_STEP. Producer, Signer und Post-Promotion-Payload verwenden dieselbe geprüfte REST-Zeitnormalisierung. Repository/Run/Attempt, Source/Tree, Erfolgsstatus, Reihenfolge, Signatur/Digest und Artefaktgrenzen bleiben zwingend.
- Vorqualifikation: native Node22 Draft/Vitest48158448707 und vollständige Paritätsregression713 PASS/0 FAIL/1 bestehender Live-SKIP am ursprünglichen #1126-HEAD; lokale177/177 fokussierte CLI-/Securityfälle sowie17274 Offsetkombinationen+20 Negativfälle. Diese historischen Belege ersetzen keine frische exakte Source-/25-Job-A-B-/Signer-/Consumer-/Installer-/Deployment-Abnahme des neuen HEAD.
- Die ursprünglichen fehlgeschlagenen API-Antworten der .593-Attempts1/2 fehlen. Dokumentierte Offset-Kompatibilitätslücke ist nachgewiesen, historische Kausalität bleibt unbewiesen. Erfolgreicher unveränderter Wiederanlauf ist ebenfalls kein Beweis der historischen Ursache. Deferred-Metadata-Reobservation nicht übernommen; keine Gates, Rulesets, Secrets, Kosten, Wetter-/Warn-/UI-Logik geändert. Rollback vor Merge Draft halten, danach qualifizierter Gegenrelease. #526/#983 bleiben für umfassende Architektur-/Betriebsabnahme offen.
- Zusätzlicher konkret nativ belegter Transportfehler: .593 Installer48102005731/3 Pages2/job147819210497 scheiterte mit http.client.RemoteDisconnected nach Redirect. Vorhandener RUC-Snapshot-GET-Retry behandelt nun genau diesen Typ innerhalb unveränderter Grenzen. Test zuerst gegen Originalcode rot, danach vollständige bestehende Restore-Suite grün; Open/Read-Erholung, begrenzte Ausschöpfung und unbekannter Protokollfehler ohne Retry. Alle SHA-/Byte-/Manifest-/Pfad-/Atomizitätsprüfungen bleiben verpflichtend.
- Stable-Finalizer: begrenzte Wiederholung ausschließlich bei genau der nativen GitHub-422-Ablehnung des bereits gesetzten MID / release-candidate-quality-Status. Vor jedem nicht erzwungenen PATCH erneute Main-, Stable- und Abstammungsprüfung. Alle anderen Ablehnungen bleiben terminal; neun ausgeführte Shell-Szenarien prüfen Erfolg, Wiederholung, Erschöpfung, Drift und Ablehnungen.
- Recovery nach PR1127: Source 48172124399 und A/B48167459552 mit 25 Jobs erfolgreich; Bot 48174812784 kontrollierter Merge bcfdd82d4617825fab374be67ff37f376abbc47c und ZIP61d7e0d38b95abf0203043420be977990a1270c7, Dispatch vor POST an altem installierten Workflow-Profil angehalten. Originalclaim 8daa4eda714cc539cc2e88fdfbf52bf7a4b133f0 bleibt unverändert. Genau ein dokumentierter SHA-gebundener manueller Installer48176295501; bestehender Self-Heal führte Versuch2 aus. Beide vor Installationscommit und Deployment an historischer Pages-Basisprüfung gescheitert. Read-only vorhandenes assessFailedReleaseEvidence: PREDEPLOY_FAILURE_CONFIRMED, eligibleForReview true; keine Schreib-/Releasebefugnis aus der Diagnose.
- Gepinnte lesende Basisqualifikation ausschließlich für bereits veröffentlichte .593: run48102005731, Paketee4c0c7f98c992f6e720954711c689ea31c97986, Stable6ffbf2b6658aca37dd6b76dad1d35375cb65816c, originales Pages3-Job147826191605 aus Versuch3, nachfolgender Finalizer147831854934 und Katalog147832013968. Alle ursprünglichen Produkt-/Signatur-/Consumer-Gates aus Versuch3, vollständige native aktuelle/historische Inventare, exakter Tag/Release und unveränderte öffentliche Originalarchivbytes bleiben erforderlich; sämtliche Belege nach öffentlicher Prüfung erneut lesen. Keine Umdeutung des fehlgeschlagenen Gesamtlaufs, kein Mischen von Build-/Consumer-Nachweisen und keine neue Schreibautorität.
- Dauerhafte Prävention: geschützter Premerge-Reviewguard liest ausschließlich unveränderliche Kandidaten-Git-Bäume und vergleicht den regulären Installer-Blob zweimal mit dem bereits INSTALLIERTEN Dispatch-Profil. Kandidateneigene Registry-/Codeänderungen werden niemals geladen. Unbekannte Profile, Symlinks, unvollständige/wechselnde Bäume und Ref-/Reviewdrift stoppen vor Merge/Claim. Neue Installer-Profile müssen zunächst in einer getrennten normalen Veröffentlichung vorregistriert sein. Gates, Workflows, Rulesets und Secrets unverändert.
- Lokale unabhängige Originalarchiv-Abnahme: Artifact16220327059, 508762949 Bytes, SHA25655bb27dc5d4f1e2af0f9cc8e8ee7bb63400bdff5c423f280c897a8f1b7933fcf exakt; unverändertes public_pages_match auf kanonischer Domain True. Native Source-/Maintenance-Admission bleibt separat erforderlich; installierter premerge-AB-SNAPSHOT-Guard blockiert weiterhin Main!=Stable, keine Autorisierung aus eligibleForReview.

## MID v0.9.85.593 · 2026-12-08 · Verlässlichere Radar-Ersatzquelle und App-Wiederaufnahme

- Selektiver Intake #926 6685a1c664b3352b94275481045fe916af5f15cf auf Stable 6fab9e78f5fe52c278c6946ced30b0177418d6f2: fünf Originaländerungshunks eindeutig auf den aktuellen Produkt-/Testdateien; drei neue Donor-Pfade mit SHA-Prüfung. Keine historische Vollbaumübernahme. Zusätzliche Negativtests für widersprüchliche Zeitstempel, unzulässige Pfade, fremde Future-Flags und Suspend vor Dispatch.
- Offizielle RainViewer-Transition 01.01.2026: https://www.rainviewer.com/api/transition-faq.html; Quellenlink und Nutzung im bestehenden Rahmen. Kein neuer Anbieter, keine erhöhten Kosten, keine Änderung der amtlichen Warnungen oder Release-Gates. Native kombinierte Draft-QA, Browser/Originalanbieter- und Reviewnachweise ausstehend; reale Geräte nicht behauptet. #868/#937 überlappende Kartenpfade nicht übernommen. #926 erst nach nachgewiesener vollständiger Promotion und Scope-Abnahme schließen; Rechte/Skalierung separat. Rollback vor Merge Draft halten, danach qualifizierter Gegenrelease.
- Source 48094326570 attempt 1 failed solely because Heavy 3/3 (147576213678) hit 780s during final 1440 dark/classic; seven previous cases passed; all four Core and other Heavy groups success. Rebalance only case assignment: 412 dark pair from 3 to 1, 1440 dark/classic from 3 to 2; 412 light remains 3. Shared Source/Installer 24/24 matrix, 8 mobile/tablet surroundings checks, fixed concurrency, single 20-cycle memory probe, every assertion and time limit retained. No partial rerun/mixed attempt. Fresh full Source required on new HEAD. External review gen-1796744754-eQuhB3Oo2MxktZReGiqU at 0 USD; review mistakenly discussed both 412 themes, so timing estimates independently corrected. Native outcome not yet proven.
- Source 48097915271: all three unified-map jobs failed immediately at obsolete static expectation [9,7,8] in test-unified-map-layers-0985167.mjs:237. Full source/installer caller search also found fixed old distribution in test-installer-sharding-0985193.mjs. Updated both exact assignment contracts, added explicit desktop relocation and dark 412 paired checks; 24 unique profiles, 8 unique surroundings checks (5/2/1), single memory probe and all prior runtime/browser assertions stay mandatory. No assertion removed or relaxed, no timeout changes. New full Source required.

## MID v0.9.85.592 · 2026-12-08 · Verlässlichere Radar- und Prognoseverifikation

- Exakter 26-Pfad-Intake der Donoren #923 dbdcba3ad402067c830476c801b533053438a0f5 und #911 f8821940b5ca5a2c61ee60c92ef9dacf23681068 aus gesichertem Commit 8ab0049ffdc307e77f6efcb9b9bb819c59dec9bf. Alle Vorblobs und Modi auf .591 identisch; keine fremden Altbäume.
- Historische Einzel-Draft-QA 48045995682/48046095889 und 48042947129/48043022136; kombinierte native QA auf neuem Head erforderlich. #1045 vollständige Radarfenster, UTCI und Cache-Handoff bleiben offen; #911 Originaladapter, Stationsabdeckung, Zeitprovenienz, Produktwiring und unabhängige Messdaten bleiben offen; #922 CRPS separat. Keine amtliche Skillbehauptung, keine neuen Provider oder Kosten, keine Gateänderung. Rollback vor Merge: Draft halten; danach qualifizierter Gegenrelease.

## MID v0.9.85.591 · 2026-12-08 · Verlässlichere Niederschlagssummen und präzisere Release-Messung

- LC2.5: selektiver exakter Vier-Pfad-Intake der Spezialdonoren 2f45a18d561a6e80a511a4474708e1e0b99a8e02 (#446) und ccca529b413a25ffdd4fce1b27cc3f3edbc0d9c6 (#526). Zweiter Donor auf .589; beide Vorblobs und Modi auf .590 identisch. Beobachtung der Full-/Fast-RUC-Guard-Dauer in Pages-Phasen vervollständigt; keine Änderung von Freigaben, Workflow, Reuse oder Deployverhalten.
- Spezialchat-Assertions sind historische Vorqualifikation, kein kombinierter nativer PASS. Frische exakte Draft-/Source-/Installer-/Deployment-Gates und relevante Raster-/Zeitfenster-/Browserregressionen erforderlich. #446/#526 bleiben wegen Originaldatenversorgung, Reuse- und weiteren Release-Nachweisen offen; #914 absolute Zeitprovenienz separat. Keine neuen Provider, Abhängigkeiten, Requests, Kosten oder Berechtigungen. Rollback vor Merge: Draft halten; danach qualifizierter Gegenrelease.

## MID v0.9.85.590 · 2026-12-08 · Verlässlichere Geländekorrekturen und Neuschnee-Zeitfenster

- LC2.3: selektiver Acht-Pfad-Intake der Donoren 4401c8d50b9e80ceea8aeb97ec06a26d8e060124 (#1045) und dce315538291999eb5b48936ab094ca25e7086d5 (#510) aus Vorbereitungs-Draft #1121 HEAD d51f125df5cd3d316c12a927330fc478a7484a86; a4c43585ff927fbfeab22fb8319ab93741143558 wegen Überlappung nicht zusätzlich importiert. Sieben Vorblobs und ein neuer Pfad auf .589 unverändert. Keine neuen Provider, Abhängigkeiten, Workflow- oder Berechtigungsänderungen.
- Vorbereitungs-QA: Vitest erfolgreich; gezielte Prüfung wegen fremdem Diff durch Vorgängerpromotion blockiert, SHA-Cleaner MID_CLEANER_STABLE_DRIFT. Kein grünes kombiniertes Gate übernommen. Auf .589 neu qualifizieren: native DEM-/Cache-, Zeitfenster-/DST-/Units-/UI-/Aggregate-Regressionen, unabhängige Reviews, vollständige Source-/Installer-/Deployment-Gates. #1045/#510 bleiben wegen Radar/UTCI/TAWES/zeitlicher Provenienz offen; #914/#923 bleiben offen. Rollback vor Merge: Draft halten; danach regulärer qualifizierter Gegenrelease.

## MID v0.9.85.589 · 2026-12-08 · Verlässlichere lokale Prognosekorrekturen und koordinierte Updates

- Selektiver Intake von d432a443b0d346e9f37d7f1849e13b3b6fb8818d (#1045) und 9388ada80f2421ba846f984a14af857f37790b83 (#526), 17 unveränderte Endblobs und Registry-policy-only auf aktueller Version. Frühere RC-Teilpakete nicht erneut aufnehmen. Keine Workflow-, Berechtigungs- oder Kostenänderung.
- 81 isolierte MOSMIX-Helperprüfungen im LC2.2 erfolgreich; Spezialchat-Planer-/Timing-Tests nur isolierte Vorqualifikation. Vollständige kombinierte native Draft-, Source-, Installer- und betroffene Deployment-Gates erforderlich. #526/#1045 bleiben offen für Betriebsnachweis, weitere NoData-/UTCI-/Radar-Pfade und reale Geräteabnahme. #510 TAWES, #1111 Recovery-Root und historische QA-Drafts gesondert. Keine automatische Produktivfreigabe aus Advisory-Planer. Rollback vor Merge: Draft halten; danach qualifizierter Gegenrelease.

## MID v0.9.85.588 · 2026-12-08 · Belastbarere Bergwetter- und Gewittersignale

- Selektiver P0-Intake der sieben unveränderten Endblobs aus Meteorologie-Donor 573310b0087b1f940403193f75f59d0f7cc9206a (#1045, #510) auf Stable .587. Alle sieben Ausgangspfade gegenüber .586 identisch bzw. neu und nicht vorhanden; keine alte Gesamtstruktur übernommen.
- Originaltests des Spezialchats nur isolierte Evidenz; neue native Draft-/Source-/Installer-/Worker-/Pages-Gates erforderlich. Zeitgrenzen, NoData, echte Null, WMO-Codes, Vergleichbarkeit und Risiken getestet; keine empirisch kalibrierte Tourensicherheit. Primärquellen: https://open-meteo.com/en/docs und https://weather.metoffice.gov.uk/guides/mountain/forecast .
- Vorherige Produktänderungen bleiben erhalten. #1045/#510 bleiben offen für UTCI, Schnee-/Stations-/Zeit-/Feld-/Originaldaten, Upstream-Coercion sowie Browser/iOS. #911/#914 grüne ältere Draft-QA, aber noch separater Intake und native Stationsperioden-/Archivqualität offen. #1111 separat. Kein neuer Provider, keine Kosten, keine Änderung an Gates/Rulesets/Versionierung. Rollback vor Merge: Draft halten; danach qualifizierter Gegenrelease.

## MID v0.9.85.587 · 2026-12-08 · Verlässlichere Luftqualitätsangaben und getrennte Quellen

- Selektiver Intake #1027 auf .586: 18 unveränderte bzw. neue Original-Endblobs, vier konfliktfreie AQI-Hunks in App.tsx und ein Hunk in den identischen Workeraggregaten. Donor-Patch exakt reproduziert und Rückwärtsanwendung auf Stable bytegenau. Kanonischer Workerfragment-Austausch ergibt identischen Workerinhalt; die .586-Version und Radaränderungen bleiben erhalten.
- Vorheriger Donor-HEAD 16851d7f9d183c9d99f9d3512d56e084fcf2247c: Draft-QA 47938901501 und SHA/Blob 47938958229 SUCCESS. Diese Nachweise gelten nicht für den neuen kombinierten HEAD. Neue vollständige Draft-/Source-/Installer-/Worker-/Pages-/Stable-Gates erforderlich.
- Live-Abfrage des bestehenden öffentlichen UBA-Adapters für Berlin (Firecrawl 01a25414-bfb5-72c8-93c0-49eb0b00b0a5): HTTP 200, available=false, configured=false, Worker meldet .570. Kein Nachweis realer Stationswerte oder Adapter-Einheiten/Zeitbasis. Keine neue Quelle oder Adapteraktivierung. Mobile/Tablet/Desktop, Zoom, Light/Dark, Fokus und Touch prüfen; physische iOS/VoiceOver separat. #1027 erst nach Promotion und Umfangsabgleich schließen.
- P0 #1111 bleibt getrennt wegen geschützter Recovery-Root-Kompatibilität; #446 und #1045 bleiben offene Fachowner. Keine Änderung von Releasegates, Warnregeln, Budgets, Abhängigkeiten oder Secrets. Rollback vor Merge: Draft halten; danach qualifizierter Gegenrelease.

## MID v0.9.85.586 · 2026-12-07 · Verlässlichere Radar-Niederschlagsmengen und Wetterzwilling-Belege

- Selektiver gemeinsamer Intake #905/#910 und #929 auf unveränderter .585-Produktbasis; keine neue Quelle, Warnschwelle, Abhängigkeit, Workflow oder Budgetänderung. Originale Draft-QA 47907439087 und 47908568645 SUCCESS; vollständige neue kombinierte native QA erforderlich.
- Radar: gemeinsamer endgestempelter 5-Minuten-Evidenzindex für Summe, Chart und Szenarien; gültige Alt-Daten ohne explizite Grenzen erhalten, widersprüchliche Zeitgrenzen und Duplikate fail-closed, echte Nullwerte und positive Extremwerte erhalten. HX-Kalibration darf fehlende Mengen nicht zu Null wandeln. Gezielte Unit-/Browser-Regressionsadapter erweitert; keine Live-DWD- oder physische iOS-Abnahme aus Fixtures ableiten.
- P0 #1111 separat: geschützter historischer Recovery-Root akzeptiert noch ausschließlich alten Source-Workflow-Blob. Pin-Aktivierung nicht mit Fachpaket vermischen; Normalpfad und bestehender Recovery-Root unverändert. #905/#910/#929 erst nach neuer Promotion und Scope-Abgleich schließen. #1045/#795/#422 bleiben übergeordnete offene Owner-Issues. Rollback vor Merge: Draft halten; danach geprüfter Gegenrelease.
- LC 1.99: Gemeinsames exaktes 5-Minuten-Gitter relativ zum belegten Beobachtungszeitpunkt; Off-grid-Frames können weder Szenarien noch Diagramm/RS-Mengenanker verfälschen; kein synthetischer RS-Beobachtungsursprung, widersprüchliche Beobachtungs-/Prognosephasen bleiben NoData. Vier zusätzliche Unit-Grenzfallgruppen. Neue vollständige Draft-/Source-QA am neuen HEAD erforderlich.
- Source-Gate 47936199064/1: 3/4 Core und 6/6 Heavy erfolgreich; Core-2/4 scheiterte ausschließlich an CSS-Uppercase in innerText bei echtem Trockenfall (2-H-SUMME / 0 mm). Browserregression jetzt prüft getrennte sichtbare DOM-Felder exakt (NoData 'Nicht verfügbar', Trockenheit numerisch exakt 0 mm), ohne Darstellungs- oder Produktänderung. Gezielt reale Radar-Browser-QA vor Ready aktiviert; alle Source-/Release-Gates bleiben verbindlich.

## MID v0.9.85.585 · 2026-12-07 · Verlässliche Update-Vorbereitung und genauere Release-Diagnostik

- P0 #1065/#1111: Bootstrap der exakt geprüften zukünftigen Setup-Node-7.2.0-Installer-Identität dc4cb28eda0c2bd579f5562b44d387c9f7e518f2. Vollständiger Vergleich bestätigt ausschließlich sechs Pin-/Tag-Zeilen gegenüber 93ec7e7157a9ad98f0505f54ba2bd56f07267461; unveränderter Jobgraph. Alle 27 aktiven Donor-Dateien und 58 Pin-Paare auf .584 mit identischen Ausgangsblobs/Modi geprüft. Alle alten exakten Dispatcher-/RUC-Profile, Signer- und Claim-Fences bleiben erhalten. Keine Workflow-Pin-Aktivierung in diesem Release; #1111 bleibt bis separater tatsächlicher Promotion offen. Native Original-RUC-, vollständige Source-, Installer- und Review-Gates erforderlich.
- Isolierte Vorqualifikation des Bootstrap: Originalablehnung des neuen Hashes reproduziert, fünf tatsächliche Dispatcher-/Claim-/Fixture-Testgruppen im V8-Adapter PASS (112 Assertions, nicht kryptographischer Testadapter, kein nativer Node-/CI-PASS), unbekannter Hash 0 POST, Profile 14/15/15. Native Python-Prüfung der exakten 6163-Byte-Resolver-Closure (synthetische Jobmanifeste): 42/42 PASS einschließlich 38 Negativfällen; vollständige Repo-Suite und native CI noch erforderlich.
- P1 #526/7481668983 RC1.42: genau vier gesicherte Endblobs einschließlich RC1.41 Consumer-Verify/Receipt; keine doppelte Aufnahme. Strikte Kalender-/Offset-Semantik, Retry-Clone-Deduplizierung, prior-only Runnerzeit und getrennte Consumerphasen; keine Billing-, kausale Ersparnis-, ReUSE- oder Freigabeaussage. Spezialchat 121/121 isolierte Testadapterfälle, vollständige native Node/CLI und bestehende Gates am kombinierten HEAD erforderlich. Keine Änderungen an Workflows, Budgets, Produktdaten oder Warnlogik. LongTask-Messänderung bleibt getrennt qualifiziert.
- 40 offene PR-Dateilisten gegen die acht fachlichen Pfade ohne Überschneidung geprüft. Versionsspiegel bleiben bis zum regulären Installer .584; keine direkte Main-/Stable-Mutation, keine zweite Releaseinstanz. Rollback vor Merge: Draft halten; danach qualifizierter Gegenrelease.

## MID v0.9.85.584 · 2026-12-07 · Aktualisierte Kartenbasis und adaptive Performancebudgets

- P0 #1065/#1110: selektive Aufnahme von exakt zwölf geänderten Lock-Knoten und MapLibre-Pin; übrige Abhängigkeiten und Installer-Versionsspiegel .583 erhalten. Keine direkte Änderung geschützter Refs.
- Messung #1114 Draft 47773397637/146474870179: Core 1115714 B, Worker 556716 B; globale und Main-Budgets bestanden. Neue Core-/Worker-Rohgrenzen 1119000/559000 B; CSS 100000 B unverändert; harte gemeinsame Map-Familiengrenzen raw/gzip/Brotli 1751000/477000/392000 B. Dokumentierte kleine Reserven, Split-/Missing-/Invalid-Guards und maschinenlesbare Kalibrierungsvorschläge; keine automatische Grenzaufweichung. Keine Behauptung realer Geräteperformance aus Buildgrößen.
- Originale #1114 SHA-Prüfung wegen erwarteter .583-Promotion rot; native vollständige Abnahme des neuen HEAD einschließlich Dependency-Audit, Karten-Browserfällen und Release-Gates erforderlich. #1111 bleibt getrennt; #1065 bleibt laufender Owner.
- Source 47783378319/1 Core-2/4: 270/271, allein test-budget-file-evidence-0985426.mjs wegen unvollständiger isolierter Helper-Kopie (ERR_MODULE_NOT_FOUND); Source-Kern und alle sechs Heavy-Shards bestanden. Isolierte produktive Helper-Bytes vollständig kopiert, positiver Smoke vor unveränderten Negativtests; Draft-Preflight berücksichtigt Budget-Evidenz, direkte Änderungen an Budget-Helfern und registrierte scripts/lib-Verbraucher. Keine Budget-, Produkt-, Workflow-, Sicherheits- oder Gate-Lockerung. Vollständige frische QA des korrigierten HEAD erforderlich.
- Source47819061187: Core4/4 and five Heavy passed; map2 step hit780s after7/8 profiles, no assertion failure recorded. Move complete1440/light/classic case2→3 using measured spare capacity; all24 unique profiles,20memorycycles, assertions, renderer, concurrency and timeouts preserved. Native new-HEAD qualification required.

## MID v0.9.85.583 · 2026-12-07 · Verlässlichere Release-Nachfolger und vollständigere Kartenprüfungen

- P0 #526: vorhandener Donor da22bdc0cc54b00889c28924d7a67a8a05b8f406; spät registrierter Nachfolger nach einem nativen No-A/B-Pass nur bei unabhängiger positiver Nichtanwendbarkeitsprüfung, unveränderter Source-/Installer-/Stable-/Katalogkette, exakten Schritten und wiederholter Driftprüfung. Keine Änderung der mutierenden Ready-Logik, Claims, Workflows oder Rechte.
- P1 #526: kanonische Surroundings-Fallauswahl für alle zugewiesenen next-Profile unter 1024 px; 8 Fälle statt der bisherigen veralteten Breitenliste, alle 24 Hauptfälle und 20 Speicherzyklen erhalten. Zwei eindeutige Hunk-Ersetzungen auf dem .582-Browsercode; neuer verzögerter moveend-Fall bleibt erhalten. Keine behauptete Laufzeitersparnis.
- Historische Spezialchat-Tests sind Vorbelege, keine QA dieses neuen HEAD. Frische native Draft-, Source-, A/B-, Installer-, Signatur-, Consumer- und Deployment-Abnahme erforderlich. #526/#983 bleiben für produktive Nachfolger-/Recovery-Nachweise offen. #1110/#1111 bleiben getrennte Update-Owner.

## MID v0.9.85.582 · 2026-12-07 · Zuverlässigere Releaseprüfung und stabile Kartenzeitwahl

- Bestehender Installer-ReUSE-Adapter: höchstens drei GET-Versuche für explizite HTTP-502/503/504- und eng klassifizierte Transportfehler; keine Wiederholung von Signatur-, Integritäts-, Berechtigungs- oder unbekannten Fehlern.
- Feste Phasen-/Fehlercodes ohne Rohlogs, Antworten oder Zugangsdaten. Alle bestehenden Signatur-/SHA-/Attempt-/Artefakt-/Consumer- und vollständigen Regressionsgates bleiben obligatorisch.
- 29 lokale Adapter-/Negativtests bestanden; native Source-/A-B-/Installer-Abnahme am tatsächlichen Kandidaten erforderlich. Historische innere Fehlerursache bleibt unbekannt; #526/#983 bleiben für ihren Restumfang offen.
- Native A/B47756515197:19/20 Regressionarme PASS, b/map-2 FAIL bei Quellgültigkeit1796618580→1796619600; vollständiges Source47756985790 SUCCESS. Kein Retry und kein Release auf diesem roten A/B-Stand. Reproduzierter Kartenfehler: späte Initialzentrierung rundete den unveränderten Ort zu einer anderen Metadaten-Location. Separater Produktfix plus unverändert strikte Browser-Assertions, verzögertes originales moveend und Koordinaten-Goldenfälle; neue vollständige native QA am kombinierten HEAD erforderlich.

## MID v0.9.85.581 · 2026-12-06 · Aktualisierte und konsistentere Bedienicons

- Teilaufnahme #1107: Lucide React 1.87.0, exakt ein Nicht-Root-Lockknoten und zugehöriger Rootbereich; Originalregistry-URL/SRI/Peers geprüft, keine vollständige npm-Neuauflösung behauptet.
- React/Vite/MapLibre, Security-Floors und sämtliche bestehenden Performance-Grenzen bleiben unverändert. Bestehende Pinregressionen aktualisiert und optionale Typ-Peer-Bindung explizit geprüft. Native QA auf neuem HEAD erforderlich.
- Offizielle SVG-/Navigationskorrekturen und Alias-Konsolidierung; keine ungeprüfte Performance- oder Geräteabnahme. #1065/#1107 für MapLibre und Restumfang offen.

## MID v0.9.85.580 · 2026-12-06 · Aktualisierte und abgestimmte Buildwerkzeuge

- Teilaufnahme #1107: Vite 8.4.1, React-Plugin 6.3.1 und @rolldown/pluginutils 1.1.1. Zwei Rootpins, drei dev-Lockknoten; Originalregistry-URLs/SRI unabhängig bestätigt.
- Bisherige React-, Karten-, Icon-, Security-, Performance- und Workflow-Verträge unverändert; sämtliche verbleibenden Versionsassertionen werden auf die neue Sollfamilie migriert.
- Offizielle Upstream-Fixes für CSS-Modulgrößen, Environment-Merge, WASM-SIMD-Fallback und React Refresh; keine behauptete tatsächliche Runtime-Beschleunigung. Native QA ausstehend; #1065/#1107 für Restumfang offen.

## MID v0.9.85.579 · 2026-12-06 · Gemeinsam aktualisierter Unterbau der Bedienoberfläche

- Teilaufnahme #1080: React/DOM/is 19.3.1, @types/react 19.3.3, @types/react-dom 19.3.0, Scheduler 0.28.0. Original ref-freier LC1.90-Kandidat6fb14d2b981a03c4d79d4046830b5adec3f6d8eb mit sole parent .577 und exakt14Pfaden unabhängig verifiziert; alle Originalblobs/Modi erhalten und selektiv auf .578 übernommen.
- Lockfile ausschließlich Rootbereiche und sechs exakte Originalknoten; Sicherheitskorrekturen .578 (einschließlich minimatch11.0.10/cross-spawn7.1.2) und RC138/139 unverändert. Kein altes Gesamt-Lockfile, kein behauptetes npm-Neuauflösen und keine erdachten Integritätswerte.
- Lokale Vorqualifikation: Dependency-Policy, bestehende Upgrade-/Lock-Regressionen,42Picomatch-Gegenproben; zusätzliche negative Policyproben für Cleanup-Rückschritt und Scheduler-Mismatch. Node24.22.3 mit unverändert gecachtem Picomatch; keine neue React-Runtime-Abnahme daraus. Fresh npm ci/audit, TypeScript, Build/Budget, Browser/Diagramm/Ref/Tooltip/Export/Map/Capacitor sowie reguläre Source-/Installer-Gates bleiben erforderlich.
- Offizieller Release v19.3.1 vom14.10.2026 unabhängig gelesen; Server-Components-Patch nicht als bewiesener MID-Client-Sicherheitsvorteil ausgegeben. Context7 Originaltag v19.3.1 und aktuelle React-Ref-Dokumentation, letztere nicht versionsspezifisch verfügbar. Keine neuen React-APIs; eng begrenzte aggregierte React-Budgetkalibrierung gemäß dokumentierter Nutzer-Policy.
- #1080/#1065 bleiben für weitergehenden Updateumfang offen; MapLibre6.20.0 und Lucide1.84.0 getrennt qualifizieren. Keine physische iOS-/VoiceOver-Abnahme.
- Native Performance-Diagnose47682941242/job146187937326 am7080478: sämtliche Gesamt-/Startup-BudgetsSUCCESS; React421292/127865/88005B raw/gzip9/Brotli11. Historische410000B-Einzelgrenze durch423000/129000/90000B aggregierte React-Grenzen mit positiven/negativen/Invalid-/Split-Gegenproben ersetzt. Andere Budgets und sämtliche Browser-/Source-/Installer-Gates unverändert. Messung, Reserven, Grenzen, Einsparziel und Rollback im vorhandenen adaptiven Performance-Dokument.

## MID v0.9.85.578 · 2026-12-06 · Sicherere Entwicklungswerkzeuge und präzisere Release-Diagnostik

- #1065: fünf gezielt aus originalen Registry-Metadaten rekonstruierte dev-Lockknoten ohne Root-/Override-Änderung; Registry original HTTP200 (Firecrawl maxAge0): rimraf 01a24bfc-2ca6-7159-ba3f-dd3161dcdb6f; glob 01a24bfc-2ce3-74b2-8614-719eca1bfd5b; minimatch 01a24bfc-2d7e-74fc-9663-b54926c6cb8d; path-scurry 01a24bfc-2e0f-7467-bcff-ccd00328bee3; @isaacs/nonrecursive-glob-match 01a24bfc-2d9e-709e-b587-21c3855ca808. Keine Online-npm-Auflösung oder Tarball-/Signaturprüfung behauptet; native Install-/Audit-/CLI-/Plattform-QA erforderlich.
- RC138 #526/7454876643: Originalpatch aus identischen Basisblobs 94117bff1807cd19d38a5e4ea9b23b63009380ca und 5e2708794a6ca429792ac1d71d36d0731c50b5a8 selektiv übernommen; additive Diagnosefelder, keine Gates oder Budgets geändert.
- RC139 #526/7459352195: übersprungene Schritte aus teuersten Schritten ausgeschlossen; fehlende Zeit bleibt unbekannt, gemessene Null und ausgeführte Fehler bleiben erhalten. Vorhandene Pflichtregression erweitert. Keine behauptete Laufzeitersparnis.
- #1065 erst nach sauberem nativem Audit und vollständiger Scopeprüfung schließen; #526 und #1080 Restumfang offen. Keine Karten-Shard-Umsortierung oder zusätzliche A/B-Triggerpfade.
- Native first-head Targeted 47667850104/job146139825440: both previous moderate findings absent, one new LOW GHSA-3924-r96c-gp9w remained on minimatch11.0.8; 321 timing tests PASS. Official fix 11.0.10, original registry HTTP200 Firecrawl 01a24c00-4ced-75b9-8e94-1ee9ff074cb9, identical dependencies/engines/license/funding; exact URL/SRI updated. Prior head 860ccde7a300f90b70cc01d191fcd2c04fc377d3 preserved as parent; full fresh native QA required.

## MID v0.9.85.577 · 2026-12-06 · Gezielte Pflege nativer Gerätefunktionen

- Teilaufnahme #1080: @capacitor/filesystem 8.1.5 → 8.1.6 und @capacitor/geolocation 8.2.5 → 8.2.6. Fünf unveränderte vorbereitete Originalblobs aus 96a714967581f2f7121f26107e9ea17f77ad3675; zwei Paketdateien auf frischem Stable selektiv rekonstruiert. Exakte Registry-Lockknoten vom Dependabot-Original a21d40ec03da46721e2b23346f629f01cf397ce3; keine vollständige npm-Neuauflösung behauptet.
- Nur zwei Root-Dependency-Pins, zwei vollständige Lockknoten und die vier vorhandenen Pin-Guards sowie Policy geändert. Capacitor Core/iOS/CLI 8.6.3, Synapse 1.0.4 und cross-spawn 7.1.2 bleiben erhalten. Versionsspiegel über bestehenden Release-Target-Pfad; keine manuelle Änderung generierter Artefakte.
- Keine Produkt-, UI-, Meteorologie-, Worker- oder Release-Gate-Änderung. Native npm ci, Security-/Policy-/Plugin-/Plattform-, Draft-, A/B-, Source-, Installer- und betroffene Deployment-QA bleiben Voraussetzung. Physische Geräteabnahme nicht behauptet. #1080 und #1065 bleiben für Restumfang offen.

## MID v0.9.85.576 · 2026-12-06 · Verlässlichere Windrichtungsangaben und effizientere Prüfplanung

- LC188: sechs unveränderte Originalblobs aus 7f394eebf94a2db9ceae79a16dc4a32f40840c5c über gesicherten Vorbereitungskopf 7e9a2f65ffddbbf1848e295bf8cd4ada90ee5d97 importiert; gemeinsamer numerischer Winkelvalidator, Nullresultante, Zeit- und Windkohärenz, Regression und Warnvertrag.
- RC137: zwei byteidentische Workflowspiegel aus dem Vorbereitungskopf übernommen; ausschließlich Matrixreihenfolge, 20 Kombinationen und Parallelitätsgrenze 8 unverändert. Kein behaupteter nativer Laufzeitgewinn.
- RC138 Robustheitsbefund #526/7455015260: drei Karten-Sharding-Dateien ausdrücklich nicht übernommen; vollständiger Originalbranch bleibt erhalten. Keine Freigabe aus Modellrechnungen.
- Native kombinierte Draft-, SHA-, RUC-, A/B-, Source-, Installer- und betroffene Deployment-QA auf neuem HEAD erforderlich; offene Meteorologie- und Nachfolger-Restumfänge bleiben offen.
- Native Erstqualifikation des importierten HEADs 1c44092: nach Entfernung des ungeprüften Richtungs-Fallbacks unbenutzter Import TS6133 im generierten weather.ts und kanonischen Fragment korrigiert; alter Hour.direction-Test enthielt veralteten Ausdruck. Alte funktionale Tests bleiben unverändert, statische Prüfung auf den bewusst verschärften numerischen Validator umgestellt und positive/negative Hour.direction-Gegenproben ergänzt. Keine Testausnahme und keine historische QA-Übernahme.
- Zweite native QA: Vitest und V8 Coverage sowie Hour.direction-Regressionsprüfung erfolgreich; weiterer statischer Lokalzeit-Test erwartete die entfernte Number(transition.epoch)-Koerzierung. Test auf tatsächlich vorab validierte Safe-Integer-Epochen ausgerichtet; kanonischer und aggregierter Pfad zusätzlich geprüft, bestehende Zeit-/LT-Assertions unverändert.

## MID v0.9.85.575 · 2026-12-06 · Verfeinerte Wetterdarstellung und verlässlicher Nachfolger-Anschluss

- Design Evolution #1038: vorqualifizierter Design- und CSS-Stand, erneute Prüfung des kombinierten HEAD erforderlich.
- RC136: vorhandene sechs Originalblobs für striktere Build-Budget-Evidenz und Laufzeitmessung integriert; keine Erhöhung der Budgetgrenzen.
- Bestehende Release- und Signaturpflichten erhalten; A/B-Signaturauswahl präzise auf den aktuellen zertifizierten Workflow-Lauf und Versuch gebunden, auch bei erneut attestierten identischen Berichten.
- Nachfolger-Queue nach frischer kombinierter Qualifikation ausdrücklich abgleichen; unregistrierte vorbereitete Nachfolger sichtbar melden und echten leeren Originaldurchlauf ausschließlich nach geprüfter nativer Evidenz einmal über den bestehenden Producer nachprüfen.
- Drei neue verpflichtende Design-Regressionen bleiben vollständig im bestehenden vertrauenswürdigen Core-Planer; keine ungeprüfte Planeränderung oder Testausnahme im P0-Fix.

## MID v0.9.85.574 · 2026-12-05 · Signaturgebundene Build-Wiederverwendung im Installer

- Isolierter Signierer prüft ursprüngliche Core-Eingaben, Build-, Payload- und Snapshotbytes; keine Appausführung oder Deploymentcredentials im Signierer.
- Jeder Core-/Heavy-Consumer prüft online Sigstore, exakten Run/Attempt, Source/Tree/Lock/Toolchain/Environment und alle Payloadbytes vor atomarer Installation.
- Nur authentifizierte Umgebungsabweichung verlangt den bisherigen vollständigen Build; keine Testergebniswiederverwendung.
- Installerprofil93ec7e7157a9ad98f0505f54ba2bd56f07267461 bleibt identisch zum in .573 qualifizierten Dispatcher-/RUC-Profil; obligatorischer Signierer ab .574.
- Vor-Merge-A/B-Admission wird vor der ersten Source-Reservierung im bestehenden Publisher erzwungen.

## MID v0.9.85.573 · 2026-12-05 · Sicherer Übergang zur signierten Build-Wiederverwendung

- Vorbereitender, geschützter Bootstrap; alle drei Installer-Workflow-Spiegel bleiben byteidentisch auf e679cb19a517e74ccca7ba57e0008e71b46ba74d. Keine produktive Build-Wiederverwendung in .573.
- Exakte Inert-Push-Profile: bestehend 14 Jobs, vorbereiteter Signer-Workflow 15 Jobs; keine Union-Allowlist, keine zusätzliche POST-/Claim-/Recoveryautorität.
- RUC-Katalog-only-Observer: historische 22-Job-Profile und neuer exakter 23-Job-Graph mit obligatorischem Signierer und drei erfolgreichen Signierschritten; vollständige bestehende Provenienz-/Pages-/Worker-/Finalizer-Checks erhalten.
- Original vollständiger Consumer-Kandidat 6ac23aa64001c0ba188e5545b8e82613ad471fc9 (Tree 2eb0c0da2df76da710af24bff9dd7f248b1a9abe) bleibt in der nichtdestruktiven Branch-Historie erhalten; erst nach echter .573-Promotion selektiv auf .574 übernehmen und erneut qualifizieren.

## MID v0.9.85.572 · 2026-12-05 · Stabile Kartenzeiten und belegte Release-Abnahme

- Nur GET-Abgleich für exakt gebundene inerte Bot-Push-Inventare; keine erneuten Claim-/Dispatch-Schreibaufrufe.
- RC1.35: zusätzliche unqualifizierte Jobzustände vor Logdownload und Retry sperren.
- Mehrere Source-Erfolge nur über signierte unveränderliche Publisher-/Merge-/Dispatchclaims eindeutig zuordnen; keine Auswahl des neuesten grünen Laufs.
- Kartensteuerung speichert die explizite UTC statt eines veränderlichen Katalogindex; nativer Termin-Select adressiert UTC, Slider bleibt positionsbasiert.
- Phasengebundene create-only/private/fsync-Dispatchdiagnosen aus LC186 übernommen; keine zusätzliche POST-/Claimautorität.
- Gemeinsame Buildmanifeste verlangen primitive Stringtypen; A/B-Scope umfasst auch seine vollständige Signer-/Publisher-Vertrauenskette und prüft Umbenennungen/Kopien konservativ.

## MID v0.9.85.571 · 2026-12-05 · Strengere Release-Nachweise und sichere Worker-Vorbereitung

- A/B-Soll-/Istinventar und vollständige Testhashes exakt vergleichen; keine produktive Wiederverwendung allein daraus ableiten.
- Cloudflare success/result, Bindinginventar, eindeutige Namen und numerische 100%-UUID-Rollbackidentität streng validieren; keine rohen Upstreamfehler ausgeben.
- Bestehende native Modul-/FS-Regression um43 Fälle ergänzt; unveränderte Legacy-Pfadkompatibilität.

## MID v0.9.85.570 · 2026-12-04 · Verlässlichere Klimareferenzen, Modellwerte und Release-Planung

- Selektiver SHA-gebundener Intake von #1050 (20 Pfade), #1054 (7 Pfade) und #526 Preflight-Fix (2 Pfade); keine Versionsspiegel vor dem etablierten Installer ändern.
- Keine erfundenen Schaltjahr-Referenzen oder als Null maskierten fehlenden Niederschlagswahrscheinlichkeiten. Originaldaten-/Cache-/Fusion-/Consumer-Abnahme und kombinierte native QA bleiben Pflicht.
- Release-Preflight prüft eindeutige Dateipfade und Änderungsstatus, Copy/Rename-Herkunft, finale PR-Identität und abschließende Main/Stable-Refs. Keine neue Release-Autorität.
- Fünf SHA-identische DWD-v1-Quell-/Testdateien aus #446, keine temporären QA-Workflowänderungen; strikte UTC-Lauf-/Lead-/850-hPa-/Roh-GRIB-/Gitter-/Koordinatenprüfung, keine Legacy- oder Regular-Grid-Ausweichquelle.
- P0 Source-Audit-Reparatur: cross-spawn7.1.0→7.1.2 innerhalb bestehender ^7.0.3-Range; GHSA-w3gc-668g-rf8f und Windows-Batch-Pfadregression behoben. Ausschließlich ein Lockknoten; Sicherheitsuntergrenze und exakte SRI-Regression ergänzt. Keine Audit-Ausnahme; glob/minimatch separat #1065.

## MID v0.9.85.569 · 2026-12-04 · Wetterdaten-Aktualisierung und sichere Release-Diagnose

- Vorhandener aktiver historischer Pages-Job bleibt an ursprünglichen Run, Attempt, Artifact-ID, Archiv-SHA256 und öffentliche Proof-Dateien gebunden. RUC-CLI und Fast-Publisher verwenden die vorhandene Prüffunktion; Inactive- und Frischegrenzen unverändert.
- Release-POST einmalig; bei mehrdeutiger Antwort maximal fünf logische GETs; Diagnose-only, ursprüngliche Exception bleibt, keine Replay- oder Consumer-Autorität. Exakte target_commitish-SHA bleibt erforderlich.
- Vollständige native Source-, Installer-, Worker-/Pages-/Stable-/Katalogprüfung erforderlich; reale RUC-Publikation danach separat nachweisen.

## MID v0.9.85.568 · 2026-12-04 · Korrekte API-Verträge für automatische Veröffentlichungen

- Live API-Vergleich für PR1092 bestätigt: 2026-03-10 entfernt merge_commit_sha, 2022-11-28 erhält die exakte Merge-SHA. Nur exakte PR-Detail-GETs verwenden den bisherigen Vertrag; Dispatch bleibt 2026-03-10.
- Alle zwölf PR-Prädikate, Requestlimit, atomare Claims, doppelte Prüfschranken und Originalquittungsprüfung unverändert. 70 lokale Tests erfolgreich; native Qualifikation erforderlich.

## MID v0.9.85.567 · 2026-12-04 · Robusterer Abgleich bestätigter Release-Merges

- Höchstens zwei zusätzliche PR-GETs insgesamt über beide Prüfschranken; alle zwölf Identitätsbedingungen und das30Requestlimit bleiben erhalten.
- SHA-gepinnte unveränderliche Workflowmetadata wird einmal pro Dispatch geladen; veränderliche Nachweise weiterhin erneut prüfen. Kein Claim-/POST-/Rerun-Replay.

## MID v0.9.85.566 · 2026-12-04 · Robustere Speicherung von Veröffentlichungsquittungen

- Create-only0600-Quittungsdatei: Write, fsync und Close; danach fsync des Verzeichniseintrags. Fehler stoppen den Ablauf ohne erneuten Dispatch.
- Runnerverlust vor Artefaktupload und30TageRetention bleiben explizite Grenzen; keine automatische Wiederholungs- oder Reusefreigabe.

## MID v0.9.85.565 · 2026-12-03 · Zuverlässigerer Start geprüfter Releases

- Versionsdaten werden anhand dekodierter Größe, Dateimetadaten und Git-Blob-Hash validiert.
- Ein interner Bot-Push wird ausschließlich nach genauer Workflow-, Lauf- und vollständiger Jobprüfung als inaktiv erkannt. Unklare Zustände bleiben gesperrt.

## MID v0.9.85.564 · 2026-12-03 · Zuverlässigere Herkunftsprüfung von Release-Builds

- Ein sekundengenauer Abschlusszeitpunkt bezeichnet die gesamte gemeldete Sekunde; explizite Millisekunden bleiben exakt. Frühere und spätere Buildzeiten bleiben ausgeschlossen.
- Original .563: Installer 47184203261 Build-Ende 19:23:23Z, Identität 19:23:23.819Z; Original-Snapshot und A/B-Seed lokal geprüft, 150 Nutzdateien gleich, keine Signatur- oder Wiederverwendungsfreigabe.
- Vor produktiver Nutzung vollständige native A/B-, Source-, Installer-, Signatur- und unabhängige Consumer-Prüfungen; #526 und #983 bleiben offen.

## MID v0.9.85.563 · 2026-12-03 · Robustere Wetterwarnungs-, Dialog- und Veröffentlichungsprüfungen

- Bündelung der vorhandenen Source-Branch-Filterung #697, Dialog-Fokus #1019 und meteorologischen Warnwertkorrekturen; keine Übernahme älterer Gesamtstände.
- Exakte geschützte A/B-Zuordnung und Installer-Payload-Vergleich; Ablehnung mehrdeutiger TAR-Pfade und zusätzlicher Archivbytes. Produktive Wiederverwendung erst nach unabhängigen nativen Signatur-/Consumer-Nachweisen.
- Recovery-Controller: GET-only Fortschrittsabgleich für ZIP/Stable, unveränderlicher Publisher-Continuation-Claim, Fail-closed bei unbekanntem Zustand; keine globale Ausschließung manueller Akteure.
- Browser-QA: strikte CSS-Evidenz-Checkpoints vor Reload, 45s ausschließlich Kaltstart mit 2s Bereitschaftsprobe, 12s UI/CDP unverändert; stufenbezogene Fehlerdiagnose ohne Rohantworten.
- RC127-Dispatch: paketglobaler unveränderlicher Claim, exakt ein POST durch den geschützten Adapter, HTTP200-Run-ID und kanonische URLs plus begrenzter GET-Readback. Unklare Ausführung bleibt HOLD; ältere geschützte Workflow-Snapshots und manuelle Starts bleiben getrennte Pfade.
- Alle bestehenden Source-, Installer-, Worker-, Pages- und Stable-Gates bleiben unverändert verpflichtend; keine neue Berechtigung und keine produktive Wiederverwendungsfreigabe.

## MID v0.9.85.562 · 2026-12-03 · Verlässliche Herkunftsprüfung bestehender Release-Trains

- Exakte unveränderliche PR1024-/Source-/Basis-/Merge-/Repositorybindung statt pauschaler Freigabe alter Branchnamen; gemeinsamer Prädikatpfad in Promotionresolver und Source-Beobachtung.
- Neue Positiv- und Negativregression prüft echte historische Bindung und veränderte PR-,SHA-,Repository- und Branchdaten; Autoritätsflags bleiben false.
- Keine historische Neuetikettierung, kein Direktmerge, keine neuen Rechte oder vorzeitige produktive Build-Wiederverwendung.
- Alle vier bestehenden A/B-Container verwenden denselben aktuellen signierten Ubuntu-APT-Snapshot20261203T040000Z vor jedem apt-Aufruf, einschließlich Playwright-Unterprozessen. Vollständiger dpkg-Fingerprint und Eingabeparität bleiben strikt; keine unsignierten Pakete oder Fallback auf bewegliche Quellen.
- Minimalcontainer bootstrappen HTTPS mit den öffentlichen CA-Wurzeln der vorhandenen read-only GitHub-Actions-Node24-Laufzeit. Kein TLS-/Signatur-Bypass; danach installiert derselbe Snapshot ca-certificates. APT-Indexfehler werden sofort fatal.
- Claim-Policy-Snapshot übernimmt die originalen UTC-Zeitstempel der GitHub-API statt lokalisierter Connector-Darstellung. Alle vier Zeitpunkte bleiben identisch; Actorbindung und Schutzregeln unverändert; die nachfolgend dokumentierte strikte Instant-Prüfung ergänzt die Repräsentationsfestigkeit. Originalantwort-Fixture und Millisekunden-/Actor-/Darstellungs-Negativfälle sichern den Vertrag.
- LC172: Claim-Policy-Zeitwerte werden streng auf gültige Kalenderdaten, bekannte Offsets und genau drei Millisekundenstellen geprüft; nur identische Instants gelten als gleich. Kein Abschneiden oder Ersetzen fehlender Werte. Unabhängiger geschützter Wartungspfad als P0-Vertrag dokumentiert, Ersteinbau und produktive Autorität weiterhin offen.

## MID v0.9.85.561 · 2026-12-02 · Geschützte Release-Fortsetzung und vollständige Vergleichsprüfungen

- Vorhandener gemeinsamer CD-Abschluss-Draft #1024, OriginalHEAD9c61c79027b08f64543f3c8088e44348ed7a6ad6, unverändert in der Historie bewahrt und nur sein konfliktfreies47-Pfade-Delta auf die frisch veröffentlichte Stable.560 übernommen. Keine neue parallele Implementierung.
- Create-only Metadatenclaims mit exakter bestehender Ruleset-/App-/SHA-Bindung; keine Same-owner-Neuvergabe oder automatischen Wiederholungen unklarer Schreibvorgänge.
- Bestehender Koordinator erhält begrenzte operative Review-Reparatur mit atomarem Fix-/Vier-Runden-Budgetcommit und voller erneuter Source-/Reviewqualifikation. Positiver tatsächlicher Reparaturfall bleibt bis zum realen Nachweis offen.
- Bestehender Paritätsworkflow umfasst25 Jobs mit zwei unabhängigen Seeds, Bytevergleich,20 vollständigen Core-/Heavy-Ausführungen und unabhängiger Abnahme. Geschützte Signatur-/Consumer-/Produktionsbelege nach Promotion bleiben zusätzlich erforderlich.
- Keine vorzeitige produktive Build-Wiederverwendung und keine verkürzten Source-/Installer-/Worker-/Pages-Gates. #526/#983 bleiben bis zur tatsächlichen vollständigen Abnahme offen; kein Gesamtabschluss aus alten Drafttests.
- Ohne lokale Ausführungsumgebung erfolgt diese reine SHA-/Tree-verifizierte Synchronisation über den vorhandenen GitHub-Anschluss. Exakte neue native Draft-/A-B-/Sourceprüfungen sind erforderlich; historische1190PASS sind keine Freigabe des neuen HEAD.

## MID v0.9.85.560 · 2026-12-02 · Verlässliche Herkunftsprüfung und vollständige Release-Informationen

- Ein gemeinsamer reiner Validator schützt Release-Vorbereitung und den vorhandenen Katalog mit denselben unveränderten Metadatenanforderungen, einschließlich Datum und Textgrenzen.
- Fehlendes oder fehlerhaft formatiertes Datum wird sowohl beim einmaligen Versionsziel als auch bei bereits versionierten Notizen vor jeder Mutation und Git-Bereinigung abgewiesen.
- Der Katalogfehler von .558 war deterministisch: date fehlte. Kein Replay, kein manueller Tag, keine rückwirkend erfundene Katalogfreigabe.
- Zwei exakt geprüfte Workflowblobs für bestehende catalog-only-Pages-Provenienz. Alle bisherigen Actor-/22-Job-/Core-/Heavy-/Worker-/Pages-/Finalizer-/Stable- und Wiederleseprüfungen bleiben unverändert. Aktueller Workflowblob wird vor dem Build gegen die geprüften Identitäten getestet.
- RUC gzip-json explizit Level1/mtime0 statt Default9. Wissenschaftliche Nutzdaten, sämtliche SHA-/CRC-/Größenprüfungen, drei vollständige Original27h-Läufe, maximal zwei Prozesse und20-Minuten-Frist unverändert. Andere Modelle behalten gzip9; neue Pflichtregression vergleicht166 Karten- und28 Synoptikframes bytegenau mit Legacy-Ausgabe und liest sie über Python/gzip-CLI/Node/Web-Streams; Korruption und Trunkierung bleiben rot.

## MID v0.9.85.558 · 2026-12-02 · Zuverlässige Kartenzeitprüfung und kontrollierte Release-Wiederaufnahme

- Recovery für den vor jeder Veröffentlichung fehlgeschlagenen .557-Installer46872395911; keine Wiederholung oder Veränderung seines Archivs.
- #1083: kontrollierter RED-Nachweis77620bcd/46886384300 und GREENf8921532/46887913737 für nachlaufenden Radarvorgänger; exakte UTC-Gültigkeit, gleiche aktuelle Select/Range-Indizes und sichtbare ISO-Zeit innerhalb unveränderter5000ms.
- Vorhandener Draft-Kartenpilot um844/dark/classic erweitert; echte Produktionszeitachsenfunktionen und alle bestehenden Browser-/Grenz-/Tastaturprüfungen erhalten.
- Kein meteorologischer Produktcode und keine Gate-/Rechteänderung. Neuer vollständiger Source-/Installer-/Worker-/Pages-/Stable-Pfad erforderlich.

## MID v0.9.85.556 · 2026-12-02 · Aktualisierte Build-Werkzeuge und robustere CSS-Ladevorgänge

- Isolierter Vite 8.3.5 → 8.4.0 / React-Plugin 6.1.2 → 6.3.0 / Rolldown 1.2.15 → 1.3.4 Kandidat mit 21 originalen Lock-Knoten aus #1080. Andere Paketversionen, Security-Overrides und Budgets bleiben unverändert.
- SHA-gebundene native Draft-QA einschließlich tatsächlichem Build, Sicherheitsprüfung, Größen- und Browserregressionen sowie vollständige Source-/Installer-Gates erforderlich. Keine Laufzeitverbesserung oder Release-Abnahme vor Messung behauptet.

## MID v0.9.85.555 · 2026-12-02 · Robustere Wetterdiagramme und messwertbasierte Performance-Prüfung

- Recharts 3.10.1 → 3.11.3, victory-vendor 37.3.6 → 38.1.1, clsx entfällt; ursprüngliche exakt verifizierte Upgrade-/Lock-/Pin-Blobs wiederhergestellt. Andere Paketversionen unverändert.
- Explizite Nutzerentscheidung 02.12.2026: adaptive Performance-Policy in AGENTS.md, ChartsVendor aggregiert 472000 roh / 130000 gzip-9 / 108000 Brotli-11 B, alte übrige Budgets und vollständige Gates unverändert. Grundlage tatsächlicher Source-Fail 46843420158; keine reale Laufzeitverbesserung behauptet.
- Frischer SHA-/Versions-gebundener Draft-Build prüft früh Main-, Feature-, Gesamt-/Startbudgets; reale Chart-/Touch-/Keyboard-/Resize-Regressionen. Neue Native QA und vollständiger Releasepfad erforderlich. Kontinuierliche Netto-Verschlankung mit bestehenden Ownern #985/#1038 (#474 nur historische Referenz).

## MID v0.9.85.554 · 2026-12-02 · Gehärtete native App-Hülle

- CapacitorCore/iOS/CLI8.6.3+Geolocation8.2.5 gemeinsam aus#985, npm-generierter LockgraphändertnurvierCapacitor-Knoten+xcodeundentferntUUID. Tar8.0.2-ScopedOverride,cross-spawn7.1.0,picomatch,PostCSS8.5.33undsonstigePaketeerhalten.
- OriginalCLI-SPMGeneratorliefertidentische7Pluginreferenzenmitexaktem8.6.3-Pin;NativeAdapter-/Permission-/ShareCleanup-/xcode4-Parser-/Identifier- und8Tar-RegressionenlokalNode24.22.3PASS. NeunbestehendeKopplungs-/Versionsprüfungenmitgleicher/strengererSchutzwirkungmigriert;frischekombinierteGitHub-QAerforderlich.
- VollständigerlokalerAudit0HIGH/0CRITICAL/2ModerateGlob+Minimatch,keineGesamtbefundfreiheit. KeinephysischeiOS-/Xcode-/VoiceOver-Abnahmebehauptet.
- Exakte GitHub-Draftprüfung deckt fehlenden PBX-EOF-Zeilenumbruch auf. Kanonische PBXproj erhält ausschließlich abschließenden LF; tatsächlicher xcode3/4-Parserfehler reproduziert, keine Testnormalisierung oder Gateabschwächung. Vorherige lokale Transferkopie hatte LF ergänzt; neue unveränderte GitHub-Datei muss eigenständig bestehen.

## MID v0.9.85.553 · 2026-12-02 · Robustere Verarbeitung von Stylesheets

- Isolierter PostCSS-Patch 8.5.31→8.5.33 aus #985; npm-generiertes Lockfile ändert ausschließlich Root-Dev-Pin und PostCSS-Knoten. Bestehende Tar-/cross-spawn-/picomatch-Sicherungen und sämtliche übrigen Abhängigkeiten bleiben erhalten.
- Sieben konkrete Parser-/SourceMap-/Promise-/Fehlerkontext-Regressionen über bestehende registrierte Wartungsprüfung eingebunden. Lokal Node24.22.3: 7/7 PASS, alte8.5.31 reproduziert6/7 Fehler; vier echte Stable-CSS-Dateien mit1034Deklarationen byteidentisch durch beide Parser. Native vollständige kombinierte CI vor Freigabe erforderlich.
- Vollständiger lokaler npm audit:0HIGH/0CRITICAL,5bekannteModerate(Glob/Minimatch/UUID/Xcode/CLI). Keine pauschale Befundfreiheit und keine physische iOS-Abnahme behauptet.

## MID v0.9.85.552 · 2026-12-01 · Aktualisierte Python-Prüfumgebung

- actions/setup-python v7.1.0 @ 6d4fd22b20465ccc0f7354476588e8df7c9ca0e0; 30 kanonische Workflows mit 45 Pin-Vorkommen, insgesamt 62 Workflow-/Legacy-Dateien ausschließlich Pin/Kommentar geändert. Python 3.12, Cache-Inputs, Trigger, Rechte, übrige Pins und RUC-Fachlogik unverändert.
- Vier registrierte Pin-/Sync-Regressionen auf Zielstand migriert; historischer v5→v7.0.0-Ausnahmevertrag unverändert; veralteter aktueller Pin und zusätzliche Drift fail-closed zu prüfen. Native Draft- und Source-/Installer-/Stable-QA noch offen.

## MID v0.9.85.551 · 2026-12-01 · Präzisere Ausführungsnachweise bei wiederholten Prüfungen

- Der Execution-Collector verwendet den bestehenden Run-/Attempt-Uhrvertrag und bewahrt die gemeinsame Workflow-, Repository-, Actor- und Attempt-Identität.
- Job-/Upload-Chronologie wird gegen beide Endpunktabschlüsse geprüft; unabhängige Fingerprints erkennen auch Attempt-only-Drift. Keine Änderung an Triggern, Gate-Urteilen, Berechtigungen oder Wiederverwendungsautorität.
- P0: ausschließlich @capacitor/cli auf tar8.0.2 begrenzt; npm-generiertes Registry-/SRI-Lockfile, alte unabhängige Typ-Pins und cross-spawn7.1.0 erhalten. Tatsächliche Capacitor-Extraktions-/SPM-Kompatibilität acht Tests PASS lokal Node24.22.3; npm audit HIGH0/CRITICAL0/moderate5. Native Node22-/vollständige Source-/Installer-QA noch erforderlich.

## MID v0.9.85.550 · 2026-12-01 · Nachvollziehbare technische Review-Halte

- Vorhandene Review-Halt-Nachweislogik: Run-/Attempt-Chronologie und unabhängig erneuerte Endpunkt-Fingerprints konsolidiert.
- Strukturierte private Halt-Quittung ausschließlich nach tatsächlich blockierendem Reviewguard, separater App-/Repository-Scope-Prüfung und unverändertem Merge-Verbot. Kein operativer Resume, kein automatisches Review-Approval, keine zusätzliche Berechtigung und keine Reuse-Freigabe.

## MID v0.9.85.549 · 2026-12-01 · Robustere Browser-Prüfumgebung bei regionalen Paketspiegeln

- Exakter US-West-2-Host ausschließlich innerhalb der bestehenden vollständigen Priority-only-Profilprüfung. Security-Eintrag, erlaubte Zielarchive, APT-Signaturen, Zeitlimits und Chromium/WebKit-Pflicht unverändert.
- Fester Diagnosewert für tatsächlich vollständig erkanntes West-2-Profil; keine Ausgabe unbekannter Listen oder URLs. Positive und negative GNU-sed-/Unit-Fixtures, native Draft-QA erforderlich.

## MID v0.9.85.548 · 2026-12-01 · Präzisere Prüfung wiederholter Release-Läufe

- Run-/Attempt-Zeitsemantik für Installer-Closure, Broker-Beobachtung und Promotion-Wakeup konsolidiert. Exakte gemeinsame Identität und unabhängige kanonische Chronologie, zusätzlicher zweiter Attempt-Readback; keine Uhrtoleranz.
- Acht vorqualifizierte Originalblobs aus #1072 auf vollständig erhaltener .547. Nur begrenzte lesende Zusatzabfragen, keine Retry-/Merge-/Schreib-/Release-Autorität oder Workflowänderung.

## MID v0.9.85.547 · 2026-12-01 · Robustere Browser-Prüfumgebung und Release-Nachweise

- Vorhandener #1071 auf .546 synchronisiert. APT-Priorität nur bei positiv belegter Erreichbarkeit ändern. Signaturen, TLS, Security-Pocket, Retrygrenzen und Chromium-/WebKit-Gates unverändert.
- Exakte gemeinsame Run-/Attempt-Identität beibehalten. Separate UTC-Chronologien und vollständige doppelte Readbacks. Kein Reuse, keine neue Release-Autorität, keine Workflow-/Lockfile-/Rechteänderung.

## MID v0.9.85.546 · 2026-12-01 · Verlässliche Prüfpläne und präzise Herkunftsprüfung

- Vorqualifizierter #1069-Intake auf vollständig erhaltener .545: konservativer nativer parse-only Prüfplan und exaktes Fulcio-Feld sourceRepositoryURI; keine Reuse-/Release-Autorität.
- Branchgebundener lesender Plan-Diagnosetest ausdrücklich als QA beibehalten: nur exakter #1069-PR-Kontext, keine Ausführung der Kandidatenregressionen, maximal300s und begrenzte Ausgabe. Im geschützten Release/Installer nicht aktiviert. Keine Workflow-/Rechte-/Lockfileänderung.

## MID v0.9.85.545 · 2026-12-01 · Sicherheitsupdate der Node.js-Buildumgebung

- Node.js 22.16.0 → 22.23.5 Security-LTS; deklarierter npm-Pin 10.9.2 → 10.9.9 entsprechend Herstellerbundle. 25 Workflows, deren kanonische Spiegel, zwei Transportspiegel, zwei bestehende Regressionstests und package.json synchronisiert; keine Lockfile-, Berechtigungs- oder Gate-Änderung.
- Neue native Draft-, Source-, Installer-, Worker-/Pages-/Stable-/Katalog-QA und unabhängige Buildparität sind erforderlich. Keine Vorabbehauptung einer erfolgreichen neuen Toolchain-Ausführung.

## MID v0.9.85.544 · 2026-12-01 · Aktualisierte GitHub-App-Token-Komponente

- actions/create-github-app-token 3.3.0 → 3.4.0: offizieller Commit f418cff399f7aef4c2f0ad47e25ca7a6abbdd6fc, undici-Bugfix; action.yml alt/neu byteidentisch. Drei Workflows mit allen bestehenden Spiegeln und Widget-Pin-Regression synchron.
- Keine Änderung von Token-Scope, Secret, OIDC, Berechtigungen, Triggern, Lockfile oder bestehenden Gate-Anforderungen. CodeQL 4.39.5 und cross-spawn 7.1.0 unverändert. Tatsächlicher operativer Token-Nachweis erst mit regulären Bot-/Installer-/Widget-Runs.

## MID v0.9.85.543 · 2026-12-01 · Release-Nachweise mit unabhängigem Prüfplan und geschützter Herkunft

- Git-Objekt-basierte Sollwertableitung mit vollständigem Regressionstestbestand, unveränderten Default-Plannern und direktem Anschluss an den begrenzten Attempt-/Digest-/ZIP-Collector.
- Geschützte Source-Beobachtung und unabhängiger Sigstore-Verifier v3 binden die aktuellen 13 Pflichtjobs, drei bedingten Jobs und die exakte Source-/Squash-/Paket-/Stable-Linie. Keine Wiederverwendungs- oder Release-Autorität, keine Signatur-/Live-Abnahme vorweggenommen.
- Keine Workflow-/Trigger-/Berechtigungs-, Lockfile-, Installer-, Bot- oder Wetterlogikänderung. Broker-/Review-Mitigation-Restkandidaten bleiben im gesicherten Herkunfts-SHA für getrennten Intake erhalten.
- Repair missing schema:1 in historical .542 notes; no retroactive .542 catalog or tag mutation. .543 notes carry valid schema1.

## MID v0.9.85.542 · 2026-12-01 · Aktualisierte Sicherheitsanalyse

- CodeQL init/analyze gemeinsam von 4.39.3 auf 4.39.5, SHA 915412ff23e8b7659517e607487dbeae018f2934, Bundle 2.27.6. Ursprung #1057; kanonischer und aktiver Workflow, Sync-Generator und vorhandene Pin-Regressionen konsistent.
- Keine Trigger-, Rechte-, Query-, Build-Modus-, App-Dependency- oder Lockfileänderung. .540 cross-spawn-Sicherheitskorrektur erhalten.

## MID v0.9.85.541 · 2026-12-01 · Release-Prüfungen mit präziseren Ausführungsnachweisen

- Zehn exakte Source-Timing-/Regression-Execution-/Gate-Paritätsblobs aus #1056 einschließlich Digest-gebundener ZIP-Prüfung und lesendem Attempt-Collector.
- Nur zwei optionale Timing-Uploads dürfen fehlschlagen; sämtliche Pflichtprüfungen, Rechte, Trigger und Installer-Gates unverändert. Kein Build-Reuse, keine Signatur oder neue Freigabeautorität. .540 Security-Lockfile bleibt erhalten.

## MID v0.9.85.540 · 2026-12-01 · Review-Nachweise nachvollziehbarer prüfen

- Sechs exakte Review-Halt-/Consumer-/Budget-Blobs aus #1056 mit strikt gemeinsamer Katalogprüfung und realen synthetischen ZIP-Gegenproben. Bestehende Release-Train-Regressionen vollständig erhalten.
- Diagnostik ohne Workflow-Aktivierung, keine produktive Review-Mitigationsberechtigung, keine atomare Budgetreservierung, keine App-/Guard-/Triggeränderung. Der aktuelle produktive Guard liefert die neuen Receipt-Felder noch nicht; Live-Konsum bleibt fail-closed. #526/#983/#1024 offen.
- Source-Gate 46579681247, Job 142410795211: neues CRITICAL GHSA-ghv9-86vm-4v8m/CVE-2026-137199 in cross-spawn 7.0.6. Minimaler transitive Lockfile-Fix 7.1.0 innerhalb @ionic/utils-subprocess ^7.0.3; Registry-Integrität und Hersteller-Tag/Git-HEAD 515dc55a97592a3d96745b8ed47d084baff00f1f exakt abgeglichen. Dependencies/Engines/License unverändert; keine pauschalen Upgrades oder Audit-Ausnahmen. Neue QA, npm ci und vollständiger Audit erforderlich.

## MID v0.9.85.539 · 2026-11-30 · Veröffentlichungsnachweise einheitlicher prüfen

- Selektiver Intake von sechs exakt geprüften Code-/Testblobs aus #1056; gemeinsame Installer- und Katalogidentität für Broker-, Vorgänger- und Wakeup-Beobachtung; Regressionen gegen doppelte Dispatches, fehlende oder driftende Zeitstempel sowie fremde Runs.
- Nur lesende Beobachtungen, keine neue Freigabe-, Retry-, Schreib- oder Reservierungsautorität. Keine Workflow-, App-Identitäts-, Review-Guard- oder Build-Paritätsänderungen. #526/#983 bleiben offen.

## MID v0.9.85.538 · 2026-11-30 · Unabhängige Build-Vergleiche präzisieren

- Isolierter diagnostischer Paritäts-Intake aus #1056 a96adc3209ad229c4e594319ca67c636b39ee1ea: fünf exakte Workflow-/Code-/Testblobs und selektiver Testaggregator, kanonischer Build-Input-Resolver unverändert.
- Begrenzte Same-run/Attempt-Artefaktübertragung, unabhängige Byteinventur, Metadaten-/Input-Recheck; kein Ausführen oder Deployen des übertragenen Artefakts, kein Signatur-/Reuse-/Release-Permit.
- Keine Änderungen an produktiven Source-/Installer-Pflichtgates, Broker, Review oder Rechten. #526/#983 bleiben offen; geschützte Attestierung separat.

## MID v0.9.85.537 · 2026-11-30 · Automatische Fehlerbehandlung präziser absichern

- Exakter Run-/Attempt-/Job-/SHA-gebundener Logtransport, getrennte stdout/stderr, Exitstatus, Timeout und Größenlimit; unvollständige oder mehrdeutige Daten führen zu HOLD.
- Vor dem unveränderten Retry-POST erneuter Main/Stable/Run/Attempt/Workflow-/Repo-ID-Abgleich; kein atomarer CAS und kein produktiver Live-Retry-E2E behauptet. Keine Änderung von Berechtigungen, Triggern, Retry-Budget, Source-/Installer-Pflichtgates.
- Zwei identische Workflowblobs und fokussierter Shelltest aus #1056 404a02231a74110cbbe06167e12735abfe1e9312; selektiver Import in unveränderten Stable-Bootstrap-Test. #526/#983 bleiben offen.

## MID v0.9.85.536 · 2026-11-30 · Veröffentlichungsfehler nachvollziehbarer einordnen

- Isolierter read-only Recovery-Intake aus #1056 d7a29709b1c1c14d8f69853e49865c0c3e3124e4: drei exakte Diagnose-/Testblobs und ausschließlich die zugehörigen Regressionen in der bestehenden Testsuite.
- Run-/Attempt-/Job-/SHA-Bindung, wiederholte Inventar- und Ref-Prüfung, begrenzte optionale CLI-Logerfassung mit separater stderr-/Exit-/Signalprüfung. Keine Rohlogs im Ergebnis, keine automatische Ausführung, kein Retry-, Schreib- oder Release-Permit.
- Keine Änderungen an Source-Bot, Installer, Workflows, Produktionsfence, App-Identität, Reviews oder Artefakt-Wiederverwendung. #526/#983 bleiben offen.

## MID v0.9.85.535 · 2026-11-30 · Veröffentlichungsabläufe transparenter beobachten

- Isolierter P0-Intake #526 aus #1056 f1789d9362299f4c96f2c5637394263b84e6994c: 13 exakte Diagnose-/Test-/Workflowblobs. Bestehendes Timing-Audit um rein lesende, SHA-gebundene Wakeup-Beobachtung erweitern; keine Änderung an Source-Bot, Installer, Review-Gate, Freigaben, Publikationslock oder Recovery-Autorität.
- Die lesende Backlog-Abfrage nutzt eine enge GET-Allowlist; der bestehende Preflight besitzt bereits issues:read. Keine neuen Secrets, Schreibrechte, Scheduler oder Gebühren. Beobachtung ist keine atomare Reservierung und autorisiert keinen Release.
- Historische kombinierte Draft-, SHA- und Buildparitätsläufe des Quell-PR sind keine Abnahme dieses selektiven HEAD; neue vollständige Draft-/Source-/Installer-/Stable-QA erforderlich.

## MID v0.9.85.534 · 2026-11-29 · Verlässlichere RUC-Datenevidenz

- Isolierter RUC-Diagnose-/Observer-Scope aus dem gesicherten #1053 HEAD f648500d8fab8d0a11e2364b65228669b05fee2e: acht unveränderte Fach- und Testblobs. Vollständige erneute Einzelrun-Inventur nur bei nachgewiesenem API-Restbudget und unveränderter Artefakt-/SHA-/Parent-Prüfung. Bei unklarer Provenienz oder ausgeschöpftem Budget fail-closed.
- P3 gepaarte Offline-A/B- und Wire-Paritätsdiagnose; keine produktive Kompression, keine geänderte EPS-Quantilberechnung oder Publisher-Autorität, kein behaupteter Speedup oder 168h-SLO-PASS.

## MID v0.9.85.533 · 2026-11-29 · Robustere technische Veröffentlichungsprüfungen

- Isolierter APT-/Browser-Runtime-Scope aus #1055: vier unveränderte Fach- und Testblobs aus 3d700c052e9653c2f4c4e4853a6eaf08349df74e. Bekannte Ubuntu-Mirrorprofile erhalten zwei getrennte HTTPS-Archive; Security-Quelle, Signaturen, Zeitlimits, Browserprüfungen und alle Releasegates bleiben unverändert. Unbekannte Profile unverändert; tatsächliche Runner-Transportverfügbarkeit bleibt zu prüfen.
- Historische kombinierte Draft-QA 46282117868 und SHA-QA 46282178067 gelten ausschließlich für 3d700c052e9653c2f4c4e4853a6eaf08349df74e. Neue exakte Draft-/SHA-QA und vollständige Source-/Installer-Pflichtkette erforderlich. Kein Broker-/Workflow-/Release-Autoritätswechsel.

## MID v0.9.85.532 · 2026-11-29 · Klarere Taupunktanzeige unter Aktuell

- Nur die gemeinsame Taupunkt-Darstellungsvariable in src/App.tsx geändert; kompakte und erweiterte Darstellung sowie zugängliche Quellen-/Detailinformation erhalten. Einheit, Rundung, Temperatur-/Feuchtelogik, NoData und amtliche Warnungen unverändert.
- Bestehende Pflichtregression scripts/test-current-moisture-0985462.mjs um fünf Darstellungs-/Provenienzassertions erweitert. Beide Blobs exakt aus dem vorqualifizierten früheren #1052-HEAD übernommen; neue kombinierte Draft-/SHA-/Review-/Source-/Installer-/Pages-/Stable-/Katalogprüfung erforderlich.
- Der unabhängige Modellscope #1049/#1051 inklusive gemeinsamer Consumer-Härtung bleibt unveröffentlicht und vollständig SHA-gesichert im direkten Parent 749d79a73f9c3ebdfb04d8cb314d362af8bd9319. Keine Worker-/Daten-/Modelländerung in diesem Release; kein neues Providerbudget. Original-PRs nicht schließen; bei späterem Intake frische Stable-Basis und echte Originalpayloads/KNMI/AIFS/ICON-Cutover qualifizieren.

## MID v0.9.85.531 · 2026-11-29 · Verlässliche hyperlokale Einzelparameter und zeitkohärente Temperaturreferenzen

- Vorbereiteter gemeinsamer P0-Train auf .529: #1046 @ df52b51626b2812a00da6152a1f17699cb604129; ref-freie Temperaturergänzung 6e9cc54c3568f7a2a59b10b58c703b76fa6b940e (2 Originalblobs); #1048 @ 3112b92d68d9a389a166f15fe90526623d71bcd3 (5 disjunkte Originalblobs). Historische Vorbereitung: Owner #1046, damals ohne Release-Target.
- Strikte Hintergrundwerte, exakte Batchgröße, Cachegeneration v2 mit begrenzter v1-Eviction; unveränderte Cachefristen, keine zusätzlichen Requests, CSS, Abhängigkeiten oder Publisher. Vier kanonische Wetterfragmente ergeben exakt weather.ts.
- Zeitanker- und Interpolationssupport für Momentanwerte, kein Nearest-/Extrapolationsfallback. 90-min maximale Stützstellenspanne als konservative MID-Regel, keine neue amtliche Norm oder kalibrierte Vorhersagegüte.
- #1045 verbleibend: Feld-/Lauf-/Intervallprovenienz, tatsächliche Stationszeit, native Herkunft, thermodynamische und empirische Qualifikation. #914 nicht duplizieren. #1049 separater dringlicher P1 Cutover-Kandidat; echte Antwortform vor/nach Umstellung nachweisen, P0-Train nicht durch ungeklärten Provider-Scope blockieren.
- Kombinierte Draft-QA 46198242267: 798 bestanden, 1 fehlgeschlagen, 3 skipped. Ursache: withCanonicalUtci koerzierte fehlende Eingaben zu 0. Kanonischer Forecast-Fusionspfad verlangt finite numerische Temperatur/Wind/Feuchte/Bewölkung, erhält bisherigen apparent-Wert/Kind bei fehlender Eingabe; echte Null zulässig. Originaltest unverändert, zusätzliche 33 Fälle. Keine Änderung der UTCI-Formel, Höhen-Fallbacks oder Warnlogik; damaliger UV-Fallback wird im folgenden Review-Fix präzisiert.
- Kombinierte Draft-QA 46199277207 auf a9600d23d294659fb3286e607d8c9e0d18aeeb06: 832 passed, 3 skipped, 0 failed; gezielte Regression und SHA-Prüfung success. Neue Stable .530 vollständig übernommen; keine Überschneidung der zehn Kandidatenpfade mit Stable-Änderungen. Neuer HEAD benötigt eigenständige QA.
- Release-Inhalte sind bis zum erfolgreichen Installer/Stable/Katalog nur vorgesehen. Reviewkorrektur: finite bestehende Feldgrenzen ohne Anker/Referenz erhalten; fehlende oder negative UV-Werte nicht als echte Null für UTCI einsetzen; nichtnulliger Interpolationsbias als unabhängige Testoracle. Keine neue Feldgrenze, keine Änderung der UTCI-Formel oder amtlichen Warnlogik.
- Zweiter Source-Lauf 46242617475: Vitest 847 passed, 3 skipped, SHA 46242635830 success und sechs Reviewthreads aufgelöst, aber Heavy-browser-state 141282615059 erneut APT-Mirror Exit 124 (300016 ms) vor WebKit-Abnahme. Browser-Setup verwendet bei tatsächlich fehlenden Hostbibliotheken einen separaten HTTPS-Ubuntu-Archivmirror (Linux Kernel Archives), unveränderte Suites/Keyrings/Security-Quellen; befristete APT-Konfiguration mit 20s Verbindungs-/Transfer-Timeout, einem Acquire-Retry und strengem Update-Fehlermodus; beide realen Engine-Starts, gepinnte Playwright-Version und vollständige Browserregression bleiben zwingend. Keine Signatur-/TLS-/Valid-Until-Ausnahme. Neue Runner-Abnahme erforderlich.

## MID v0.9.85.530 · 2026-11-28 · Laufgleiche saisonale Karten und vorbereitete OPERA-Rasterprojektion

- Selektiver Intake: #1042 @ 8a771eee693211f9201b919386aa27da5b59bb90 (12 Pfade) und OPERA-A d7057c1cad6a5c6e311ae451f82680b8e686a8a3 aus #937 (4 disjunkte Pfade). Keine Vollübernahme von #937.
- Statische Phasenflächenregression auf vorbereiteten Sampler aktualisiert; Quellen-, NoData- und Zukunftsgates erhalten. Unabhängiger eingefrorener Projektionsreferenztest bleibt erhalten.
- Schnee-Pilot ausschließlich Header-/Quellen-QA; keine produktive Freigabe geometrischer Schneehöhe oder neuer Datenversorgung.
- Keine gemessene Leistungsverbesserung oder physische iOS-Abnahme behauptet. #937 Restumfang, #889, #1043, #1038 und #541 bleiben separat.
- Zusätzlich konsolidierter read-only RUC-Evidenzintake #1047 @9d643ee08391c12a1c85061fc00b2ff21a036878 aus aktuellen #993/#554-Handoffs: fünf disjunkte Originalblobs, keine neue Produktionsquelle oder Publisheränderung. Lokale Node22/22 und Python32/32, separate Draft-/SHA-/Python-QA grün; neue gemeinsame QA erforderlich.
- Cubic-Reviewkorrekturen nach grünem Source-Gate 46197942396: finite gleichzeitige Taupunkt-/Temperaturpaare mit 0,5 K Toleranz, verbindliche Offline-Canary-Regression, unabhängige Schnee-Lead-/WMO-/Header-Orakel und konkrete Readback-Ablaufursache, unveränderte direkte OPERA-Einzelpunktarithmetik plus vorbereiteter Batch-Sampler. Scope #1047 explizit dokumentiert. Keine neuen Produktionsquellen, kein Wegfall von Gates.

## MID v0.9.85.529 · 2026-11-27 · Verlässlichere Reisezeitraum-Bewertungen und technische Veröffentlichungsnachweise

- Selektiver vollständiger Intake von #1036: 11 Originalblobs einschließlich Tests; echte Null und Extreme erhalten, feldbezogene n/N-Abdeckung, keine scheinbare Bewertung unvollständiger Präferenzen, klimatologische Regentage ≥ 1 mm/Tag getrennt von operativer Modellwahrscheinlichkeit; keine zusätzlichen Wetterrequests.
- Selektiver Intake von #1040 einschließlich ref-freier Reviewkorrektur: zwei Originalblobs aus 90157f0b44a9abbf84f1d75352ca94ca778817b4; vollständige Source/Bot/Installer-Inventare, SHA-/Attempt-/Versionsbindung und konservative Zeitordnung. Rein lesend, keine Änderung der Releaseautorisierung oder Publisherlogik.
- Keine Änderungen an Abhängigkeiten, CSS, Worker, RUC-Produktion, amtlichen Warnungen, Workflows oder Berechtigungen. Keine manuelle Versionsspiegelung; etablierter Release-Target-Vertrag.
- #541, #999 Phase 2, #1038, #889 und #1027 bleiben eigenständig offen; keine vorzeitige produktive oder physische iOS-Abnahme.
- Zusätzliche lesende UTC-Validierung: Date.parse-Normalisierung unmöglicher Kalenderdaten und 24:00 wird verworfen; gültige Schalt- und Sekundenbruchteile bleiben zulässig. Keine Änderung der Releaseautorisierung.

## MID v0.9.85.528 · 2026-11-27 · Flüssigere Modellkarten und zuverlässige RUC-Diagnoseartefakte

- Selektiver vollständiger 15-Pfad-Intake #1021: gemeinsame visuelle Präsentation exakter Modell-/Lauf-/Gültigkeitszeitframes; maximal zwei Generationen; Rollback bei Fehlern; Reduced Motion; konsistente Druckfeld- und Export-Evidenz. Keine Interpolation meteorologischer Werte.
- Selektiver #945-Intake: ausschließlich drei bereits vorbereitete Originalblobs. Kanonischer und aktiver isolierter manueller Diagnoseworkflow verwenden exakt denselben sichtbaren SHA-/Budget-geprüften Stagingbaum; keine hidden-files-Freigabe, keine Produktionspublikation, keine Veränderung von Datenwerten, EPS, Warnungen oder Berechtigungen.
- Additive Pflichtregression in bestehendem Workflow-Bootstrap-Test; unveränderte Testregistrierung und Shard-Zuordnungen. Keine neue Workflowdatei, kein neuer Produktionsdispatch.
- Design Evolution #1038, Reisezeitraum #1036, AQI #1027 und weitere Spezialkandidaten bleiben separat qualifiziert; keine vorzeitige Schließung.
- Cubic-Reviewkorrekturen: Datenlade- und Darstellungsfehler getrennt, ACK nur für aktuelle verifizierte Wolken-/Wetterbytes; Wolken-/Wetter-/Kontur-Frame-Key an Feldidentität gebunden. Native Feldcache-/Anzeige-/Export-Evidenz an SHA256, Byte-/Zeit-/Einheiten-/Katalogmetadaten gebunden; WeakMap ohne zusätzliche Rasterkopien. Vollständiges strukturell validiertes 8×9-ICON-D2-Testfixture (synthetisch), echter SHA-Prüfpfad im Unit-Test. Artefakt-Upload-Schritt mit negativer Relocation-Mutation abgesichert.
- Bestehende Cloud-Wetter-Regressionsassertion an strengeren Frame-Identitätsvertrag angepasst: ursprüngliche unabhängige Quellenpriorität und echte native Paare weiter explizit geprüft; Frame-Acknowledgement jetzt zusätzlich SHA-/Katalog-/Byte-gebunden. Keine meteorologische Regression entfernt.
- Zweite Cubic-Runde: exakt geprüfter Staging-/Validierungsschritt unmittelbar vor Upload, Guard und unveränderlicher Action-Pin plus negative Mutationen; getrennte native/synoptische Konturfehlermeldungen, inaktive Quellen unterdrückt; ausführbarer React-Hook-Browserfall mit echten SHA-geprüften synthetischen Wolkenfeldern und alten/aktuellen ACK-/Fehlercallbacks. Runnerabnahme ausstehend.
- Dritte Cubic-Runde: gesamter geprüfter Upload-Schritt einschließlich exakter zweitägiger Aufbewahrung, Run-/Attempt-gebundener Identität, unveränderlichem Action-Pin, Kompression, Ready-Guard und erlaubten Inputs als zusammenhängender Vertrag; additive Negativmutationen. Keine Änderung des produktiven Workflows.

## MID v0.9.85.527 · 2026-11-26 · Zuverlässigere technische Qualitäts- und Übernahmenachweise

- Selektiver Intake #1029: rein lesende, SHA-gebundene Datei- und Abstammungsprüfung mit begrenzter First-Parent-Kette. Keine automatische PR-Schließung oder Release-Autorisierung.
- Selektiver Intake #1024: nur deterministischer, rein beobachtender Review-Planer mit strikt konsistenten Statuswerten und gültigen numerisch aufsteigenden Versionszielen. Keine Shadow-Workflow-Aktivierung, keine Bot-Halt-/Resume-Autorisierung, keine Modellinferenz.
- Vier Node-Testsuiten an die bestehende Pflichtregression angebunden. Keine zusätzliche Workflowdatei, kein neuer Testpfad im Pflichtinventar, keine veränderte Shard-Zuordnung.
- Keine Änderungen an der Wetterdatenversorgung, meteorologischen Darstellung, UI oder produktiven Veröffentlichungslogik. Unabhängiger GitHub-Evidenzcollector und aktive Shadow-Qualifikation bleiben gesondert offen.
- Review-Härtung: Nur kanonische terminale Trailer zählen. Nicht unabhängig gebundene Review-Zählwerte werden nicht als sauber bestätigt; Notes-Vorschläge benötigen nichtleere externe, interne und Herkunftseinträge. Alle Autorisierungen bleiben false.
- Review-QA: Exakte Modellzuordnung, HOLD, Null-Aufrufbudget und paidFallback=false für erlaubte Provider sowie Ablehnung unbekannter Provider ausdrücklich geprüft.

## MID v0.9.85.526 · 2026-11-26 · Stabilere Kartenübergänge und ressourcenschonende Umfeldkarte

- Selektiver Intake #1030 und #1031 auf identischer Stable-Basis; kein vollständiger Intake #937 oder #904 ohne gesonderten Nachweis.
- Bei abgebrochenem aktiven Raster-Fade meldet der vorhandene Fehlercallback den Darstellungsverlust, sofern vorhanden. Keine Erfolgsmeldung, keine falsche Aussage über weiter sichtbaren Altstand, kein meteorologischer NoData-/Trockenheitsnachweis. Veraltete Generationen lösen keine neue Fehlermeldung aus.
- Nur sichtbarkeitsgebundener Anzeigeclock und wiederverwendete IANA-Zeitformatierer; keine Veränderung meteorologischer Werte, Akkumulation, Quellen, Modellgültigkeit oder Refresh-Verträge.
- #1027 AQI-Quellenregression, #1029 Intake-Provenienz und #1024 Review-Mitigation bleiben getrennt. #541 Fast-Lane-/Langzeitnachweis bleibt offen. Keine gemessene FPS-/Energieverbesserung oder physische iOS-Abnahme behauptet.
- Review: Fehler aus Verbraucher-Callbacks werden nicht als Rendererfehler verschluckt; beobachtbare Frame-Disposal- und inklusive Intervallgrenztests ergänzen die Wiring-Prüfung. Keine reale GPU-Fehlerinjektion behauptet.

## MID v0.9.85.525 · 2026-11-26 · Verständlicher Wetterzwilling und effizientere RUC-Laufprüfung

- Abgeschlossene, gültige und eindeutige unabhängige Referenztage; Reanalyse und Modellrückblick zählen nicht als unabhängige Messungen. Aktivierungslogik und Prognosegewichte bleiben unverändert.
- RUC-Scheduler: begrenzte parallele Indexabfragen mit vier Requests je Batch und unveränderter geordneter Schnittmenge. Keine Änderung an GRIB-, EPS-, Daten- oder Publish-Gates.
- Kein Nachweis einer Behebung des DWD-Transporttimeouts oder einer gemessenen Latenzverbesserung. #541 bleibt offen.
- AQI #1027, Review-Mitigation #1024 und Kartenübergänge #1021 bleiben separate Kandidaten.

## MID v0.9.85.524 · 2026-11-26 · Meteorologisch sinnvolle Kartenextrema und präzisere Klima-QA

- Gemeinsame parameterabhängige Anzeige-Policy für native Karten und Exporte; numerische Originalwerte, mathematische Rastergrenzen, Isolinien und Farbskalen bleiben unverändert.
- Echte Nullwerte und NoData bleiben getrennt; Wettercodes werden nicht numerisch gerankt. Sichtbarer Ausschnitt und vollständiger Export behalten ihre jeweiligen räumlichen Bezugsflächen.
- Isolierter Klima-QA-Oracle für feldbezogene Vollständigkeit und eindeutige Referenzjahre 1991–2020; keine produktive Klima-Adapter-, Cache- oder UI-Änderung.
- Erneute Prüfung von travelPlanner.ts auf .523 bestätigt offene Risiken bei fehlenden Werten, Klimajahresabdeckung und leeren Wettercode-Verteilungen; #999 bleibt offen.
- Separat: Kartenübergänge #1021, Review-Mitigation #1024, RUC #541 und Open-Meteo #405 nicht Bestandteil dieses Kandidaten.

## MID v0.9.85.523 · 2026-11-25 · Zuverlässigere Priorisierung der MID-Entwicklungswarteschlange

- Lesende PR-/Issue-Inventur: Prioritätslabels vor eindeutigen führenden Titel-Tags; unbekannte oder widersprüchliche Prioritäten getrennt.
- Titel und sortierte Labelnamen als prüfbare Einstufungsgrundlage.
- SHA-/Paginierungs- und Negativtests: exakt 1.000 Einträge mit leerer Prüfseite; case-insensitive Repositorynamen bei strikt gebundener PR-Identität.
- Zwei vollständige übereinstimmende Inventuren mit Abbruch bei Bestands- oder Metadatendrift.
- Vorhandener manueller Preflight mit festem Manifest-Default, exakt lesenden Rechten und erweiterten Tests ungültiger Issue-Identitäten; kein zusätzlicher Scheduler.
- SHA-gebundener Review-Guard meldet vollständige offene und aufgelöste Threadzahlen sowie separate aktive Änderungsanforderungen direkt als Workflow-Fehler.
- Unvollständige Review-Evidenz bleibt unbekannt; alle Sperren unverändert.

## MID v0.9.85.522 · 2026-11-25 · Isolierte Logicc- und EPS-Diagnoseintegrität

- #1017: fest gebundener, noch nicht aktivierter Rückgabetransport und SQLite-Quittungsledger; begrenzte UTF-8-JSON-Antworten und negative Transporttests; keine neue Ressource, kein Token, kein Live-POST.
- #1000: gezielte, rein lesende EPS-Indexdiagnose; kanonische Original-URLs, keine Redirects, komprimierte Namen, mehrdeutige Links fail-closed; keine GRIB-Zulassung. Beide Testpakete in bestehende Pflichtregressionen integriert.

## MID v0.9.85.521 · 2026-11-25 · Zuverlässiger Start des Release-Installers

- Der Release-Bot liest den Paket-SHA nach dem Push bei Bedarf erneut und startet den Installer einmalig mit dem exakt bestätigten SHA.
- Die Pflichtregression führt die tatsächliche Shell-Logik mit simulierten GitHub-Antworten aus.

## MID v0.9.85.520 · 2026-11-24 · Robustere Release-Metadaten und isolierte QA-Werkzeuge

- #901: explizite HTTP-Statusauswertung statt stderr-Muster, maximal eine Wiederholung bestätigter temporärer GET-Fehler 502/503/504 ohne Retry-After, keine POST-Wiederholung, weiterhin unveränderte Tag-/Release-/SHA-/Job-Gates.
- #1013: exakt vorqualifizierte drei Dateien für Ergebnisvalidierung und Akteur-/Inhalts-/Kommentar-Readback. Kein Live-Transport, kein dauerhaft atomarer Speicher, keine neuen Secrets oder Berechtigungen.
- #991: exakt vorqualifizierte zwei rein lesende DWD-Diagnosedateien. Keine GRIB-Zulassung, kein aktiver Publisher, keine Wetterdaten-Freshness-Behauptung. #1007 und #1014 Live-Abnahme bleiben separat offen.

## MID v0.9.85.519 · 2026-11-24 · RUC-Pages-Provenienz nach isoliertem Katalogfehler

- Konsolidierung des gezielten #1012-Katalogfixes für ein SHA-verifiziertes Ersatz-ZIP und der Pages-Baseline-Reparatur; unveränderte fachliche Release-, Worker-, Pages- und Stable-Gates.
- Nur für den exakt bekannten Installer-Workflow darf ein ausschließlich nach Stable-Promotion fehlgeschlagener Katalogjob bei vollständiger Original-Job-, Commit-, Akteur-, Artefakt- und Deployment-Provenienz als gültige Pages-Baseline qualifiziert werden. Kein allgemeiner Erfolg eines fehlgeschlagenen Installers und keine rückwirkende Tag-Autorisierung.
- Zusätzliche Python-Regressionen für die eng begrenzte Baseline-Ausnahme. Kein eigenständiger Logicc-Upload, kein geänderter Wetter-Worker und keine zusätzlichen Kosten oder Rechte.

## MID v0.9.85.518 · 2026-11-24 · Isolierte Logicc-Governance und zuverlässiger Dependency-Audit

- Selektive Übernahme #1007 @ b77d801eabf6bcae03178a3385b3a6c1f4a480ad und #998 @ e7491a7b7c240df04d563cbce659630783658901. Produktions-Wetter-Worker unverändert; isolierter Logicc-Qualifikationsworker und seine Originaldiagnostik byteidentisch aus #1007 übernommen.
- Dependency-Audit: ubuntu-24.04 in .github/workflows/dependency-audit.yml und ci/github/workflows/dependency-audit.yml; bestehende Audit- und Regressionspflichten unverändert.
- Ergänzte Pages-Timeout-Assertion und Einbindung der unveränderten Logicc-Diagnostik in vorhandenen verpflichtenden Runner-Regressionstest. Normative Owner-/Plugin-Trennung; keine Gateway-Aktivierung. #1000 bleibt separat.

## MID v0.9.85.517 · 2026-11-24 · Robusterer Pages-Archivabgleich

- Selektive Übernahme aus #1006 @ fc644eab9b8b0dd2a792abc585b09f572d748bf8.
- Anhaltende HTTP- und Inhaltsabweichungen melden den betroffenen Prüfpfad. Version und Changelogs werden über den bestehenden Prebuild synchronisiert.

## MID v0.9.85.516 · 2026-11-24 · Wiederaufnahme der Pages-Veröffentlichung

- Ausgangspunkt ist das installierte main ab96ac712fd4f3ba9be5af2cb546febf9ee13329 bei produktivem Stable 331fffff081303e1c597badddfa4ae41c4b4e0f0.
- GitHub-Installer 45256731707, Versuch 1, brach vor der Pages-Veröffentlichung ab. Der getrennte Runner-Nachweis 45362112280 bestätigte den Abgleich mit dem Originalarchiv.
- Versionsziel für den vorhandenen Prebuild-Schritt. Veröffentlichung setzt erfolgreiche Source-, Installer-, Worker-, Pages- und Stable-Gates voraus.

## MID v0.9.85.515 · 2026-11-23 · P0 Mountain-Visual-Recovery und .514-Reise-/WMS-Originalquellen

- Recovery-Parent: Stable .513 331fffff081303e1c597badddfa4ae41c4b4e0f0, .514 Source Merge 294bf1b4181d25f9c8868de175e1ecb4cf2bb3b8, fehlgeschlagener Main-ZIP-only f6b4856ed1e2de8d659aa15383a2e06aac526bc0. Keine Ref-Mutation auf main/stable.
- Original-Installer #45195086142 Attempt 1 fehlgeschlagen an heavy-mountain-visual; 11 success/1 failure/10 skipped. Alte ZIP-Bytes bleiben im geschützten Main erhalten.
- Bestehender offizieller audit-failed-release / Source-PR-Reviewguard prüft die ursprüngliche GitHub-Installer-Historie; kein Blind-Retry oder Review-/Source-Gate-Bypass.
- Lokal neuer Node22 RED→GREEN-Fall: 3 identische Core-GETs vor Fix, 1 danach. Weitere 12 Mountain-Nodechecks PASS; zwei Pakete offline fehlend, vollständiger TS-Typecheck/Browsertest/Ios/Source/Installer noch offen.
- Komplette Quelle aus unveröffentlichtem .514 Source Merge einschließlich #988/#992/#995 bleibt erhalten; keine Aufnahme anderer parallel entwickelter QA-Drafts.
- Full original Source/Core4/Heavy6, Review/Cubic, Bot server ZIP, Installer/Core4/Heavy6, Worker/Pages, Stable-Promotion und GitHub-Releases/latest noch als NOT VERIFIED zu führen.

## MID v0.9.85.515 · P0 Recovery: Bergwetter Saisonprofil und .514-Source-Erhalt (Kandidat)

- .513 Stable SHA 331fffff081303e1c597badddfa4ae41c4b4e0f0 → unveröffentlichter .514 Source-Merge 294bf1b4181d25f9c8868de175e1ecb4cf2bb3b8 → .514 Installer #45195086142 fehlgeschlagen; originaler ZIP-only-Commit f6b4856ed1e2de8d659aa15383a2e06aac526bc0 auf main bleibt unverändert.
- Meteorologischer Core-Cache jetzt saisonunabhängig; nichtmutierende Saisonprojektionen für Cached-/Fresh-/Enrichment-Pfade; Node22 Negativ-/Positivtest und 12 domänenspezifische Regressionen. Original-CDP-Wait 60 s, ARIA-/Core-Negativprobe hinzugefügt, Browser/Installer noch ausstehend.
- Vollständiger Release ausschließlich nach audit-failed-release, Source-PR-/Review-Guard, Core4+Heavy6, autorisiertem ZIP-Bot, Installer Core4+Heavy6, Worker/Pages, Stable-Promotion. Keine QA-Bypässe.

## MID v0.9.85.514 · 2026-11-23 · LC 1.34 – Originalzeitintervalle im Reiseplaner, WMS-Kartenaudit und dynamisches Plugin-Routing

- **Verifizierte Ausgangsbasis:** `main=mid-stable=331fffff081303e1c597badddfa4ae41c4b4e0f0` / v0.9.85.513, Release [v0.9.85.513](https://github.com/MeteoMartini/MID/releases/tag/v0.9.85.513) nach erfolgreichem Installer #45169135490; fünf aktive Rulesets.
- **Präziser Original-Intake:** Die voneinander unabhängigen QA-Branches #995 (6 Governance-Pfade), #992 (5 EC46-/GEFS-Reise-Pfade), #988 (4 read-only WMS-Audit-Pfade inkl. zweifacher MID_BASELINE-Testregistrierung) werden SHA-/Blob-gebunden selektiv übernommen; kein historischer Branch-Merge, kein Überschreiben von Spezialistenarbeiten.
- **Meteorologische Korrekturen:** GEFS UTC-Temperatur-Momentanwerte und endgestempelte 1h-Niederschlagsintervalle werden getrennt auf vollständige 24-Stunden-Tage geprüft; Missing bleibt Missing, echte 0 mm bleibt 0, unplausible Originalextreme werden nicht automatisch geglättet. EC46-Wochensignal nur bei echter 7/7-Wochenabdeckung und feldgerechter Tagesanwendbarkeit.
- **Sicheres Kartenaudit:** WMS-Modelllauf, Valid Time, Akkumulationsintervall und komplette PNG-Transportintegrität werden lesend geprüft, ohne aus gültigen Bytes fiktive meteorologische Deckung oder echte WebGL-Pixelqualität zu folgern.
- **Governance/Scope:** Dynamisches Plugin-Routing ohne neue Agentenrechte, Abos, Watcher-Aktivierungen, Secrets oder Regelausnahmen. #937 Umfeldkarte, #993 27h-RUC-Shadow und #991 natives 27h-Inventar bleiben separate QA-Drafts; P0-RUC/EPS-Quellenlücke #541 bleibt offen.
- **Status als Source-Draft:** Erst die tatsächlich auf dem kombinierten HEAD durchlaufenden vollständigen Source-/Review-/Core-/Heavy-/ZIP-/Installer-/Worker-/Pages-/Stable-/GitHub-Katalog-Nachweise autorisieren Veröffentlichung. Keine echten iOS-Gerätetests behauptet.

## MID v0.9.85.513 · 2026-11-23 · LC 1.34 – Release-Katalog-Skip und kanonische 14-Tage-Ensemble-Grafik

- **Verifizierte Basis:** `main=mid-stable=3195012b1b72b4cc3bbd762c2fbd859a924aadc7` / v0.9.85.512; Installer #45150996794 vollständig erfolgreich, Worker/Pages/Stable grün. Die nachgelagerte Katalogstufe war im Originalrun `skipped`, `releases/latest` zeigte weiterhin v0.9.85.119 (#901).
- **Release-Katalog-Fix:** In den drei byteidentischen bestehenden Installer-Workflowspiegeln erhält ausschließlich `catalog_release.if` den expliziten Status-Guard `!cancelled()` mit unveränderten Bedingungen `github.event_name == 'workflow_dispatch'`, `needs.install_build.result == 'success'` und `needs.finalize_release.result == 'success'`. Der Publisher, Tokenumfang, atomare Tag-Reservierung, ZIP-only-/Stable-Lineage-, Core-/Heavy-/Pages-/Worker-/Readback- und Fail-closed-Verträge bleiben unverändert. Verpflichtende Regression im bestehenden Testskript ergänzt; tatsächlicher Live-Katalogbeleg erst nach .513-Gates.
- **Design-Intake:** Selektiv neun unveränderte Original-Git-Blobs des QA-Drafts #990 HEAD `bc10fa3104808d9e00635f67a56685a4690c6ffa` auf die identische .512-Stable-Ausgangsbasis portiert. Die vorhandene Ensemble-/Unsicherheitsgrafik rückt unmittelbar vor die Wochenleisten; doppelte Sichtbarkeit entfällt, Best-Match-Fallback bleibt ausdrücklich. Bestehende UI-/Browser-/Unit-Regressionen werden mitgenommen, ohne zweite Prognoselogik.
- **Parallelabgrenzung:** GEFS/EC46 #989 nicht blind übernommen, da neuer Spezialbranch `chatgpt/v0.9.85.513-audit14-travel-horizon-supersedes989` bereits zusätzliche Änderungen enthält und noch nicht als aktueller verifizierter Source-PR vorliegt. Karten #988, RUC #541/#991 und historische Karten #937 bleiben unabhängige Kandidaten. Kein neuer Provider, Cloudflare-Speicher, Secret, kostenpflichtiger Dienst oder Regel-Bypass.
- **Status am Source-Cut:** Noch kein .513-Release. Vollständige Source-/Review-/Core-/Heavy-/ZIP-/Installer-/Worker-/Pages-/Stable-/GitHub-Release-Katalog-Nachweise weiterhin zwingend; keine echte iOS-Geräteabnahme behauptet.

## MID v0.9.85.512 · 2026-11-23 · SHA-geprüfter GitHub-Release-Katalog nach Stable-Promotion

- **Basis:** `main=mid-stable=c5faca33885f8df4cc645be89ecc6befe93c55c0` / veröffentlichte .511. Aus historischem QA-Draft [#956](https://github.com/MeteoMartini/MID/pull/956) @ `cb80824ca54967903a4d7885b6380b8ea02c599e` ausschließlich Original-Katalog-Prüfkern, negative Unit-Tests und QA-Dokumentation selektiv integriert, nicht den alten .497-Branch gemergt.
- Der bestehende Installer erhält ausschließlich einen nachgelagerten Katalog-Job nach erfolgreichem `finalize_release` für `workflow_dispatch`, serialisiert mit dem bestehenden Source-Bot. **Nur der Katalog-Token** der vorhandenen Release App fordert `Actions:read` und `Contents:write` an; andere vorhandene Release-App-Nutzungen bleiben unverändert. Keine neuen Secrets, bezahlten Dienste oder Änderungen an Repository-Permissions/Rulesets.
- Realer Installer der v0.9.85.511 [#45117904421](https://github.com/MeteoMartini/MID/actions/runs/45117904421): ZIP, Core, Heavy, Worker, Pages-Versuch 2 und Stable-Promotion SUCCESS; optionaler Pages-Artefakt-Prep-Jobs SKIPPED. Das Katalog-Gate berücksichtigt einen solchen Skip **nur** mit genau einem tatsächlich erfolgreichen Pages-Deployment und vollständigen Core/Heavy-/Stable-/Run-/SHA-Belegen. Nicht abgeschlossene oder fehlgeschlagene Pfade bleiben gesperrt.
- Veröffentlicht werden ausschließlich neue, nachprüfbar zugeordnete GitHub-Tag-/Metadaten samt Original-Run-ID; der exakte Tag wird per atomarem GitHub-Ref-POST vor dem Release-POST reserviert. Tag-/Release-Races, fremde Tags, unverified Assets, fehlender `latest`-/Branch-Readback und mehrdeutige API-Antworten bleiben fail-closed; ein dabei verwaister Tag bedarf einer gesonderten Operatorprüfung, niemals eines automatischen Retags/Deletes. Supersedierte **frühere** fehlgeschlagene Pages-Versuche sind nur bei eindeutig erfolgreichem späteren Deployment und grünem Finalizer zulässig.
- GitHub-Run-Pfad exakt `.github/workflows/install-mid.yml` geprüft. Der bestehende Installer kennzeichnet unveränderte Wiederholung explizit mit `release_noop=true`; dann ist **ausschließlich** der erfolgreiche Readback eines bereits bestehenden aktuellen Tag-/Releases inklusive Original-Installerbeleg zulässig, keinerlei nachträgliche Tag-/Metadaten-Neuerstellung.
- P0 RUC/EPS #541, 14-Tage-Design #975, Umfeldkarte #937, Queue #981 und fehlende historische Releaseeinträge bleiben eigenständig.
- **Status am Source-Cut:** QA-Kandidat, **kein .512-Release**. Vollständige Source-/Review-/Core-/Heavy-/Installer-/Worker-/Pages-/Stable- und echte GitHub-`releases/latest`-Gates stehen aus.

## MID v0.9.85.511 · Installer-Abbruchprovenienz und echte GDPS-Recovery-QA

- Geprüfte Source-Basis: `main=mid-stable=35e904ec4e87ce725237e214141d9b640fd04692` / veröffentlichte v0.9.85.510, Issue #983 und #422. Der neue Integrationskandidat bleibt bis zu vollständigen Source-/Review-/Installer-/Worker-/Pages-/Stable-Gates **QA-Draft, kein Release**.
- Self-Heal prüft das vollständige GitHub-Jobinventar **fehlgeschlagener Installerläufe** vor dem `--log-failed`-Inhalt und identifiziert darin abgebrochene Pflichtjobs separat. Fehlende extern gesicherte Cancellation-Provenienz wird weiterhin strikt nicht als Auto-Retry freigegeben; die GitHub-Actions-Summary nennt **in diesem Pfad** Originalrun und erforderliche Operatorprüfung. Ein insgesamt als `cancelled` abgeschlossener Workflow löst den bestehenden Self-Heal-Job nicht aus. Kein Permission-/Ruleset-/Secret-/Retry-Limit-Bypass.
- Unified-Map-ECCC-GDPS-502-Browsertest akzeptiert bei vorzeitiger Entfernung des Retry-Buttons ausschließlich einen neuen tatsächlich beobachteten Original-GetMap und nachgewiesenen gültigen INIT-Zustand. Ohne diese Belege bleiben die bestehenden Assertions und reale Browserfälle blockierend. Keine `force:true`-Klicks, entfernten Testfälle oder künstlich erhöhten Budgets.
- Negative Tests decken zweifach `cancelled`, fehlende und täuschende Logs, vollständige Jobinventare und Attempt 2 ab. Releaseversprechen gelten erst nach tatsächlichen Gate-Ergebnissen; RUC-Vollstand/EPS #541 sowie Karten-/14d-Design #975 bleiben getrennt offen.

## MID v0.9.85.510 · Leit-Integration – kontrollierter DWD-Fast-Nachholpfad

- Basis: am 22.11.2026 auf `main=mid-stable=73f64f833ecb0e48666834e9c44588e05cea1e31` erfolgreich veröffentlichte v0.9.85.509. Originaler Spezialchat-QA-Draft PR #980, HEAD `226c03d3938b7e18848194b040eab97e65abc7af`; drei ursprüngliche Workflow-/Sync-Vertragsblobs selektiv übernommen und nach Cubic-Review hinsichtlich Stable-SHA, jüngstem Publisher, Nachholzeitfenster und verpflichtendem Recovery-Cron gezielt gehärtet. Frühere .508-Draft-Basis ersetzt, ohne fremde Änderungen zu verlieren.
- :28/:58-UTC-Nachholslots nach den bestehenden :13/:43-Fast-Lane-Slots; zuvor lesende SHA-gebundene GitHub-Runs-/Job-Klassifikation im 90-Minuten-Fenster; nur der jüngste tatsächlich qualifizierende Fast-Lauf zählt: bei laufender Verarbeitung oder bei erfolgreich innerhalb der letzten 25 Minuten abgeschlossenem Publisher kein Duplikat, bei neuestem Fehlschlag oder nur altem Erfolg gezielte Nachholung. Der 90-Minuten-Zeitraum dient ausschließlich der Abdeckung länger laufender Jobs. API-Verlaufslücken führen vor DWD-Downloads zum Abbruch. Volle DWD-/EPS-Läufe, NoData, Warnungen, Originaltime und RUC-Integrität bleiben unangetastet. Keine neuen externen Dienste oder Abos.
- Workflows gespiegelt und sechs Regressionstests für Cron-/SHA-/Zeitfenster-/Reihenfolge-Gates ergänzt; MID-Release-/Worker-/Cache-Stand .510 synchronisiert. iOS: `CURRENT_PROJECT_VERSION=511` für alle Targets, `MARKETING_VERSION=0.9.85` unverändert; die MID-Release-Zuordnung `0.9.85.510` und der zugehörige Statuszeitstempel sind separat in `MID_IOS_STATUS.json` gespeichert. Source/Core/Heavy/GitHub-Review-/Installer-/Pages-/Worker-/Stable-Gates sind am Source-Cut noch **nicht ausgeführt**; dieser Commit ist nur ein Gate-Kandidat, keine Produktivfreigabe. Produktionsqualität und RUC-Full-E2E werden separat verifiziert. Offene P0-Design-Issues #952/#975 und GitHub-Katalog #901 nicht als erledigt behaupten.

## MID v0.9.85.509 · LC 1.30 · UV-Intervallsemantik und Canvas-Budget

- Grundlage v0.9.85.508 auf `363815e328443805595f9adf8a978c7f609202bb`; originale SHA-verifizierte Pfade aus QA-Drafts #967 und #908, disjunkt zu laufendem RUC-Daten-/14d-Design-Handoff.
- UVI in Stunden-/Tagesprognosen: finite nichtnegative Provider-Number, Stundenendzeitpunkt ist Intervallende, Tagesmaximum und UTCI/Provider-Fallback nicht mit erfundener 0 füllen. Andere Aktuell- und Widget-Pfade sind nicht von diesem Fix erfasst. Keine amtliche Warnlogik verändert.
- Canvas: sichtbarkeitsgerechter redraw scheduler, reduzierte Bewegung/Data Saver und tatsächliche Device-Pixel-Dimensionen für 1-Mi-Pixel-Crossfade-Gate; keine Vorhersagewerte geändert.
- Original-QA: #967 und #908 jeweils gezielte Regression und Vitest bestanden. **Final-HEAD-Full-Gates, Geräte- und E2E-Abnahmen noch offen.** RUC-Freshness/Worker bleibt eigenständiges P0.


## MID v0.9.85.508 · Worker-Abruf der Fast-Signaturschlüssel

- Live-Diagnose .507: Der Pages-Beleg wird gelesen. Der GitHub-Schlüsselabruf endet vor einem HTTP-Status. Der Worker behandelt einen Redirect als HTTP-Antwort und lehnt ihn vor der Verwendung von Schlüsseln ab. Produktionsnachweis ausstehend.

## MID v0.9.85.507 · Abruf des Fast-Lane-Belegs

- Live-Diagnose von .506: proof-request ohne HTTP-Status. Der signierte Beleg nutzt jetzt den erfolgreichen Pages-Einstieg des regulären RUC-Index mit abweichender Cache-Behandlung für den veränderlichen Beleg. Produktionsnachweis ausstehend.

## MID v0.9.85.506 · Fast-Lane-Vertrauensprüfung im Worker

- Basis c710c691a5b56ef79c26325d1b167c0af073d550. Der produktive .505-Worker meldet für den vorhandenen signierten Fast-Snapshot trusted=false. Die Diagnose unterscheidet Dokument-, Schlüssel- und Verifikationsfehler. Produktionsnachweis ausstehend.

## MID v0.9.85.505 · Fast-Lane-Workerabruf

- Die Veröffentlichung des .504-Fast-Snapshots auf Pages ist in Actions 45022455410 protokolliert. Der produktive Worker übernahm den Lauf bei der ersten Prüfung nicht. Lokal reproduzierter Manifest-Abruf oberhalb von 3,2 s. Der überarbeitete Abruf behält Größen-, Signatur- und Frischegrenzen. Produktionsabnahme steht aus.

## MID v0.9.85.504 · Native Open-Meteo-Phasenzellen

- Nachweis der neuen API-ID mit tatsächlichen Viertelstundenwerten für Bonn. Regressionen prüfen Reihenfolge, Zellherkunft, Feldzeit und Requestbudget. Basis: 44edbf5365763f98d68c2814c038d222728859d7. Initialer Prüfcommit: 2d55d2102813f0ad24fefe03840c01a75fbb3ce0. Fünf gezielte Radar-/Phasentests und 134 Fast-Tests lokal bestanden. Bonn-Produktionsprobe nach Stable-Promotion.

## MID v0.9.85.503 · RUC-Pages-Deployment des eigenen Jobs erkennen

- Recovery des geprüften .502-Installationsstands 390421d54f6d0482e2007a488cb38ad4c68aef04 auf Basis von Stable c6e5aa75d18b810b066f685f30ff6b0b35e030df.
- GitHub Actions 44995889909 belegt die Kollision zwischen Fast-Datenerhalt und dem automatisch erzeugten Pages-Deployment-Eintrag. Regressionen sichern Installer, Fast- und Vollpublisher sowie die Ablehnung fremder Jobs ab.
- Produktivabnahme folgt nach Stable-Promotion.

## MID v0.9.85.502 · 2026-11-22 · RUC-Fast-Lane: volle Deploymentliste zulassen

- Basis c6e5aa75d18b810b066f685f30ff6b0b35e030df. Beleg für den Fehler: GitHub Actions 44993474635.
- Der Resolver hat 24 Tests bestanden und das aktuelle Pages-Artefakt 14727993173 live identifiziert. Produktivabnahme nach Stable-Promotion.

## MID v0.9.85.502 · RUC Fast Pages-Deploymenthistorie

- Basis `c6e5aa75d18b810b066f685f30ff6b0b35e030df`, Fehlernachweis Actions `44993474635`.
- Resolver akzeptiert die vollständige erste Seite mit 30 Einträgen. Ohne nachgewiesenes erfolgreiches Deployment bleibt die Veröffentlichung gesperrt. 24 Resolver-Tests bestanden. Der Live-Readback identifizierte das Stable-Artefakt `14727993173`.

## MID v0.9.85.501 · 2026-11-21 · Kostenfreie RUC-Fast-Lane: GitHub-signierter Originaldatenbeleg

- Source-Basis main=mid-stable=9756419d5af4933e9ff023aed568e42de500e97b, Version 0.9.85.500; ref-freier Originalcode 1b791cbd4f46e6fb95109fda8b6081cf3da65325 (14 geänderte Pfade, Parent identisch mit Stable).
- Github OIDC SHA-audience issuer JWKS, protected workflow/ref/repo/run/run-attempt, HTTPS-Readback und native Chunk-Prüfungen ohne R2; bestehende Pages-Rollback-Gates bleiben.
- Neues Versionspaket und Verträge/Versionsspiegel nach vorhandener Sync-Semantik. Kein Source-PR, keine CI, keine Build-, DWD-Original-, Worker-/Pages- oder iOS-Abnahme dieses Version-HEADs.
- Basis 9756419d → OIDC 1b791cbd → Version 8e984426 → geprüfter Source-PR-Stand f8fa9f2130031369481fe3640707e3bb00e0ca00 (signierter Pages-Beleg vor optionalem R2-Altpfad).
- Exakte Freigabe ausschließlich über den bestehenden MID Source-PR-Gate, Bot-Merge, ZIP, install-mid.yml, Worker/Pages und mid-stable; für den Betriebsabschluss von #541 stehen zwei verschiedene DWD-Fast-E2E-Runs noch aus.

## MID v0.9.85.501 · 2026-11-21 · GitHub-OIDC-Fast-Provenienz ohne R2 (Source-Kandidat)

Basis `9756419d` → OIDC `1b791cbd` → Version `8e984426` → geprüfter Source-PR-Stand `f8fa9f2130031369481fe3640707e3bb00e0ca00` (signierter Pages-Beleg vor optionalem R2-Altpfad).

- Basis v0.9.85.500, `main=mid-stable=9756419d5af4933e9ff023aed568e42de500e97b`; Originalcommithandoff `1b791cbd4f46e6fb95109fda8b6081cf3da65325` (ein Commit voraus, 14 Pfade, keine veröffentlichten Writes).
- Original RUC-Preprocessing-Workflowpaare, GitHub-OIDC-SHA/JWKS-Nachweise, Pages-Preserve/Readback, native Worker-Spiegel und fachspezifische Tests aus diesem Kandidaten übernommen; frühere #946-Sourceänderungen sind bereits ab v0.9.85.498 enthalten und werden nicht erneut dupliziert.
- Versionsspiegel/Lock/Service Worker/iOS/Vertragsregister und Nutzer-/Technik-Changelog für v0.9.85.501 vorbereitet. Keine R2-Aktivierung, keine Paid-Fallbacks, keine Ruleset-/Review-/Secret-Änderung.
- Reviewer-, CI-, Source-Core/Heavy, echte DWD-GRIB2, signierte OIDC-Token, Worker-/Pages-Live- und MID-Fusion-E2E-Nachweise sowie erfolgreicher ZIP/Installer/Stable-Release sind weiterhin ausdrücklich offen. Kein Release oder Nullkosten-Echtbetriebsnachweis wird behauptet.

## MID v0.9.85.500 · 2026-11-21 · Bedarfsgesteuerte Einstellungen und zugängliche Dashboard-Reihenfolge

- Ausgangspunkt: veröffentlichte v0.9.85.499, main=mid-stable 43759c68d001e5c8e6409f6ef2916a6610bbbad4.
- Originale QA-Spezial-Drafts: #959 HEAD deee1e570b90b1a31d87039d3a2337187dfc9e81 und #963 HEAD f5ec03a6f39207b9887f3e645cfe2a08d78d0f7c.
- SettingsManager ist zwischen früherer #959-Basis und .499 Stable byte-identisch; ausschließlich das geprüfte 301-Zeichen-Settings-Hunk wurde in den neueren App-Blob eingetragen; .499 Spatial-Cache-Hinweis unverändert erhalten.
- DashboardModuleSettings.tsx und zugehörige Regressionen auf der jeweils unveränderten Stable-Basis, ohne App-/RUC-/Worker-Fachlogikänderungen.
- Vor einer tatsächlichen Veröffentlichung sind Review, vollständiger aktueller Source-PR-Gate, Core/Heavy, Browser/iOS-Build, Installer, Worker/Pages (soweit betroffen) und Stable-Promotion weiterhin nachzuweisen.

## MID v0.9.85.499 · 2026-11-20 · Ortsrichtiger Cache, Ensemble-Geometrie und WMS-Kartenschutz

- Stable-Basis 1592963e12688af4b2f8c74f933033235849dcb7 / v0.9.85.498.
- Verifizierte Originalheads: #953 62f3c7554daeb1fe3b823353fc9e93b835a24c15, #957 a4d558a5e729dceb2308c4d0f483a44e418ca67e, #955 cbb159525f6ae0edd8994437a49f17a396fbb07d, #958 bad89812662a45487638604e3b46e9345c733332.
- Quellcode allein ist noch kein erfolgreicher Build, kein Release und keine produktive RUC-Datenfrische-Freigabe.

## MID v0.9.85.499 · 20.11.2026 · Leit-Integrationskandidat (Source, noch kein Release)

- Verifizierter Stable-Ausgangspunkt `1592963e12688af4b2f8c74f933033235849dcb7` / v0.9.85.498, vier geprüfte Originalquellen #953, #957, #955 und #958.
- Originalblob-konsistente Quellintegration; Worker-Bundles nach genau einer WMS-Originalhunk-Übernahme aus aktuell veröffentlichter RUC-Fast-Lane erzeugt; Version/Lockfile/Verträge/Web-/iOS-Mirrors synchronisiert.
- Erst die vollständigen Source-, Build-, Regression-, Review-, Installer-, Worker-/Pages- und Stable-Nachweise dürfen einen tatsächlichen Release bestätigen. Dieser Kandidaten-Commit behauptet keinen dieser Erfolge.

## MID v0.9.85.498 · 2026-11-20 · DWD-RUC 0–6h-Fast-Lane – geprüfte unabhängige Veröffentlichung und Punkt-Consumer

- Quellbasis main=mid-stable v0.9.85.497 @ 9fd872a789f4b158bc691d085589616c2c04f776.
- Die getrennte, ref-freie Ausgangsvorlage 089cb6a34d3837620d5a3ecd5ad1b93a61730e7e integriert RUC-#946-Code und den SHA-/NoData-sicheren Fast-Worker-Adapter.
- Original-DWD-Test 19.11. 21Z: 188/188 GRIB-Dateien ecCodes-Dekodierung, 542040 native Punkte, sieben stündliche/73 fünfminütige/25 fünfzehnminütige Termine, SHA-gebundener Pages-Punkt-Readback offline.
- Ref-freier Versionskandidat: KEIN produzierter Release, KEIN echter Pages-/Worker-Deploy oder produktiver Fast-Schalter, keine aktuelle Live-Frischebehauptung.
- Vor realem Release: vorhandener Source-Gate/Review, signierter Merge via MID-Bot, Installer, betroffene Worker-/Pages-Prüfungen, Stable-Promotion und unabhängiger Manifest-Digest-Transport zum Worker.

## MID v0.9.85.498 · 2026-11-20 · DWD ICON-D2-RUC eigenständige 0–6h-Fast-Lane (Source-Kandidat, kein Release)

- Geprüfte Ausgangsbasis: Stable .497 = `9fd872a789f4b158bc691d085589616c2c04f776`, fünf aktive Rulesets. Verifizierter ref-freier 0–6h-Quellstand `089cb6a34d3837620d5a3ecd5ad1b93a61730e7e`, parent exakt Stable.
- Release-Version und gemeinsame Mirror-Pfade werden für .498 synchronisiert; neue Node-Worker-Fast-Regression in bestehenden Baseline-/Pflichtregressionen registriert. Keine alten Komponenten vollständig überschrieben.
- Reale Original-GRIB-Daten/Offline-Producer vom 19.11. 21Z mit 188 dekodierten Einzeldateien, 7/73/25 nativen Terminen und SHA-gesiegelten Pages-Chunks auf #946 dokumentiert. Kein Vergleich mit einem angeblich aktuell frischen EPS20-Lauf und keine fiktiven Ensemble-Werte.
- Aktueller Worker-Fast-Pfad bleibt bis zum authentisierten externen Digest-Transport deaktiviert; #955 verändert Worker-Bundles parallel und ist **nicht** ohne generierten Shard-Rebuild integrierbar. #947 ist ausschließlich Restore-only-Source-Optimierung, keine Fast-Freigabe.
- Status: ref-frei; neue Vitest-/Core-/Heavy-/Browser-/Review-/Source-/ZIP-/Installer-/Worker-/Pages-/Stable-Ergebnisse noch nicht ausgeführt. Release erst über vorhandenen MID-Releasebot und alle wirklich anwendbaren Prüfungen.

- Der zusätzlich vorbereitete geschützte Fast-Publisher→Worker-Digest-Transport speichert nach positivem Pages-Readback einen unabhängigen SHA-/Run-Beleg im bereits vorhandenen RUC-R2-Bucket; der Worker kann entweder den von einem geschützten Publisher gesicherten R2-Beleg oder eine ausdrücklich administrativ gesetzte SHA-Bindung verwenden; niemals den öffentlichen Pages-Manifest-SHA als eigenen Vertrauensanker. Bei Schreib-/Readback-Fehlern greift der Pages-Rollback. Details und zehn Worker-/zwei Receipt-Tests in `docs/implementation/MID_RUC_FAST_TRUST_RELAY_2026_11_20.md`. Diese neue Schicht ist noch **ref-frei und nicht produktiv geprüft**.

## MID v0.9.85.497 · 2026-11-19 · Responsive Lade- und Ensemble-Anzeigen mit Tageslicht-Kontrast

- Ausgangs-Stable v0.9.85.496 SHA 256aabe286f7daa00dc0e320815dd8dacb7b4706; #948 QA-HEAD 5aa3a2cf768311fbd71977365b1bc92bcfc3baf7.
- Exakte Spezialblobs aus #934 (11) und #942 (2), korrigierter exportfähiger SVG-Nachtband-Fallback ohne Testaufweichung.
- Neue Source-/Core-/Heavy-/Review-/Browser-/iOS-/ZIP-/Installer-/Worker-/Pages-/Stable-Gates auf finalem Release-Head weiterhin notwendig.
- RUC #541/#946 und Release-Gate #947 ausdrücklich nicht enthalten; Pilot-Scanner-Befunde separat prüfen.

## MID v0.9.85.497 · 2026-11-19 · Responsive Ladehinweise, Ensemble-Reflow und 7-Tage-Tageslichtkontrast

- Kanonischer Ausgangsstand v0.9.85.496, SHA `256aabe286f7daa00dc0e320815dd8dacb7b4706`; fünf aktive GitHub-Rulesets, drei primäre Versionsspiegel identisch. QA-Intake #948 HEAD `5aa3a2cf768311fbd71977365b1bc92bcfc3baf7`.
- Spezial-Provenienz: #934 HEAD `f977cf30077a84791a4c212df93466199f295fd4` elf Original-Git-Blobs; #942 HEAD `4b274322383b580e8794482bb255698230c5e199` zwei Original-Git-Blobs. Der Widget-SVG-Export behält explizite Paint-Fallbacks; keine Regression absichtlich gelockert.
- Historisches Changelog byteidentisch bewahrt, release-spezifische Versionsspiegel synchronisiert. Kein RUC-Fast-Pages-Transfer (#541/#946), keine Source-Gate-Aufweichung (#947), keine Radar-/Karten-/Settings-Aufnahme (#929/#937/#920). Diese parallelen QA-Owner bleiben unabhängig.
- Draft-Checks #44477061382: gezielte Regressionen SUCCESS und Vitest/Coverage SUCCESS; P1-Scanner-Pilot meldete dennoch `PILOT_FINDINGS_OR_FAILURE` und braucht fachliche Triage. Source-/Review-/Heavy-/Browser-/iOS-/Installer-/Worker-/Pages-/Stable-Nachweise auf diesem Version-HEAD stehen aus.

## MID v0.9.85.496 · 2026-11-18 · Automatische PR-Eingangsprüfung, belegte Stationswerte und sichere RUC-Wiederherstellung

- Original Stable v0.9.85.495 SHA 8382ff3461ae21a385636e8261104b99bb8fccd0. Exakt 16 ausgewählte Original-Git-Blobs: #941 HEAD 710d3b7e06fb6dac860e313ea79164b4504a078a (7), #940 HEAD 4e568721389eb260f90c5ff1a3a78fcf75947070 (7), #939 HEAD 025595b1d0b70fb880005fb6eb435ca0fa2fdb2e (2).
- Zwei workflow YAML-Mirrors identisch, unprivilegierte pull_request-/Stable-only-Prüfung. Vier Original-weather.ts-Fragmente bleiben gegenüber generierter Datei bytegleich. RUC-Restore-Originalbasisblob von Stable .494 bis .495 unverändert.
- QA-Vortests der Original-Drafts: #941 Run 44411135343 (458 passed/3 skipped), #940 Run 44397398591 SUCCESS, #939 Run 44392686616 SUCCESS. Kein kombinierter Source-/Review-/Core-/Heavy-/Installer-/Worker-/Pages-/Stable-Nachweis.
- Nach erfolgreicher Promotion ist ein neues echtes PR-Ereignis mit aktiviertem Cleaner-intake-Job zu prüfen; erfolgreiches stable_ready mit intake=SKIPPED ist keine Abnahme.

## MID v0.9.85.496 · 2026-11-18 · PR-Cleaner, Stationsprovenienz und RUC-Restore

- Ausgangs-Stable v0.9.85.495 auf 8382ff3461ae21a385636e8261104b99bb8fccd0; fünf aktive Branch-Rulesets. Alle Original-Git-Blobs aus drei parallel geprüften QA-Drafts auf unverändertem Stable geprüft.
- Selektive 16 Dateien: Cleaner #941 (HEAD 710d3b7e06fb6dac860e313ea79164b4504a078a, sieben Dateien), Stationsprovenienz #940 (HEAD 4e568721389eb260f90c5ff1a3a78fcf75947070, sieben Dateien), RUC-Restore #939 (HEAD 025595b1d0b70fb880005fb6eb435ca0fa2fdb2e, zwei Dateien). Ursprüngliche Draft-Branches unverändert; #939-Basisblobs .494 und .495 identisch.
- Unprivilegierter GitHub-pull_request-Intake mit ausschließlicher Stable-Checkout-Ausführung und read-only SHA-/Blob-/Peer-Vergleichen; keinerlei Schließ-, Merge- oder Freigabeberechtigung. Ein grünes stable_ready ohne ausgeführten intake ist kein Cleaner-PASS.
- Stationsdaten: originale UTC-Messzeit und Missing/Null getrennt, neue Quellenhelper und vollständige unveränderte 4-Fragment-Aggregation von src/weather.ts. RUC: doppelte oder nichtkanonische Restore-Manifest-Schlüssel vor jedem parallelen Download/Write ausschließen, Originalwerte unverändert.
- Vorqualifizierte Einzel-CI: #941 44411135343 (458 passed, 3 skipped), #940 44397398591 SUCCESS, #939 44392686616 SUCCESS. Vollständige kombinierte Source-/Review-/Core-/Heavy-/ZIP-/Installer-/Worker-/Pages-/Stable-Gates bleiben auf diesem HEAD separat erforderlich, ebenso nach Stable-Promotion ein tatsächlicher neuer PR-Event mit intake-Job SUCCESS. Dokumentation erteilt keine Freigabe.

## MID v0.9.85.495 · 2026-11-18 · Ensemble- und Stations-Niederschlagsdaten ohne falsche Nullwerte

- Ausgangs-Stable v0.9.85.494 auf eee0bb0ac351115f5e85b7625825cc8d1376594f. Exakte ursprüngliche Git-Produkt- und Testblobs aus QA-Draft #919 (HEAD d3a0f9b6cb8f893d01dccf56bb30a0f0708493d6) sowie #936 (HEAD e802d2aae99c661d48d27a179d74446082a74439), auf aktuellem Stable konfliktfrei. Isolierte Vor-CI: #44272385899 (919) und #44386911744 (936), jeweils SUCCESS, nicht als kombiniertes Gate werten.
- Native Ensemble-Tagesfolgen müssen eindeutig, endlich, nichtnegativ und tatsächlich vollständig akkumuliert sein. Echte extreme Niederschläge und valide Nullwerte bleiben erhalten; künstliche Best-Match-PoP oder amtliche Warnstatus werden nicht daraus abgeleitet. Die sourceQuality-Änderung betrifft Stationsrelevanz und negative Beobachtungsakkumulation, nicht RUC/EPS-GRIB.
- Zusätzlicher Qualitätsguard aus dem historischen PR #925: kein neuer Timer, Netzwerkrequest, Listener, React-State-Owner oder localStorage in SelectedPlaceBar; bestehender gerenderter Status-Test bleibt zusätzlich erhalten.
- Vollständiges Source-PR-Gate, unabhängige Core-/Heavy-Matrix, relevante Review-/Browser-/iOS- und Installer-/Pages-/Worker-/Stable-Gates sind auf dem finalen kombinierten HEAD gesondert zu qualifizieren. Diese Release-Notiz ist keine Freigabe.

## MID v0.9.85.495 · 2026-11-18 · Vollständige Ensemble-Niederschläge und Stationsdaten-Provenienz

Ausgangsbasis: erfolgreich veröffentlichtes MID v0.9.85.494, `eee0bb0ac351115f5e85b7625825cc8d1376594f` ([Installer #44387133357](https://github.com/MeteoMartini/MID/actions/runs/44387133357)). SHA-verifizierte, auf dieser Basis konfliktfreie Original-Produkt-/Testblobs aus QA-Drafts #919 (HEAD `d3a0f9b6cb8f893d01dccf56bb30a0f0708493d6`) und #936 (HEAD `e802d2aae99c661d48d27a179d74446082a74439`). Isolierte frühere QA: [#44272385899](https://github.com/MeteoMartini/MID/actions/runs/44272385899) und [#44386911744](https://github.com/MeteoMartini/MID/actions/runs/44386911744) SUCCESS, ausdrücklich keine Abnahme dieses kombinierten HEAD.

Fachlogik: kumulierte Ensemble-Mitgliedsniederschläge ausschließlich aus lückenlosen, eindeutigen und als vollständig gekennzeichneten Quelltagen; NoData niemals 0, echte 0 und Extreme erhalten, 23-/25-h-Lokaltage separat abgesichert. Stationsbeobachtungen mit NaN-Alter/-Distanz/-Höhendifferenz werden nicht als räumlich und zeitlich exakte Anker zugelassen. Negative Quell-Niederschlagswerte bleiben Missing. Der historische Seiteneffekt-Testguard der SelectedPlaceBar aus #925 wird ergänzend zu den tatsächlich gerenderten Status-Assertions wiederhergestellt.

Nicht Bestandteil: laufendes RUC-Problem #541, Forecast-Cache-Provenienz #935, amtliche Warnungen, Worker-Netzwerklogik, produktive Release-Governance. Der endgültige Source-PR benötigt die neue kombinierte Core-/Heavy-/Browser-/iOS-/Review-Abnahme und den unveränderten SHA-gebundenen Releasepfad; dieser Absatz behauptet keine neue Veröffentlichung.

## MID v0.9.85.494 · 2026-11-18 · Lesbare Ortsnamen und zugängliche Wetterinfos

Basis: MID v0.9.85.492, `040402cf8ecd40c10a3fe3389d15a1c4f96c2826` nach erfolgreicher Stable-Promotion [Installer #44362133124](https://github.com/MeteoMartini/MID/actions/runs/44362133124). Git-Blob-identische UI-Quellen aus #925 (HEAD `1e67e76ec0bf54204968c477ba64a3282a0158fc`) und #927 (HEAD `aaf69ac3ee5d7042d5520292ec57a2495f5f6de7`) wurden ursprünglich in #933 HEAD `450a01aaf7bb34659fe3dc0d8c58f4604f3824d4`, Reviewkorrekturen bis `ad3c59dabb3c5aa001aaab3dc52810a944d7914d`, qualifiziert. Getrennte frühere Draft-CI: #925 [44304449418](https://github.com/MeteoMartini/MID/actions/runs/44304449418), #927 [44336876164](https://github.com/MeteoMartini/MID/actions/runs/44336876164), #933 [Source #44360390192](https://github.com/MeteoMartini/MID/actions/runs/44360390192) und [Vitest #44360390008](https://github.com/MeteoMartini/MID/actions/runs/44360390008). Die isolierte, echte Chromium-React-Fixture aus #927 umfasst acht Viewport/Themen-Kontexte, ist aber kein nativer iOS-/VoiceOver-Vollappnachweis.

Die `.494`-Version wurde auf aktueller `.492`-Stable-Quelle mit erhaltener `.492`-Historie und unveränderten originalen UI-/QA-Git-Blobs zusammengeführt. Der ursprüngliche #933-HEAD ist als Eltern-Commit gesichert. Die neuen Source-/Review-/Core-/Heavy-/Installer-/Worker-/Pages-/Stable-Gates sind auf dem **neuen** integrierten PR-HEAD erneut vollständig erforderlich; frühere .491-Source-Gates qualifizieren diesen Merge-Tree nicht. Zwei zuvor offene Cubic-P3-Reviewhinweise (SHA-/CI-Nachweis; source-text-only ARIA-Test) müssen auf aktuellem HEAD in GitHub nachvollziehbar triagiert werden. Kein Release oder neuer Worker-Rollout durch dieses Changelog.

## MID v0.9.85.492 · 2026-11-18 · Frischeprüfung für RUC-Niederschlagsdaten

Basis: MID v0.9.85.491, `3f9c5e24dc55fa5154732a1ba73961ba76c29788`. Drei unveränderte Originalblobs aus #541, QA-HEAD `70cc07b881dd18e780e0c4e5d08c5759fbe60305`. Vorgesehen für das vollständige MID Source-Gate und den regulären Release-Train. Fast-Lane und RUC-Veröffentlichungsvorgaben bleiben unverändert.

## MID v0.9.85.491 · 2026-11-18 · Ensemble-Skalierung, Kartenlegende und vollständige Wochenwerte

Basis: MID v0.9.85.490, `42c188f44606f511826d2b6665b764c36b23412c`. Zwölf Originalblobs aus #913 (`f99b5e5ebc31fdaa923a6919d36de172ffbd5e4d`), #916 (`e5d4702ca88979c35e213ec2b6622de95cd13e2b`), #917 (`c9a7247a9426fe877616bb02ddd467af05205f48`) wurden mit Stable abgeglichen.

## MID v0.9.85.490 · 2026-11-18 · Touch-Sortierung und Wetterzwilling-Messlücken

Basis: MID v0.9.85.489, `5fe79b03852a7464b4a510813920c1965d8ee0d0`. Quell- und Testdateien aus #900 (`d44d8dddbb63f4f31136dd518895ed51a27c0b61`) und #907 (`ca7d3ce048d48801879c14fbfc1ab874a6f64c7f`) wurden mit Stable abgeglichen und blob-identisch übernommen. Die kombinierte Abnahme erfolgt über den Release-Train.

## MID v0.9.85.489 · 2026-11-17 · Archiv-Vorlauf und Changelog-Integrität

- Ausgangs-Stable main=mid-stable=9fe4dfbcdfd5a1f8fec55efa868e22110a612953 / v0.9.85.488, fünf unveränderte aktive Rulesets.
- Audit #899 original HEAD 115012fce035b4d7dfc6eb937654bcda93ce8fb5: sechs SHA-identische Dateien, Einzel-CI 44135776780 completed/success; Validierung ISO-Zeit/Offset, Zielmittag und DST-23-/25h-Tage ohne Kalender-Normalisierung.
- Leitwork-Karten-Quell-Draft #868 original HEAD dd9a9cc6eaca641785b095bf79862a4b1ba051cd: nur drei SHA-identische, disjunkte Changelog-Korrekturblobs, nicht die 213 unfreigegebenen Karten-/CSS-/GPU-Pfade.
- Historische CHANGELOG.md und public/CHANGELOG.md Git-Originalbytes 1:1 erhalten, ausschließlich .489-Abschnitt vorangestellt; idempotentes sync-version geschützt durch neuen Test.
- GitHub Releases/Tags weiterhin extern separater Issue #901; keine neuen Rechte, Worker-Pipelines, ZIP- oder Release-Workflowänderungen; #839/#740 in Security-Spezialarbeit. Vollständige Source-/Review-/Core-/Heavy-/Installer-/Pages-/Worker-/Stable-Gates auf finalem SHA erforderlich.

- Security-Only-Fix #903: genau zwei Git-Commits nach LC-Draft c094a971 (34560bd7 Dependency-Alias/Lockfile, 771b6a5a bestehende Pflichtregression); npm SHA512-gepinnter, signaturgeprüfter Scoped-Fork @ryotsu/picomatch@4.0.7-a, 42 bounded CVE-2026-112366-Testfälle. Isolierte Node22/npm10 npm ci, audit:all (0 HIGH/CRITICAL), audit:dependencies, npm audit signatures sowie Vite8/React19-Smoke bestanden. Kein echter MID Source-/Installer-/Stable-Beleg; kein automatischer Security-/Release-Bypass. #839/#740 kein pauschaler Blocker.

## MID v0.9.85.488 · 2026-11-17 · Wetterzwilling-Messwerte und mobile Navigation

- Verifizierte Ausgangsbasis main=mid-stable=ee70a92ae6ed83d3fa46445f4941e3db8b8675d4 (v0.9.85.487), fünf aktive Rulesets.
- Wetterzwilling-Originalquellen #897 HEAD e5830085739252d2bc7e4a40b88d2abe39e883df: fünf Git-Blobs unverändert übernommen; Einzel-Vitest und gezielte Regressionen #44114471352 completed/success.
- Design-Originalquellen #893 HEAD c25c205844c29d1fb1bb2074be660332de2db10a: vier Git-Blobs unverändert übernommen; bestehende geänderte Quellpfade seit v0.9.85.486 identisch, Einzel-Vitest und gezielte Regressionen #44102613813 completed/success.
- Source-Integration erst durch kombinierten SHA-/CI-Readback zu validieren; kein Produktiv-Release, bevor Source-Gate, kontrollierter Merge, ZIP, Installer, Worker/Pages und Stable-Promotion nachgewiesen sind. #839/#740 bleiben getrennt.

## MID v0.9.85.487 · 2026-11-17 · Wetterzwilling und Modellfrische

- Basis: Stable `a78465b655d25cafc9ecc0390080694cb7aca957`. Auditkorrekturen aus #884, #885, #886 und #890, geprüft in #868 auf `dd9a9cc6eaca641785b095bf79862a4b1ba051cd`. Veröffentlichung über Source-PR-Gate, Release-Bot, Installer und Stable-Promotion.

## MID v0.9.85.487 · Audit-Teilrelease

Basis: Stable `a78465b655d25cafc9ecc0390080694cb7aca957`. Auditkorrekturen aus #884, #885, #886 und #890, geprüft in #868 auf `dd9a9cc6eaca641785b095bf79862a4b1ba051cd`. Veröffentlichung über Source-PR-Gate, Release-Bot, Installer und Stable-Promotion.

## MID v0.9.85.486 · 2026-11-16 · Karten-Home-End und 14-Tage-Responsive-QA

- Additional QA source: #846 HEAD e70b5aa36a1832aba6a1c081add4f839c629dc5a, exactly two original Git blobs; MapTimelineControls + associated unit file already identical with #842 and therefore not imported again. Deferred-ACK Home/End is tested in real React/Chromium by mandatory map heavy regression; no skip or timeout dilution.
- Stable-Source ccd1c0f60d67925aa01dd8d946b490fde4142709 (v0.9.85.485); n=11 selektive (9 Produkt-/QA + 2 echte React-Browser-QA), SHA-identische Dateiübernahmen aus #842 HEAD 3d9a1bb489bb8bc0b7d15699957b6289398dfd07 (2) und #844 HEAD 7d7422ab868dc0cda3094f24b97ad21e7a8f88f7 (7), disjunkte Pfade.
- Vorherige Draft-Gates: #842 Vitest #43862446558 SUCCESS; #844 Vitest #43865229772 SUCCESS mit 32 Chromium-Fixtures. Kein PASS des neuen kombinierten Heads ohne eigene Gates.
- Die am .485-Source-Gate einmal beobachtete 1440px-Index-Race (select 0→1) ist NICHT durch diesen Home-/End-Fix allein als behoben nachgewiesen; Map-Heavy-Gates vollständig wiederholen und Fehler separat triagieren.
- Keine Änderung an WMO/DWD-Warnungen, meteorologischen Quellen, Modelllauf, Akkumulation, Missing-Data-Semantik oder Worker-Laufzeitlogik. Issue #740/#839 bleibt beim Sicherheits-Spezialchat.
- Freigabe nur nach full Source-PR-Gate → kontrolliertem SHA-Merge → serverseitigem ZIP → install-mid.yml → Worker/Pages → Stable. Kein Vorziehen von übersprungenen Checks.

## MID v0.9.85.485 · 2026-11-16 · 14-Tage-Lesbarkeit und CSS-Eigentümerprüfung

- Quellbasis mid-stable/main 8f4c950c3d0311f33ed3f9b89d0101d6cd556113 / v0.9.85.484; Spezial-Draft #840 head dd90d5b64f6aeb4ac0f517bc0aa64329e26ee722 (4 Dateien), #841 head d327e6154dc26d696c74379f6dec994ccf57631b (8 Dateien), QA-Intake #843 head 3418396a29e7b8c5682aeef6addfa1ab61c9cf55.
- Alle zwölf Git-Blobs unverändert übernommen; vorherige Stable-Quellblobs identisch oder jeweilige Datei neu. Unabhängiger kombinierter Vitest/Regression Pilot #43862957994 SUCCESS (volle Source/Core/Heavy/Installer/Worker/Pages-Gates separat erforderlich).
- 14-Tage-Regressionsmatrix: CSS-Textfluss, CSS-Kaskade/Quellfingerprint und reale React/Chromium-Viewport-Checks aus Spezial-Draft; native iOS-/WebKit-/VoiceOver-/Dynamic-Type-Abnahme nicht vorgetäuscht.
- Kein CSS-Lazy-Split und keine neuen Wetter-/WMO-/DWD-/NoData-/Warnungsänderungen. #740 Native-Review-/ZIP-Cutover ausschließlich in Spezial-Chat Release Konzept 1.4, dort weiterhin offen. Keine neuen Anbieter/Abos.

## MID v0.9.85.485 · 2026-11-16 · LC 1.9 14-Tage-Wettertexte / CSS-Ownership (SOURCE-KANDIDAT, NO RELEASE)

- Source of truth am Start `main=mid-stable=8f4c950c3d0311f33ed3f9b89d0101d6cd556113` / v0.9.85.484; fünf Rulesets aktiv. PR #843 erhält exakt 4 originale Git-Blobs aus QA-Draft #840 head dd90d5b64f6aeb4ac0f517bc0aa64329e26ee722 und 8 aus Design-Draft #841 head d327e6154dc26d696c74379f6dec994ccf57631b; Quellpfade gegenüber altem Stable entweder unverändert oder neu. Integrationstree 4b9c4d9d6d669989e4dbd4fbffd0b237eef191ad, QA-HEAD 3418396a29e7b8c5682aeef6addfa1ab61c9cf55.
- QA-HEAD-Draft-Pilot GitHub Run 43862957994 completed/success (gezielte Regressionen und Vitest/Coverage); keine vollständigen Source-/Heavy-/Release-Gates. Versionsspiegel werden für .485 vorbereitet, ein neuer Source-HEAD benötigt unabhängige vollständige CI und SHA-gebundene Reviewprüfung.
- Fachlich: 14-Tage-Wetterbeschreibung ohne ellipsis, lesbarere Metadaten und 390px-Header-Layout; CSS-Cross-Owner-Guard ist eine Lesesicherung, kein CSS-Split. Originaltext, Wetterwerte, NoData, WMO-/DWD-Warnsemantik, RUC und iOS-native Implementierung unverändert. Browsermatrix aus Spezial-Draft (24 Chromium-Fälle) ist keine physische iOS-/VoiceOver-/WebKit-Abnahme. 200%-Text-Stress bleibt separat zu prüfen.
- Keine doppelte Übernahme der in .484 integrierten Umfeld-/Radar-/Lüftungs-/Offline-Hilfsdateien. Sicherheits-Issue #740 verbleibt im Spezialchat; vorhandene GitHub-Protection-/Review-/Installer-Gates dürfen nicht abgeschwächt oder übergangen werden. Kein Release, bis Source-Gate, SHA-Bot, ZIP, Installer, Worker, Pages und Stable nachweislich erfolgreich sind.

## MID v0.9.85.484 · 2026-11-15 · Karten-Zeitqualität, Umfeldwetter und sichere Codeprüfung

- Quell-SHAs PR #825 11a2c028c5a966094b7d15711b7c65bca4ffe58a; #824 f82c01b0a4fb7a23a1ea9c681ebfcf0b62381c3a; #826 b741bf461c0e439611f3254b3544d43fb3ea5e57; #827 92fefc860d0caf64fc23fbe377dbc9a6bc334a0d; Main/Stable c9fadfcd0969e949a92f414b321627dd3d4fb0cc.
- 33 SHA-identische Source-/QA-Diff-Pfade und sämtliche Versionsspiegel 0.9.85.484, kein externes AI/IR10.8-Raster.
- Vollständige Source-/Core-/Heavy-/Installer-/Worker-/Pages- und Security-Gates erst auf finale Kombination anwenden; kein automatisches PASS.
- PR #830 SHA 98387916d0dd3a2e93ac01d0a424c560fa603dc4: 4 disjunkte MapLibre-Layer-/QA-/Dokumentationsdateien, keine gemessene Laufzeitersparnis, kein eigener .485-Build.
- Issue #829: bestandswahrender API-Quotencircuit je exakter Origin, Pflicht-HTTP-429/NoData bleibt BLOCKED und nicht als Schema-PASS klassifiziert.
- LC 1.7: #832 @ aa727db59e18020068edfe762d6491eaeae3bd82 selektiv mit #828 zusammengeführt; identische CloudScheduler/TemperaturDisplay-Git-Blobs nicht dupliziert, 828-aria-valuetext gezielt erhalten; vollständiger Viertelstunden-Cloud/SigWx-Originaldatensatz nicht freigegeben.
- LC 1.7: fünf langlebige CSS-CDP-/Browser-/Unit-/Doku-Git-Blobs #831 @ bc9d356e0d3806a59f3d113fce75ba98cd4f85ba importiert, temporäre #831 unit-coverage-Workflowspiegel ausdrücklich ausgeschlossen; QA-Erfolge des Herkunftsbranches übertragen sich nicht auf kombinierten Commit.
- LC 1.7 QA-Nachtrag: #832 HEAD 9731f02c44367764093f4485f2cbcd1a54e2c72c; SHA-gebundene Radar-URL/Art/Zeit-Identität und synchrone Cloud-Zeit-/Ort-Identität. Zwei Python-IR10.8-Offline-/Stage-Tools sowie erweiterte IR-Testlauf-Datei bleiben ohne unabhängige Datenqualifikation bewusst im Quell-Draft, nicht in der Releasekombination.
- CSS-Owner QA #826 HEAD 537ae9b697a78dc338155f58b2b642cdf75dff32: kanonisches Manifest strikt relativ zum Skript statt cwd, Missing immer Fehler auch außerhalb CI; gezielter foreign-cwd Vitest. Keine CSS-Löschung, keine CSS-Budget-Schwächung.
- LC 1.7 #832 HEAD 5d045f4b6e587a50efcc5d704ee7798b50bdcdfc: OPERA original source requestKey and 45min/90sec freshness limits; exact source blobs for radar helper and expanded regression; narrow CurrentSurroundings merge preserving aria-valuetext from #833. No IR10.8 staging or spectral model publication.
- LC 1.7 #834 HEAD cc46de12729f2f2d63898c12755c18f75d32ee4e: five lasting original blobs (App.tsx, vite.config.ts, on-demand Vitest, strict ventilation regression and QA document) adopted. Temporary unit-coverage workflow mirrors excluded. Historical source run 43765507092 had a stale eager-JSX string assertion, corrected by the specialist's newer source SHA: exact-head targeted regression, Vitest and TS check SUCCESS. Actual final combined Vite bundle/Browser/Offline E2E remains independently unverified.
- LC1.7 #835 QA-Draft SHA a82440de4ef2e4f88f281c9a6d5f0622ca8993f2: 5 exakte Git-Blobs für kodierte Dot-Segment-URL-Inventar-Fail-Closed (JS/CSS) und bestehende registrierte positive/negative Budgettests. Quelle auf Stable c9fadfcd0969e949a92f414b321627dd3d4fb0cc, 0 Pfadüberschneidungen, Vitest und gezielte Draft-Regressionschecks auf Spezial-HEAD SUCCESS; Integration am neuen kombinierten SHA separat neu prüfen. Keine Änderung an Budgetgrenzen, Browser-/Network-Zahlen oder Wetter-/Worker-Verhalten.
- LC17 #836 latest source HEAD e69b6831ab775e6cb9792b73f232a28ce5f77791, Stable base c9fadfcd0969e949a92f414b321627dd3d4fb0cc: 4 aktuelle originale Git-Blobs, kein Pfadkonflikt; SHA-gebundenes offlineShell-Assetinventar additiv zu scripts/measure-startup-assets-0985482.mjs, formatgetrennte raw/gzip/Brotli- und HTML-Start-vs-Offline-Metriken. Die nachträgliche Quellhärtung verweigert Browser-Preload-/modulepreload-/prefetch-/stylesheet-Mischlinks; zusätzlich synthetischer kompletter Dist-Identitäts-/Mess-Smoketest. Beide gezielten GitHub-Draft-Jobs am exakten Spezial-HEAD SUCCESS. Keine Änderung an Startup-Budgets, der Produktions-Vite-Konfiguration, Meteorologie, Workflows oder Stable. Finaler integrierter SHA und echtes Production-dist/Browsertest stehen aus.
- LC1.7 / DWD-D2 #446: gezielte konservative Python-Evidenzregression für originale +47/+48h CCSDS-Skalenfaktoren und winzige ungleichnullige ecCodes-referenceValue. Der Test reproduziert 1 negative Zelle um -0.001953125 mm im synthetischen 4er-Feld, prüft Originalwerte unverändert, NoData-Preservation und weiterhin productionApproved:false. Keine Änderung an assess_original_packing, Native-Admitter, Rundungstoleranz, D2-Herkunft, Renderer oder Produktionsfreigabe; neues Original-GRIB/Signer/E2E-Gate weiterhin separat rot/unbewiesen.
- MID LC 1.8: Nicht produktionsreife Issue-#740-Review-/ZIP-/Cutover-QA ist bewusst aus dieser .484-Produktfassung herausgenommen und wird ausschließlich im Spezialchat MID Release Konzept 1.3/QA-Draft #839 weiterbearbeitet. Kein #740-Sicherheitsabschluss und keine Änderung der bestehenden produktiven Schutzregeln. Bei jedem Release bleiben kritische Befunde und sämtliche unveränderten Source-/Review-/Installer-/Worker-/Pages-/Stable-Gates verbindlich.

## MID v0.9.85.484 · MID LC 1.6 – vier SHA-verifizierte Spezial-Drafts konsolidiert (SOURCE-KANDIDAT, NO RELEASE)

**LC 1.6 zusätzlicher Trust-Boundary-Pilot:** Beide privilegierten workflow_run-Folgeworkflows erhalten job-level Same-Repo-/Ereignis-/Branch-Filter und behalten ihre bisherige SHA-/Review-/stable-Classifier-/Token-Trennung. Self-Heal prüft vor Retry zusätzlich die tatsächliche Installer-REST-Metadaten-Identität gegen aktuellen main-HEAD und isoliert die Logdateien mit mktemp/umask 077. Vier YAML-Dateien bleiben in zwei exakten Paaren synchron; neue ausführende jq-Positiv-/14-Negativtests. Keine Permission-, ZIP-, Ruleset-, Bot-Transport- oder Gate-Abschwächung und ausdrücklich KEINE Entwarnung für #740 oder die zwei zizmor-High-Signaturen. Technischer Nachweis docs/implementation/MID_LC16_WORKFLOW_RUN_TRUST_HARDENING_2026_11_15.md. Kandidat bleibt Draft.

**Additive MID LC 1.6 QA-Fortsetzung:** #829 rate-limit-aware Live-API-Vertragscheck (gleiche Origin nach bestätigtem 429 nicht erneut belasten, erforderliche Schema-Prüfungen bleiben rot), sowie #830 @ `98387916d0dd3a2e93ac01d0a424c560fa603dc4` (vier disjunkte MapLibre-/QA-Dateien, davon drei unveränderte Code-/Test-Git-Blobs; dokumentarische Integrationsnotiz separat). Der MapLibre-Scheduler fasst synchrone Registrierungen pro Karteninstanz zusammen und entfernt `essential:true` aus optionalen Kameraflügen; keine neue Wetterquelle, Schwellwertänderung, Dateninterpolation oder amtliche Warnungssemantik. Original-Fachprüfungen und alle Source-/Installer-/Worker-/Pages-/Stable-Gates noch unabhängig erforderlich. **Keine reale GPU-/iOS-Leistungsmessung aus den Unit-Drafts ableiten.**

**Quellbasis:** `main=mid-stable=c9fadfcd0969e949a92f414b321627dd3d4fb0cc` / v0.9.85.483; fünf aktive Rulesets. Neue QA-/Source-Kandidatur aus #825 @ `11a2c028c5a966094b7d15711b7c65bca4ffe58a` (12 Karten-/Zeit-/Temperatur-Dateien), #824 @ `f82c01b0a4fb7a23a1ea9c681ebfcf0b62381c3a` (4 Scanner-Evidenzdateien), #826 @ `b741bf461c0e439611f3254b3544d43fb3ea5e57` (6 CSS-Ownership-/Baseline-Dateien) und #827 @ `92fefc860d0caf64fc23fbe377dbc9a6bc334a0d` (11 GitHub-Workflow-/Security-QA-Dateien). Die vier Quell-Diff-Mengen sind disjunkt; exakt die bestehenden Git-Blobs übernommen, danach nur der gemeinsame Versionssatz 0.9.85.484, Nutzer-Changelogs und die technische Integrationsdokumentation. Keine Hauptbranch-, Ruleset- oder Production-Writes aus diesem QA-Schritt.

**Fachlichkeit:** Viertelstunden-Zeitachsen mit tatsächlichem INIT/VALID und Screenreader-Phase; orts-, termin-, koordinaten- und interpolationsgebundene Temperaturdarstellung statt stale Werten; 150-ms-Scrub-Koaleszenz vor Originalfeld-Fetch. WMO-4677-SigWx nie interpolieren; Source-Original, NoData, Warnungsamtlichkeit und RUC-Integrität unverändert. IR10.8-Live-Raster weiterhin NICHT freigegeben; kein AI-Router- oder externer Modell-Dispatch.

**Sicherheit und Audit:** Zizmor-Fundstellen vollständiger read-only Ledger, dessen Unvollständigkeit nicht als PASS gilt; 13 checkout-credential-Persistenzen aus vier Workflowspiegel-Paaren per `persist-credentials:false` beseitigt; zusätzliche CSS-Eigentümer-/Kaskadenprüfung in verpflichtendem Regression-Shard aufgenommen. Die zwei High-`dangerous-triggers` und die unabhängige native Review-Merge-Race-Problematik (#740/#775) sind dadurch nicht automatisch gelöst; Reviewstatus am finalen Integrations-HEAD ausdrücklich prüfen.

**Keine vorweggenommene Freigabe:** CI für **kombinierten** HEAD, npm ci, TS/Build, Version-Mirror-Freeze (19 Pfade), Source-Core 4/4 + Heavy 6/6, wissenschaftliche Checks, DWD-RUC-/Worker-/Pages-Verträge, Browser-/Touch-/WCAG-Audits, aktueller Cubic-/Review-Readback und Source→SHA-Bot→server ZIP→Installer→Worker/Pages→Stable stehen als unabhängig notwendige Gates an. Browserprüfungen sind keine physische iOS-/VoiceOver-Abnahme. Keine Prüfung ohne tatsächlichen Run als PASS melden.

## MID v0.9.85.483 · LC Source-Gate Core 2/4 + 4/4 echte Fehlerbehebung (NO RELEASE)

**Quellstand:** `c965679c364d0b77a6c869b9e330bdf2a6ae05bf`, Source-Run [43732194107](https://github.com/MeteoMartini/MID/actions/runs/43732194107), Ergebnis failure (aggregator korrekt rot). Vor diesem Fix: Source-Kern, sechs Heavy-Shards, Core 1/4 + 3/4 und echte DWD-Originalaufnahme erfolgreich. **Core 2/4:** `test-budget-file-evidence-0985426.mjs:14` hielt an einer unvollständigen statischen Testfixture ohne HTML-`type=module` fest, obwohl die neue Startup-JS-Provenienz ein tatsächliches Modul verlangt. Ein einziges gültiges, kleines Modul wird ergänzt und explizit `initialJsFileCount=1` geprüft. Das fehlende Modul wird zusätzlich als zwingend abzuweisender Negativfall nachgewiesen. Alle Roh-/gzip-/SHA-/Obergrenzen, einschließlich absichtlich überschrittener Medienbudgets, bleiben identisch. **Core 4/4:** `test-current-surroundings-temperature-0985476.mjs` ruft die zehn IR10.8-Manifest-Testfälle auf; in der absichtlich ungültigen Duplicate-URL-Probe wurde bereits ein synthetisches `.bz2`-Objekt dekodiert, bevor später stehende fehlerhafte Manifesteinträge abgewiesen waren (`OSError: Invalid data stream`). Der Auditor prüft jetzt **alle** URL-/Run-/Duplikat-/Symlink-/SHA-/Dateigrößenbedingungen vollständig und fail-closed vor dem ersten GRIB-Decode; direkt vor jedem Decode werden Dateityp und SHA noch einmal geprüft. Aktivierung bleibt unconditionally `false`; die IR/WV-Quelle wird weiterhin nicht publiziert, Missing/Extreme nicht geglättet.

**Pflicht:** Kombinierter Source-/Core-/Heavy-/Browser-/RUC-/Security-/Review-Gate erneut auf dem neuen unveränderlichen HEAD; nach bestandenem Bot-Merge nur etablierte Installer-/Worker-/Pages-/Stable-Gates. Kein Abschwächen eines Limits oder gültiger Regression, keine neue Wetterebene, kein zusätzlicher Dienst.

## MID v0.9.85.483 · LC 1.5 Source-Gate-Unified-Map-Zeittest korrigiert (QA-Fix, NO RELEASE)

**Reproduzierbar rot:** Source-Gate [43731887536](https://github.com/MeteoMartini/MID/actions/runs/43731887536) auf `bfd1e9987ce725c856441d67331ad2a4f22840eb`; die Heavy-Unified-Map-Shards 1/3 und 2/3 wiederholten die identische Assertion in `scripts/verify-unified-map-browser-0985167.mjs:613`: `Relative time is visible in a single clock`. Der bisherige Test erwartete `+15/+30/…/+120 min` nach 1–8 Klicks, obwohl die bereits fachlich geprüfte neue UTC-Viertelstundenachse `surroundingsQuarterHourTarget(now,step)` die verbleibenden echten Minuten ab der aktuellen Uhrzeit ausweist; 9 Schritte garantieren erst +120 min bei beliebiger Phase innerhalb einer Viertelstunde. Das ist ein **veralteter Browser-Testvertrag**, kein gemessener Fehler des Modellfelds. Genau die vorhandene Teststelle wurde dem beabsichtigten Produktvertrag angepasst: strikt inkrementierte 15-min-Zielschritte 1–9, echte verbleibende Minuten pro Slot im physikalisch gültigen Fenster `((step-1)*15,step*15]`, übereinstimmendes Accessibility-Label, absolute Zeit im selben Output, Endgrenze bei 9 und Rückschritt auf 8. Frühere 44px-/Overflow-/Cloud-/Radar-/NoData-Assertions bleiben unangetastet. Kein Schwächen einer fachlich gültigen Prüfung, keine Produkt-/Quellen-/Warnungs-/Versionsänderung. Erfordert vollständig neue gemeinsame Draft-/Source-/Core-/Heavy-/Browser-/Release-Gates am Folgesha; alte Source-Fehler bleiben echte rote Historie.

## MID v0.9.85.483 · MID LC 1.5 – SHA-verifizierter Performance-/Umfeld-Handoff (QA)

Geprüfte Provenienz: Stable f9c0b182b0e11278651e2afa13039015e1aa0f0b, Performance #819 dcba04bfeb58ef4a3fa007922ec35faaddbc991f, Karten #820 2e1465456f46e33dd03f89ed2bfe1ba62c8cfbaf. SHA-identische Produkt-/Test-Dateien aus aktuellen Spezial-Drafts; keine Doppelübernahme von #815/#817 und kein externes AI-Router-Deployment. IR10.8-Offline-Auditor bleibt `activationAuthorized: false` wegen IR/WV-Zuordnung und fehlendem echten Originaldaten-/Renderer-Nachweis. Aktuell nur QA-Kandidat; vollständige Source-/Core-/Heavy-/Browser-/Review-/Installer-/Worker-/Pages-/Stable-Gates am finalen Kombinations-SHA stehen aus. Details `docs/implementation/MID_LC15_RELEASE_TRAIN_483_2026_11_15.md`.

## MID v0.9.85.483 · CSS-/JS-Performance, Regressionsvorbeugung und kontrollierte Integrationsbasis (QA-Kandidat)

**Basis und Provenienz:** verifizierter `mid-stable=f9c0b182b0e11278651e2afa13039015e1aa0f0b`, v0.9.85.482. Die 16 ausgewählten, ursprünglichen QA-Git-Blobs des unabhängigen Performance-PR #815 (Head `8022f1d744c5226c829de93fc0167e4863fbec69`) sind SHA-identisch selektiv übernommen; die .482-API-Fehlerdiagnostik bleibt als Stable-Grundlage erhalten. Keine Rebase- oder Force-Push-Operation, keine Direktänderung von `main` oder `mid-stable`. Versionsspiegel auf v0.9.85.483 synchronisiert; vier neue Regressionen vollständig registriert, vorhandene Core-Shard-Positionen beibehalten.

**Inhalt:** `PushSettingsPanel`, `ICloudBackupSettings`, `WeatherTwinSettings` und `DataConnectionDiagnostics` werden nur in ihren auf Anfrage geöffneten Einstellungen mit React.lazy geladen, mit typisierter Props-Weitergabe und barrierefreiem Lade-Status. Die kritische Geräte-Synchronisation bleibt unverändert. Der neue, unabhängige Performance-Draft-Diagnosebuild misst initial direkt referenzierte CSS-/JS-Dateien (Rohgröße, gzip-9, CSS Brotli-6) und prüft eine vollständige Dist-SHA-Provenienz. Zusätzliche Initial-JS-Schwellen `2.400.000 B` Rohgröße und `750.000 B` gzip-9, ohne alte Budgets zu erhöhen. CSS-Kaskadenkonflikte sind dokumentiert, keine CSS-Regeln blind verschoben.

**Neue unabhängige Messung gegen erfolgreich veröffentlichte .482:** Installer [43719514309](https://github.com/MeteoMartini/MID/actions/runs/43719514309), Originalartefakt `mid-built-43719514309-1` und vollständiges 4040-Datei-SHA256-Manifest. Stable .482 initiales JS 2.277.626 B roh / 688.078 B gzip-9, .483-Diagnosebuild bei vier optionalen Lazy-UIs [43723225593](https://github.com/MeteoMartini/MID/actions/runs/43723225593) 2.230.496 B roh / 676.369 B gzip-9 (−47.130/−11.709 B). Hauptindex-JS 1.484.986→1.438.554 B; CSS initial 1.755.595 B roh, 249.104 B gzip-9 unverändert. Keine Messung von Netztransfer, realem RAM oder CWV.

**20-Zyklen-Post-GC-Stable-Referenz:** Der offizielle .482-Installerjob `Release-Heavy · heavy-unified-map · 1/3` (Job-ID `132828291005`) meldete H0 35.755.240 B und H20 36.368.824 B Used Heap (+613.584 B / +1,72 %) nach zwei Warmups, mit `nodes 1102→1102`, `listeners 485→485`, `documents 4→4`. Synthetische Software-GPU-MapLibre-Fixture, kein Leck- oder iOS-Gerätenachweis. Kandidaten-GC-Profil, reale responsive Bedienung und vollständige Source-/Release-Gates offen.

**Messstand:** Das alte .481-Diagnosepaar ergab bei gleichem Source-Umfeld 2.277.626 → 2.262.106 B initiales JS roh und 688.085 → 684.029 B gzip, bei unverändertem initialem CSS. Diese Messung ist **kein** validierter Vergleich mit v0.9.85.483 oder neuem v0.9.85.482-Stable. Der exakte SHA-Kandidatenbuild, vollständige Source-Gates, Browser-/iOS- und GC-Speicherprüfung müssen separat erfolgreich nachgewiesen werden. Offen bleibende Prüfungen verhindern Release-Behauptungen.
## MID v0.9.85.482 · API-Datenqualitätsdiagnose differenziert und fail-closed (Source-Kandidat)

**Verifizierte Ausgangsbasis:** `main=mid-stable=19a8af8f5d0c47784acde7628746fa9020ef4f62`, v0.9.85.481; fünf aktive Rulesets. Selektive fachliche Integration aus [QA-Draft #816](https://github.com/MeteoMartini/MID/pull/816), exakter Source-Head `2fdf9f3f865ab34697f44e7de39ac98f6a66401b`; unveränderte Git-Blobs für `scripts/api-contract-request.mjs`, `scripts/check-api-contracts.mjs`, `scripts/test-api-contract-retry-0985111.mjs` und `scripts/test-api-contract-nodata-0985291.mjs`. Aktiver CSS-/JS-Design-Draft #815 ist ausdrücklich **nicht** Bestandteil und wird nicht verändert.

**Befund zu #814:** Der vorherige Revisionslauf auf .480 scheiterte beim echten Best-Match-/Mond-Abruf mit `fetch failed` nach drei Versuchen. Kein tatsächlicher API-Schemawechsel, kein wiederholter Live-Providerfehler und kein meteorologischer Fehler sind daraus belegt. Ziel ist nicht, den Provider als verfügbar zu erklären, sondern den tatsächlichen Ursprung künftiger Ausfälle prüfbar zu unterscheiden.

**Änderungsumfang:** Nur API-Vertragsdiagnostik und bestehende Negativtests. Strukturierte `Error.cause`-Fehlercodes werden mit begrenzter Tiefensuche zu DNS/TLS/Timeout/Abort/Connectivity/Unclassified kategorisiert, ohne beliebige Meldungen, Tokens oder Querystrings auszugeben. Provider-HTTP-Fehler (`!response.ok`) werden nicht mit HTTP-200-Schemafehlern verwechselt; kritische Datenpfade bleiben bei beiden roten Fällen `exit 1`. Unveränderte Retry-Grenzen, kein Missing→0, kein neuer Fallback, kein Worker-/Wetter-/iOS-UI-Feature. Existing `NoData`-Test startet echte CLI-Negativprozesse für DNS, HTTP 503, fehlendes 200er-Schema und prüft die Fehlermeldungen.

**Zusätzliche Browserregression:** Das erste vollständige Source-Gate [#43718013536](https://github.com/MeteoMartini/MID/actions/runs/43718013536) meldete eine intermittierende Assertion `verify-unified-map-browser-0985167.mjs:184`: Nach `selectOption('0')` war die DOM-Select-Wahl bereits 0, Reacts vorherige-Schritt-`disabled`-Eigenschaft aber noch nicht nachgezogen. Der Test wartet begrenzt auf **beide** tatsächlichen Produktzustände und führt danach dieselbe strenge Assertion erneut aus. Bei Timeout fail-closed mit Diagnose, keine Prüfumgehung oder Änderung der Produktkarte. Der neue HEAD benötigt die vollständige Source-QA erneut.

**QA-/Release-Stand bei Quellenübergabe:** [Draft-QA #43715901184](https://github.com/MeteoMartini/MID/actions/runs/43715901184) auf `2fdf9f3f865ab34697f44e7de39ac98f6a66401b` `completed/success`; vollständige Source-, Installer-, Worker-/Pages- und Stable-Gates des neuen Integrationscommits sind noch auszuführen. Keine reale Open-Meteo-Liveabnahme und keine unabhängige iOS-/VoiceOver-Gerätefreigabe behauptet. Die vollständigen MID-Release- und Sicherheitsverträge gelten unverändert.

## MID v0.9.85.481 · Umfeld 15-Minuten-Steuerung, konsistente Originaldaten und besser lesbare Temperaturmarker (Source-Kandidat)

**Quelle:** GitHub-Stable `11d5793546f15e384bb36d7b7111818f41904bae`, v0.9.85.480; isolierter `chatgpt/v0.9.85.481-surroundings-15min`-Integrationsbranch. Bestehende Legacy-Drafts werden nicht pauschal gemergt. Keine Änderungen auf geschützten Branches.

**Fachliche Trennung:** `src/currentSurroundingsCloudImage.ts` wählt Originalwolken/SigWx aus SHA-geprüften Synoptik- und nativen DWD-Quellen; nur bei gleichwertigem Modelllauf, Raster, Ort, höchstens 60 Minuten Abstand und zwei validen Feldern interpoliert die Darstellungsfunktion die kontinuierliche Wolkendecke. WMO-4677-Codes bleiben exakt aus dem zeitnächsten Original; Änderung der Wetterkategorie und Wolkensprünge >40 Prozentpunkte verhindern lokale Glättung. Fehlende Werte bleiben fehlend. Ohne belastbares Paar gilt der eindeutig ausgewiesene Originalmodelltermin, kein erfundener 15-Minuten-Feldstand.

**Temperaturen/UI:** `src/currentSurroundingsTemperature.ts` nutzt den vorhandenen Best-Match-Hourly-Datenpfad, flüchtigen 2-Minuten-Antwortcache und nur bei vollständigem Stundenpaar und Änderungen ≤8 °C/h eine lineare 15-Minuten-Darstellung. Standortwerte im Zukunftsmodus sind echte Forecast-Punktdaten und niemals als weitergeschriebene aktuelle Temperatur ausgegeben. `src/CurrentSurroundings.tsx` bietet 0…120 Minuten in echten 15-Minuten-Bedienpositionen, die sichtbare Zielzeit, passgenauen Karten-Handoff; keine doppelten Ortnamen neben den vorhandenen Vector-Basemap-Ortslabels. `src/CurrentSurroundings.css` erhöht Ziffernklarheit ohne deckende Kästen, bewahrt Mindesttouchflächen/Fokus.

**Tests:** Erweiterte deterministische Pflichtregression `scripts/test-current-surroundings-temperature-0985476.mjs` deckt Zeitstufen, Datenlücken, WMO-Kategorie, Extremwechsel, Run-/Raster-Gleichheit, Ortsnamen und Temperaturquellen ab; echte Chromium-Fixture `scripts/verify-unified-map-browser-0985167.mjs` prüft mobile Interaktion und Radar-On-Demand. Vor Release sind Source-Kern, vier Core-, sechs Heavy-, Original-DWD-/RUC-, Installer-/Pages-/Worker-/Stable-Gates vollständig und SHA-identisch nachzuweisen. Ein Browserlauf ersetzt keine physische iOS-/VoiceOver-Abnahme.


## MID v0.9.85.480 · schnelle Umfeldkarte und eindeutige Kartenzeit (Source-Kandidat)

**Leitchat-Qualitätserweiterung:** Der Kartenbereich wurde aus dem Spezialbranch exakt über die beiden SHA-gebundenen Snapshots `d254115d01cde7fb452e96720a83b708304dd6c4` und `3e764d51fda43e9af05e9a1a4fe4fdc088c3d854` übernommen. Zusätzlich wurden aus QA-Draft #810 exakt `bec98d65e9c03f074b12788e9d7199a10bb564a5` vier nicht überlappende Widget-Dateien integriert. Die isolierte [GitHub-QA #43650809071](https://github.com/MeteoMartini/MID/actions/runs/43650809071) für Widget-Automationsregression und Unit/Coverage bestand. Private gleiche-Dateisystem-Stagingverzeichnisse, wx/0600, atomarer Rename sowie Negativtests für fehlgeschlagenen Rename, 24 parallele Ersetzungen, Symlink-Zielschutz und Cleanup verhindern das Löschen der letzten gültigen PNG.

**Fachlicher Negativtest:** `src/currentSurroundingsCloudImage.ts` versucht bei fehlender Ortsabdeckung des zeitlich gültigen ICON-D2-Felds nach Priorität ein weiteres SHA- und zeitgeprüftes Modell (D2-RUC/ICON-EU/global). Eine deterministische asynchrone Modulprobe mit Ort außerhalb D2 und innerhalb EU prüft die tatsächliche Folgeauswahl. Fehlt überall ein Feld, bleibt NoData. Die echte veröffentlichte zwölf-Widget-Matrix, Browser-/iPhone-/VoiceOver- und komplette Source-/Installer-/Stable-Gates sind noch nicht nachgewiesen: Integrationskandidat, keine Produktionsfreigabe.

Verifizierte Stable-Basis v0.9.85.479, `main=mid-stable=26e023f01662a5bf00f7543bcb02031634a101b9`. Änderungsumfang: auf dem autorisierten ChatGPT-Integrationsbranch, keine parallele produktive Branchänderung. Bestehende 5 Rulesets, Warn-, Release- und Wetterverträge bleiben erhalten.

**Umfeldwetter:** Standard ist eine zweckgebundene wiederverwendete Wolken-/SigWx-Modellkarte aus dem bestehenden SHA-geprüften Synoptik-Index `loadSynopticIndex` und `loadCloudWeatherField` bzw. `loadSynopticField`, mit zusätzlichem validiertem ICON-D2-Paar `loadNativeIndex` + `nativeCloudWeatherPair`. Der gemeinsame Kartenrenderer `cloudWeatherRaster` verwendet nur echte Wetterkategorien und transparente Wolken, keine geglätteten Extremwerte oder künstliches Satellitenbild. Zulässig sind nur zeitlich passende, frische Läufe und echte Rasterwerte am Standort; NoData bleibt unbekannt. Initiales `loadCompositeTimes`, WMS-Radar-/Sat-Bild und OPERA-Raster sind auf explizite Radar-/Satellit-Auswahl begrenzt. Keine zusätzliche kostenpflichtige Quelle und kein neuer Worker-Endpunkt. Klare „Modell“-, INIT- und Gültigkeitszeitkennzeichnung. Die Temperaturen sind weiterhin separate Open-Meteo-Best-Match-2-m-Ortsprognosen, zeitlich validiert und ausdrücklich ohne vorgetäuschten gemeinsamen ECMWF-Modelllauf. Nur deren **Darstellung** verwendet die bereits vereinbarte ECMWF-orientierte, wertbasierte MID-Farbskala `ecmwfTemperatureColor`. Originale Temperaturwerte, Celsius und Vorhersagezeit werden nicht verändert. Der ausgewählte Standort erhält eine eigene kleine Markierung und Wert; Temperaturmarkierungen besitzen keine Farbplatten.

**Kartenbereich:** relative und absolute Terminangabe nur zusammen an der bereits vorhandenen `MapTimelineControls`-Zeitleiste; die eingeklappte Legende enthält ausschließlich Legendeninformationen statt duplizierter Uhr. Auf schmalen Displays wird ein redundantes Direktauswahlfeld ausgeblendet, während Touch-Slider, Play/Schritt-Buttons und Jetzt funktionsfähig bleiben. Responsives Layout und fortlaufende ARIA-Angaben an Zeit-Slider. Längere Metadaten bleiben im Quellen-/Layerstatus und werden nicht als weitere Pille auf die Karte gelegt.

Gezielte und bestehende Regressionen: `scripts/test-current-surroundings-temperature-0985476.mjs` und `scripts/test-c14-map-workspace-098534.mjs`; vollständige Type-/Build-/Core-/Heavy-/Browser-, Light/Dark-, 320/390/430/834-px-, WebGL-/iPhone-Abnahmen und echtes Source-/Installer-/Worker-/Pages-/Stable-Gate werden erst am finalen unveränderlichen SHA unabhängig bewertet. Keine CI-, visuelle oder Releasefreigabe vor deren Nachweisen. Die neue Modellkarte darf amtliche Warnungen, echte Radar-/Satellitenmessungen oder deren Aktualität nicht ersetzen.

## MID v0.9.85.479 · Changelog-Rückweg und dokumentierte P1-Prüfqualität (Source-Kandidat)

Kanonische Ausgangsbasis: main=mid-stable SHA `c5e9d9e5a8af760a8c2b78ae456ef4abffc81442`, v0.9.85.478; Installer #43639610471 PASS mit 4 Core/6 Heavy, Worker/Pages und Stable-Promotion. Fünf GitHub-Rulesets aktiv, keine Direktänderung an geschützten Branches oder Pflichtgates.

SHA-verifiziert und ohne Quellpfad-Überschneidung selektiv integriert: QA-Draft #808 HEAD `fdabe864505530faefb74d6e984bf5fa8e09b7ed` (6 Dateien), QA-Draft #807 HEAD `b0f46cf2190341b240519232d541b82fec20803f` (3 Dateien). Beide Drafts bestanden Unit/Coverage und gezielte Regressionen auf ihren exakten QA-SHAs. Der Unterschied der alten .477-Basis zur veröffentlichten .478 wurde vor der Integration gegen diese neun Pfade geprüft. QA-Piloten allein legitimieren keinen Merge oder Release.

Das Footer-Changelog öffnet die gebündelte aktuelle CHANGELOG.md per React-Klick und Lazy-Import in einem HTML-Dialog im bestehenden App-Dokument. Der alte 10-Sekunden-MutationObserver und externe Tab entfallen. „Zurück zu MID“, Escape, Fokus-Wiederherstellung, sichere Textdarstellung von Markdown, nachgeladene historische Einträge, Ladefehler und responsive Light/Dark-/Safe-Area-Unterstützung bleiben verbindlich. Browser-Simulation ersetzt keine reale iOS-/VoiceOver-Abnahme.

Die Erweiterung des bereits registrierten MID_CHATGPT_GITHUB_CONTRACT.md erfasst betriebliche P1-Codeprüfung und original dokumentierte Findings mit korrekter Tool-/Version-/SHA-Provenienz. Die Prüfwerkzeuge actionlint, zizmor, Biome und axe bleiben optional und nicht blockierende Diagnosen, bestehende CodeQL-Pins und Workflow-Spiegel verbindlich; unbekannte und hohe Befunde sind nicht pauschal entwarnt. Es wurden weder neue Secrets, Rechte, AutoFix-/Merge-Privilegien noch neue bezahlte Dienste hinzugefügt.

Die Version v0.9.85.479 wird über Paket/Lockfile, Baseline, Contract-Registry, iOS-Projekt, Worker, PWA und Changelogs synchronisiert. Kein Wetterdaten-/WMO-/DWD-Warnvertrag geändert. Veröffentlichung nur über Source-PR Gate, kontrollierten SHA-Merge, serverseitiges Release-ZIP, install-mid.yml, Worker-/Pages-Gates und Stable-Promotion.

## MID v0.9.85.478 · identische MID-Kartenbasis und ortsgebundene Umfeldtemperaturen (Source-Kandidat)

Basis Stable v0.9.85.477 `4f6c167cc41ab588dfeb2e512ad17a8683a99096` (inkl. erfolgreichem Installer `43629614852`). Selektiv SHA-/Blob-identisch übernommener Spezialchat-Kandidat `b9e3515b1cd785534612764f5a80dcc179d67c00`, dessen vier Quelldateien vor Änderungen gegen die neue Stable-Basis geprüft wurden; keine Überschneidung mit dem Security-Release .477.

Umfeldwetter verwendet die offiziellen, schon im MID-Kartenbereich gebundenen Komponenten `UnifiedVectorBasemap`, `compositeReferenceLayers`, `MapContainer`, `ImageQuadLayer`, `HtmlMarker`. Damit entfallen handgezeichnete Natural-Earth-SVG-Grenzen und künstliche georeferenzierte Rasterkanten; die Radar-/Satellitenfelder bleiben zeitlich eindeutig und geografisch projiziert. Der Hintergrund führt OpenFreeMap/OSM-Vektorkacheln und dieselben Grenz-/Orts-/Gewässerstile wie der MID-Kartenbereich. Kein zusätzliches kostenpflichtiges Kartenprodukt.

Neue deterministische Ortsauswahl `src/surroundingsCitySelection.ts`: bis vier geografisch registrierte Städte/Orte aus Natural Earth und tatsächlich geladenen OpenFreeMap-Kacheln, Priorität nach realer Bevölkerungsangabe beziehungsweise kartografischer Klasse/Rang, Mindestabständen und Begrenzung von Überschneidungen. Die vorhandene Open-Meteo-Best-Match-Mehrpunkt-Temperaturquelle wird nur für ausgewählte Ortschaften angefragt, ihre Celsius-Einheiten, UTC-Gültigkeit, Koordinaten und NoData-/Plausibilitätsgrenzen bleiben geschützt. Eine fehlende Stadt ist kein synthetischer Temperaturpunkt; ein fehlender Wert ist nicht 0. Der gewählte Ort behält seinen vorhandenen eigenen aktuellen Wert. Prognosewerte sind nicht amtliche Beobachtungen/Warnungen; einzelne Modellläufe sind aus Best Match nicht sicher ableitbar.

Tests: `scripts/test-current-surroundings-temperature-0985476.mjs` mit Herkunfts-, Orts-, Distanz-, Kollision-, Negativ- und Fallback-Prüfungen ergänzt. Bestehende Rendering-/Responsive-/Modul-/Fachtests sowie Browser-/GPU-Kaltstart und iOS/VoiceOver sind über den finalen SHA in allen bestehenden Source-/PR-/Installer-/Worker-/Pages-/Stable-Gates unabhängig zu prüfen; dieser Dokumentenstand selbst behauptet keine Veröffentlichung oder erfolgreiches Release.

## MID v0.9.85.477 · Official actions/download-artifact v8.0.2 maintenance (Source-Kandidat)

* Basis: Stable `8547d4a8420c648e0c28685ea7a5c3bb4b62baa7`, v0.9.85.476, 5 aktive Rulesets.
* Upstream-verifizierter SHA `9000827ccba6bdab643e8b6fd33ac0654aef8333`, offizieller GitHub-Tag v8.0.2; Verbesserung des Retry-After-Verhaltens bei HTTP 429.
* Aus unverändertem aktuellem Stable-Quellstand neu aufgebaut, nicht mit altem Draft #773 überschrieben: genau 10 aktive/kanonische Workflowpaare, workflow-patches-Installer, Sync-Pin und 3 existierende Regressionen; alte SHA nur als explizite negative Regression.
* Vollständige Versionierung Web/Worker/PWA/iOS/Registry/Changelogs synchronisiert. Eingriffsfläche ausschließlich CI-Leseaktion, keine Änderung der Download-Hashes/Digest-Mismatch-Vorgaben, Bot-Identitäten, Warn-/Wetter- oder RUC-Aggregationslogik.
* QA und Release zum Zeitpunkt der Quellautorisierung **ausstehend**. Bestehender Source→SHA-Bot→ZIP→Installer→Worker/Pages→Stable-Pfad bleibt vollständig erforderlich.


## MID v0.9.85.476 · Vier echte Umfeldtemperaturen und sichere P1-Codequalitäts-Piloten (Source-Kandidat)


Gebündelte Freigabekandidatur: #803, Quell-SHA `d313c8da02b823afd7e801ebdb11002ecf250c35`. Extremwetter-Ausblick: Kurz- und Mittelfrist können mit einer validierten lokalen Vorschau sofort geöffnet werden. Kürzere begrenzte zentrale Abruffristen und kontrollierter serieller Direkt-Fallback vermeiden doppelte Datenanforderungen; fehlende Modelllauf-Metadaten und unvollständige Gefahrenfelder bleiben ausdrücklich gekennzeichnet. Eigene MID-Diagnostik ist keine amtliche Warnung.
Die ursprünglichen fünf Dateien (3 Quellmodule, 2 vollständige Regressionstests) wurden blob-identisch in #804 übernommen; die beiden Drafts werden nicht unabhängig unter .476 veröffentlicht. Dieser SHA-bestehende Handoff ersetzt noch keine neuen Source- und Browser-Gates.

Stable-Basis `b598bf457461e0dfa838180a6fd7dfddb22a1487` / v0.9.85.475. Unabhängige Open-Meteo-Best-Match-Mehrpunktprognose für vier georeferenzierte Umfeldtemperaturen zusätzlich zum gewählten Favoriten; gemeinsamer echter Stunden-Gültigkeitszeitpunkt, Celsius-/Koordinaten- und physikalische Plausibilitätsprüfung, kein Missing→0, keine fiktive per-Punkt-Modelllaufprovenienz. Bestehender Draft #801 selektiv übernommen. Kartenlabels auf hellem/dunklem Hintergrund kontrastgesichert; UI-/Live-/iOS-Abnahme weiterhin gesondert.

P1-QA-Piloten aus #760 und dem vorhandenen MID-Check-Pfad: actionlint v1.7.12, zizmor v1.32.0 und Biome v2.6.7 aus SHA256-verifizierten, vor dem Start geprüften offiziellen Releases, ohne GitHub-Token, nur diagnostisch. axe-core/Playwright v4.14.0 als optionaler, von bestehenden Pflichtchecks getrennter Revisionsschritt. Kein neuer Dienst, keine bezahlten Credits, keine automatischen Fix-Commits oder Freigabeumgehung. Vollständiger Source-PR-/Bot-/ZIP-/Installer-/Worker-/Pages-/Stable-Pfad bleibt bindend. Quellkandidat ist noch nicht veröffentlicht.

## MID v0.9.85.475 · CodeQL v4.39.3 und regenerationsfeste Actions-Pins (Source-PR-Kandidat)

Base `34b4871b8512b9301d4a60906db2e2feaa4afcd5` (.474 Stable). Bündelung der unabhängigen Dependabot-PRs #609 (analyze) und #610 (init): offizieller signierter Tagname v4.39.3 per GitHub Tag-Objekt auf Commit `33d7b85da1a04171e211befe2c739303b9a4c066` aufgelöst. Beide CodeQL-Aufrufe `init`/`analyze` in `ci/github/workflows/mid-code-revision.yml` und dem installierten Spiegel `.github/workflows/mid-code-revision.yml` werden ausschließlich auf diesen unveränderlichen Commit aktualisiert. Die vorhandenen CodeQL-Abfrageparameter, Scope, Job-Permissions, Trigger und Gates bleiben unangetastet. `scripts/sync-github-workflows.mjs` verwendet dieselbe Version, damit `prepare:release-repository` den Pin nicht wieder auf 4.39.1 zurücksetzt. Der neue obligatorische Test `scripts/test-codeql-4393-pin-0985475.mjs` prüft beide SHA-Pins, bytegleichen Spiegel, Generator und unveränderten Security-Extended-Vertrag mit Negativprüfung des alten SHA; beide Baseline-Inventare synchron.

Freigabe ausschließlich nach SHA-gebundenem MID-Source-Gate, CodeQL-Revision, vollständigen Core-/Heavy-/Browser-/Dependency-Checks, stabilem Worker/Pages-Vertrag und Installer-Promotion. Kein generisches Dependabot-Merge, keine Schutzregeln- oder Secretänderung, kein bezahlter Dienst. Reale iOS-/VoiceOver-Abnahme weiterhin getrennt.

## MID v0.9.85.474 · Geschützter Release-Wiederanlauf

Der Release-Bot verwendet den vorhandenen lesenden Installer-Nachweis vor dem regulären SHA-gebundenen Merge. Unklare Historie, aktive Läufe oder begonnene Deployments führen zur Sperre.

## MID v0.9.85.473 · Kandidat zur Wiederaufnahme des Releases

- Quellbasis: gemergter PR #797, Commit `4c5ad000d946a4d4924a451a2b7e51610fce26e0`. Der Installer für das Paket `987fd2913351a8dc90bdb3325bac174efac22794` meldete 1.500.120 Byte Start-JavaScript bei einem Limit von 1.500.000 Byte.
- Systemstatus und Diagnose-Einstellungen werden aus dem Startmodul in eine verzögert geladene Komponente verschoben. Die drei Source- und drei Installer-Buildschritte lösen Vite-Eingaben gemeinsam auf und protokollieren einen Eingabe-Fingerabdruck. Beide Gates bauen und prüfen das Bundle-Budget eigenständig. Der lesende Prüfer für fehlgeschlagene Installer qualifiziert ausschließlich vollständige Evidenz vor dem Deployment für die weitere Prüfung. Er wird nicht vom Merge-Guard aufgerufen.

## MID v0.9.85.472 · Wetter im Umfeld (QA-Kandidat)

Stable-Basis `987841ec2e077daa5a7bd07e861e5d9a76dc3ed7`. #795/#797: Lazy-Vorschau für Aktuell mit DWD-RV, OPERA-Ersatzquelle und separat datierter Satellitenbeobachtung. Der angezeigte Radarzeitpunkt wird an die Detailkarte übergeben. Die vollständige Fach-, Browser- und Live-Abnahme steht aus.

## MID v0.9.85.471 · OPERA-Echophasenflächen und RUC-Snapshot-Transport

Stable-Basis: `820ca417f0467a0bdede5d48da7a646d700efbd4` / v0.9.85.470. Übernahme aus Spezial-Draft #794 @ `051fdccbb08ccec39b78b1687a66dec3c5356681` exakt in den zwei unüberlappten Quellpfaden `src/RadarModelPrecipTypeOverlay.tsx` und `src/RadarPanel.tsx`; die Dateiblobs sind gegenüber dessen ursprünglicher .469-Basis unverändert auf .470 übertragbar. Keine anderen Karten- oder Workerfachänderungen. Nur bei echtem OPERA-Echo und passend zeitgestützter Modellphase werden Flächen eingefärbt; Unsicherheiten bleiben als solche erkennbar. Vorhersagephasen werden nicht aus Beobachtungen extrapoliert. DWD-WMS bleibt separat.

Die kostenlose RUC-Pages-Snapshot-Sicherung behandelt einen vom Gateway gelieferten HTTP 520 als begrenzt wiederholbaren Transportfehler. Das objektweise Manifest-, Bytes- und SHA-256-Gate bleibt unverändert und blockiert bei erschöpften Retries. Kein Missing→0, keine gelockerte EPS-Laufvollständigkeit. Regressionsprüfungen: `scripts/test-radar-phase-areas-0985471.mjs`, `scripts/test-ruc-restore-http520-0985471.mjs`, bestehende Phasen-/RUC-Verträge. Browser-/Live-Pixelprüfung, responsive 320/390/430/834 px, Light/Dark sowie vollständige Source-/Installer-Gates ausdrücklich vor Produktion nachzuweisen.

## MID v0.9.85.470 · DWD-RV-Zeitkatalog direkt abrufen

Basis .469: `14a98ce740d4463e9ae44d28006fc7deb535af00`. #782: Live-Proben Köln/Münster ohne Radarzeiten. Vollständiges DWD-Dienstverzeichnis ca. 1,9 MB, Primärabruf 16 s. Die produktspezifischen offiziellen WMS-1.1.1-Endpunkte lieferten 49.883 und 36.715 Bytes mit RV-Terminen. Der Worker akzeptiert einen Spiegel erst mit frischem Beobachtungstermin. Der Parser verarbeitet selbstschließende Dimension-Deklarationen vor den WMS-1.1.1-Extent-Blöcken. Lokales Replay mit amtlichem Original: 16 Beobachtungs- und 22 Nowcast-Termine. Gezielte Tests decken die WMS-Route, Quellenzeiten und sichere Fehlertexte ab.

## MID v0.9.85.469 · DWD-Radar-Nowcast in der Kartenzeitachse

Basis: `4fcca5dd8b458e3fc45577beeadc228adcc5bb83` (.468), zu #782. Am 13.11.2026 lieferten DWD und MID für 16:15 UTC byteidentische RV-GetMap-PNGs. Der bisherige Katalog verwarf Zukunftstermine, die geprüfte WMS-1.3.0-Antwort listete nur Beobachtungen, und der serielle Katalogabruf lief bei Köln in Timeouts. Der RV-Katalog verwendet beide offiziellen DWD-Workspace-Endpunkte parallel mit WMS 1.1.1. Nur bestätigte RV-Termine bis +2 h werden separat gemeldet und als RV-Kacheln angefordert. Lokal: Typprüfung, WMS-Katalog-/Karten-/OPERA-Regression und Versionsprüfung bestanden. Produktivabnahme nach Release.

## MID v0.9.85.468 · OPERA-Weiterleitungsmodus

- Basis: `eaa1cc3870974a08122a9dcbb6b363ed5a17fbd1` (.467), Issue #782. Drei aktuelle OPERA-Frames über MID mit HTTP 502, identische Originalobjekte am ECMWF-Spiegel mit HTTP 200 und HDF5-Signatur.
- Worker: Cloudflare-kompatibles `redirect: 'manual'`; Antworten mit Umleitung werden verworfen. Der bestehende Test prüft beide offiziellen Spiegel, die Laufzeitbeschränkung und die Ablehnung einer Weiterleitung zu einem fremden Host.
- Lokal bestanden: TypeScript, Produktionsbuild, Worker-Syntax, OPERA-Regression und Diffprüfung. Source-/Installer-Gates und Produktionsabruf sind im Release-Train zu belegen.

## MID v0.9.85.467 · OPERA-Abruf im Wetter-Worker

Stable-Basis `74579ca5de14aa903269060768ae4f7a3f9b1af5` (.466). Live-Probe #782: drei OPERA-Dateiabrufe via MID lieferten 502/Transport auf beiden Spiegeln, das identische jüngste ECMWF-Objekt war direkt als HDF5 abrufbar. Der Kandidat vermeidet die kompatibilitätsabhängige Fetch-Option.

## MID v0.9.85.466 · Beobachtungsquellen nach Kartenausschnitt

Stable-Basis: `ec0fd4c122eefb6e26ab882d7eccc5cfe353c64d` (.465). Übernahme aus #786 @ `8ebf094368c288f63a04b84d7f6c058b3d90e3e3` über #789. Frische und Provenienz der OPERA-Aufnahmen bleiben erforderlich. Weltweite Quellenabdeckung bleibt in #782 offen.

## MID v0.9.85.465 · 13.11.2026 · Wolken- und Wetterlayer an bestätigten Modelltermin binden

- #787: Beobachtung und Nowcast behalten ihre Zeitachse. Der Modellstatus bietet einen Sprung auf einen bestätigten Modelltermin; der GDPS-Kacheltimer läuft nur bei ausgewählter Prognose. Die Browserregression verlangt tatsächliche GetMap-Anfragen vor und nach Retry.

## MID v0.9.85.464 · 13.11.2026 · SHA-sicherer Installer-Wiederanlauf ohne Git-Checkout

- Verifizierte Basis: main=mid-stable `8754f589c7c998a6da6f459f0a33235153704dd8` / v0.9.85.463; Installer #43390443252 completed/success einschließlich Source-Gate, Core/Heavy, Worker, Pages und Stable-Promotion. Fünf Branch-Rulesets aktiv und unverändert.
- Spezial-Draft #784, HEAD `e9d5934dc0bc860a6071672c8bd208cd84abe59e`, für zwei Release-Workflowspiegel und zwei bestehende Regressionstests selektiv wiederverwendet. Keine ungesicherte Cherry-Pick-Übernahme des alten .462-Drafts.
- Fehler #783: `gh workflow run install-mid.yml` konnte im erlaubten Recovery-Job ohne Checkout kein Git-Repository ermitteln. Explizites `--repo "$GITHUB_REPOSITORY"` sichert den bekannten Zielpfad auch bei checkoutlosem Wiederanlauf.
- SHA-Fence, genau ein GitHub-ZIP-Commit, Bot-/PR-Provenienz und No-Duplicate-Installer-Gates bleiben im Quelltext unverändert. Version v0.9.85.464 in Package/Lock/Baseline/Vertragsregister, PWA, Worker, Changelog und iOS-Build 465 synchronisiert.
- Bestehende Vitest-/Node-Regressionsprüfungen auf das neue Recovery-Kommando ergänzt. Keine neuen Wetterdaten, Kosten, Rechte oder Produktions-Governance; keine Livekarte/realen iOS-Gerätetest vorgetäuscht.
- Source-/Release-Kandidat; kein behaupteter Release vor vollständig grünem Source-PR → Bot → ZIP → Installer → Worker/Pages → Stable-Promotion.

## MID v0.9.85.463 · 13.11.2026 · Original-OPERA-Objektfallback und RUC-Signer-Ablaufisolation

- Verifizierte Stable-Basis: main=mid-stable `1d492743f1d2c38028dae9a01be24e65643537e7`, v0.9.85.462, Installer #43381596669 SUCCESS; fünf Rulesets unverändert.
- Vorhandener OPERA-Handoff #779 @ e7b303c57ab31fa06c1a9ab78698e4354b6017f2 ohne Versionsrückfall übernommen: offizielle Primär-/Ersatzquelle gleicher HDF5-DBZH-Objektschlüssel, 5,5-s-Deadline, NoData/HTTP502 bei beidseitigem Fehler, keine Fehlercache-Veröffentlichung, Quellenheader.
- Wiederhergestellte Versionierung 0.9.85.463 (Web/PWA/Worker/Contracts/Changelog/Package/Lock/Status/iOS-Metadaten Build 464). Kanonische Worker-Module und beide generierten Worker bleiben bytegleich; Release-ZIP ausschließlich serverseitig.
- RUC-Fehlerquelle: Signer-Ablauf in Produktiv-Run 43378017097, keine DWD-Pipeline-/Codec-Integritätsfreigabe. Zulassung darf überalterte *automatisch selektierte* D2-Karten nach bereits geprüfter SHA/Inventarprovenienz optional auslassen; Zukunftszeit, Explizit-Run, SLSA-/NoData-/Vertragsfehler bleiben fatal. 27h-Kern/Originalsnapshot bleibt unverändert. Beide Workflowspiegel synchron.
- Tests: bestehender OPERA-End-to-End-Regressionstest für primär 500, Backup, beidseitigen 502; drei neue RUC-Python-Negativfälle zusätzlich zu bisherigen Gating-/SLSA-Tests. Keine 168h-Wartefrist als allgemeines Release-Gate.
- Noch kein Release-PASS: vollständiges Source-/Core-/Heavy-/Browser-/RUC-/Worker-/Pages-/Stable-Gate und tatsächlicher öffentlicher Original-D2/Sölden-Readback bleiben ausstehend.

## MID v0.9.85.462 · 13.11.2026 · DWD-konforme Taupunkt-/Feuchte-Kohärenz und lokaler Prognoseanker

- Live Source of Truth vor Umsetzung: main=mid-stable `91d8eff4126a928d601dede75c121d8b284b790d`, veröffentlichte v0.9.85.461; fünf aktive GitHub-Rulesets. Installer #43328314344 `completed/success` mit Core/Heavy/Pages/Worker/Stable.
- Reproduktion: Rheidt am 13.11.2026, Bildschirm Aktuell −1 °C, Taupunkt +1 °C, rel. Feuchte 95 %. Fehlendes gemeinsames Gating bei unabhängiger Station-/Modell-Auswahl und stationärer Einzelparametergewichtung identifiziert.
- DWD-Fachquelle: Band Tech v4.0, 6.3, S. 43, Sättigungsdampfdruck C1=6,10780, warme/kalte c2/c3-Werte und Kalt-Inversionssonderfall. Kein erfundener Messwert, keine Rundungs-/NoData-Manipulation.
- Neuer reiner Integritätsalgorithmus im Current-/ForecastLocalAnchor-Pfad: 5 Prozentpunkte RH-Toleranz, originäre Quellenpaar-Prüfung, zeitlicher Versatz ≤30 min sofern bekannt, echte 0 % RH als definierte RH ohne endlichen Taupunkt; keine Änderung der zugrundeliegenden Originaldaten.
- Neue Vitest-Matrix plus neuer verbindlicher Core-Regressionstest `test-current-moisture-0985462.mjs`, synchronisiertes MID_BASELINE-Register und alle Versionsspiegel. iOS Build 463; keine Änderungen an Warn- oder Release-Gates.
- Parallel-PRs #774/#776 bereits via .461 publiziert, keine redundante erneute Integration. #775 und #773 weiterhin qualifikationspflichtige Spezial-Drafts; kein blindes Mergen.
- Erst nach vollem Source-/Core-/Heavy-/Browser-/Release-/Worker-/Pages-Gate als veröffentlicht melden.
## MID v0.9.85.461 · 12.11.2026 · OPERA-Radar-Fallback und RUC-Pages-Artefaktsichtbarkeit

- Basis: main=mid-stable `e84d2d2418cc9f1c190fd95539fb8335960c9d93`, veröffentlicht v0.9.85.460; fünf aktive Rulesets.
- Quellimporte: Radar-PR #774 `d98e9b0516614bbe9f7e5c7fc714440bf5e60d9f` (7 Dateien); RUC-Pages-PR #776 `b49d09a06677f1b42e1935f2a40e567aef7d2299` (5 Dateien), ursprünglich SHA-exakte Git-Blobs.
- EUMETNET-OPERA-Komposit (MeteoGate/ECMWF Backup) CC BY 4.0 mit Lizenz- und Umrechnungsangabe im Karten-Detail; freier, bekannter Host und strikte DBZH-Schlüssel. Keine RainViewer-Proxy-Freigabe.
- GitHub-RUC-Pages-Indexrace (RUC-Run 43315778438): endlich begrenzter zweiwertiger Current-Run-Artefakt-Readback nach Upload, danach Main-/Stable-Gate, keine Neuberechnung der Original-Daten; raw rollback separat geschützt.
- #773 Action-Upgrade wegen unabhängig nicht grüner Paritäts-/27h-Gates nicht integriert; #775 bleibt eigenständiger Review-Ruleset-Pilot und verändert hier keine GitHub-Schutzregeln.
- D2-native FullDomain #446 weiterhin unfreigegeben, solange echter Signer/SLSA/73 Dateien/Browser-/Ortsreadback fehlt.
- Diese Build-/Release-Dokumentation ist ein Kandidaten-Nachweis. Quelle→Bot→ZIP→Installer→Worker/Pages→Stable und Review-/Browser-/RUC-/Security-Gates sind weiterhin verpflichtend.

## MID v0.9.85.460 · 12.11.2026 · RUC P4 Recovery und zuverlässige Release-Diagnose

- Ausgangsbasis: main=mid-stable 30b0be2b95f7b59119fa524c339ab43443c62186 (v0.9.85.459), fünf aktive GitHub-Rulesets.
- Quellpakete: #750 a6ee0904fc3869b88070231eace82e77279b1ee2 (16 RUC-Dateien und Tests) plus #771 01253a0f1f8b49291cc56e30abef50278ae95667 (3 QA-/Dokumentdateien).
- Etablierte RUC-/D2-Signer-Integration bleibt in beiden Workflowspiegeln erhalten; nur P4-Freshness, ecCodes-Nativprobe und atomarer Pages-/SHA-Drift-Schutz ergänzt. Keine ungetestete Direktintegration aus alten Draft-Branchheads.
- Release-Laufzeitdiagnose: begrenzte GET-only 502/503/504-Retries sowie negative 401/403/404/429-Kontrollen; keine neue Releasefreigabeberechtigung.
- Neue Releaseversion erst nach kombiniertem GitHub Source-Gate, regulärem SHA-Bot, ZIP, Installer, Worker/Pages und Stable; bisher nur Source-Kandidat.
- Originaldaten-E2E von #446 mit 72 Feldern, 73 Objekten und NoData-Readback ist hiervon ausdrücklich getrennt und noch offen.
## MID v0.9.85.459 · 2026-11-12 · DWD ICON-D2-Vollgebiet, alpine Radarbeobachtungen und RUC-Sicherheit, GeoSphere-INCA-Punktnowcast

- Published base ef585fdbbfe475146d68868a6b671057f8b52e0d, v0.9.85.458
- PR #765 559d0507e6a63f7f8fa2d73e669b43e2ec5bf08e
- PR #766 6382c1d9553269ec920d73221771ea0f5a1321ef
- PR #767 4f33379666e1b1c0721d5e7e053bd92386020db8
- PR #768 d0f20ba6a27a21089ca4261a8c89d62a1d9a4b94
- Exact #766 Bash-injection hardening merged in both #767 original-signature pipeline workflow mirrors.
- PR #750 RUC-P4 recovery remains excluded; PR #769 INCA point forecast selected with mandatory baseline registry correction; RainViewer access remains disabled without operator approval.
- Required: combined QA, reviews, Source-Gate, bot ZIP, installer, Worker/Pages, Stable and real signed public DWD index/73-object/Client readback.
- Input PR #769: 62eaf652bc571726a766d11da5ce3f2f98f86f7a (7 original paths; four additive Worker fragments merged with #768, source/test files SHA-preserved).

## MID v0.9.85.459 · 2026-11-12 · ICON-D2-Vollgebiet und Alpen-Radar-/RUC-Sicherheit

- GitHub-Basis v0.9.85.458 main=mid-stable ef585fdbbfe475146d68868a6b671057f8b52e0d; SHA-geprüfte Original-Drafts: #765 559d0507e6a63f7f8fa2d73e669b43e2ec5bf08e; #766 6382c1d9553269ec920d73221771ea0f5a1321ef; #767 4f33379666e1b1c0721d5e7e053bd92386020db8; #768 d0f20ba6a27a21089ca4261a8c89d62a1d9a4b94.
- #766-Dispatch-Env-Absicherung hunkgenau in beide RUC-Workflowspiegel von #767 integriert, ohne Source-/SLSA-/Pages-Originalfreigabe zu schwächen. #750 bleibt mit weiterem P4-Recovery-Nachweis getrennt.
- Für 542.040 Zellen, 72 Felder, 73 SHA-bilanzierte Objekte und signierten Originalindex fehlen noch authentischer Signer-Produktivlauf und echte Live-Kartenabnahme. NoData wird nicht interpoliert und der alte 8×9-Crop nicht als Vollgebiet etikettiert.
- #765 frische Produktquellen und Sölden VIS/IR-Fallback; #768 RainViewer ohne Betreiberfreigabe standardmäßig gesperrt. Gemeinsame Browser- und Worker-Tests stehen aus.
- 19 Version-/iOS-/Web-/Worker-/Changelog-Spiegel auf 0.9.85.459 synchronisiert. Release-Dossier und Nutzerhinweise ergänzt; kein Source-/Installer-/Stable-PASS behauptet.
- INCA-Ergänzung (#769 @ 62eaf652bc571726a766d11da5ce3f2f98f86f7a): Der zuvor identifizierte Baseline-Regressioninventarfehler #43246828346 wird durch explizite Registrierung `scripts/test-geosphere-inca-nowcast.mjs` korrigiert. Sölden-Punktforecast als GeoSphere-CC-BY-4.0-Nowcast, kein Radar-Layer, keine amtliche Warnung. Worker-/Aggregate-Hunks mit RainViewer-Sperre aus #768 kontrolliert kombiniert. Kombinierte CI/Review/#740 und alle Produktionsgates müssen am neuen Gesamt-HEAD erneut laufen.

## MID v0.9.85.458 · 2026-11-12 · CodeQL-Sicherheitsanalyse und Release-Provenienz

- Baseline: published main=mid-stable d8ffd44f0cc2f2c9ec1025d28d813fb2fa6d051a (v0.9.85.457), source PR #762 merged, bot #43210338178 success, installer #43210420801 success, active protected rulesets unchanged.
- Input: isolated QA-Draft PR #759 @ 42078f60dda467a88f52556477078c120e97e5b9 (8 paths) selected after exact GitHub diff proved none of those paths changed from parent v0.9.85.455 to published v0.9.85.457.
- Vendor: annotated tag github/codeql-action v4.39.1 resolves to verified commit 9b3254085494b55a0f7c4c2b3d2d52cc712ce370. init/analyze workflow mirror byte-identical; sync script and existing regression expectations updated together. Vendor also has newer tags, intentionally not silently selected.
- QA evidence of isolated input: #43091134402 completed success, including real CodeQL JavaScript/TypeScript and full revision shards. This alone does not authorize integrated .458 release.
- Project review: the read-only quality pilot #760 contains optional actionlint/zizmor findings in its actual CI run #43113814578, despite green outer job via continue-on-error. It is explicitly excluded pending independent findings disposition and scope QA; no weakening of release reviews.
- Provenance correction: previous v0.9.85.457 MID_SOURCE_OF_TRUTH.md retained historical 'unpublished candidate' wording after full promotion. Correct that heading and first preface, preserve historical original SHA details in clearly marked history. No meteorological algorithms, warnings, RUC fields, worker behavior or UI code altered.
- New candidate: v0.9.85.458 with 19 synchronized version mirrors, technical & user-facing notes; must pass full version/Build/regression/security/native review gates before controlled bot merge, ZIP, installer and Stable promotion.

## MID v0.9.85.458 · 2026-11-12 · CodeQL v4.39.1 und korrigierte Release-Provenienz

- Quelle: v0.9.85.457 main=mid-stable `d8ffd44f0cc2f2c9ec1025d28d813fb2fa6d051a`, Merge #762 via Bot #43210338178, Installer #43210420801 vollständig erfolgreich inklusive Worker/Pages. Kein ungesicherter Arbeitsstand übernommen.
- Acht unveränderte Git-Blobs aus QA-PR #759 @ `42078f60dda467a88f52556477078c120e97e5b9`; kein einziger dieser Pfade zwischen Baseline .455 und Stable .457 verändert. GitHub-CodeQL-Tag v4.39.1 verweist nachweislich auf Commit `9b3254085494b55a0f7c4c2b3d2d52cc712ce370`. Beide CodeQL-Skripts (init/analyze), Pin-Synchronisation und vier registrierte Regressionen atomar.
- Input-QA: MID Revision/CodeQL #43091134402 completed/success. Auf neuem .458-HEAD alle Source-/Review-/Ruleset-/ZIP-/Installer-/Worker-/Pages-/Stable-Gates erneut erforderlich; alter Input-Erfolg keine Releasefreigabe.
- Das .457-Dossier enthielt noch den vor der Veröffentlichung gültigen Status 'unveröffentlichter Kandidat'; diese Passage ist nun klar als historischer Stand vor ihrer tatsächlichen Promotion abgegrenzt.
- QA-PR #760 bleibt wegen nachweisbarer Scanner-Findings aus dem optionalen actionlint/zizmor-Pilot #43113814578 ausgenommen. Grüner Outer-Job ist kein grüner Security-Scanner. Kein Rule-Bypass und keine neuen Required-Checks.
- Alle 19 Versionsspiegel einschließlich iOS-Build, PWA/Worker-Cacheversionen und Changelogs synchronisiert. Keine Wettermodelle, amtlichen Warnungen, RUC-Felder, Rendering oder Produktionslogik verändert.

## MID v0.9.85.457 · 2026-11-12 · Karten-Popup, Modellwahl und beratende Review-Konvergenz (Release-Train-Kandidat)

- Nach vollständig grünem Source-PR-Gate #43197076142 stoppte der reale SHA-gebundene Bot #43200353617 korrekt vor Merge: `MID_REVIEW_OPEN_THREAD` (sechs nachträglich eingetroffene Reviewthreads; fünf P2, ein P3). Kein Source-/Installer-/Stable-Bypass und kein manueller Merge.
- Gezielte Revision der sechs fachlich geprüften Reviewbefunde: (1) AGENTS.md verlangt Behebung der Ursache statt Abschwächung eines Regressionstests; (2) Backlog-Dokumentation attestiert keine GitHub-Pfadprovenienz aus bloßem Aufruferinput; (3) der selektive Draft-Lauf installiert bestehende Python-/ecCodes-Abhängigkeiten auch für `test-ruc-map-pipeline-0985305.mjs`; (4) diagnostisch kollidierende, aber nicht ausgewählte PR-Pfade blockieren keine späteren disjunkten Batchkandidaten; (5) `tools/ci/*` wird in den registrierten Referenztests mit durchsucht; (6) numeric `Infinity` bleibt in der Kartenwertprobe NoData, nie Null. Neue adversariale Regressionen zu diesen Fällen; kein neuer Required-Check.
- Alle Originaldaten-, meteorologischen, amtlichen Warn-, Reviewschutz-, Signatur-, Ruleset-, Source-Bot-, ZIP-, Installer- und Stable-Gates unverändert verbindlich. Der nachfolgende exakte Test-/Release-SHA ist getrennt zu belegen; keine vorgreifende Releasebehauptung.

- Verifizierte Ausgangsbasis: main=mid-stable v0.9.85.456 @ 78409f80bfea5112700ff4a119b7c8bd46090c22. Der neue Integrationsbranch ist nicht selbst veröffentlicht.
- SHA-exakte, nicht überlappende Quellübernahme: #761 @ 3652fa42b4da27a01cdf414d457c8a896e72b56a (4 Dateien); #755 @ 6e8258de19ab06f1fab1b33024bbc3703b7e2ae4 (9 Dateien); #757 @ 3d5a2a4e334afc1eb3c2d34dc4c49d6f50c34ab6 (5 Dateien). Die betroffenen bestehenden Quellpfade wurden zwischen .455 und .456 nicht verändert.
- #757: eine statt zweier überlappender Karten-Popups, getrennte Originalwerte von Niederschlag und Begleitfeld für denselben Klick, einheitliche Einheit/Quelle/NoData/0-Darstellung, Abort/Revision-Schutz und fokussierbarer Dialog.
- #755: Modellfamilien und belegte Rasterinformationen; keine zusätzliche Datenquelle, keine modellübergreifende Wetterwert-Fusion, keine spekulativen Länder-/Auflösungskennzeichnungen.
- #761: ausschließlich lesende beratende Zustandsmaschine (keine Erzwingung) mit maximal zwei empfohlenen automatischen Review-Korrekturrunden sowie SHA-/Dateipfad-basierte PR-Backlog-Planung. Bestehende native GitHub-Reviews/Source-/Bot-/ZIP-/Installer-/Pages-/Stable-Gates bleiben unberührt.
- #763 (dringende Nutzerpriorität): vier SHA-geprüfte Vorprüfungs-Tests + zwei unveränderte gespiegelt geführte Unit-Coverage-Workflows und AGENTS.md aus HEAD 0a236d57d60de5132802a5361fd2ae59ad35310c in denselben QA-Train übernommen. Read-only, nur für Drafts von vertrauenswürdigen same-repo chatgpt/*/codex/*; vollständiges Source-Gate, Reviews, Installer, Worker und Stable weiter verbindlich. Einzel-Draft-Coverage-/Preflight-Run #43192194022 erfolgreich, kombinierte Prüfung ausstehend.
- Kombinierte Draft-Vorprüfung SHA `8fc323a2f8b43412a951c8e3cf87a2f1f58d93da` / Actions #43194453557: 37 vorgeschriebene gezielte Quelltests wurden ausgewählt; `test-ruc-composites-horizons-0985308.mjs` scheiterte allein an fehlendem `eccodes` im frischen Runner. Der Draft-Workflow installiert ab jetzt ausschließlich bei explizit ausgewählter RUC-/GRIB-Testfamilie die bestehenden Python-3.12-/`tools/ruc/requirements-pages.txt`-Abhängigkeiten. Keine Tests entfernt, kein Gate abgekürzt; neue Draft-QA ist auf dem neuen SHA erneut zu belegen.
- Browser-/Accessibility-Korrektur nach roten 320px-Classic-Hit-Tests: Mittelpunkt-Schaltfläche wird unter der gemessenen Forecast-Statushöhe platziert (ResizeObserver, Layoutwechsel, Hit-Test), nicht über fest angenommene Pixel. Während Animation zeigt NativeMap einen fokussierbaren aria-disabled 44px-Button ohne aktives Sampling. Vollständige Classic/Next-, Hell/Dunkel-, Keyboard-, 2-Wert-/NoData- und Responsive-Requalifikation nötig.
- Individuelle GitHub-Vorqualifikation: #761 Vitest/Coverage #43169666982 success, #755 #43064440788 success, #757 #43080896179 success; **kombinierte Source-, Core-, Heavy-, Browser- und Installergates ausstehend**. Einzel-PR-Ergebnisse sind keine Releasefreigabe.
- Version W+1 = 0.9.85.457; synchronisierte Client-, Worker-, iOS-, Web-/PWA- und Vertragsspiegel nach unverändertem versionsgebundenem MID-Verfahren. Neue JSON-Release-Notizen in docs/releases/MID_RELEASE_NOTES_0.9.85.457.json.
- Bewusst ausgelassen: RUC #750/#541, AI Router #728, ICON-EU-Originaldaten #748, CI-Vendor-Upgrades #759/#760 und alte überschneidende Drafts. Fachliche DWD-/WMO- und Original-/NoData-Semantik unverändert. Reale iOS-/VoiceOver-Abnahme nicht behauptet.

## MID v0.9.85.456 · 2026-11-11 · DWD-Pollen-NoData, allgemeine Qualitätsregressionen und Release-Train-Diagnostik

- Ausgangsbasis: veröffentlichter main=mid-stable SHA 7272a54ef9a9bd02fa1b6523f0cbf352b9412963 · v0.9.85.455; allgemeiner Integrations-Draft #754 ursprünglicher geprüfter HEAD 88f8c7bb810c1a1bad4af4c3e6de113acc351000, ohne Direktübernahme alter #745-Quellen.
- DWD PollenForecast: 3-Tage-Header berücksichtigt forecastHasMissing auch bei relevanten belasteten Pollenarten. Seven-case Regression für vollständige, teilweise fehlende und gültige Nullwerte. Originalwerte, DWD-WFS und Warnungen bleiben unverändert.
- Registrierte Tests erweitern die Solar-Epoch-Guard-Kopplung, die DWD-Pollen-Beschriftung und den optionalen React-Lazy-Import um Side-Effect-Import-Gegenbeispiele. Keine testseitige Abschwächung oder neue Spezial-Workflows.
- Release-Train-Preflight bleibt strikt read-only und fail-closed; der blockierte JSON-Befund wird vor exit !=0 als Job-Summary ausgegeben und seine Ursachen in stderr sichtbar. Aktive/kanonische Workflowspiegel sind identisch.
- Der unzutreffende .455-Changelog-Satz über einen angeblich aktivierten SHA-Reviewthread-Premerge-Schutz ist in den historischen Textspiegeln korrigiert; PostHog-Dokumentation nennt ausdrücklich die ephemere, sitzungsbezogene distinct_id bei gültiger Web/PWA-Einwilligung.
- Version X.Y.Z.W = 0.9.85.456, W+1 Wartung ohne Major-/Generations-/Feature-Freigabe. package.json, lock, Baseline, Contract-Registry, PWA-Shell/Cache, Clientversion, drei Worker-Versionen, iOS-Spiegel und Xcode-Buildnummer sind in diesem Kandidaten zusammengeführt.
- Vorversions-HEAD Vitest #42980840302 war SUCCESS, keine Behauptung einer erfolgreichen QA auf dem neuen .456-HEAD. Source-/Core-/Heavy-/Browser-/Installer-/Worker-/Pages-/Stable-Gates müssen SHA-genau grün sein; reale iOS- und VoiceOver-Geräteabnahme separat.
- Offene Sicherheitsqualifikation #740/#749 und 16 nicht erledigte Reviewthreads zum gemergten PR #752 sowie RUC-/Karten-Fachbefunde bleiben eigenständige Prüfgegenstände. Dieser Draft erlaubt keine unmittelbare Produktivfreigabe.
- SHA-gebundene Sammelintegration #754 @ c819433afb2569789259c07379d3660ee75f5497 aus Stable 7272a54ef9a9bd02fa1b6523f0cbf352b9412963; RUC-Diagnose NoData-Entkopplung #754 Commit 44fed25f0d6e355887b321cfe6b19d98474cbe3d mit fünf nativen Unit-Negativtests.
- Fünf konfliktfreie Release-Self-Heal-Dateien aus #753 @ da315c9f31486781ba44d6faa1c8e1606bb12e4f, fünf Version-/Cubic-QA-Dateien aus #756 @ a8b9610ce602b12fd975c6fee2a1a0e391811709 und fünf Reviewguard-Dateien aus #758 @ d1b2f0dd54dbc80fdeffa89b96a1fe0b13583cc2 wurden SHA-gebunden in #754 gesichert.
- Review-Readback-Code ist in diesem Draft nur Kandidat. protected.enabled=true beweist die exakten GitHub-Review-/Conversation-Settings nicht. Ein unprivilegierter Snapshot ersetzt kein echtes merge-zeitliches serverseitiges Gate; keine Release-Autorisierung.
- Aktueller gesamter Vor-Dokumentations-HEAD c819433afb2569789259c07379d3660ee75f5497: GitHub Vitest/Coverage #43056493761 completed/success, 28 Testdateien bestanden, 1 Skip, 221 Node-Tests ohne Fehler; source-PR-Gate skipped wegen Draft, vollständige Heavy-/Browser-/iOS-/ZIP-/Installer-/Worker-/Pages-/Stable-Abnahme noch erforderlich.
- Version 0.9.85.456 bleibt ein Wartungskandidat ohne eigenständige neue Karten-/Router-Funktion. Neues #755 Modellfamilien-/Flaggen-UI und #728 externer Router sind wegen eigener Fach-, Kosten- und Release-Gates nicht Teil dieses Kandidaten.
- Korrektur nach aktueller fachlicher Review: RUC-Gewitterdiagnosescore ist kein kalibrierter Niederschlags-PoP und ändert bei fehlendem nativen Akkumulationswert die Niederschlagswahrscheinlichkeit nicht. Menschlich nachprüfbare Wetter-/Review-/Workflow-Regressionen sind bindend.
- Production Branch Guard #23963851 enthält die Ausnahme-Integration #5059236; deren tatsächliche Bot-Identität, Schutzwirkung und ZIP-Folgeschreibbarkeit sind auf dem Release-Aktor noch nicht positiv und negativ belegt. Keine Bypässe und keine stillschweigende Rechteausweitung.
- Self-Heal bootstrap vor erstmaliger v0.9.85.456 Stable-Promotion: wenn der trusted classifier in mid-stable noch fehlt, bleibt retry=false (nie untrusted main/PR-Ausführung). Das ist keine Stable-/Installer-Freigabe.

## MID v0.9.85.456 · 2026-11-11 · Allgemeine DWD-Pollenintegrität und Release-Train-Diagnostik

- Ausgangsbasis: veröffentlichter main=mid-stable SHA 7272a54ef9a9bd02fa1b6523f0cbf352b9412963 · v0.9.85.455; allgemeiner Integrations-Draft #754 ursprünglicher geprüfter HEAD 88f8c7bb810c1a1bad4af4c3e6de113acc351000, ohne Direktübernahme alter #745-Quellen.
- DWD PollenForecast: 3-Tage-Header berücksichtigt forecastHasMissing auch bei relevanten belasteten Pollenarten. Seven-case Regression für vollständige, teilweise fehlende und gültige Nullwerte. Originalwerte, DWD-WFS und Warnungen bleiben unverändert.
- Registrierte Tests erweitern die Solar-Epoch-Guard-Kopplung, die DWD-Pollen-Beschriftung und den optionalen React-Lazy-Import um Side-Effect-Import-Gegenbeispiele. Keine testseitige Abschwächung oder neue Spezial-Workflows.
- Release-Train-Preflight bleibt strikt read-only und fail-closed; der blockierte JSON-Befund wird vor exit !=0 als Job-Summary ausgegeben und seine Ursachen in stderr sichtbar. Aktive/kanonische Workflowspiegel sind identisch.
- Der unzutreffende .455-Changelog-Satz über einen angeblich aktivierten SHA-Reviewthread-Premerge-Schutz ist in den historischen Textspiegeln korrigiert; PostHog-Dokumentation nennt ausdrücklich die ephemere, sitzungsbezogene distinct_id bei gültiger Web/PWA-Einwilligung.
- Version X.Y.Z.W = 0.9.85.456, W+1 Wartung ohne Major-/Generations-/Feature-Freigabe. package.json, lock, Baseline, Contract-Registry, PWA-Shell/Cache, Clientversion, drei Worker-Versionen, iOS-Spiegel und Xcode-Buildnummer sind in diesem Kandidaten zusammengeführt.
- Vorversions-HEAD Vitest #42980840302 war SUCCESS, keine Behauptung einer erfolgreichen QA auf dem neuen .456-HEAD. Source-/Core-/Heavy-/Browser-/Installer-/Worker-/Pages-/Stable-Gates müssen SHA-genau grün sein; reale iOS- und VoiceOver-Geräteabnahme separat.
- Offene Sicherheitsqualifikation #740/#749 und 16 nicht erledigte Reviewthreads zum gemergten PR #752 sowie RUC-/Karten-Fachbefunde bleiben eigenständige Prüfgegenstände. Dieser Draft erlaubt keine unmittelbare Produktivfreigabe.
- **Leit-Integration der zusätzlichen QA-Pakete (11.11.2026):** #753 Self-Heal Commit da315c9f31486781ba44d6faa1c8e1606bb12e4f (fünf geprüfte Dateipfade), #756 Versionsfreeze/Cubic-Disposition Commit a8b9610ce602b12fd975c6fee2a1a0e391811709 (fünf disjunkte Pfade), #758 Review-SHA-Readback Commit d1b2f0dd54dbc80fdeffa89b96a1fe0b13583cc2 (fünf disjunkte Pfade) wurden auf bestehendem #754 integriert; #758 unabhängiger Unit/Coverage-Lauf 43056105991 SUCCESS, kombinierter HEAD c819433afb2569789259c07379d3660ee75f5497 Unit/Coverage 43056493761 SUCCESS, RUC-zensierte Evidenz 43056493717 SUCCESS. Dadurch kein zusätzlicher Workflowname und keine bestehende Release-Gate-Umgehung.
- **Fachkorrektur Viertelstunde:** RUC CAPE/CIN/Reflektivität/Peak können gültig sein, obwohl der native Mengenwert fehlend ist. Mengenkonsens und Niederschlagsphase dürfen dann nicht verändert werden; konvektive Diagnose und MID-eigene Prognosewahrscheinlichkeit können unabhängig einfließen. Fünf neue Tests PASS im Original-Head 44fed25f0d6e355887b321cfe6b19d98474cbe3d; keine DWD-Amtswarnung.
- **Native Review-Absicherung, getrennter Wirksamkeitsnachweis:** Nach Owner-Konfiguration von klassischem main-Branchschutz meldet /branches/main protection.enabled=true, doch Administration:read bleibt 403 und weder ein später offener Inline-Thread noch der ZIP-Direktpush mit echtem Releasebot ist bisher am neuen Regelstand als Positiv-/Negativtest belegt. Neuer Premerge-Scanner läuft erst ab erfolgreicher Promotion des neuen Botcodes; erster Merge weiterhin unter altem Stable-Workflow, daher native Regel als unverzichtbare Voraussetzung. Kein Cubic-Required-Gate, keine eigene Approval-Selbstvergabe.
- **Releasestatus:** 0.9.85.456 weiterhin QA-Draft und kein tatsächlicher Build; ohne aktuelle Source/Core/Heavy/Browser-/Security-/iOS-/Server-ZIP-/Installer-/Worker-/Pages-/Stable-Gates keine Promotion. Karten #755, Router #728, RUC-P4 #750 getrennte Spezialzuständigkeit, keine unqualifizierte automatische Übernahme.
- **Review-Qualifikation November 2026:** 19 neu eingegangene GitHub-Cubic-Inlinefindings auf #754 führten zu Draft-Stop statt ungedecktem Ready; bestätigte P1/P2-Meteorologie-/Premerge-/Version-/Self-Heal-/CSS-/CI-Diagnosefehler wurden auf separaten SHA-gebundenen Commits behoben und negativen Tests unterzogen. Ein erfolgreicher KI-Check allein ist keine fachliche Freigabe.
- **RUC-PoP-Integrität:** Unkalibrierte CAPE-/Gewitter-Signalstärke darf keine Niederschlagswahrscheinlichkeit erzeugen, solange der native 15-min-Akkumulationswert fehlt. Eigenständige WMO-Code-Diagnose (kein Amtswarnsystem) und valide kanonische Menge bleiben separat.
- **Release-Bootstrap und Sicherheit:** Klassische GitHub-Conversationsregel main ownerseitig aktiviert, Production-Branch-Guard-Update-Sperre im bestehenden Ruleset #23963851 lesend belegt. Zusätzlicher GraphQL-Premerge-Botguard gilt erst nach Stable-Promotion. Ein zuvor unpromovierter Self-Heal-Classifier wird auf dem ersten Installationsversuch nicht ersatzweise aus nicht vertrauenswürdigem Kandidatencode geladen.

- **Source Heavy Unified Map – Laufzeitbalancing ohne Ausnahmen (11.11.2026):** Pflicht-Source-Gate [#43074212691](https://github.com/MeteoMartini/MID/actions/runs/43074212691) beendete 11/12 Pflichtshards erfolgreich; 2/3 hatte sieben reale und ungekürzte Kartenfälle bestanden, dann erreichte die separate 20-Zyklen-Speicherprobe das unveränderte 13-Minuten-GitHub-Step-Limit. Keine Karten-, Browser-, DWD-/PoP- oder Testbehauptung wird deshalb grün gerechnet. Die exakt einmalige Speicherprobe wird innerhalb der vorhandenen drei Pflichtshards auf das tatsächlich schnellere 1/3 verlagert, zusätzlich genau ein vollständiger 1024px-Light-Next-Fall aus 2/3 zu 1/3 umverteilt. 24/24 Breite-/Theme-/Designfälle sowie 20/20 GC-/Modellwechselzyklen und beide bestehenden Source-/Installer-Regressionen bleiben Pflicht; 13-Minuten-Step-Limit, Browserassertions, RUC- und Sicherheitsgates unverändert. Ausgangs-SHA c49f92331d826f6d610380fe9def4f6ba89ec242; vollständige neue SHA-/CI-/Originalbrowser-Abnahme erforderlich.

## MID v0.9.85.455 · 2026-11-10 · Datenintegrität, Pollenflug, Meteogramm, DWD-Saisonkarten und bewährter Releasepfad

- Verified Stable base v0.9.85.454 ee7a55b5ece4d3d3687202a95caeb6c5ff615055; 25 blob-identical files from Draft #742 HEAD da7c4509a6c6c6e604bb528051dbdb937ff1d8da and 8 blob-identical files from Review Draft #743 HEAD f782f4585ec631836e57728ee4ea0fc49fa3ea9b; initial integrated commit 1f0f0511d8ec83fa19e048fa816749e85ff43036.
- No conflicting files with RUC v0.9.85.454. Existing mandatory meteorological regressions, Source-/Installer-/Worker-/Pages-/Stable gates are not changed or bypassed.
- Isolated previous Draft Vitest and real CSS production pilot were successful; full current combined Source/Installer and browser/device tests are separately mandatory, not inferred from old candidates.
- Security correction 2026-11-11: the unqualified #740/#745 review GraphQL premerge attachment is excluded from combined release PR #752; both canonical/active source-release workflows preserve the exact released Stable bot SHA blob 8ce47e9135d98d809a4ba9f091028edfb756aabd. No new rulesets, tokens, or merge paths; original issue/review evidence remains separately under open #745/#749. Mandatory Source/Installer/Worker/Pages/Stable gates unchanged.
- User release notes/technical history and all version mirrors must remain complete. No pricing, model providers, Cloudflare plan, permissions or branch-rule changes.
- Die zehn fachlichen Karten-/QA-/Dokublobs wurden unverändert aus dem geprüften Karten-Draft #741 HEAD aee8204e5703a71a7fc77c2f8e4314a0ed8388e7 in den allgemeinen v0.9.85.455-Integrations-PR #745 übernommen. Jedes der zehn Originalblobs war gegenüber Stable ee7a55b5ece4d3d3687202a95caeb6c5ff615055 und dem bisherigen #745-Tree konfliktfrei; #741 bleibt als unveränderte Originalquelle gesichert.
- Isolierte Karten-QA #42829498836 PASS: 111 Vitest PASS/1 SKIP, vier echte Chrome/MapLibre-Geräte-/Theme-Piloten PASS, SVG/PNG-Download und Decode PASS, 194/194 CI-Subtests PASS. Diese isolierte QA ersetzt nicht die neue vollständige Source-/Heavy-/Core-/DWD-/Browser-/iOS- und Installerqualifikation.
- Der allgemeine Source-Gate-Lauf #42831676020 ist auf älterem #745-HEAD wegen Core-Regressionen fehlgeschlagen; 21 Cubic-Threads einschließlich P1-Merge-Evidenz sind nicht fachlich abgeschlossen. Bis zur unabhängigen Review-Triage bleibt das Bündel Draft/NO RELEASE; niemals nach einem nur synthetisch grünen Review-Gate veröffentlichen.
- Bundled workflow/version QA from #751 retained in the read-only preflight; obsolete PR-#701/#685 Draft workflows retired; old #745-only workflow pair excluded. All release claims require current SHA-bound Source and Installer gates.

## MID v0.9.85.455 · General MID Quality + bewährter SHA-Releasepfad

- **Source:** veröffentlichte Stable v0.9.85.454 `ee7a55b5ece4d3d3687202a95caeb6c5ff615055`; initiale selektive Git-Blob-Übernahme aus PR #742 `da7c4509a6c6c6e604bb528051dbdb937ff1d8da` (25 Pfade) und PR #743 `f782f4585ec631836e57728ee4ea0fc49fa3ea9b` (8 Pfade), zunächst Integrationscommit `1f0f0511d8ec83fa19e048fa816749e85ff43036`. Der vollständige SHA-verifizierte Git-Tree auf `fa63a3cd5d97fa28807dd298b1b5ab9f962fb79c` zeigt nach späteren Folgekorrekturen nur noch **12/25** beziehungsweise **0/8** unveränderte Originalblobs; 21 abweichende Pfade benötigen unabhängige Diff-/Reviewzuordnung und dürfen nicht als ungeändert ausgewiesen werden.
- **RUC-NoData-Integrität (QA-Kandidat):** Fehlende oder negative native ICON-D2-RUC-15-Minutenwerte dürfen weder zu trockenen 0 werden noch Niederschlag/PoP der Leitprognose verringern. Echte 0 bleibt verwendbar; 5-Minuten-Peaks nur bei kompletter Zeitabdeckung, Initialisierung T0 nicht als abgeschlossenes Intervall, Phasen nur bei vollständigen Regen-/Schneewasseräquivalenten. Drei Worker-Spiegel und Forecastfusion synchronisiert. Fast-P5 und Release ohne Originaldaten-/CI-Gates gesperrt.
- **Fachverträge:** DWD Pollen -1 != 0, Teilgebiets-/Tages-NoData, volle lokale 3h-Intervalle inkl. DST, UTCI-Provenienz, Skybar ungültige Epochen, Meteogramm Ortswechsel/Persistenz. Offizielle DWD-Warnungsvorgaben unverändert.
- **UI/Performance:** Optional-Pollen-Split mit Offline-Shell, exakte CSS-Kaskade, Produktionsbudgets 1.500.000 B JS / 1.760.000 B CSS unverändert. Ursprünglicher isolierter QA-Run #42819990890: 117 Vitest PASS, ein Skip, 194/194 technische Subtests PASS; **nicht als neuer Release-Gate gezählt**.
- **Security / Releasepfad (aktualisiert 11.11.2026):** Der neue Review-GraphQL-Premerge-Entwurf aus #743/#745 wurde nach dem offenen TOCTOU-Befund bewusst **nicht** in den kombinierten Quellrelease übernommen. Beide `agent-source-release.yml`-Spiegel entsprechen bytegenau dem unveränderten Stable-Bot-Workflow (Blob `8ce47e9135d98d809a4ba9f091028edfb756aabd`). Keine neuen Rulesets, neuen Tokenrechte oder eigenständigen Mergewege. Der Befund bleibt in den Spezial-Drafts #745/#749 offen; originale Review-Threads und lokale Negativtests erhalten. Die bestehenden SHA-, Source-, Installer- und Worker-/Pages-/Stable-Schutzgates bleiben vollständig obligatorisch. GitHub Unit-/Coverage- und RUC-Draft-QA allein ersetzen keine Source-/Installer-Abnahme.
- **Release-Gates:** keine Änderung der etablierten Source→Bot→ZIP→Installer→Worker/Pages→Stable-Kette. Neues v0.9.85.455 Release erst nach vollständiger SHA-/Verspiegelungs-/Regression-/Browser-/Originaldaten-/Securityprüfung als veröffentlicht kennzeichnen. Gegenwärtiges Dokument ist Kandidateninformation, keine Erfolgsmeldung.
- Die zehn fachlichen Karten-/QA-/Dokublobs wurden zunächst aus dem Karten-Draft #741 HEAD aee8204e5703a71a7fc77c2f8e4314a0ed8388e7 in den allgemeinen v0.9.85.455-Integrations-PR #745 übernommen; der aktuelle Vergleich enthält noch **9/10** unveränderte Blobs, der eigene zusätzliche Branch-/Karten-QA-Test wurde später bewusst angepasst. Jedes der zehn Originalblobs war gegenüber Stable ee7a55b5ece4d3d3687202a95caeb6c5ff615055 und dem bisherigen #745-Tree konfliktfrei; #741 bleibt als unveränderte Originalquelle gesichert.
- Isolierte Karten-QA #42829498836 PASS: 111 Vitest PASS/1 SKIP, vier echte Chrome/MapLibre-Geräte-/Theme-Piloten PASS, SVG/PNG-Download und Decode PASS, 194/194 CI-Subtests PASS. Diese isolierte QA ersetzt nicht die neue vollständige Source-/Heavy-/Core-/DWD-/Browser-/iOS- und Installerqualifikation.
- Der allgemeine Source-Gate-Lauf #42831676020 ist auf älterem #745-HEAD wegen Core-Regressionen fehlgeschlagen; 21 Cubic-Threads einschließlich P1-Merge-Evidenz sind nicht fachlich abgeschlossen. Bis zur unabhängigen Review-Triage bleibt das Bündel Draft/NO RELEASE; niemals nach einem nur synthetisch grünen Review-Gate veröffentlichen.

## MID v0.9.85.454 · 2026-11-10 · RUC Pages-/Worker-Diagnose und sichere Provenienz

- Source of Truth: v0.9.85.453 main=mid-stable=ba4901932c33e584167c31c310fb11601e77b6df; integrator copies precisely four files from verified QA PR #732 HEAD e2fe7d832b1514d29f29b110df6d01f40eb24e38.
- Original #732 exact-head Python 13/13 PASS in Actions #42808191010 and complete MID CI core/heavy/CodeQL PASS in Actions #42808190991 attempt 2.
- Observed Pages UTC run and pages-lossless-v1/pages-free-v1/pages-codec-staging-v1 are strict-sanitized; no HTTP request URLs, auth tokens or arbitrary response bodies in diagnostic journal.
- Die .454-Source-PR enthält synchronisierte Paket-/Lock-/Baseline-/Vertrag-/Worker-/PWA-/HTML-/iOS-/Changelog-Spiegel; direkte Versionstests müssen idempotent und ohne Versionssprung sein. Keine MID_RELEASE_TARGET.json oder ungetestete Workflow-Änderung.
- Source PR gate, signed reviewed SHA-bound bot merge, server ZIP, install-mid.yml, Worker/Pages and Stable promotion are mandatory; no gate bypass. The full P1–P5 RUC program remains separately blocked.

## MID v0.9.85.453 · 2026-11-10 · WXCharts-inspirierte DWD-Saisonkarten [Source-Kandidat]

- **SHA-genaue Herkunft:** verifizierte Basis `main=mid-stable=d8852f672a40d26348d214dc85e9a3a1b9d79c1f` (v0.9.85.451); Integrationsbranch `chatgpt/v0.9.85.453-spatial-manifest-qualification`, PR #729, Issue #724. Paralleler .452-AI-Router-Draft und RUC-Spezialbranches unangetastet.
- **Fachumfang:** Im bestehenden Unified-Map-Parameterselektor sind DWD ICON-D2 1-h-Gesamtniederschlag + 2-m-Temperatur sowie 1-h-Gesamtniederschlag + maximales Böenfeld integriert. Paarung nur gleicher Run/ValidTime/Grid/Unit und per bestehenden SHA-Checks nach originalem Modellkatalog; fehlende Werte transparent und gemeinsamer SVG-/PNG-Export mit genau denselben Feldpaaren, Ortswerten und Legenden. Keine künstlichen Schnee-, CAPE-, Blitz- oder amtlichen Warnprodukte.
- **Lizenzen/Quellen:** DWD Open Data CC BY 4.0; WXCharts/MetDesk-Lizenzen schließen die Übernahme von WXCharts-Karten/automatischem Bild-Embedding aus. Keine fremden WXCharts- oder GPL-Code-/Rasterinhalte. Feldmatrix: `docs/implementation/MID_WXCHARTS_SEASONAL_MAP_MATRIX_2026_11_10.md`.
- **Draft-Tests vor Version:** exakt auf Karten-Head `852aae7807a37e7666e0279140eb3741ef59197a` Vitest-/Typprüfungs-Run #42766980983 SUCCESS. Diese Prüfung deckt keinen vollständigen Produktionsbuild, Bundle-/CSS-Budgets, alle Core-/Heavy-Regressionen, Browser-/iOS-Shell, Source-Gate, Installer, Worker-/Pages-/Stable-Gates ab. Für den exakten Versions-HEAD neu prüfen.
- **Ausschließlicher Freigabeweg:** Ready for review nach fachlicher Qualifikation → Source-Gate vollständige Jobmatrix → geschützter SHA-Bot-Merge → Server-ZIP → Installer mit erneuten Vollgates → Stable. Kein manuelles Direkt-Merge/Deploy/Version-Fake.

## MID v0.9.85.451 · 2026-11-09 · Fail-closed Installer-JS-Budget-Reparatur [Sourcekandidat]

- **Unveränderte Basis/Provenienz:** stable v0.9.85.449 `a7c4f432b3b21c24a876527a585fe423a55dcdbe`; das gesicherte unpromovierte Main .450 von PR #722 ist Bot-Source-Commit `ebca121d88088fbaf5240a8ebb6d795fb9f9be89`, `main` ZIP-Commit `ba4669b5d7b1cd7fdd87648df66e0f68749b1098`. Die fehlgeschlagene Installerprüfung #42570011322 (Core 3/4) meldete Main-JS 1.500.098/1.500.000 B (+98 B), CSS 1.759.965/1.760.000 B. Stable .449 unverändert, kein Rollback oder Force-Push.
- **Reparatur:** 48 gleiche JSX-Attributstrings in `src/App.tsx` für 10 Loading-Placeholder-Klassen, 8 Metrik-Icon-Klassen, 17 SVG-Patterneinheiten sowie 13 SVG-Stroke-/Fill-Farbwerte als vier konstante, identische Literale wiederverwenden. Keine sichtbaren Klassen, SVG-Werte, Produkteigenschaften, Wetterberechnungen, Datenquellen, Zeitzonen, Warnfarben, Navigations-/Ladezustände oder Fehlerbehandlungslogik ändern. Unveränderte CSS-/Worker-Sourcen, sämtliche Budgetgrenzen, Tests, CI, Regeln und andere Original-Drafts.
- **Lokale Vorqualifikation:** Ausgangs-`src/App.tsx` SHA1-Git-Blob `4c20c1ac151c31d4eac75614d24392108c3ce280` gegen GitHub-.450 verifiziert; inverse Rücktransformation der 48 JSX-Literale und 4 Konstanten ergibt vollständig byteidentisches Original; TypeScript JSX-Transpilation ohne Syntaxdiagnostik, gezielte Quelltests PASS. Node22-Source-Only-Gate darf ohne gebautes `dist` ausdrücklich nicht als Bundlebudget-PASS interpretiert werden. Vollständige 1084 Core / 6 Heavy, tatsächliches JS-Rohbudget, iOS-/Web-Build und Release-Installer für exakt diesen neuen HEAD noch **NOT VERIFIED**.
- **Verbindliche Freigabe:** Einziger Weg bleibt Source-PR-Gate → geschützter SHA-Bot-Merge → serverseitiges ZIP → `install-mid.yml` → ggf. Worker-/Pages-Gates → non-force Stable-Promotion. Bei erneutem Budgetfehler wieder FAIL CLOSED; keine manuelle Veröffentlichung oder Test-/Grenzwertlockerung.

- **Source-Gate-Laufzeitkorrektur (selber unreleaster .451-Kandidat):** Der erste .451-Gate-Lauf #42575431920 scheiterte nach erfolgreicher JS-Budget-Abnahme durch zwei Browser-Fixture-Scope-Regressionen und einen dritten Browser-Timeout. Drei Original-`currentColor`-JSX-Literale wurden in den von Tests separat extrahierten Komponenten wiederhergestellt; auf HEAD `2ba2f209b1c42c5d5cbc1722d6cc9849b839aea0` bestanden danach Core 1/4 und 3/4 samt Rohbudget, alle sechs Heavy inklusive Favoriten-/Browser- und CSS-Parität. Der zweite Source-Gate-Lauf #42579877193 scheiterte ausschließlich am **13-minütigen Step-Limit von Core 2/4**, 200/270 Tests ohne Fehler bis zum Timeout; zuvor auf #42568701822 Core 2/4 nur 776,3 s unter dem unveränderten 780-s-Limit, andere Core-Jobs 85,5–146,7 s. Deshalb werden durch drei **beidseitige, SHA-genau aus dem Runner-Log begründete Test-Tausche** die vollständigen langsamen Tests `test-compact-profile-location-0985235.mjs` (169,2 s), `test-favorites-profile-0985242.mjs` (147,7 s) und `test-module-css-consolidation-0985170.mjs` (108,0 s) auf die wenig belasteten Core 1/4, 3/4 bzw. 4/4 verteilt. Im Gegenzug drei bestehende reine Quellvertragsregressionen in Core 2/4. Inventar 1084/1084, vier unveränderte Core-Gates, alle sechs Heavy, Umfang 270/270/269/269, Testcode und Testanforderungen sowie sämtliche CI-/Workflow-Timeouts unverändert. Der genaue Allokationsvertrag wird nun durch `test-core-regression-isolated-matrix-0985354.mjs` unabhängig geprüft. **Neue Source-/Installer-Gates noch NOT VERIFIED; keine Tests übersprungen, keine Budgetanhebung oder Stable-Freigabe.**

## MID v0.9.85.450 · 2026-11-09 · Modellpräferenz und Bergwetter-Rohzeitintegrität (integrierter Source-Kandidat)

- **Basis:** verifizierte Stable v0.9.85.449 `a7c4f432b3b21c24a876527a585fe423a55dcdbe`, geschützte `main=mid-stable`, fünf aktive Rulesets. Die Änderungen aus den unabhängig gesicherten Drafts #718 HEAD `f07832eb763baca36757ff65b7ba134087f2c999` (#508) und #719 HEAD `b24ffc16e86b685ac828a564ef044880766b12f4` (#428) sind dateipfad-disjunkt und exakt Git-blobidentisch integriert. Beide Original-Drafts bleiben unverändert.
- **Langfrist 14d+:** Nutzerpräferenz `mid:subseasonal-trend:view` unverändert und synchron/dauerhaft gespeichert. Bei fehlender Familie wird die sichtbare Auswahl nur temporär auf Multi-Modell zurückgeführt, explizit mit Statushinweis, ohne die persistente Wahl zu überschreiben. Wiederverfügbarkeit restauriert die ursprüngliche Anzeige. Bestehende Metric-/Anomaly-/Quellenlogik unverändert.
- **Bergwetter:** `mountainTimeEpoch` validiert lokale Original-ISO-Zeitstempel und vom Anbieter explizit gelieferte feste Sekundenoffsets. Keine Null-Auffüllung fehlender UTC-Offsets, fehlerhafter Kalendertage, Suffixe, doppelter oder rückläufiger Zeitachsen; bei vollständig unvalidierbaren Stunden kein synthetischer erster Stundenwert und keine scheinbar vollständigen Tageswerte. Echte bekannte Offset-0-Werte bleiben gültig; keine unbewiesene IANA-Neuinterpretation von Anbieterzeiten. Schneefallgrenzen-UTC/NoData aus .449 bleibt erhalten.
- **Getestet vor Integration:** unveränderter, manifest-/SHA256-verifizierter 3645-Dateien-Originalquellstand aus Installer `42522992648`; vier Dateiblobs gegen GitHub Drafts exakt, vollständiger Node22-Trend-Pflichttest (33 Checks) und Bergwetter-DST-/NoData-Pflichttest sowie mehrere angrenzende ohne Fremdabhängigkeiten ausführbare Regressionen PASS. Lokales `npm ci --offline` aufgrund fehlender gecachter Pakete (u.a. `yauzl`) blockiert; vollständige Node-/Type-/Vite-/Core-/Heavy-/Browser-/Provider-/iOS-/Installer-/Stable-Gates **noch nicht belegt**.
- **Release ausschließlich nach Source-Gate:** bestehender Draft→Ready→SHA-Source-Prüfung→geschützter Bot-Merge→serverseitiges ZIP→`install-mid.yml`→Worker-/Pages-Gates→Stable-Promotion. Keine RUC-/Worker-Fachlogik, CSS, Warn-/DWD-Originaldaten, Rulesets, CI-Gates oder Performancegrenzen verändert. Verfügbarkeits-/Provenienz-Negativfälle bleiben nach tatsächlicher Live-Abnahme getrennt prüfbar.

## MID v0.9.85.449 · 2026-11-08 · Bergwetter: korrekte Zeitachsen und transparente Modellunsicherheit

- #428/#523: selektiver Bergwetter-Code aus QA-Draft #703; validierte Open-Meteo-UTC-Unixzeiten und ganzzahlige Forecast-Horizonte.
- HTTP200 ohne meteorologisch nutzbare Mittelwerte löst nächsten dokumentierten Variablen-Tier aus; vollständige NoData-Arrays bleiben NoData.
- Unveränderte 1084-er-Pflichtregressionen-/Source-/Installer- und Security-Gates erforderlich; neue reale Provider-Stichproben und QA-Abgrenzungen dokumentiert.

## MID v0.9.85.449 · 2026-11-08 · Alpine UTC-Zeit, echte NoData-Grenzen und ehrliche Modellspanne

- **Freigegebene Basis vor Änderung:** `main=mid-stable=fd1fb594bc2b82913156ef0f8e82e22089379164` / v0.9.85.448, [Installer #42498549995](https://github.com/MeteoMartini/MID/actions/runs/42498549995) abgeschlossen erfolgreich. Diese Quelländerung überträgt ausschließlich den fachlichen Teil des unveröffentlichten Drafts #703 HEAD `730280066f766adf171070fa6abe7fd66589d437` auf einen autorisierten `chatgpt/*`-Branch, Original-Draft unangetastet.
- **UTC:** Ensemble-Mean-Abruf `timeformat=unixtime`, numerische monoton steigende Unix-Sekunden, keine hypothetische UTC+0-Interpretation fehlender Fixoffsets. Feld-/Zeit-Längen prüfen und ungültige Modellpunkte konsequent als NoData belassen.
- **Provider-Horizonte:** Open-Meteo verbietet gebrochene `forecast_days`-Werte; MeteoSwiss CH1/CH2 senden ganzzahlige `forecast_hours=34/12`, andere Modelle ganzzahlige Tageshorizonte. Unplausible Horizonte fail-closed.
- **Echte Stichproben:** CH1 34 UTC-Zeiten / 30 gültige Schneefallgrenzen / 4 null, CH2 12/12 gültige; DWD ICON-EPS Mean bot bei einer Prüfung 24 UTC-Zeiten, aber 8×24 null-Felder trotz HTTP 200. Neu: `snowLineHasUsableMean` nimmt keinen vollständigen NoData-Body an, sondern probiert bei solchen Antworten die bereits vorhandenen engeren Variablentiers. Kein Beleg für allgemeinen DWD-Ausfall und keine synthetische Werteauffüllung.
- **Unsicherheit:** Unsichere/missing Spread-Felder bleiben missing. SVG verbindet keine getrennten Datenlücken zu scheinbaren Konfidenzbändern; echter Median bleibt erhalten. Bisher aus Modell-Mittelwerten und angenommenen Streuungen erzeugte Pseudoquantile sind keine echten Einzelmember-Perzentile. UI beschriftet diese deshalb `Modellspanne (Näherung)`, nicht mehr als „10–90 %“.
- **Tests:** Die Pflichtregression `scripts/test-mountain-snowline-dst-nodata-0985415.mjs` ist in allen Inventaren ergänzt (1083 → 1084). Isolierte UTC/DST-, Horizont-/Spread-, NoData- und Quantilprüfungen wurden ausgeführt, einschließlich 19/19 Tests mit exakt aus GitHub entnommenen Helperausdrücken (nicht vollständiger TS-/App-Test). Drei tatsächliche Originalanbieter-Readbacks, aber **keine vollständige Verfügbarkeits- oder iOS-Geräteprüfung**. Relevante Originaldaten-/IANA- und UX-Statusgrenzen in `docs/implementation/MID_C449_MOUNTAIN_UTC_NO_DATA_QA_DRAFT.md`.
- **Freigabe:** Dieser Nachweis ist keine Releasefreigabe. Vollständiges Source-PR-Gate auf exaktem HEAD, Security/Buildbudget, vier Core-/sechs Heavy-Gruppen inklusive Browsertests, iOS-Shell, kontrollierter SHA-Bot-Merge, serverseitiges ZIP, Installer, Worker-/Pages-Gates und Stable-Promotion zwingend. Keine Worker-/DWD-/RUC-Fachlogik, Warn-Schwellen, Tests oder Regeln entfernt; Versionierung folgt dem normalen Buildvertrag. Parallel-RUC bleibt eigenes Work.

## MID v0.9.85.448 · 2026-11-08 · RUC: veraltete vorbereitete Datenpakete früher erkennen

- WE RUC 1.5 / #704 / #541 / PR #707: Authentifizierter negativer SHA256-Vertragsvorfilter aus versiegeltem Prepare-Job unter exklusivem mid-pages-Publish-Lock. Reuse ohne frühe authentifizierte Evidenz bleibt beim vollständigen admit().
- Nachgelagerte GitHub-Artefakt-ID/Digest-, Byte-/Originaldaten-/27h-/EPS-/Bitmap-/NoData-/Codec-/JS-/Worker-/Pages-/Rollback- und Stable-Guards bleiben obligatorisch; Hash-Match ist keine Positivzulassung.
- Isolierte Python-PR-QA #42495706947 auf Vorversions-HEAD: 9 neue Negativtests, 12 Snapshot- und 6 Shared-Pages-Regressionsfälle PASS. Vollständiger .448-Source-/Installer-/Live-P5-Nachweis vor Veröffentlichung separat erforderlich.

## MID v0.9.85.447 · 2026-11-08 · Verbindlicher Releaseprozess und effiziente Agenten-Zusammenarbeit

- SHA-selektive Zusammenführung der Governance-Drafts #702 und #687 auf Stable .446.
- Konfliktfreie normative Ergänzungen; getrennte Source-/Bot-/Installer-/Worker-/Pages-/Stable-Gates weiterhin zwingend.

## MID v0.9.85.447 · 2026-11-08 · Verbindlicher Source-Release-Einstieg und ressourcenschonendes Agenten-Routing

- **Quelle:** released Stable .446 `5e25ab60b365950a54a7d113483e8bf519911113`; authorisierte neue Integration `chatgpt/v0.9.85.447-governance-702-687`. Original Governance-Drafts #702 HEAD `092371c27b3d852b1865e2a6d800a22a34c4d54b` und #687 HEAD `091fc4cce44d72b22651196674bb27cebd004a32`; nur SHA-verifizierte additiv kompatible Quellteile importiert.
- **Releasevertrag #702:** tatsächlicher Draft→Ready→vollständiger Source-PR-Gate→SHA-Bot→serverseitiger ZIP→Installer→Worker/Pages→Stable. CODEOWNERS/Reviews gelten ausschließlich nach den wirksamen Schutzregeln; keine künstlichen externen Approvals oder Umgehungen. RUC-168h-SLO ist getrennt vom vollständig zwingenden Release-Gate.
- **Routing #687:** begrenzte Nutzeraufträge, GitHub als einzige Codequelle, Copilot-Issue→untrusted Draft, Kilo GitHub nur read-only, Kilo-Code über bestehenden ref-freien Handoff, Replit nur UI-Handoff; Verfügbarkeit, Kosten und Rechte prüfen; keine autonomen weiteren Aufträge, Monitoring oder Produktion.
- **Dateivertrag:** Normdateien `AGENTS.md`, `MID_CHATGPT_GITHUB_CONTRACT.md`, `.github/copilot-instructions.md`, `.kilo/skills/mid-handoff/SKILL.md`, `README.md` rein additiv; vier Originaldokumente plus versionierter Bundle-Nachweis. Keine Source-/WMO-/DWD-/Warn-/Wetterdaten-/Fachlogik- oder CI-Workflowänderung. Worker-/PWA-/iOS-Versionen nur synchron gespiegelt, keine Laufzeit-Funktionsänderung.
- **Qualität:** Beide Ausgangs-Draft-SHAs und neue Git-Blobs, aktuelle GitHub-Schutzregeln und Parallel-PRs geprüft; vollständige Source-Core-/Heavy-/Browser-/Security-, Installer-, Worker-/Pages- und Stable-Gates auf **finalem** .447 Source-Head sind bis zur tatsächlichen GitHub-Prüfung **NOT VERIFIED**. Kein extra abgekürzter Dokumentationsrelease; keine Freigabe allein aus diesem Changelog. Parallel Bergwetter-Draft #703 getrennt.

## MID v0.9.85.446 · 2026-11-07 · Gebündelte RUC-/Modellkarten-Korrekturen (Integrationskandidat)

- **Basis** main=mid-stable v0.9.85.445 SHA b6526e7c5c24035bd1a75b87b77e7bb8e821c334; fünffache Git-Blob-Übernahme auf unabhängigem chatgpt/*-Integrationsbranch aus Drafts #700, #684, #695, #698, #685 (exakte Heads in docs/implementation/MID_446_BUNDLED_INTEGRATION_REVIEW.md).
- RUC-P0: EPS20-H00-Index-Verfügbarkeit 20×28, fail-open bei nicht interpretierbarer Quelle/Timer/NoData, nur negative Readiness; 4 begrenzte parallel laufende Member-Index-Abrufe, 14s Hard-Limit, 240min Pages-Maximalalter und nur exakt +1h Laufabstand. Reale 22Z-Teilveröffentlichung zuvor getrennt belegt (96/171/284/427 von 560); nicht als GRIB-Feldwertnachweis missverstehen.
- Originaldaten: drei DWD-RUC-Runs und drei D2-Zyklen mit 3×72-Feld-Auswahl wurden ausschließlich lesend qualifiziert. Keine P95-/CAS-Publisher-/FullDomain-/Client-Abnahme hierdurch.
- RUC-P4: Healthgate-Fehlersicherheit gegen HTTP200-Nonobjects und CLI/Pages/Worker-Konvergenz; kein verteiltes Fencing durch diesen Kandidaten nachgewiesen.
- Karte: zell- und gültigkeitszeitbezogene Phasenpriorität RUC → D2 → EU → global, UTC-Endstempel-/NoData- und Provenienzkorrekturen. Keine Wetterwerte synthetisch zu 0; RUC/D2 15-min Originalfelder nicht mit stündlichen EU/global-Feldern gleichsetzen. WMO/DWD, amtliche Warnungen unverändert.
- Alle Versionsspiegel, Benutzerhinweise und technischen Nachweise müssen auf demselben exakten Integrations-SHA geprüft werden; Source/Core 4/4, Heavy 6/6, Responsive/Web/iOS-Shell/Widgets, Worker/Pages, unabhängiger Review und normale Installer-/Stable-Gates bleiben bis zum tatsächlichen PASS **NOT VERIFIED**.
- Kein direkter Merge, kein manuelles ZIP, kein Force-Push. Erst offizielle Releasekette darf v0.9.85.446 als veröffentlicht melden.

## MID v0.9.85.443 · 2026-11-06 · Sichere Copilot-Zusammenarbeit

- Original PR673 selektiv und ohne neue Rechte integriert; vollständige normale Releasegates zwingend.

## MID v0.9.85.442 · 2026-11-06 · Temperaturreferenz und Diagnoseauswahl

- Keine meteorologischen Daten oder PostHog-Sendegrenzen verändert.

## MID v0.9.85.441 · 2026-11-06 · Wolken- und Modellwetterkarten ohne weiße Ladebilder

- MapLibre ImageQuadLayer: staging mit 0,1 % Deckkraft; Freigabe der 350-ms-Überblendung erst nach erfolgreichem Bildladen, MapLibre-Renderdurchlauf und isSourceLoaded der neuen Bildquelle.
- Letztes geprüftes Kartenbild bleibt auch bei langem Textur-/Source-Ladevorgang erhalten; Fehler und superseded Zeitschritte räumen ausschließlich noch nicht dargestellte Kandidaten ab. Überblendung wartet auf vorausgehende Animation.
- Bestehende Pflichtregression scripts/test-map-components-0985428.mjs um verzögerte GPU-Bereitschaft, leere Erstansicht, Lade-/MapLibre-Fehler, rasche Auswahl, Reduced Motion und Listener-/Source-Cleanup erweitert.
- Keine Änderung an DWD-/ECMWF-/ECCC-Feldern, WMO-Wettercodes, SYNOP-Symbolen, Run-/Zeitsemantik, amtlichen Warnungen, RUC-Daten oder normalen MapLibre Layer-Prioritäten.
- Vollständige Source-/Installer-/Worker-/Pages-/Stable-Gates und reale Browser-/Responsive-Prüfung erforderlich; das Prüfergebnis ist im Quellstand vor erfolgreicher CI nicht behauptet.

## MID v0.9.85.440 · 2026-11-06 · Zuverlässige automatische Browserrevision

- Vier browserabhängige Revisionsjobs auf Ubuntu 24.04 gepinnt; Playwright 1.56.1 kann Chromium und WebKit mit unverändertem Prüfumfang installieren.
- Kanonische und gespiegelte Revision-Workflows SHA-gleich; neue negative Runner-Regression erhöht das Pflichtinventar auf 1082.
- RUC Preprocessing, Wetterdaten, Worker-/Pages-Release und amtliche Warnungen bleiben unverändert.

## MID v0.9.85.440 · 2026-11-06 · Browserkompatibilität der MID-Revision

- Vier browserabhängige MID-Revisionsjobs auf GitHub Ubuntu 24.04 gepinnt (Playwright 1.56.1); drei browserunabhängige Runner unverändert.
- Kanonischer Workflow und aktiver Spiegel identisch; alle zehn Shards, Browser-/WebKit-Installation und fail-closed Abschlussprüfung unverändert.
- Neue Runner-Negativregression; Pflichtinventar 1081 → 1082. RUC-Produktion/Worker-Verhalten unverändert, separat read-only überwacht.
- Vollständiger Source-Gate/Installer/Worker/Pages/Stable-Pfad bleibt zwingend.

## MID v0.9.85.439 · 2026-11-06 · Gleichmäßige Kartenübergänge und markante Gefrierpunktachsen

- Same-Model-Frame-Retention für Wolken/SIGWX während eines Laufwechsels; Renderer-Identität bleibt über Lauf- und Zeitschrittwechsel stabil. Modellwechsel behalten die bisherige strikte Trennung.
- Angezeigter Vorhersage-Vorlauf folgt während des Ladens dem tatsächlich sichtbaren Frame.
- Gefrierpunktlinie und Nullgrad-Achsenlabel in Stunden-, 7-Tage-, Horizont- und Ensemble-Temperaturdiagrammen hervorgehoben; gemeinsame 7-Tage-Kurve erhält Widget-Parität.
- Keine Änderung an Wetterdaten, Modellwahl, Warnungen oder RUC-Pipeline.

# MID v0.9.85.435 · evidenzgebundene Kurzfristaussagen

Basis: vollständig promotierter Stable .434 `994ea3bcf1ab20e7036f50a92b7033b44b538804`. Geprüfter Original-PR #668 @6245531ac82a6fb083d7110ddc725ba8cef93e67. Uneingeschränkte24h-Negativaussage nur bei lücken-/überlappungsfreier absoluter Zeitdeckung, maximal stündlichen finalen Buckets und endlichen nichtnegativen Mengen UND Böen in allen Buckets. Teilabdeckung ausdrücklich markiert, echte Signale bleiben priorisiert. Bestehende Originalregression um unabhängige Grenz-/Negativfälle verstärkt; vollständige Source-/Installer-/Worker-/Pages-/Stable-Gates bleiben zwingend. Keine amtliche Entwarnung und keine Änderung an Warnungen, Datenbezug oder Meteorologiefarben. Weitere7d-/Nowcard-/Nebel-/PoP-Auditpunkte sind nicht durch diesen begrenzten Fix erledigt.

# MID v0.9.85.434 · UI-Ergonomie, ruhige Ladeflächen und vollständiges Webbudget

Verifizierte Basis main=mid-stable .433 `5a12f7204b8b2a9305be0a9adefa3862648a3101`, vollständiger Installer42065087192 success. Parallele PostHog-Integration und Konfigurationsneubau #666/#667 erhalten. #663/#664/#665 integriert: 44px-Griffe mit passender Gridspalte, Pfeile und gemeinsame kompakte/Coarse-Pointer-Ziele; Pointer-Abbruch-/Unmount-Bereinigung, Positionsstatus, eindeutiges Mehr-aria-current und neutrale Ladeflächen einschließlich reservierter Kartenhöhe. Historischer CSS-Golden unverändert, zehn exakt geprüfte autorisierte Änderungen. Ausschließlich zwei unreferenzierte native Masterkopien entfallen aus generiertem Web-Dist; Quellen/iOS/PWA-Icons unverändert. Vollständiges Budget ohne angehobene Grenzen grün, 125 beibehaltene Dateien im A/B-Build bytegleich. 1079 Pflichtprüfungen, davon lokal1070 unterschiedliche Core erfolgreich und drei Chromiumfälle umgebungsbedingt blockiert. Sämtliche regulären Source-/Installer-/Worker-/Pages-/Finalize-Gates auf endgültigem SHA bleiben zwingend. Nachweis: `docs/implementation/MID_C55_UI_434_QA.md`.

# MID v0.9.85.432 · UI-Ergonomie und geprüfter Kilo-Handoff (Kandidat, nicht veröffentlicht)

Basis Stable .431 `77de0e326d586274d5f42f0ea63827a887d1b147`; #663/#664/#665 integriert. Korrekte 44px-Gridspalten und Pfeile, Pointer-/RAF-Abbruchbereinigung, Screenreader-Positionsstatus, eindeutige Mehr-Semantik und neutrale Ladeflächen. 1077 Pflichtinventar, Node22-Types/Vite und gezielte Interaktions-/Golden-Prüfungen erfolgreich. Gesamtbudget und reale Browser-/Installerabnahme weiterhin blockiert; keine Stable-/Veröffentlichungsbehauptung. Vollständige Evidenz/Prüfzähler und Grenzen: `docs/implementation/MID_C55_UI_432_QA.md`.

# MID v0.9.85.431 · Open-Meteo-Watch als begrenzte Betriebskorrektur

Stable .430 `e9b798a42d7e0e55e07d83858c92a6eaa04a96a9`. Sämtliche aktiven GeoSphere-AROME-Einstiege vor HTTP gesperrt, historische Kennungen erhalten. Browser-/Worker-Quoten: plausible absolute Minuten-/Stunden-/Tagesresets, gewichtete Header, erfolgreicher Body, Queued-Release-Rennen, lange Wartezeiten, Abbruchbereinigung und bestehendes Retry-After geschützt. 53 neue deterministische Fälle, aktive Retirement-Selektoren und vorhandene Zeit-/Feld-/Fallbacktests. Reale fünf heutige kleine Originalantworten aus #658 unverändert wiederverwendet; keine DWD-Massenläufe. Vorhandene Source-Classifier-/Ruleset-/Budget-/URL-Allowlist unverändert. Source-/Heavy-/Chromium-/Installer-/tatsächlicher Worker-.431-/Pages-/Stable-Nachweis noch erforderlich; C-LAEF/RRFS bleiben gesperrt. #658 ist als geprüfte passive Utility mit14 isolierten Transport-/Drift-/Objekt-/Issue-/Autorchecks mitgeführt; erste vollständige Kilo-Live-Nutzungsabnahme gesondert offen.

# MID v0.9.85.430 · UI-P0 und Cache-QA-Release-Recovery

Stable .428 6f08117ed0862c1573fec5c48844136b83e22bd5; fehlgeschlagener .429-Installer41926760038, verifizierter main bb3407178d225fe8e8143048438446b1b6c92543 (zwei Commits ahead, kein Verlust). Vorhandene UI-P0-Quellen vollständig erhalten. Node22.16.0 reproduziert den originalen Fehler actual1/expected0; instrumentierter CacheStorage-Mock zeigt Response.clone Body consumed. Neue bytebasierte Fixture besteht12 Wiederholungen mit22 Fällen; Löschfehler, genau ein isoliertes Cache-Drop und leeres Ergebnis weiterhin zwingend. Keine produktive Cache-/Fachlogik, kein Budget/Timeout geändert. Nur vollständiger Source-/Bot-/ZIP-/Installer-/Worker-/Pages-/Stable-Pfad erlaubt Freigabe. #658 bleibt getrennt.

## MID v0.9.85.429 · 2026-11-04 · Kilo UI-P0

Verifizierte Stable-Basis `6f08117ed0862c1573fec5c48844136b83e22bd5`, Ursprung aus Kilo-Commit `c68a7778a6a785ed34e8a3dc7da89159d7260c04`, Draft-Handoff #657. Bottom-Tabs, Favoriten/Warnungen, Touchziele, Fokus, mobile Legenden und Safe-Areas; kanonische CSS-Quelle statt direkter Editierung generierter Datei. Eigenen Test `scripts/test-kilo-ui-p0-0985429.mjs` in beiden verpflichtenden Regressioninventaren ergänzt. Keine amtliche Warn- oder Modelllogik geändert. Keine Releasefreigabe ohne vollständige Source-/Installer-/Worker-/Pages-/Stable-Gates.

## MID v0.9.85.428 · 2026-11-04 · Kartenbausteine

SHA-gesicherte Integration der drei MID18.2.73-Bausteine. RAM/Disk 24MiB, 20min TTL ohne Zukunftszeiten; bounded field streams, gleicher URL/SHA/Byte-Vertrag dedupliziert, unabhängige Abbrüche. Pointer bleibt no-store; Feldvalidatoren und Decoder unverändert. Originalpatch-Exportanker und Nullzugriff korrigiert. Gleiche Modell-/Run-/Time-Konturen und Cross-Panel-Raw-Preferences; schematische ww4677-Modellzeichen mit gemeinsamen SVG-/PNG-Legenden. Primärquellen-Fußnote bei96/99 berücksichtigt. Keine neue Quelle/Produktionsdatenfreigabe. CI/Source/Installer erforderlich.

# MID v0.9.85.427 · PWA-Marken und Budget-Dateinachweise (Releasekandidat)

Verifizierte Stable-Basis .425 / 7e998730daaa4a409cd3e15d4f4cf0f70efaaeda. Selektive Sammelintegration #652 @ 999aa5601d06431b5c4f568d97afa86080f2efe4 und #653 @ 11f63707d4d231ac7626ca006b2b5e1362636307. Reale Registrierungsupdate-Abnahme .425→.427 einschließlich Waiting/Activate/Controllerchange/Healthy, Offline-Alias-/Theme-Decodes, Rollback und beschädigtem Update bestanden. Reproduzierten Aktivierungsdeadlock behoben: Client-Navigation wird vor Abschluss des activate-Events beauftragt, ihre Antwort jedoch nicht innerhalb dieses Events abgewartet. Budget-Dateireport und CI-Artefakte erhalten; keine Budgetgrenze verändert. Nachweis: docs/implementation/MID_PWA_BUDGET_INTEGRATION_0.9.85.427.md. Erst reguläre Source-/Bot-/Installer-/Worker-/Pages-/Finalize-/Stable-Gates erlauben eine Veröffentlichungsbehauptung.

# MID v0.9.85.425 · Niederschlagsintervalle konsistent dargestellt

Skybar und Profildetails verwenden dieselben tatsächlichen Akkumulationsintervalle. Beispielsweise werden 0,2 mm in 15 Minuten in beiden Ansichten mit 0,8 mm/h ausgewertet. Der Release enthält außerdem die Zielzeitzonen-Korrektur der Regionalensembles aus .424.

# MID v0.9.85.424 · Ortszeit für Regionalensembles

Regionalensemble-Prognosen werden nach dem verifizierten Kalender des Zielorts ausgewertet. Die Tagesmengen berücksichtigen Zeitumstellungen mit 23 bzw. 25 Stunden. Die ursprünglichen UTC-Zeitpunkte und die Datenherkunft bleiben nachvollziehbar. Abgeleitete Caches berücksichtigen die Zielzeitzone.

# MID v0.9.85.423 – Karten und 7-Tage-Vergleich

Kartenexporte werden erst bei Bedarf geladen. Die Karte hält beim Laden ihren Platz. Der 7-Tage-Vergleich lässt sich per Tastatur horizontal scrollen.

## MID v0.9.85.417 · 2026-11-03 · meteorologische Schnee-Hinweis-Integrität + Skybar-Vierstufen

- Ausgangspunkt live SHA-verifiziert `main=mid-stable` v0.9.85.416 `2f9806fe1349e9b35001f8aa313e127f888dee91`, fünf aktive GitHub-Rulesets, 38 Normverträge und 1.064 Pflichttests. Parallele Draft-Änderung #634 (Skybar) bleibt unabhängig und wird weder ungeprüft gemergt noch auf Hauptbranches geschrieben.
- `src/weather-src/30-ensemble-climate-hazards.tsfrag` und daraus bestehender Aggregate-Spiegel `src/weather.ts`: Ende des veröffentlichten 168h-Hinweiszeitraums als echter Epochengrenzwert; zusätzliche +72h nur als zeitlicher Prognosekontext, NICHT zum Qualifizieren von MID-Warnschwellen außerhalb des Warnhorizonts. Vollständige Niederschlagssummen und Warnklassen werden ausschließlich innerhalb der ersten 168h geprüft; adversarielle Gegenprobe 0,2cm Tag7 + 25cm Tag10 darf keine 25cm/72h-MID-Warnung erzeugen. Keine MID-Warnung mit Ereignisanfang an/außerhalb der Grenze. Kein pauschales „Tag 6–7“; dynamischer Prognosetag aus Ereignisbeginn, 48h/120h Unsicherheitscharakter weiter klar. Für eigene leichte Schneesignale ab +120h: <1cm bei 6/12h, <3cm bei 24/48/72h lediglich in regulärer Prognose (eigener nichtamtlicher MID-Relevanzfilter). Sub-1cm-Mengen als solche etikettieren; ab 1cm höchstens zum nächsten Zentimeter aufrunden statt der bisherigen Pauschalspreizung. `src/dwdWarnings.ts` Kurz- und Narrativwerte für Spuren repariert, analytische DWD-artige Schwellen und Originalwarnungen unverändert.
- `src/detailSkyBar.ts` klassifiziert bekannten Gesamtwolkenanteil Cloud>=50 grau bzw. <50 tagsüber Wolkenlücken gelb, 45% cloud/100% unabhängige sunshineDuration führt zu Stufe 1/4. Bei fehlenden Wolken weiterhin echte Sonnenminuten als gekennzeichnete Ersatzquelle. Vier Klassen 50/62.5/75/87.5 %, Stroke 2.4/3.6/4.8/6 SVG; Overlay und Tageslichtclip unverändert. Einstellungen, Overlay-Provenienz und 90min-SVG-Titel angepasst.
- Bestehende sechs relevante Skybar-Regressionen semantisch angepasst, nicht abgeschaltet. Neu `scripts/test-warning-snow-horizon-coherence-0985417.mjs` inkl. Fällen Tag10, 0,4cm/4cm im Prognosehorizont, +120h, korrektem Modellbetrag/„unter 1cm“, dynamischem Lead, 45%/100%-Konflikt. Baseline-Pflichttests 1.065, Versionsspiegel v0.9.85.417, iOS Build 418.
- Verbindliche präzisierte Verträge `MID_WARNING_HYBRID_CONTRACT.md` und `MID_24H_PROFILE_STORY_AXIS_CONTRACT.md`. Release nur per Source-PR-Gate auf genauem HEAD, SHA-gebundenem Bot, serverseitigem ZIP, `install-mid.yml` Core/Heavy Worker/Pages Finalize → Stable; Belege abzuwarten. Keine DWD-/RUC-/Fast-Vollgebietsdaten-Aktivierung.

## MID v0.9.85.416 · 2026-11-03 · Abgleich der Originalbilder und Core-Changelog-Reparatur

- Vorgänger-Commit von PR #641 hatte die historischen CHANGELOG-Spiegel gelöscht und dadurch historische Regressionstests in allen Core-Shards verletzt. Beide Changelogs werden vollständig und bytegleich aus dem originalen `.415`-Stable wiederhergestellt, mit `.416`-Eintrag ergänzt; Tests unverändert streng.
- Originalbilder 02.11.2026: echte HTML/DOM-Reihenfolge 14d Temperatur/Unsicherheit → Wochenstreifen → Phasen; 7d-Kompaktkarten als horizontale Zeilen; 7d/14d-Diagramme gestapelt und mobile Tabellen bleiben horizontale Matrizen. Meteorologische Werte, Unsicherheiten, Warnungen, RUC/D2, 38 Verträge und Gates unverändert. Visuelle Browser- und reale iOS-Abnahme sind weiterhin getrennt.

## MID v0.9.85.416 · 03.11.2026 · Typografie-/Konsistenzkorrektur 7d/14d

- Exakter Quellausgangspunkt: veröffentlichtes `main=mid-stable` v0.9.85.415 SHA `c96c35531e44a868a71705f9244c6be83ff45213`; autorisierter Integrationsbranch `chatgpt/v0.9.85.416-forecast-design-coherence`. Keine auf ältere Entwurfsbranches zurückgesetzte Arbeit.
- Neue 7d- und 14d-Bausteine nutzen die vorhandenen MID-Inter/System-Schriften, `--mid18-text-*`- und `--mid-surface-*`-Tokens. Schalter, Karten, Tabellen und Diagramme wurden hinsichtlich Schriftgröße, Gewicht, Abständen, Rahmen und Schatten vereinheitlicht, 44px-Touchziele und Fokuszustände erhalten.
- Drei klar benannte Ansichten: „Übersicht“, „Diagramme“, „Tabelle“. Sichtbare Entwicklungskennungen A/B/C entfernt, interne `standard|charts|table` bzw. `compact|charts|days`-Persistenzschlüssel und alle Originaldaten-/Detailfunktionen unverändert.
- Source-Regressionen aktualisiert und um konkrete Terminologie-/MID-Token-Kontrakte erweitert; keine Prüfmatrix oder Sicherheitsfreigabe abgeschwächt. 1.064 vorgeschriebene Regressionen, 38 Vertragsregistereinträge und fünf aktive Branch-Rulesets unverändert.
- Versionierung: alle Release-Spiegel v0.9.85.416, iOS Buildnummer 417, zwei SW- und zwei Worker-Mirror synchron. Kein Modell-/RUC-/WARN-/Quellenalgorithmus geändert; Worker nur Versionsstempel.
- Freigabe nur nach vollständigem exakt SHA-gebundenen Source-PR-Gate, kontrolliertem Release-Bot-Merge, serverseitigem ZIP, `install-mid.yml` mit Core/Heavy/Worker/Pages/Finalize und Stable-Readback. Realer iOS-/VoiceOver-Hardwaretest ist separat zu belegen.

## MID v0.9.85.415 · 2026-11-03 · Design-WE 7d/14d Sichtbarkeit und echte A-Kompaktheit

- Design-WE-1.2-Sammelergänzung statt eigenständigem unveröffentlichten .416-Zwischenbuild: 7d A eigenständige 7 kompakte Tageskarten mit Originalicons, Temperatur, Niederschlag/PoP, Wind/Böen und Sonne/UVI; Originaldarstellung einschließlich Tages-Skybar, vollständigen Ensembles und Stundenprofil wird ausschließlich für den aktiv gewählten Tag **inline** direkt darunter gemountet, kein Legacy-Duplikat für die übrigen Tage. B/C Visual-/Tabelle-Hierarchie optimiert, A-Toggle und C→A als getrennte Bedienpfade.
- 14d A um drei Phasen, zwei horizontal/Keyboard-zugängliche Wochenstreifen, 14 Piktogramm-/Datenkarten, Ensembletemperaturkurve erweitert; B vier getrennte Grafiken, C echte 14-Tage-Tabelle; Original-Tagesdetails in bestehendem Panel und aufrufbar mit adaptivem scroll/focus nach Nutzeraktion, keine erzwungene Bewegung bei prefers-reduced-motion.
- Die bestehenden verpflichtenden Responsive- und Browser-QA-Verträge wurden nicht gelöscht: H-Regression prüft explizit nur einen kanonischen Tag plus Stunden-Missing-Fallback, `verify-forecast-views-browser-0985145.mjs` behält 96 viewport/theme/unit-Kombinationen und testet zusätzlich 7/14 neue A-Karten, tatsächliches Öffnen, originale Tagesinfos, Temperatur-/Trace-/Ensemble-/Overflow-Verträge; Browser-Harness lädt die ausgelagerten CSS-Quellen. Prüfergebnisse nur nach neuem CI-HEAD als bestanden melden.

- Grundlage: vollständig veröffentlichtes v0.9.85.414 `main=mid-stable b2b9bb3c3eab78fac117bd0b0d2110b1ce127b66` und erfolgreicher Installer #41584352470. Fünf Rulesets, 38 normative MID-Verträge, bestehende 1.063 Pflichtregressionen unverändert erhalten.
- Reproduzierte Produktionslage mit realer Browser-DOM-Messung, Testort Berlin 390×844: 7d A/B/C erst bei y≈803, Standardkarte je ≈264px wegen ≈98px immer sichtbarer Ensemble-Einordnung; vorausgewählte Tagesansicht umfasst zusätzliche ≈911px Stundenprofil. 14d Diagramme erst ab y≈849 wegen vorgeschaltetem großem Prognose-Kompass. Das war reale Informationshierarchie-/Erstbildschirm-Drift trotz veröffentlichter .414-Chunks; kein Versionskonflikt.
- `ForecastCockpit.tsx`: 7d-A/B/C als **eine** Toolbar oberhalb `SevenDayCurveOverview`, die unverändert bleibt; tatsächlicher Inhalt darunter. Default A gerätelokal persistiert. Details/ForecastRangeGuide in gezielt antippbare Tages-Accordions ausgelagert, mit unabhängigem offen/geschlossen-Zustand und `aria-expanded/aria-controls`; Tischansicht C öffnet denselben vollständigen Datensatz. Keine Bild-/Datenentfernung. 14d `FourteenDayDevelopment` vor `CockpitForecastGuide` gerendert, einschl. bisheriger Source-/Quantilhinweise und vollständiger 14-Tage-Karten. Gewählte Windeinheit wird übergeben.
- `SevenDayDesignModes.tsx`: kontrolliertes `showModeSwitch=false` nur im echten Cockpit, damit keine doppelten Schalter unter der Skybar erscheinen; standalone-SSR-/Unit-Nutzung mit Default true erhalten. `midDesignWeSeven.css` hebt den frühen Schalter hochwertig und kontrastbewusst hervor.
- Regression: neue `scripts/test-forecast-design-visibility-0985415.mjs` als 1.064. Pflichtprüfung mit strikter Reihenfolge, NoData, vollständigem Guide nur nach Opt-in, ARIA, Touch/Fokus. Ergänzter direkter SSR-/Unit-Test in `tests/unit/designWeSevenModes.test.ts`. Build/CI/Browserpixel, Core/Heavy, Worker/Pages/Installer müssen am .415-HEAD vollständig neu grün nachgewiesen werden; keine Testabschaltung oder Schutzschwellenabsenkung.
- Versionsspiegel: package/lock, Baseline, Vertragsregister, Web, Worker (3), SW (2), iOS Build 416, Changelogs, Source of Truth. Für vollständige Freigabe MID Source-PR Gate → kontrollierter SHA-Bot → serverseitiges ZIP → `install-mid.yml` Core/Heavy/Worker/Pages/Finalize → Stable; danach echte Live-Sichtbarkeit 320/390/768/1440 plus Bedienung B/C und C→Stunden prüfen.
- Grenzen: keine neue DWD-Originalsignatur/Fast-Lane-Aktivierung. Eine echte iOS-/VoiceOver-Hardware- oder vollständige WCAG-AA-Zertifizierung ist erst nach separatem belegtem Gerätetest zulässig.

## MID v0.9.85.414 · 2026-11-03 · gebündelte Forecast-UX A/B/C und geschützte DWD-D2-Signer-Härtung

- Verifizierter, bereits veröffentlichter Stable-Basispunkt: v0.9.85.413 `2052dc426c972bcfae8527001ce2082fab82c869`; ursprüngliche 13 Quell-/Unit-Test-Dateien aus Draft #629 @ `d52a0996d0fdc707135edc4426a20860c19c0dff` plus drei DWD-Signer-/Testdateien aus Draft #630 @ `836fc92b22604ffe21052b8ce341319b005ddaa9`, exakt per Blob-SHA auf neuen Sammelbranch übernommen.
- Nutzerinteraktionen: 90-Minuten-Werte erneut einklappbar; Heute-Parameterfokus auf Temperatur/Niederschlag/Wind; 7d durchgehende Skybar + Ansichten A Standard/B fünf Parametercharts/C Tagesmatrix; 14d A Übersicht/B Diagramme/C Tagesdetails; 44-px-Fokus-/Touchziele, responsive CSS, unveränderte Ensemble-/NoData-/UTC-/DWD-Warnsemantik.
- Sicherheitsintegration: geschützter DWD-Originaldaten-Signer prüft exakt gleiche `main`-/`mid-stable`-Commitidentität vor und nach der SLSA-Attestation, authentifiziert den signierten Index; keinerlei automatisches Pages-/Worker-/Fast-Produktiv-Grant.
- Eine neue verbindliche Regression `scripts/test-design-we-forecast-modes-0985414.mjs` erweitert das vollständige Pflichtinventar auf 1.063; 38 normative Verträge, 5 Rulesets und geschützter regulärer Releaseweg bleiben unverändert.
- Zur Veröffentlichung ist eine neue vollständige Source-Gate-/SHA-Bot-/serverseitige ZIP-/Installer-Core-/Heavy-/Worker-/Pages-/Finalize-/Stable-Promotion am exakten .414-HEAD zwingend. Diese Eintragung ist kein Freigabebeleg für ungeprüfte echte D2-/RUC-Fast-Livedaten, 168h-Frische oder Hardware-VoiceOver.

## MID v0.9.85.413 · 2026-11-02 · D2/RUC/Fast-Source-Port nach Design-WE-Stable

- Ausgangsbasis: vollständig promotierter v0.9.85.412-Stable `8349fa89e9a66d09d320d1774c86dda4d14a4d4a`, Installer #41515302726 success. Original-Source-PR #625 @ `bf07de77eca4816516cf96281da1d970daebc71b`, Source-Gate #41513667882 success ausschließlich für alten .412-HEAD.
- 103 nicht überlappende D2/RUC/Fast-Quell-, Workflow- und Testdateien SHA-identisch übernommen; 18 überlappende Design-/Versionsdateien auf .413 fachlich zusammengeführt. Die 1.062 Design-Stable-Pflichtregressionen und 38 Normverträge bleiben erhalten.
- Release nur über neuen vollständigen Source-PR-Gate, SHA-gebundenen Bot, Server-ZIP und install-mid.yml Core/Heavy/Worker/Pages/Finalize → Stable. Signierte DWD-Originaldaten, globales Publisher-Fencing/Rollback, echte Endkunden-/Gerätefrische bleiben separat gesperrt.

## MID v0.9.85.412 · 2026-11-02 · Design-WE 1.1: Heute/24h-Wetterprofil

- Verifizierte Basis: `main=mid-stable` v0.9.85.411 / `9bf44c3354f98937fa058aac5d6dceb5895d29e5`; fünf unveränderte Rulesets. Separater RUC-/D2-Draft #623 bleibt unveröffentlicht und ist kein Teil dieser Version.
- `src/ForecastCockpit.tsx`: fokussierbare Parameterbahnen (reine optische Betonung), selektierte 24h-Stunde, gerätelokal persistierte vollständige Einzeldaten mit gültiger `aria-controls`-Zielregion; mobile Viertelstundendetails für Niederschlagsmenge/PoP/Wind/Böen mit Missing ≠ 0.
- `src/midDesignWeToday.css` (dynamisch aus `ForecastCockpit.tsx` importiert): responsive Darstellung über kanonische `src/styles-src/presentation-order.json`, C27-Max-Content-Toolbar-Fix mit byte-identischer Eager-CSS-Kaskade und separat geladenem Today-CSS, Light/Dark-Surfacevariablen, 44px-Touchziele und Reduced Motion. Skybar und Bewölkung liegen oberhalb der Temperatur; alle gemeinsamen 24h-Zeitachsen bleiben unverändert.
- Test-Nachweise vor Release: Vitest inkl. direkt ausgeführter Pflichtregression und TSX-/PostCSS-Parsing #41509136061 sowie unabhängige RUC-Read-only-QA #41509136110 erfolgreich auf unveröffentlichtem Design-HEAD `a797962dadead35e702d2005eedaa8fdad78d73b`. Der versionierte HEAD muss den vollständigen eigenen Source-PR-Gate und Installer bestehen.
- Versionsspiegel: package/lock, Baseline und Verträge, Web- und Worker-Mirrors, Cache, iOS `CURRENT_PROJECT_VERSION=413`, Release Notes und Changelogs. Unveränderte 1.760.000-Byte-CSS-Hauptbudget-Grenze und 320px-Classic-Touchziele über eigenen Source-Gate geprüft. Kein vorgezogener Erfolg für echte iOS-Geräte/VoiceOver, vollständige WCAG-AA- und Widgets/Export-Abnahme.
- Freigabe ausschließlich über SHA-gebundenen Source-PR-Bot und `install-mid.yml` Core/Heavy/Worker/Pages/Finalize → `mid-stable`; bei Prüfungsausfall keine Stable-Promotion.

## MID v0.9.85.408 · 2026-11-01 · Audit 1.9: durchgehende NoData-Integrität und mobile Scrollachse

- SHA-verifizierte letzte Stable: MID .407 `main=mid-stable` `bcf75d001f8973f54203fccb24d94353226d2de7`, Source-PR #604 kontrolliert gemergt, Installer #41358613904 completed/success inklusive 1059 Pflichtregressionen, Heavy, Worker, Pages, Finalize. Fünf aktive Rulesets, 38 normative Verträge. Keine direkten Hauptbranch-Mutationen.
- Vollwertiger Audit-Integrationsumfang aus Nutzeranlage und intern gesichertem elfteiligen P1-Satz: `ShortTermForecast.tsx`, `ForecastCockpit.tsx`, `EventPlannerPanel.tsx`, `MountainWeather.tsx`, README und fünf zugehörige bestehende Pflichtregressionen; Git-Originalblobs des Vor-Release-Basis-Snapshots waren nach Vergleich .406→.407 unverändert.
- **A1-01 P0:** In `precipitationNowSummary` nur tatsächliche `nearestProb` verwenden. Kein `maxProb<=5?0` für gültige 1–5 %; weiterhin `null` bei Missing, echte 0 bleibt 0. Der zuvor auf 1–5→0 ausgelegte *obligatorische* Source-Negativtest wurde mit einer fachlichen, ausführbaren 0/1/4/5/9/100-Matrix statt abgeschalteter Prüfung korrigiert.
- **A5-01 P0:** Event-Center-Metrik mit Einheiten nur bei vorhandenem endlichem Wert; fehlende Temperatur/PoP/Menge = „nicht verfügbar“ statt „–°/–%/–mm“. Reale 0°/0%/0mm erhalten. Original-Event-Funktionstest erweitert.
- **A2 P1:** Kurzfrist-PoP durch echte Quellen-/Postprocessing-Validitätsmaske statt `Number(NaN)||0`, im UI „nicht verfügbar“; bei fehlendem Stunde-Originalwind/Böe/Richtung explizit `NaN` und „–“ statt Windstille/Nord. UTC-/Intervall-, Originalradar- und Phasenlogik bleibt unverändert.
- **A5/A6 P1:** Eventplaner/Wasser-/Berg-/Schneefallgrenzen zeigen fehlende Wettercodes und Zeit-/Niederschlagoriginale nicht als klare/trockene Wetterlage. Nicht verfügbare Mengen-/PoP-Felder im Schneelinien-Chart werden explizit als solche markiert; echter Nullwert bleibt zulässig, keine Extremwertglättung.
- **A0-01 P1:** Smartphone-Prognose besitzt eine natürliche vertikale Dokumentachse, kein `max-height`-gekappter `overflow-y:auto/contain`-Nested-Scroll bei 320–850px Porträt. Seitliche Zeitachsen `overflow-x:auto` und bestehende Safe Area/Bottom-Bar-Reserve bleiben. Vorhandene C9-Pflichtregression dem fachlich veränderten UX-Kontrakt angepasst und um negative Scrolltrap-Assertions erweitert; keine bloße Testabschaltung. Reale iOS-/VoiceOver-/Dynamic-Type-Abnahme und Pixelverifikation offen.
- **DA19-16 P2:** Den unbewiesenen Theme-Claim „Hoher Kontrast (WCAG AA)“ zu „Hoher Kontrast“ korrigiert; bestehendes C9-Quell-Gate prüft die Abwesenheit der Zertifizierungsaussage. Vollständige quantitative AA- und Screenreader-Abnahme ausdrücklich offen.
- **DA19-01/Golden:** DA19-01: `test-module-css-consolidation-0985170.mjs` prüft zusätzlich die **exakt freigegebene mobile Scrollregel** und stellt allein für die historische Vergleichskopie die originale .407-Regel wieder her; der unveränderte .169-Cascade-Hash ist weiter zwingend. Kein Entfernen von Golden-Assertions, kein Umbenennen von Shards.
- **A0-03 P2:** Statische README-Version durch `https://www.midwx.app/version.json` ersetzt, in bestehender Versioning-Regression geschützt.
- 1059 Pflichtregressionen und 38 Vertragsinhalte bleiben im Release unverändert. Version vollständig in package, lock, MID_BASELINE, contract registry, Web/meta/PWA/SW, Worker-Spiegeln, iOS/Xcode Build 409, Nutzer-/Technik-Changelog und strukturierten Release Notes synchronisiert.
- **Nicht eingeschlossen / nicht grün:** D2/RUC-Vollgebiet #446, PR #600 +3h originaler TOT_PREC-Reset/Packungsfehler, RUC P1–P5 #541, appweite A0–A6-Kontrast-/Zeiten-/WMS-Pixel-/Widgets-/Endgeräte-/iOS-VoiceOver-Qualifikation. Separate fachliche Zulassung erforderlich.
- MID-Pfad nur non-Draft Source-PR und 1059+ Core/Heavy/Browser auf finalem SHA → controlled SHA-bound Merge → Server ZIP → install-mid.yml Core/Heavy/Worker/Pages/Finalize → Stable-Promotion. Keine Voraus-Freigabe aus dieser Dokumentation.

## MID v0.9.85.407 · 2026-11-01 · Designaudit 1.9 – PoP-NoData, Favoriten/Event-Center, ARIA und sichere Trockenheitsklassifizierung

- Verifizierte Startbasis: v0.9.85.406, `main=mid-stable` SHA `5ebac2e7d62efb92dfdebb406d4125964057a1ba`, vollständiger Installer #41354077136 `completed/success` (Attempt 2), 5 aktive Rulesets, 1059 Pflichtregressionen, 38 Verträge.
- Quellherkunft: fünf SHA-verifizierte Fach-/Test-/Auditdateien aus Designaudit-Draft #603 Head `83ac75fe1f964b7c31ff0081133897786fb98618`; alle bestehenden angefassten Dateien auf .405 und .406 zuvor Git-blobidentisch. Drei unveränderte Source-/Test-/Auditblobs; `src/App.tsx` und bestehender Niederschlagspflichttest mit weiterem konkretem `null<10`-Trockenheits-Fix ergänzt.
- Fachlich: fehlende aktuelle PoP wird `null`, Anzeige `–`; visuelle Trockenklasse nur bei tatsächlich vorhandenem endlichem PoP 0 bis unter 10, niemals durch JS-Null-Koerzierung. Radar-Modell-Mix ohne erfundene Prozentwerte; Favoritenregeln nur für gültige endlich belegte PoP/Böen/Temperaturen und unter Beachtung `enabled:false`.
- Event-Center und Wasserprofile: `Number(null)===0` und Boolean/Leerstring Legacy-Werte nicht als echte Wettermessung/Schwellen; defaults bei Missing, echte Null und definierte Clamp-Grenzen erhalten. Mehr-Drawer hat ARIA-Heading-Level-2; Fokus-/Dialog-/Escape-Verhalten unverändert.
- Drei **bestehende** obligatorische JS-Regrressionstests um tatsächliche TypeScript-Quellfunktionsausführung erweitert, besonders null/undefined/NaN/Infinity, echte 0, Radar-Timeline/Provenienz, Mixed Hours, Wasserprofil, Trockenklasse. Keine Tests entfernt; 1059 registrierte Pflichtregressionen verbindlich.
- Meteorologische und Release-Restgrenzen: D2-Original-TOT_PREC-Zellabweichung in Draft #600, Vollgebiet #446, RUC P1–P5 #541, WCAG/physisches iOS/VoiceOver, echte Live-P95 bleiben offen. WMO/DWD/amtliche Warnungen und alle RUC/PAGES-Budgets unverändert.
- Ausschließlich vollständige Source-PR-Gates am exakten finalen SHA → MID-SHA-Bot → Server-ZIP → `install-mid.yml` Core/Heavy/Worker/Pages/Finalize → Stable; dieser Kandidat ist vorher nicht veröffentlicht.

## MID v0.9.85.406 · 2026-11-01 · RUC Datenintegrität, 168h Originalarchiv und SHA-gebundener Pages-Single-Writer

- Live Stable-Basis: MID .405 SHA 6410cf049f097b1d0518beac601e1baa08583f4a, Installer #41346300018 vollständig grün; fünf aktive Rulesets, 1059 Pflichtregressionen.
- Exakt 8 SHA-geprüfte original Code-/Test-/Doku-Blobs aus PR #596 HEAD 9273db1392ece8f2a76102b7c46711bdce6dfa98 und PR #598 HEAD c227db8d13910d91828e86eb0e81422756421070 in PR #601 integriert. Kein Überschneiden mit .405.
- Snapshot-Neu-Fingerprints nehmen nur Test-/Read-only-P3-Log-Auditor aus Runtime-Hash aus; unveränderliche Datenreceipts, tatsächliche RUC-Module, Worker-Decoder, canonical Workflow/Lockfile, Original SHA und Ancestry bleiben hart geprüft. Alte versiegelte Receipts nicht rückwirkend zulassen.
- 168h-Originale-Archiv: paginierter Repository-Scan bis 6400, danach authentifizierte exakte Run-ID/Attempt-Artefaktlisten, vollständige Seiten, Parent-/SHA-/Duplikatkontrolle, fehlende Daten zensiert statt interpoliert.
- P4 adversarieller Test sichert existing mid-pages Single-Flight für App-Retries+Finalize, RUC-Publish+Rollback, Source-Guard und immutable Digest auf BEIDEN Artefakten. Cross-Provider Global CAS/Fencing bleibt ausdrücklich offen.
- Quell-Preflight: Snapshot/P4 #41351487477, P1/P5 #41351487543 und Vitest #41351487586 jeweils completed/success auf vorherigem Head 4cb9bd3813926ff2983467352ca2a5a8237d5dde; Source-PR Core+Heavy auf FINALEN versionierten Head erneut erforderlich.
- P1 Echt-DWD 168h+ Original GRIB/Werte EPS20; P2 selbständiger echter 0–6h-Provider- und Clientpfad; P3 identische Originaldateien A/B CPU/RAM/Bytes/900MB; P4 globale CAS-Fencing und P5 echte Web/Widget/Export Adoption/60min-P95 weiterhin OPEN (#541).
- Parallele D2-Vollgebiets-Drafts #600/#602 bleiben unangetastet und sind nicht Teil dieser Freigabe. Nach erfolgreichem .406-Stable nur auf neuem SHA in nächster Version qualifizieren.
- Synchronisiert: package.json, package-lock, MID_BASELINE, contracts/index, src/version, web/meta, PWA Cache, Worker-Spiegel, iOS Build 407, Changelogs und strukturierte Release-Notiz.
- Nur SHA-gebundener MID Source-PR Gate → kontrollierter Bot-Merge → serverseitiges ZIP → install-mid.yml einschließlich Core/Heavy/Worker/Pages/Finalize → Stable; niemals direkte Hauptbranchmutation.

## MID v0.9.85.405 · 2026-11-01 · Designaudit 1.8: Tag-3–7-Extremwetter, robuste Datenbeschaffung und Zustandsintegrität

- **Freigabebasis verifiziert:** v0.9.85.404 `main=mid-stable` SHA `8cf0c99ecc0a4c6502c188a9ca108466b53bb128`; `install-mid.yml` #41339459410 success mit sämtlichen Core-/Heavy-/Worker-/Pages-/Finalize-Jobs; 5 aktive Rulesets, 1059 verpflichtende Regressionen und 38 normative Verträge.
- **Original-Source-Sicherung:** selektive Fach-/Test-/CSS-/Doku-Blobs aus Draft #595 SHA `5385616d01a59790b4a793cd042c55bb1c6eab82` nach exaktem Blobvergleich mit .403 und .404; `src/ExtremeWeatherOutlookPanel.tsx` nur patchweise übertragen, damit die in .404 veröffentlichte interaktive `role="region"`-ARIA-Karte erhalten bleibt. `worker.js` und `worker/metar-proxy.js` ausschließlich aus .404 mit unveränderten Quellenanteilen und exakt einem aktualisierten kanonischen `worker-src/25-dach-extreme-outlook.js`-Segment erzeugt. Beide Worker-Spiegel blobidentisch; generierter Browser-Direktfallback enthält denselben Fachquelltext, nur in request-lokaler Cache-Bindung.
- **Kaltstart:** längere serielle Upstream-Batches mit maximal zwei parallelen 16-Punkte-Request-Streams (keine unkontrollierte Fanout-Erhöhung). Identisches Open-Meteo-Variablenbudget und bisherige EPS-Mitgliedszahl, keine neuen Modelle, Worker-Rechte oder Daten-Schemaparameter.
- **Verfügbarkeitssemantik:** durchgehend stündliche, gemeinsame UTC-Laufachse; inkonsistente Starts und zu kurze Memberlisten scheitern am vorhandenen 65-%-Admission-Gate. Bei vorhandenen gültigen 24-h-Originalperioden nicht vorhandene Hazardfelder ausdrücklich unbewertet lassen und Teilhorizonte nach ursprünglichen Zeitstempeln präsentieren. Keine Missing→0-Umetikettierung.
- **Fallback und UI:** Gesicherten 3–24 h alten Cache als eindeutig veraltet anzeigen und im geöffneten Modul revalidieren; Modellzeit `checkedAt` statt Cache-Schreibzeit als Frischemaßstab; manuelles Refresh darf sichtbare geprüfte Daten bei Netzwerkfehler nicht löschen. Visuell mobile Meldung, Retry und 44-px-Touchbereich geschützt; Short-Range und amtliche DWD-Warnungen bleiben unverändert.
- **Erweiterte bestehende Pflichtregressionen:** `scripts/test-extreme-outlook-extended-resilience-0985154.mjs` (Source-/Generated-Semantik, 2er-Parallelitätsprobe, Cache-Staleness, Retry) und `scripts/test-extreme-outlook-real-members-0985155.mjs` (Original-40-EPS, 24-h-Missing, differierende Laufachsen, kürzere Zeitserien, korrekte Teilhorizonte) behalten ihre bisherigen Prüfungen. Vollständige Core-/Heavy-/Browser-/Installer-Gates auf finalem SHA sind zwingend.
- **Versionsspiegel:** `0.9.85.405` in Paket, Lock, Baseline, Contract-Registry, Web/PWA/SW, Workers, iOS-Status, Xcode CURRENT_PROJECT_VERSION 406; neuer Nutzer-/Build-Changelog und strukturierte Release Notes.
- **Noch nicht belegt:** tatsächliche Endgeräte-Ladezeit/P95, CDN-API-429-Wirkung, reguläre Smartphone-/Tablet-/Desktop-Matrix, echtes iOS/VoiceOver, A0–A5-Restaudit, D2-RUC-Vollgebiet; keine Erfolgsmeldung ohne separaten Nachweis.
- **Release-Reihenfolge:** vollständig grüner nicht-Draft Source-PR HEAD → kontrollierter SHA-gebundener MID-Bot-Merge → serverseitiges ZIP → unabhängiges vollständiges `install-mid.yml` → Worker/Pages/Finalize → Stable SHA-Promotion. Keine CI-Abkürzung und kein Hauptbranch-Write.

## MID v0.9.85.404 · 01.11.2026 · Karten-Idle-Preload, einpassige Extremwetterabdeckung, read-only RUC-P3-Log-Audit

- **Verifizierte Stable-Provenienz:** v0.9.85.403, `main=mid-stable` SHA `e908b767a9db09df6f07afef86e471978807b5bb`; Installer [#41331015688](https://github.com/MeteoMartini/MID/actions/runs/41331015688) einschließlich aller Core-, Heavy-, Worker-, Pages-/Finalize-Jobs erfolgreich. Fünf aktive GitHub-Rulesets, 1059 registrierte Pflichtregressionen. Releasebasis frisch verifizieren, bevor dieser Quellkandidat gemergt wird.
- **Design-/Karten-Batch aus #590:** Sieben Fach-/Test-/Audit-Blobs wurden exakt vom verifizierten SHA `d9aecda53fba39d722b517f6c4db62ef98d52337` auf neuer `.403`-Stable-Basis übernommen. Darin enthalten ist der vorherige reine Kartenfeature-Head aus Draft #589; dessen ältere `.403`-Versionsspiegel wurden NICHT übertragen. Die Audit-Dokumentation erhält einen klar markierten neuen .404-Integrationskopf, bleibt historische Prüfchronik.
- **JS-Modul-Vorladen:** `src/mapIdlePreload.ts`, `src/App.tsx` und die registrierte `scripts/test-c14-map-workspace-098534.mjs` prüfen optionale, kündbare `requestIdleCallback`-Importe der bestehenden MapWorkspace-/Radar-/UnifiedWeatherMap-Module ohne Datenabrufe. DataSaver, 2G/slow-2g, Offline, Hidden, Search/Drawer und aktive Karte sperren den Idle-Pfad.
- **Karten-UX aus dem parallelen Draft #594:** Vier SHA-identische UI-/CSS-Blobs aus `95d097434c6980b77e5bbf82d3190169f0e3d4fb` für `RadarPanel.tsx`, `UnifiedWeatherMap.tsx`, `MapWorkspace.css`, `UnifiedWeatherMap.css`; C14-Pflichtregression wurde **additiv** um die Source-Assertions des Drafts erweitert, ohne Idle-Preload-Regressionsfälle zu entfernen. Eine gemeinsame absolute lokale + relative Framezeit samt Prognose-/Messphase wird in der vorhandenen einklappbaren Legende gezeigt; das zweite absolute Overlay entfällt. Karten-Surface vor Zeit-Details; genau ein Beobachtungs-Master; eine sekundäre Einstellung statt doppelter Offenlegung; min. 44px Fokus-/Touchziele. Alle Quellen-/Parameter-/Persistenzmöglichkeiten bleiben in der bestehenden Komponente. Keine 10s→X-Latenzbehauptung ohne E2E-Befund.
- **Unveränderte zugängliche Bedienungsidentität:** Source-Gate #41335101804 zeigte, dass alle drei MapLibre-Heavy-Shards bei unverändert strengem Playwright-Test auf den historisch stabilen Schalternamen `Modell / Messraster` warteten. Die kompakte sichtbare Bezeichnung `Modell an/aus` bleibt; `src/UnifiedWeatherMap.tsx` führt `aria-label="Modell / Messraster"` für den echten, weiter `aria-pressed`-gesteuerten Schalter ein. Ein zusätzlicher C14-Pflichttest sichert die Screenreader-/Automatisierungsidentität; Browserprüfung bleibt unangetastet. Vollständiges Source-Gate auf neuem SHA zwingend; keine CI-Erfolgsbehauptung.
- **Extremwetter-Kosten/Missing:** `src/extremeOutlookAssessment.ts` und `src/ExtremeWeatherOutlookPanel.tsx` ersetzen wiederholte Zellraster-Durchläufe durch ein memoisiertes Assessment und verhindern Kontur-/Geometriearbeit bei fehlender 65%-Langfristabdeckung. Die bereits obligatorische `scripts/test-extreme-outlook-modelled-areas-096618.mjs` prüft esbuild-kompilierte echte TS-Logik, Null-vs-Missing, 50%/75% Grenzen, je-Gefahr-Abdeckung und leere Gitter. Warnungen, Schwellen, Modellwerte, Einheit/Glättung, RUC-Codec und Source-Lücken unverändert.
- **Zusätzliche Integrität/A11y aus isoliertem Designaudit-Draft #592:** Exakte SHA-identische stärkere Quellen-/Testblobs vom Head `a21e20d3e1dec1469d26ef20c629c5a4391522fb` für `src/extremeOutlookAssessment.ts`, `src/ExtremeWeatherOutlookPanel.tsx` und zwei bestehende Pflichttests. Nur vollständige, finite, numerische vierstufige Wahrscheinlichkeitsvektoren im Intervall 0–100 gelten als belegte Daten. Null ist gültig, fehlend/null/NaN/Infinity/negative/zu große/falsche Länge sind Missing. Der Interaktionscontainer ist `role="region"` mit dynamischer Beschriftung anstelle des semantisch undurchdringlichen `role="img"`; Tastatur-/Screenreader-Regressionsassertions bleiben erhalten. Eine vollständige physische VoiceOver-/WCAG-Abnahme ist damit nicht bewiesen.
- **RUC-P3 QA aus #591:** Fünf SHA-identische Dateien aus `702f0947ad89125d84f382ac9f78dd49eb3c4f68` ergänzen lesende Original-Logphasen-Parser/Negativtests und bytegleiche CI-Workflow-Spiegel. Kein DWD-GRIB-Inhalt oder 168-h-Verfügbarkeitsdatensatz behauptet; keine neuen Worker-/Producer-/Cloudflare-Rechte und keine P2-/P3-Produktivaktivierung. Vorhandene P1/P5-, 27h-/EPS20-/900MB-/Missing-/Rollback-Anforderungen bleiben bestehen.
- **Versionsspiegel:** v0.9.85.404 in Paket/Lock, Baseline, Vertragsregistry, Web, Worker, Service Worker, iOS-Projekt und Status, iOS-Buildnummer 405 sowie Release Notes und Nutzer-/Technik-Changelog. Kein transportiertes ZIP.
- **Abnahme-/Releasegrenze:** Vollständige Source-/Core-/Heavy-Gates und SHA-gebundenes Review auf dem FINALEN Integrations-Head sind erst nach tatsächlich erfolgreichem CI als bestanden zu melden. Dann ausschließlich MID Agent Source Release Bot → kontrollierter SHA-Merge → serverseitiges ZIP → `install-mid.yml` mit Worker/Pages/Finalize → Stable-Promotion. Web-Simulator ersetzt keine physische iOS-/VoiceOver-Abnahme, keine belegte E2E-Karten-Speedup- oder 168h-RUC-SLO-Aussage.

## MID v0.9.85.403 · 2026-11-01 · RUC P1/P3-Sammelrelease

- **Freigabebasis:** verifizierte v0.9.85.402 auf `main=mid-stable` SHA `1888cb97149855aa8d63f74fecad9c4f245ee02d`, Source-Gate #41324209698 erfolgreich und Installer #41325206572 vollständig erfolgreich mit Core, Heavy, Worker, Pages und Finalize. Fünf aktive Rulesets und 1059 registrierte Pflichtregressionen.
- **Originales P1-Quellmaterial:** Draft PR #586, Head `2a89bd2c7f1f20dad07c1bfd487af8886ed8ec4e`, exakt 3 Fach-/Test-/Workflow-Dateien blobidentisch und auf unveränderter .402-Dateibasis. Der ausschließlich lesende Observer akzeptiert erfolgreiches Watchdog-upstream-`schedule` oder `workflow_run`, fordert weiter `head_branch=main`, Herkunft aus demselben Repository, `conclusion=success`, vorhandenes Pipeline-Flag und Stable/Main/Checkout-SHA-Konsens. Keine Produktionsschreibrechte.
- **Originales P3-Quellmaterial:** Draft PR #587, Head `d764d949710faf4e9ec84b0e1aab9fda25b03ad3`, exakt 4 Fach-/Test-/Workflow-Dateien blobidentisch und disjunkt zu #586. Unveränderter EPS-Writer mit getrennter `time.perf_counter`-Messung für Mitglieder-Packing, `eps_summary` und Summary-Packing; neue AST-/Originalpacker-Testfälle einschließlich Missing, echter 0, Chunk-Grenzen und exakt gleicher Ausgabebytes. Beide kanonischen/aktiven CI-Workflow-Spiegel jeweils bytegleich.
- **Bereits erfolgreiche Fach-QA:** #586 P1/P5-QA #41322736069 und Telemetrie #41322736116, #587 EPS20-Quell-/Produktionspacker-Byteparität #41323676614 und Vitest #41323676702. Diese isolierten Tests sind KEIN Ersatz für die vollständigen neuen SHA-gebundenen Source-PR- und Installer-Gates.
- **Unveränderte Meteorologie:** stündlicher deterministischer +0…+27-h-Kern/20 EPS, native 5-/15-min-Quellen, originales Raster, GRIB2-Bitmap-/Units-/Lead-/Akkumulations-/Missing-Gates, ungeschmälertes Extremwetter- und NoData-Verhalten, unter 900.000.000 Byte Pages-Budget, vorhandener Rollback und amtliche DWD-Warnungen. Keine Aktivierung eines zweiten Producers, der Fast-Lane, alternativer EPS-Quantile oder neuer Worker-/Client-Realtime-Pfade.
- **Offen nach #541:** P1 mindestens 168 h originale, zensierte DWD-Erstverfügbarkeitsdaten; P2 unabhängige +0…+6-h-Fast-Lane samt vollständiger Echtdatenadmission; P3 SHA-identischer 27-h-/EPS20-/542040-Punkte-GRIB-A/B mit CPU-/RAM-/Budgetbelegen; P4 globales CAS-/Fencing-Single-Writer für jede zusätzliche Publikation; P5 tatsächliche Endgeräte-/Widget-/Export-Adoption und 60-Minuten-P95. Weiter `publicationAuthorized=false`, `productionEnabled=false` für Fast-Staging.
- **Versionsspiegel:** v0.9.85.403 in Paket/Lock, MID_BASELINE (1059 Pflichtregressionen unverändert), Vertragsregister, Web-/Service-Worker-/Worker-/iOS-Status, Xcode CURRENT_PROJECT_VERSION 404, Nutzer- und technischem Changelog sowie Releasehinweisen.
- **Release-Grenze:** Dieser Integrationsquellstand ist bis zum Abschluss der Pflichtgates nur ein Kandidat. Freigabe ausschließlich nach Source-PR-Gate auf exaktem Head → kontrollierter SHA-gebundener MID-Bot-Merge → serverseitiges ZIP → `install-mid.yml` mit Worker/Pages/Finalize → erfolgreiche Stable-Promotion. Niemals PR-Completion-Generic-Merge, Direktwrite nach main/mid-stable oder Gate-Umgehung.

## MID v0.9.85.402 · 2026-11-01 · Sammelrelease Designaudit 1.7 + Kartenworkflow

- **Verifizierte Basis:** Stable `v0.9.85.401` @ `00639856b5c1598cbccb837a3b63fbe57cc5d566`, Installer `41319782471` completed/success; fünf aktive Rulesets, 1059 obligatorische Regressionen.
- **SHA-gebundene Quellen:** Audit-Draft PR #580 Head `edda2b400f1dc581da3c443bb3e968381527cab4` (vier Produktions-/Testdateien) und Karten-UX-Draft PR #583 Head `e359aa18dce94f1f4c98816539bc5e01edd43d4c` (vier UI-Dateien). Für alle acht Dateien identische Git-Blob-SHAs übernommen, gegen unveränderte Stable-Dateiblobs geprüft. Historische Drafts unberührt.
- **Fachlich:** `src/dwdWarnings.ts`: fail-closed Aggregation ohne Null-Missing-Verwechslung; zeitkontinuierliche mehrstündige Frost-/Wärme-/Schnee-/Böensignale, echte Nordrichtung vs. Missing. Keine amtliche CAP-/DWD-Warnung geändert. Gezielte Tests im obligatorischen `scripts/test-dwd-warning-markers.mjs` erweitert, nicht verkürzt.
- **Zustandsintegrität:** `src/mapWorkspaceState.ts` schützt unbekannte/kaputte Legacy-JSON-Werte bei `totals→models`-Migration; `scripts/test-c14-map-workspace-098534.mjs` um ausführbare TypeScript-/Storage-Gegenprobe erweitert.
- **Karten/UI:** `App.tsx` viewportabhängiges Vorwärmen, `RadarPanel.tsx` lokale absolute Gültigkeitszeit zusätzlich zur relativen, `UnifiedWeatherMap.tsx` und `MapWorkspace.css` kompakte fachlich vollständige Disclosures, Touch-/Fokusregeln. Keine neuen Daten-/Warn-/RUC-Provider, keine produktiven Workeränderungen außer Versionsspiegel.
- **Extremwetter-Renderkosten (#585):** Originalblobs von Draft-HEAD `8eb408100e24e96c4645e9652b389339c134a088` für `src/extremeOutlookModelledAreas.ts` und den verbindlichen ausführbaren `scripts/test-extreme-outlook-area-rendering-09662.mjs` wurden SHA-identisch integriert. Wiederverwendung nur bei gleicher Datenobjektidentität, Gefahr und Zeitraum; keine veränderte Fachlogik.
- **Karten-CI ohne Testverlust:** Source-Run `41322391419` belegt acht bestandene Heavy-2/3-Browserfälle, unmittelbar darauf 13-min-Timeout. Die vollständigen 24 Fälle werden unverändert auf 9/7/8 Pflicht-Shards neu verteilt, weiterhin mit 20 Zyklen Speicherprobe. Der bestehende verbindliche Sharding-Test prüft Mengenidentität und Disjunktheit. Keine Gates, Tests, Workflow-Timeouts oder Budgets aufgeweicht.
- **Versionskonsistenz:** Paket/Lock, Baseline, Vertragsregister, Web/Worker/SW, iOS-Status, Xcode Build 403, Changelog, Release Notes und Source-of-Truth auf `.402`. 1059 Pflichtprüfungen unverändert.
- **Release-Gates:** Dieser Quell-PR ist bis zum erfolgreichen vollständigen Source-PR-Gate ein Kandidat. Veröffentlichung ausschließlich SHA-Bot-Merge, serverseitiges ZIP, `install-mid.yml`, Worker/Pages/Finalize und erfolgreiche Stable-Promotion. Reale 10s→X-Ladezeit, flächendeckende Provider-GetCapabilities, echte iOS-/VoiceOver-Abnahme und globale WCAG-2.2-AA-Konformität werden nicht beansprucht.
## MID v0.9.85.401 · 2026-11-01 · RUC Data 1.4: authentifizierte Beobachtungsarchivierung und P3-Quantilqualifikation

- **Quelle:** vollständig veröffentlichte Stable v0.9.85.400, main=mid-stable SHA `a6c644fef9762ffad1f4f48a8ddfdf77d4fe2fe7`; Installer #41311115993 erfolgreich inklusive Core/Heavy, Worker, Pages, Finalize. 5 aktive Rulesets, unverändert 1059 Pflichtregressionen. Paralleler ICON-D2-PR #578 bleibt separat, keine Dateien aus diesem PR übernommen.
- **P1/P5:** Zunächst SHA-identische Originale der GitHub-Observer-ZIP-/Run-/Attempt-Verifikatoren und des 168h-Zensur-Collectors aus PR #577 Head `b4f8ca34dd4b432978d661ca7b6ace864d5d97d4` exakt per Git-Blob übernommen; anschließend GitHub-Original-Sammler gegen den 1000-Requests/h-GITHUB_TOKEN-Engpass und den 15-Minuten-Doppeltrigger gehärtet: einmalig paginierte Repo-Artefaktübersicht statt pro Run, Ereignis/Success-priorisierte und ausdrücklich gezählte Duplikatunterdrückung, fehlende/inkonsistente Pagination fail-closed, Downloadbudget <=800, adversarielle End-to-End-Tests. Neue, ausschließlich lesende tägliche Archivierung; read-only Beobachtungs-Fallback ausschließlich nach successful schedule-Event des vertrauenswürdigen Watchdogs auf main. GitHub Run-Success allein ist kein DWD-GRIB-/EPS20-Beweis, fehlende Proben sind keine Nullwerte. Keine Produktiv-SLO-Freigabe.
- **P3:** Inaktiver EPS20/NumPy-2.x-Vektorquantil-Kandidat aus PR #581 Head `2fc42bb84b168b478cb82c88e319c9b042abd7eb` exakt SHA-geprüft übernommen. CI vergleicht gegen die echte Produktionsfunktion `eps_summary` aus dem GitHub-Checkout inklusive byteidentischem `ruc_pack.pack_cell_major` bei synthetischen 1–20 EPS-Mitglieder-Verfügbarkeiten, fehlenden und extremen Werten. `build_ruc_bundle.py` bleibt unverändert; keine reale GRIB-/Full-grid-/CPU-RAM-A/B- oder Endgerätevalidierung erfolgt.
- **Schreibgrenzen:** Unverändertes produktives 27h/20EPS, kein aktiver 0–6h-Publisher oder Consumer, kein neues globales Single-Writer-/CAS-/Fencing, keine Änderung der Worker-/Pages-Meteorologielogik außer synchronen Buildversionsspiegeln. P1 echte 168h-Messung, P2 echte 0–6h-Original-GRIB-Qualifikation, P3 vollständiges DWD-A/B, P4 atomarer Cross-Provider-Writer, P5 DWD→App/Widget/Export P95 sind weiterhin offen. Kein Missing=0, kein offizieller Warn-Ersatz.
- **Release-Gates:** Dieser Text beschreibt den zu prüfenden Quellkandidaten, nicht vorweg eine Stable-Promotion. Nur vollständig grüne Source-PR-Gates am letzten SHA, SHA-gebundener Releasebot, serverseitiges ZIP, install-mid.yml Core/Heavy/Worker/Pages/Finalize und nachgewiesene Stable-Promotion erlauben die Kennzeichnung als veröffentlicht.

## MID v0.9.85.400 · 2026-11-01 · Designaudit 1.6: Forecast-Persistenz, NoData-Visualisierung, Saisonprovenienz

- **Provenienz:** Vorherige Stable v0.9.85.399, `main=mid-stable` SHA `bba6006f50b5c279aebc0c5a40a812dc21c5d500`; #575 Source-PR erfolgreich kontrolliert gemergt, Installer #41305710537 `completed/success` (Core/Heavy, Worker, Pages, Finalize). Fünf Schutzrulesets, 1059 Pflichtregressionen, 38 Vertragsregistereinträge. Neuen Branch `chatgpt/v0.9.85.400-audit16-horizon-nodata` ausschließlich auf dieser Basis eröffnet; parallele RUC/ICON-D2/alte Design-Drafts unangetastet.
- **State-Integrity:** Bislang schrieb `ForecastCockpit.tsx` die gerade gerenderte Ausweichansicht über `useEffect` dauerhaft in `mid:forecastCockpit:activeHorizon`, sobald 14-/7-Tage-Daten ausfielen. Jetzt wird die Nutzerwahl nur bei explizitem Horizontwechsel gespeichert; automatische Ersatzansichten ändern den gespeicherten Wunsch nicht. `restorableForecastHorizon` reaktiviert ihn bei vollständiger Verfügbarkeit, außer eine aktuell gültige externe Navigation hat Vorrang. Gegen Storage-Denial und veraltete/ungültige Keys abgesichert.
- **Meteorologische Linienintegrität:** Beide MiniRibbon-Temperaturkurven verwenden `miniRibbonTemperaturePath` mit getrennten Segmenten bei NaN/Infinity/Missing; keine lineare Überbrückung oder erfundene Temperatur. Achsen nur aus tatsächlich endlichen Werten; fehlende Marker weggelassen, Tooltip „Temperatur nicht verfügbar“. Niederschlagsbalken und physikalische Originalwerte unverändert; es handelt sich um Darstellungslogik, keine Prognosemodifikation.
- **Modellprovenienz:** `LongRangeModelComparison` unterscheidet explizite `ensembleMembers > 1`, exakt `1 Member` und nicht ausgewiesene Memberzahlen, statt bei 0 unbekannten Mitgliedern „Ensemble-Mittel“ zu behaupten. Ensemblegewichtung/Fusion unverändert.
- **Tests und Grenzen:** Bestehender Pflichtregression `test-display-return-states-0985364.mjs` echte esbuild-transpilierte TypeScript-Helfer-Tests hinzugefügt: persistierter Wunsch, verweigerter Speicher, fehlende/wieder verfügbare Horizonte, externe Navigation, fehlende Temperaturwerte, Lückensegmente, korrekte Beschriftungen und Quellverdrahtung. Bestehende 1059 Testeinträge bleiben erhalten. Release erst nach dem vollständigen SHA-gebundenen Source-Bot→ZIP→Installer→Worker/Pages/Finalize→Stable-Pfad; keine behauptete physische iOS-/VoiceOver-Abnahme.
- **Weiterhin offen:** A0–A5 gesamte Browser-/iOS-Geräte-/WCAG-Matrix, WMS Provider-Readbacks, appweite NoData-/Akkumulations-/Farbtokens-/Persistenzprüfung und internationale Zeitzonen-/DST-Grenzen. Issue #523/#508 bleiben offen.

## MID v0.9.85.399 · 2026-11-01 · Designaudit 1.6: Wasserintervall, Modelllinien und Speicherresilienz

- **Provenienz:** verifizierte Stable v0.9.85.398, `main=mid-stable` SHA `adf2a832bd7d66a9bb7c16ec6d9f4dcdedeff855`, vollständiger Installer #41300031208 (`completed/success`); fünf aktive Rulesets und 1059 bestehende obligatorische Regressionstests. Original-Quellblobs `WaterSportsPanel.tsx`, `LongRangeModelComparison.tsx`, `App.tsx` SHA-geprüft. Änderungen nur autorisierter Branch `chatgpt/v0.9.85.399-audit16-data-lines-storage`, Draft PR #575 bis Freigabekriterien erfüllt sind.
- **Meteorologie:** `src/waterPrecipitationAggregation.ts` akzeptiert nur exakt die verlangten 1 bzw. 3 Stunden, äquidistante Unix-Epochzeiten, endliche nichtnegative Zahlen und explizit verfügbare Komponenten. Jede vollständige echte Nullfolge bleibt 0. Fehlende/negative Werte, fehlende Slots, unvollständige oder zeitlich versetzte Gruppen und Überlauf ergeben NaN, der bestehende Mengenrenderer zeigt Missing als „–“. Vier Pfade Niederschlag/Regen/Schauer/Schnee im Wasserwetter nutzen denselben Guard, ohne Wetterwarnungen, Nowcast oder Modellzeitsemantik zu ändern.
- **Visualisierung:** `LongRangeModelComparison.tsx` rendert alle vier Modellsignaturen (`MODEL_DASH_CYCLES`) auch im SVG-Legendensymbol; keine allein farbliche Kurvenzuordnung. `forecastDetailStorage.ts` schützt den alten Tagesdetail-Storage-Read vor Browser-Exceptions, erhält Legacy-Key und die permanent geöffnete Stunden-Detaildarstellung. Der initiale Layoutmodus und das Lesen der Favoritenreihenfolge sind ebenfalls gegen verweigerten Browser-Speicher geschützt, einschließlich Test des echten transpilierbaren Quellcodes.
- **Regression und Grenzen:** Bestehende Pflicht-Tests `scripts/test-water-tide-matrix-081815.mjs` und `scripts/test-display-return-states-0985364.mjs` führen die transpilierte reale TS-Helferlogik mit adversariellen Fällen aus und prüfen die UI-Verdrahtung; kein Inventareintrag entfernt. Lokale isolierte Vorprüfung 32+7 Fälle, **keine** behauptete vollständige Source-/Browser-/Geräte-/iOS-/VoiceOver-Abnahme. Jedes Release benötigt zunächst auf dem endgültigen SHA alle Source-Gate-Checks, dann den kontrollierten MID-Bot, serverseitiges ZIP, `install-mid.yml`, Worker/Pages/Finalize und Stable-Promotion. Bei neuer paralleler Version Konfliktprüfung und fail-closed.

- **RUC-Workflow-Kompatibilitätskorrektur:** Der zusätzliche P1–P5-Evidenzjob war in beiden kanonischen/aktiven Workflow-Spiegeln versehentlich auf **exakt** v0.9.85.398 fest verdrahtet. Der positive Versionsvertrag akzeptiert nun nur eine vierteilige Version **ab** .398, weiterhin mit unveränderter Baseline-/Contract-Version-Synchronität, ≥1059 Pflichtregressionen, byteidentischen Workflow-Spiegeln, unveränderten Native-RUC-Negativtests und dem unveränderten `git diff --exit-code`/sauberem Arbeitsbaum. Keine Abkürzung von SHA-, Veröffentlichungs- oder Datenqualitätsgates; aktuelle PR-Checks müssen auf dem finalen SHA neu erfolgreich sein.

- **Ausdrücklich weiterhin offen:** vollständige A0–A5-Geräte-/Kontrast-/Tastatur-/Screenreader-Matrix, numerische Originalklassen der WMS-Provider, echte Provider-Readbacks, appweite Parameter-/Legendenpersistenz sowie umfassende meteorologische NoData-Parität. Keine pauschale Erledigung von #523 oder #508.

## MID v0.9.85.398 · 2026-11-01 · RUC P1–P5: explizite Messstatus-Evidenz und inaktive native DWD-Fast-Qualifikation

- Ausgangsbasis: vollständige v0.9.85.397 Stable-Promotion main=mid-stable `9627f7a6fc1d71a4ca328f7c3f257c0fac7d0362` nach Installer #41296481176 (Core/Heavy/Worker/Pages/Finalize success), fünf aktive Rulesets und 1059 Pflichtregressionen.
- SHA-gebundene selektive Übernahme von genau 22 RUC-Fach-/Test-/Workflow-Dateien aus gesichertem Draft PR #571 Head `ab327404f6f38aa12629242a4001c39fb2263386`, Git-Blob-Abgleich einzeln erfolgreich. .397-NoData-Korrektur aus PR #572 einschließlich `src/extremeEvidenceNumeric.ts` exakt erhalten.
- P1: Beobachter erfasst unabhängig von grünem CI-Status tatsächliche DWD-Verzeichnisbeobachtungen, Pages-/Worker-Poll und Release-Drift-Skips. Bei älterem Stable-Checkout funktioniert ein konservativer Null-Evidenz-Fallback ohne das noch unveröffentlichte neue Python-Modul; missing bleibt unbekannt. Zusätzlich 168h links-/rechts-/intervallzensierter Stichproben-Audit.
- P2: ausschließliche manuelle, inaktive EPS-unabhängige native +0…+6h-DWD-Original-GRIB-Qualifikation (12 Stundenfelder, native 5-Minuten-TOT_PREC und 15-Minuten-CAPE/CIN, Gitter, Bitmaps, Zeiten, Einheiten, Accumulationsfenster, SHA und Site-Budget). Lokales Pointer-Staging ist `publicationAuthorized=false`, `productionEnabled=false`, `realtimeConsumerEnabled=false`. Kein Remote-Publisher/Pages/R2/Worker-/App-Switch.
- P3: Wall-/Job-/Stage-Zeiten bleiben unabhängig nachvollziehbar; nicht zugeordnete Verzögerungen werden nicht als Dekodier- oder Downloadkosten behauptet. Identische Original-GRIB-SHA-A/B-Probe mit CPU/RAM fehlt.
- P4: Pure Shadow-Qualifikation sperrt Release-Drift, doppelte, ältere und aktiv konkurrierende DWD-Produzenten sowie falsche Inventar-Hashes. Ein produktiver gemeinsamer, authentifizierter Single-Flight/CAS/Fencing-Publisher ist bewusst nicht enthalten.
- P5: zensierte Lesemessungen und echte fehlende Samples, aber kein tatsächlicher DWD-Erstpublikationszeitstempel, keine nachgewiesene Endgeräte-Adoption und kein 168h-P95≤60min-SLO.
- Offline-RUC-P1–P5-QA: auf PR-Head `128bce9527cb46885e17b60803317bf46699f652` 112 von 112 Python-Tests fachlich erfolgreich, Vitest success. Die bisherigen Gesamt-QA-Läufe scheiterten ausschließlich korrekt an noch fehlenden .398-Changelog-Spiegeln; vollständige Source-PR-/Installer-/Production-Gates sind daher noch erforderlich. Keine amtlichen Warnungen, meteorologische Originalwerte oder 27h-/EPS20-Pipeline geändert.

## MID v0.9.85.397 · 2026-11-01 · MID-Designaudit #523 P0: Extreme-Datenlücken in RUC/EPS-Beleganzeige

- Ausgangsbasis v0.9.85.396, `main=mid-stable` SHA `d32201fbb541f4c5189e549c1250de0964bd61d1`; vollständiger Installer #41292437081 erfolgreich. Fünf aktive Rulesets, andere D2-/RUC-/ECMWF-/Design-Drafts unverändert.
- Schwere Darstellungsursache: `Number(metric.foo)||0` sowie `Number.isFinite(Number(null))` verwandelten fehlende RUC-/EPS-/Extremwetterwerte in künstliche 0 (Böen/Schnee/Eis/CAPE/CIN/Niederschlagsakkumulation/Geländehöhen). `terrainLabel` behandelte unbekannte Klassifikation pauschal als Tiefland. Unbekannte Zeitfenster wurden als 1/6h etikettiert.
- `src/extremeEvidenceNumeric.ts` stellt reine fachliche Guards bereit: endliche numerische Werte, echte 0, signiertes CIN, nichtnegative physikalische Mengen, positive Akkumulationszeit und null-/bool-/blank-/NaN-/Infinity-Fail-Closed. Die gesamte Metrikenanzeige in `src/ExtremeWeatherOutlookPanel.tsx` verwendet den Guard; RUC-EPS-Evidenz ohne reale Eingabe wird nicht mehr als Nullfeld ausgegeben. Keine Modell-/Warnungslogik verändert, keine Extremglättung, keine Fake-Zeitscheiben.
- Die bestehende Pflichtregression `scripts/test-extreme-outlook-startup-format-09661.mjs` transpiliert die neue reale Helperquelle und prüft adversariell Missing/0, Altschemata, CIN, -1 mm, RUC-6h/15min sowie unbekannte Akkumulationsdauer. Inventar 1059/1059 unverändert, 38 Fachverträge.
- Synchronisierte neue Version v0.9.85.397 inklusive package/lockfile/baseline, source-of-truth, Vertrag-/SW-/Worker-/Public-Version, iOS Build 398, Nutzer-/Technikchangelog. Vollständige Source-/Core-/Heavy-/Build-/Worker-/Pages-/Finalize-/Stable-Gates verpflichtend; kein reales iOS-/VoiceOver-Geräteergebnis allein durch CI.

## MID v0.9.85.396 · 2026-11-01 · Designaudit A3/A4: echter WMS-Kartenexport und dauerhafte Widget-/Karteneinstellungen

- Quellbasis: vollständig veröffentlichtes v0.9.85.395 `main=mid-stable` SHA `bda6e60d37f2cac31b36e9993f5d6c045355d6ed`, PR #564, Installer #41288744774 erfolgreich, fünf aktive Rulesets. Neun Fach-/Testdateien aus gesichertem Draft PR #566 Head `1fa4e35ff970c7bb0dc68c737aec3123c2330932` selektiv als originale Git-Blob-SHAs übernommen; alle sechs schon existierenden Dateien sind zwischen .394-Draftbasis und .395 Stable SHA-identisch; keine Rebase-/Force-Push-/Reset-Operation.
- A3: Original-GetMap (WMS 1.1.1, EPSG:3857, identische Layer-/Style-/Run-/Time-/Elevation-Semantik wie gerenderte Kacheln) für realen MapLibre-Viewport. Original-GetLegendGraphic zwingend, PNG mit Originalanbieterbild und Metadaten. Auf DWD/GeoMet-allowlist-geschützten Worker begrenzt. 1100x900 bzw. 990000 Providerpixel, 12 MB/Image, 15 Sekunden Timeout, ungültige Bildgröße/Projektion/Termin/Stil/fehlende Legende fail closed. Keine numerischen Schätzungen, Warnmontage, Basiskarte, Radar, Satellit oder erfundenes SVG. Missing ist nicht Null.
- A4 Widgetgenerator: zehn echten Nutzeraktionen schreiben Legacy-v5-Store sofort, kein Mount-/Unmount-Effect mit stale Defaults. Cross-Tab/Same-Tab-Sync, false/0/Migration, blockierter Storage und URL-only-Export geschützt. Aktuelle Widgetdaten und Renderer unverändert.
- A3 klassisches Kartenpanel: Modell, Produkt, Druck-/Höhenlevel, Deckkraft und Kartenbasis aus bestehendem v2-Store bei wirklicher Nutzeraktion sofort dauerhaft; kein überschreibender Mount-Effect, Cross-Tab-Event. Nur wirklich numerisches Level gültig, null/missing niemals 0.
- Bereits obligatorische Tests `scripts/test-unified-map-layers-0985167.mjs` (dynamisches WMS-BBOX-/Style-/Time-/Provider-/Fehler- und Classic-Storage-Verfahren) und `scripts/test-widget-ensemble-selector-098414.mjs` (echte Legacy-v5-Funktionen in VM mit Migration/false/Storage-Denial/Cross-Tab) adversariell erweitert. 1059/1059 ursprüngliche Pflichtregressionen, 38 Vertragsregistereinträge ungekürzt. iOS-Build 397.
- Auf diesem SHA erforderliche Freigabe: Source-Gate inklusive kompletter Core/Heavy/Browser/Native/Build/Tests → SHA-Bot-Merge → serverseitiges Release-ZIP → `install-mid.yml` mit Worker/Pages/Finalize → Stable-Promotion. Kein fremdes PR Completion Landing, kein direkter Hauptbranch-Schreibzugriff.
- Fachlich **noch separat**: echte datierte DWD/ECCC-GetMap-/Legend-Readbacks pro Layer/Stil, numerisch barrierefreie Originalklassentabellen, 320–1920px Light/Dark und reale iOS-/VoiceOver-Gerätematrix, A1/A2/A5 übergreifende Vollprüfung. CI-Browserprüfungen sind nicht iOS-/VoiceOver-Abnahme.
- Parallele ICON-D2-/RUC-/INCA-/ECMWF-, Schnee- und KNMI-Entwicklung sowie meteorologische Modell-/Warnzeit- und Datenpipeline nicht verändert.

# MID v0.9.85.395 – Einstellungen bewahren, alte Wartungspfade sicher entfernen

- Im Klimabereich bleibt die Wahl für die Verwendung des Favoritennamens beim Ortswechsel erhalten. Bereits ausdrücklich ausgeschaltete Optionen werden nicht versehentlich wieder aktiviert.
- Der Saisonmodellvergleich speichert die Auswahl von Temperatur oder Niederschlag unmittelbar; verschiedene Ansichten und Browser-Tabs sehen konsistente Einstellungen.
- Routenwetter-Modi und Saisonparameter kennzeichnen ihre Auswahl für Tastatur und Screenreader eindeutiger.
- Veraltete, eigenständig schreibende Analytics-/Installationsworkflows und reine KNMI-Experiment-/Diagnoseworkflows werden aus dem aktiven Repository entfernt. Die genutzten KNMI-Prognosewege bleiben bestehen.
- Die Branch-Bereinigung prüft Schutzstatus vor weiteren Aktionen; ungesicherte oder nicht eindeutig freigegebene Branches werden nicht gelöscht.
- RUC-Vollgebiet, Vorhersagedaten, amtliche Warnungen und Modellläufe werden durch diesen Build nicht verändert.

Technischer Nachweis/Scope: 33 SHA-übertragene Cleanup-/UI-/Testdateien aus PR #543/#563. Neue Version .395 inklusive App, iOS-Build 396, Worker-/Service-Worker-/Registry-Spiegel. Rollout ausschließlich über vollständige MID Source-PR-/Installer-Gates. Keine Freigabe der RUC-Vollgebietskarten ohne unabhängige DWD-Originaldatenqualifikation.

## MID v0.9.85.394 · 2026-11-01 · RUC P3 Production Pipeline / #541

- Frische Source-of-Truth vor Vorbereitung: v0.9.85.393, main=mid-stable SHA `43cb36c07531b8d93418061aa1f075df5f6ac0fc`, fünf aktive Rulesets, vorherige .393-Source und Installer nachweislich erfolgreich. Parallele RUC-Drafts #542/#551/#554/#560/#561 bleiben unverändert; aus dem bereits gesicherten isolierten P3-Entwicklungsstand #557 nur fachlich relevante Code/Test-/QA-Blobs übernommen.
- `tools/ruc/fetch_and_build_ruc.py`: EPS20-Vorprüfung, 12 deterministische Kernfelder, erforderliche 5-/15-min-Rapid-Felder und 27h-Builder weiterhin mit originalem vollständigem WMO-/DWD-Header-, ValidTime-, Bitmap-, Gitter-, Akkumulations- und Realwertvertrag. Nur unabhängige optionale Feldverzeichnisse mit bis zu zwei selbstständigen Sessions parallel; N bisherige Gesamt-Downloadslots bleibt N, pro Gruppe höchstens floor(N/2). Fehlerhaftes optionales Staging vollständig löschen.
- Pro GRIB-Downloadthread eigene Requests.Session mit HTTP-Keep-Alive, keine Session-Weitergabe in andere Threads. `download_one` außerhalb des Pools unverändert möglich; Worker-Verbindungen auch beim Fehler schließen. Keine zusätzlichen DWD-Abfragen, Cron-/Cloudflare-Trigger, fremden Services oder Secrets.
- `RUC_OPTIONAL_STAGE` und `RUC_P3_PHASES`: getrennte reale Messpunkte; Download-/Stage-, Native-Builder- und Gesamtdauer nicht als identisch darstellen. Optionaler P3-Benchmark braucht echte identische DWD-Inputs, CPU/RAM/Byte-SHA-Zeugen vor behaupteter messbarer Verbesserung.
- In bereits bestehende RUC-Python-QA und verbindlichen JS-Native-Cadence-Test eingebundene adversarielle Unit-/Thread-/HTTP-/Partial-GRIB-/Cadence-Regressionen. Frühere CI-Ergebnisse vom alten #557 SHA gelten nicht für diesen Source-Head. Vollständiger 1.059-Test-Source-Gate + Installer/Core/Heavy/Worker/Pages/Finalize/Stable zwingend.
- Nicht durch diesen Release aktiviert: isolierte 0–6h-Fast-Lane mit Consumer-Parität, 168h-P1-Statistik, single-flight P4 oder garantierte 60min-P95. Dazu Issue #541.

## MID v0.9.85.392 · 2026-11-01 · Designaudit #523: WMS-Legenden und transparentes Exportverhalten

- Verifizierte Ausgangsbasis: veröffentlicht v0.9.85.391, `main=mid-stable` SHA `79b3a8cb995f780c863d6f4b1762155f80e09a15`, fünf aktive Rulesets; Source-Gate #41275254803 und Installer #41276158578 erfolgreich.
- Beiden Kartenansichten gemeinsam genutzte `WmsProviderLegend` erweitert um Originalbild-Link mit 44px-Touchziel, Tastaturfokus und `target=_blank rel=noopener noreferrer`; ausschließlich zuvor allowlist-geprüfte Proxy-URL.
- Provider-Bildfehler an die konkrete Bild-URL gebunden, nicht an globale Fail-Flags; andere Produkt-/Stilbilder werden nicht durch alte Fehler blockiert.
- Kennzeichnung der Bitmap als nicht vollständig numerisch barrierefrei und der weiterhin fehlenden qualifizierten WMS-PNG-/SVG-Kartenexporte. Native Raster-/Cloudexporte bleiben unverändert, keine aus Bildpixeln geschätzten Klassen oder amtlichen Warnfarben.
- Fachlich geprüft: Der bereits bestehende Worker übersetzt `layers/styles` aus der allowlist-geprüften MID-Proxyroute bei `GetLegendGraphic` zu singulärem `layer/style` für DWD/ECCC. Die ECCC-GeoMet-Dokumentation verlangt explizit `STYLE` im Singular. Die bestehende Pflichtregression `test-unified-map-layers-0985167.mjs` erhält positive Schutzassertionen; keine Änderung am produktiven Workerrouting außer erforderlichem Versionsspiegel.
- Alle 1059 Testeinträge in beiden Baselineinventaren, 38 Contract-Indexeinträge und die ursprüngliche Source-Historie bleiben erhalten. iOS-Build 393; vollständige Source-/Installer-/Worker-/Pages-/Finalize-/Stable-Gates erforderlich.
- **Nicht abgenommen:** Live-Provider-Readbacks je Layer/Stil, GetMap-basierte WMS-Exportparität, numerische Accessible-Tabellen, echte Browser-/iOS-/VoiceOver-/Viewport-Prüfungen. RUC-Full-Domain-Draft #555 nicht verändert.

## MID v0.9.85.391 · 2026-11-01 · A3 Originalfarblegenden für Wetterkarten beider Ansichten

### CI-Korrektur zum .391-Source-Gate

- Source-PR #553, erster Head `3dcde596b5cf8c34fb6244bcc2d157194afd9f56`: Heavy-Native-Map #41274814990 scheiterte reproduzierbar beim esbuild-Browsercheck (`No matching export in WmsProviderLegend.tsx for import wmsProviderLegendUrl`). Ursache waren zwei Module, deren Namen sich allein durch Groß-/Kleinschreibung unterschieden. Fehler ist **nicht** meteorologisch und wurde nicht durch reduzierte Tests verdeckt.
- Helfer in eindeutig benanntes `src/wmsLegendUrl.ts` verschoben; veraltete nur-Case-unterschiedliche Datei aus dem Tree gelöscht, beide UI-Importe und bereits verpflichtenden Regressionstest aktualisiert. Der Test verankert ausdrücklich den eindeutigen Importpfad. Erneute Source-/Browser-/Installer-Abnahme auf neuem Head ist zwingend; alle 1059 Pflichtregressionen bleiben erhalten.

- Shared WMS-Legenden-Styles liegen nun direkt an der gemeinsamen Komponente statt im nur bei UnifiedWeatherMap geladenen Stylesheet; dadurch auch im klassischen Karten-Entrypoint zuverlässig verfügbar und per Pflichtregression geprüft.
- Live-Stable v0.9.85.390 @ `8a886b3695ca0ae6ae94e7c18b1bfeb790ddb0a2`, PR #550, Source-Gate #41244176018 und Installer #41245171750 vollständig success (Core, Heavy, Worker, Pages, Stable). Fünf Repository-Rulesets weiterhin aktiv.
- Entkoppelte Migration der fachlichen Draft-Arbeit aus #552 @ `5cbfa528680fbd0a23e07d63d039df4e80f7eecc` auf aktuellen veröffentlichten Code; .390-ValidTime-/INIT-/Level-Gate und Tests bleiben unverändert erhalten. Alte Draft-Branchhistorie bleibt gesichert.
- WMS-`GetLegendGraphic` über vorhandene allowlist-geschützte DWD-/ECCC-Proxyroute; kein fremder Proxy, kein neuer Dienst, keine künstlichen Grenzwerte. Responsives 44px-Disclosure, lazy Bild, expliziter Fehlerstatus, Light/Dark und keine Warnstufenverwechslung.
- Unified und Legacy Wetterkarten prüfen dieselbe Modell-/Stil-/Kartendatenidentität; Legende erscheint erst nach bestätigten Tiles und wird beim Kontextwechsel ausgeblendet.
- Bestehender verpflichtender Regressionstest mit echter URL-Builder-Ausführung und negativen Layer-/Provider-/Stylefällen erweitert. Beide vollständigen Inventare bleiben bei **1059**; vollständige Source-/Installer-Browser-/Worker-/Pages-Gates weiterhin erforderlich. Reale iOS-/VoiceOver-/Provider-Readbacks separat offen.

## MID v0.9.85.390 · 2026-10-31 · Designaudit A3: einheitliche WMS-Run/ValidTime/Level-Integrität

- Veröffentlichte Stable-Basis: v0.9.85.389 `main=mid-stable` @ `6e449be3baf13e9c33ec206864189dd4b580d482`; erfolgreicher Source-PR #549, Installer #41240348162 mit vollständigen Core-/Heavy-/Worker-/Pages-/Finalisierungs-Gates.
- Vergleich mit Legacy `weatherMapFrameReady` zeigt, dass Unified WMS bisher unzureichend auf Katalogfehler, Lauf-/Zeitverfügbarkeit und verfügbare Druckflächen prüfte. Identische kanonische Validierung nun im zentralen `wmsActive`-Pfad; kein unerlaubter Rückfall auf anderes Modell.
- Bereits verpflichtender Test `scripts/test-unified-map-layers-0985167.mjs` um tatsächliche transpilierte Negativfälle und Renderverkabelung ergänzt. Keine Pflichtregression entfernt: 1059/1059.
- RUC, DWD/WMO-Warnungen, Zeit-/Niederschlags-/Quellenverträge, Worker-Produktivcode und Releasekonfiguration fachlich unverändert; sämtliche Versionsspiegel werden synchronisiert.
- Freigabe nur nach unverändertem Source-PR-Gate → SHA-Bot → ZIP → Installer → Worker/Pages → Stable. Browser-/Geräte-/VoiceOver-Checks separat evidenzpflichtig.

## MID v0.9.85.389 · 2026-10-31 · Designaudit #523: Karten-Navigationszustand bewahren

- Nach vollständig freigegebener v0.9.85.388 @ `11c56661b371bf9c0da49d0836fcb548d46bf46f` mit Installer #41236833866 werden die zwei fachlichen Blobs aus Draft #547 @ `a73b9009172e0f778604314ecca7ea8bed53d8f1` auf tatsächlich aktuelle Stable neu verankert; keine Rebase-/Branchlöschung der Parallelvorhaben.
- Der historische Wetterkarten-Einstieg darf nicht mehr implizit `icon-d2-precipitation-totals` auswählen. Ausdrücklicher Summeneinstieg und Legacy-Migration bleiben erhalten, bestehende Modell-/Parameterpräferenzen sind vorrangig.
- Bereits verpflichtender Regressionstest erhält ausgeführte TS-Handler-/State-Negativfälle. Beide Pflichtlisten bleiben vollständig bei 1059/1059; keine Tests entfernt oder abgeschwächt.
- WMO-/DWD-Warnungen, Datenlücken, RUC 27h/20-EPS und Produktions-Workflows unverändert. Echte Browser-/iOS-/VoiceOver-Abnahme weiterhin getrennt zu dokumentieren; nur bestehender SHA-gebundener Releasepfad.

## MID v0.9.85.388 · 2026-10-31 · RUC-Verfügbarkeit und Pages-/Worker-Readback beobachten

- Gesicherte Releasebasis: v0.9.85.387 main=mid-stable SHA 83d5c1d9e7c0ce082242e71aec855d8319340169; Installer #41232575766 success, fünf aktive Rulesets.
- Ein ausschließlich lesender DWD-/Pages-/Worker-Beobachtungsworkflow mit 15-min-Best-Effort-Schedule, identischen CI- und aktiven YAML-Blobs und 14-tägigen, eindeutigen Artefakten wird versioniert installiert.
- 12 Datei-Blobs mit DWD-Directory-Observer, Readback, 168h-Auswertung, Shadow-Gates und fünf Python-Negativtests sind byteidentisch vom geprüften PR #542 SHA a75716f567e4cf321cfc648de7ba1c8375ea3368 übernommen; keine Übernahme der unveröffentlichten Fast-Publisher-Sourcen oder unautorisierten P4-Testdatei.
- Beobachtete Verfügbarkeit ist intervallzensiert; fehlende Daten bleiben unbekannt. Das neue Diagnoserelease beweist weder vollständige DWD-GRIB-/EPS20-Verfügbarkeit noch 0–6h-Fast-Lane, App-/Widget-/Export-Refresh, GH/Cloudflare-Single-Flight oder ≤60-min-P95.
- Nur das etablierte Source-PR-Gate→SHA-Bot→serverseitiges Release-ZIP→Installer→Worker/Pages→Stable darf veröffentlichen. Bestehender 27h/20-EPS-Lauf und DWD-Warnungen bleiben geschützt.

## MID v0.9.85.387 – Designaudit A3: 3h-/Tagesdaten und PoP-NoData

- Basis: verifizierte v0.9.85.386, main=mid-stable @ b6eba7bea8a42bc78841955b3eeac8a392510d12, Installer #41218322192 erfolgreich. RUC-Draft #542 (.387) und KNMI-/Cleanup-Draft #543 bleiben unangetastet; vor ihrer eigenen Integration muss die dann neue Stable-/Versionseinordnung geprüft werden.
- A3-Tagesdetail: 3h-Niederschlagsmengen und -PoP nicht als 0 bei fehlenden Beiträgen; getrennte SVG-Wahrscheinlichkeitssegmente, nur gültige Punkte und geprüfte Stunden-/Tageslabels.
- `completePrecipitationWindowCoverage` qualifiziert bei der Ersatz-Tagesaggregation echte lokale Zeitfenster mit vollständigen Epochengrenzen, einschließlich 23-/25h-Zeitumstellung. Tageswerte aus dem kanonischen Produkt haben Vorrang.
- Neuer Pflichttest `scripts/test-design-a3-precipitation-integrity-0985387.mjs` mit adversariellen NoData-/Intervall-/DST- und Consumer-Checks. Beide bestehende Regressionsinventare unverändert erhalten und von 1058 auf 1059 erweitert.
- WMO/DWD-Piktogramme, amtliche Warnungen, Modelle/RUC, Layout- und Nutzerzustand, Karten und bestehende Release- und Sicherheitsgates unverändert. Browser-/iOS-/VoiceOver-Abnahme und Issue #523 bleiben offen; Veröffentlichung nur nach vollständiger realer SHA-Gatekette.

## MID v0.9.85.386 – Niederschlags-NoData-Integrität und konsolidierter Designaudit A1/A2

- Verifizierte Stable-Quelle v0.9.85.385 SHA `1ade69f46b9bf77e9adaa360353ffacc7a0b967c` und Source-PR #540. Parallele Drafts #538, #542 und #543 erhalten; keine Fremdänderungen übernommen.
- Kurzfrist-/24h-Profil, 7d-Stundenkurve und kompakte 14d-Ensemblevisualisierung führen nicht verfügbare Niederschlagsmengen/PoP als explizite Missing-Zustände statt synthetische Nullen. 24h-Aggregation verlangt lückenlose, nicht überlappende Originalintervalle. SVG-Wahrscheinlichkeitskurven überbrücken fehlende Werte nicht.
- Gemeinsamer typisierter `src/precipitationAvailability.ts`-Pfad und neue Regression `scripts/test-precipitation-availability-0985386.mjs` inklusive null/NaN/Infinity, Nullwert, PoP-Grenzen, Zeitlücken/Overlap und UI-Markierung.
- `MID_BASELINE.json`: ursprüngliche 1057 erforderlichen Tests aus .385 verlustfrei + 1 neuer = 1058 Einträge in beiden verpflichtenden Inventaren. `scripts/test-revision-parallel-matrix-0985385.mjs` und alle 10 isolierten Revisionsjobs bleiben erhalten.
- Versionsspiegel `package*.json`, `MID_IOS_STATUS.json`, `contracts/index.json`, `index.html`, `src/version.ts`, `public/version.json`, PWA-Caches, Worker-Dateien und iOS-Xcode-Buildversion synchron auf .386 aktualisiert. Alter Source-of-Truth-/Changelog-Verlauf bleibt vollständig im Anhang.
- Vollständige Browser-/iOS-Abnahme und die regulären Source-/Installer-/Stable-Gates sind releasepflichtig; automatisierte Testresultate werden ausschließlich nach echten GitHub-Checks als bestanden vermerkt.

## MID v0.9.85.383 – Modellgenauer RUC-Pages-/Worker-Abgleich statt Mindestzahlen

- Grundlage: verifizierte MID v0.9.85.382, `main=mid-stable` @ `e539d4b0db4e84587af3aeef4fbc5c32e160142c`, Source #535 und Installer 41174796571 success. Fünf Rulesets aktiv.
- Bisher kontrollierte `check_ruc_health.py` nur timeCount >=4, pointCount >=1 und epsMemberCount >=2 trotz vollständigerer SHA-gebundener Metadaten; auch der Pages-Pointer prüfte keine identische Raster-/Member-/Zeitachse. Die bisherigen Decode-/Codec-/SHA-Pflichtprüfungen waren und bleiben zusätzlich vorhanden.
- Neu: typisierter, vollständiger, UTC-stündlicher 0..+27h-Manifestvertrag in allen vier Zeitachsen, exakt 20 Ensemblemitglieder, positive Punktzahl und identische native Grid-Dimension. Öffentlicher Pages-Readback gleicht zusätzlich die gesamte Gittermetadatenstruktur ab; Worker-Health muss exakte int-Werte statt bloßer Mindestzahlen liefern. Bestehende CDN/Worker-Recovery-Retries bleiben begrenzt, falsche Inhalte fail-closed.
- Adversarielle Tests für fehlende/duplizierte/verschobene Prognoseschritte, 19/21 Mitglieder, Geometriedrift, Bool/Strings statt ints, fremden Lauf, dauerhaft kaputte Pages/Worker und erst nach Retry konvergierte Werte im bestehenden `tools/ruc/test_ruc_health_check.py`.
- Die bisherigen normalen Source-Gates und beide RUC-Workflow-Spiegel nehmen diesen Test als Pflicht vor Publikation auf. Keine neuen Secrets, keine Änderungen an Wetterwerten, keine Überschreibung amtlicher Warnungen.
- Technischer Nachweis `docs/implementation/MID_RUC_HEALTH_MANIFEST_PARITY_383.md`. Änderung erst nach vollständiger Source-PR-Gate → Bot → Server-ZIP → Installer → Worker/Pages → Stable vollständig veröffentlicht; bis dahin nur Kandidat.

## MID v0.9.85.382 – Echtformatprüfung des EPS-Inventars vor großen RUC-Downloads

- Ausgangsbasis v0.9.85.381, `main=mid-stable` @ `f91696cb3468730a4b4473c5ff1cc86b0ab57869`, fünf aktive GitHub-Rulesets und vollständiger Vorgängerinstaller.
- RUC-Lauf 41171508327: DWD 04Z am 31.10.2026 unvollständig (EPS +19h ohne zehn Member), MID fiel auf 03Z zurück. Dies belegt die Lücke, nicht die generelle Ursache jedes Versorgungsproblems.
- `fetch_and_build_ruc.py` staged EPS zuerst und validiert native ecCodes-Header (Modell-Lauf/Parameter/ValidTime/Member 1..20 für 0..27h), bevor deterministische, schnelle und optionale Felder heruntergeladen werden. Vollständiger nachgelagerter EPS-/Det-/Bitmap-/Grid-/NoData-/Codec-Prüfpfad bleibt bestehen.
- `test_fetch_resilience.py` ergänzt Negativtests, die fehlende Member, Duplikate, fremde IDs und die frühzeitige Ablehnung prüfen. Die bisherige frühe Deterministikprüfung bleibt erhalten. Keine künstlichen Werte oder unsicheren Fallbacks.
- Nachweis `docs/implementation/MID_RUC_EPS_EARLY_PREFLIGHT_382.md`. Zeitgewinn, DWD-Verfügbarkeit und produktive Frische sind erst nach echten Runs messbar; bis Source-PR-Gate, Bot, ZIP, Installer, Worker, Pages und Stable-Promotion nur unveröffentlichter Kandidat.
- Andere Phasen von Issue #526 – geschützter produktiver Signaturlauf und echte A/B-Gleichwertigkeit – werden hier nicht frei- oder kurzgeschaltet.

## MID v0.9.85.381 – Phase 1/4: parallelisierungsbewusste CI-Messung

- Vollständig freigegebene Ausgangsbasis v0.9.85.380: `main=mid-stable` @ `e6d70e1104bee5980ac5153fc99f59775756014e`, Installer 41123191600 success, alle Core-/Heavy-, Worker-/Pages-/Stable-Gates und fünf aktive Rulesets bestätigt.
- `tools/ci/release-phase-observation.mjs` ist ein neuer reiner Diagnoseadapter für tatsächliche GitHub-Job-/Stepintervalle. Selektive, konservative Klassen: Queue, Setup, npm, Build, Core, Heavy, SHA-Bot, Paket, Worker, Pages, Stable. Kein fingiertes Zeitintervall für ausgelassene, rückwärts laufende oder unbekannte Zeitstempel. Namenänderungen führen zu „nicht beobachtet“ statt zu unkontrolliertem Raten.
- Überlappende Jobintervalle werden für **Wall-Time vereinigt**, Runnerzeit separat summiert, die reine Spannweite inklusive Lücken als dritte Größe geführt. Retry-Dubletten anhand derselben Identität/Start-/Endzeit nur einmal erfasst; echte frühere Versuche bleiben sichtbar. Core/Heavy enthalten jeweils ihre Setup-/Buildzeit: Phasensummen sind keine End-to-End-Releasezeit.
- `tools/ci/release-timing.mjs` behält sämtliche bisherigen per-Workflow- und per-Run-Messungen und ergänzt eine nicht freigabewirksame phasenweise P50/P95-Auswertung einschließlich gezählter gültiger, fehlender und unbeobachteter Stichproben pro Workflow. JSON-Report enthält die neue `phaseDiagnostics`-Sektion.
- `tools/ci/release-phase-observation.test.mjs` liefert adversarielle Unit-/Semantiktests zu Parallelität, ungültigen/fehlenden Zeitstempeln, Skips, Retry-Dubletten, echtem 0-s-Intervall, unterschiedlichen Jobkategorien, unvollständiger Stichprobe und Autorisierungsfreiheit. Alle Tests werden über die bestehende Pflichtregression `scripts/test-release-timing-0985376.mjs` ausgeführt, die bereits im normalen MID-Regressionensatz registriert ist.
- Keine aktiven Workflow-/CI-/Release-, Token-, Cloudflare- oder Branchenrechte geändert. Versionen/Lock, Baseline, Vertragsregister, Web/PWA, Worker und iOS-Build 382 konsistent. Weiterhin keine A/B-Produktionsgleichwertigkeitsfreigabe für Artefakt-Reuse; Issue #526 bleibt offen. `docs/implementation/MID_CICD_PHASE_OBSERVATION_381.md` enthält die Prüfkriterien.
- Veröffentlichung ausschließlich durch Source-PR-Gate → kontrollierten SHA-Bot → Server-ZIP → `install-mid.yml` → Worker/Pages → Stable, keine Sonder- oder Direktintegration.

## MID v0.9.85.380 – Independent protected Source-Signature verification

- Basis: vollständig freigegebenes `main=mid-stable` v0.9.85.379 @ `c4fd1c79d0b7272b7998c79cd88d445b5681e81d`, Source PR #532, Installer 41118131439 mit allen Core/Heavy, Worker, Pages und Stable erfolgreich.
- `ci/github/workflows/attested-source-qualification.yml` und synchroner `.github`-Mirror erhalten nach dem minimal privilegierten geschützten Signierer einen zweiten **nur lesenden** Verifier-Job. Er besitzt `contents:read`, `actions:read`, `attestations:read`, `pull-requests:read`; ausschließlich der ursprüngliche Signierer erhält `id-token:write`/`attestations:write`.
- Neues `tools/ci/verify-protected-source-pilot.mjs`: SHA-/Run-/Attempt-gebundener GitHub-Artefaktdownload aus demselben geschützten Workflow, einziges kanonisches JSON-Subject, echtes `gh attestation verify` mit Repo/Signer/Commit/Ref und `--deny-self-hosted-runners` ohne akzeptiertes Fremdbundle; Sigstore-Zertifikat, SLSA-Subject, Original-SHA256 und frische Source-PR-/Run-/Job-/Stable-Gegenprobe müssen übereinstimmen. Bei Fehler oder Drift stets fail-closed.
- `tools/ci/verify-protected-source-pilot.test.mjs` adversariell über den weiterhin verpflichtenden Einstieg `scripts/test-build-parity-0985377.mjs` importiert; keine bestehende Prüfung entfernt oder abgeschwächt.
- Vollständige `v0.9.85.380`-Spiegel für Paket/Lock, Baseline/Vertragsregister, HTML/PWA/SW, Webversion, Worker, iOS-Build 381, Nutzer-/Technik-Changelog und Release Notes. Keine meteorologische Produktlogik verändert.
- Signierte Beobachtung ist **kein** attestierter Build und darf niemals `releaseAuthorized` oder `reuseAuthorized` freigeben. Reale manuelle geschützte Producer-/Verifier-Läufe und identische-Source-Tree-A/B-Produktionsäquivalenz noch offen, Issue #526 bleibt offen. Vollständige Beleg- und Negativgrenzen: `docs/implementation/MID_PROTECTED_SIGNATURE_VERIFICATION_380.md`.
- Veröffentlichung ausschließlich über vollständigen MID Source-PR-Gate → SHA-Bot → Server-ZIP → Installer → Worker/Pages → Stable. Bis zu erfolgreich bestandenen Gates Kandidat, keine Releasebehauptung.

## MID v0.9.85.379 – Protected Source-Attestation Pilot (qualifizierte CI-Ausweitung)

- Freigegebene Ausgangsbasis `main=mid-stable` v0.9.85.378 @ `745ee5945fd90a11614400016efb78965da08d71`; Installer 41106636347 success mit kompletter Worker/Pages/Stable-Abnahme.
- Selektive SHA-gesicherte Integration der neun qualifizierten Dateien aus Draft #530 @ `b043b9348171f0b2af2cbbd6b6f5bc4f963a8881`, mit unverändertem Original-Draft und neuem autorisierten `chatgpt/*`-Sourcebranch.
- `tools/ci/attested-reuse-policy.mjs`, `source-run-observation.mjs` und neue `protected-source-attestation.mjs` trennen unverbindliche signierte Claims von unabhängig authentifizierten GitHub-Fakten; Source-PR-Nummer, ursprüngliche Base- und Head-SHA, Run-/Attempt und alle zwölf Pflicht-Gatejobs werden erneut geprüft. Optionales Gate darf nur bei explizitem Ergebnis fehlen.
- Neue rein manuell auf dem geschützten `main` startbare Workflowquelle `attested-source-qualification.yml` einschließlich exakt gespiegelt gepinntem Actions/attest v4.2.2; isolierte Job-Berechtigungen `contents:read`, `id-token:write`, `attestations:write`, keine Release-Credentials, kein PR-Checkout und kein Produktiv-Reuse.
- Eigene Schutztests im obligatorischen vorhandenen Paritätsregressionseinstieg, unabhängiger Doppelbuild, SHA- und Konfigurationsnachweis; vollständiger Source-PR-/Installer-/Worker-/Pages-/Stable-Gate bleibt Pflicht. Kein Signaturbeleg als Ersatz für ein Quell-/Produktivgate.
- Ergebnisgrenze: Das Beobachtungsschema `mid.protected-source-observation.v1` ist **nicht** das vollqualifizierte `mid.attested-source-evidence.v1`. Ohne reale Sigstore-Verifikation und identische Byte-/Environment-/Gate-A/B-Abnahme sind `releaseAuthorized`/`reuseAuthorized` immer `false`. Issue #526 bleibt offen.
- Release-Status: Sourcekandidat bis vollständige verpflichtende CI/Installer/Stable-Kette; vor Erfolg nicht als veröffentlicht ausgeben.

## MID v0.9.85.378 – Diagramm-, Farb- und NoData-Konsolidierung

- Verifizierte Ausgangsbasis `main=mid-stable` v0.9.85.377 @ `44f5d02b0374b275e423e43233addff91d4eeb82`. Exakte Blob-SHAs der acht vorhandenen Fach-/CSS-/Vertragsdateien sind gegenüber dem Ausgangspunkt von Draft PR #524 (.373) unverändert. Keine Übernahme alter Versions-/Release-Spiegel, kein Rebase/Reset von #524.
- Selektive fachliche Integration aus PR #524: `src/App.tsx`, `src/ForecastCockpit.tsx`, `src/EnsemblePanel.tsx`, `src/ensembleCumulativeDisplay.ts`, `src/parameterLineStyle.ts`, `src/styles-src/00-foundation.css`, `src/styles-src/30-modern.css` sowie zentraler Farb-/Linienvertrag.
- 24h und 7d: zentral definierte, farbunabhängig unterscheidbare Linienmuster; bestehende konkurrierende SVG-Präsentationsattribute beseitigt; Legenden-/Tooltipmarker und tatsächliche Diagrammfarben verbunden. Dynamische Temperaturfarbe erhält Vorrang gegenüber generischem Inline-Stroke.
- 14d: keine Null-Fälschung aus Missing/NaN im kumulierten Niederschlag; unabhängige Ensemble-Quartile/Mittel und tatsächlicher Niederschlagswert gesondert; fehlende Wind/Klima/Best-Match-Werte nicht quer über Lücken verbunden.
- Zwei neue obligatorische Regressionen: `scripts/test-appwide-line-semantics-0985374.mjs`, `scripts/test-ensemble-cumulative-gaps-0985374.mjs`; bestehende Farbregression aktualisiert statt abgeschwächt. Gemeinsamer Vertrag `MID_PARAMETER_COLOR_CONTRACT.md` ergänzt.
- Versionspiegel v0.9.85.378: Web, PWA, Worker/Worker-Mirror, iOS Build 379, Lockfile, Baseline, Registry, Benutzer- und technischer Changelog. Kein anderer meteorologischer Daten- oder API-Vertrag, keine amtlichen Warnungen, keine RUC-Kompression/Modelle geändert.
- Parallel-Drafts #530 (Attestierung, read-only) und #524 (Original-Design-Draft) bleiben unangetastet. Source-PR nicht als Release melden, solange nicht SHA-Bot, serverseitiges ZIP, Installer mit Core/Heavy und Worker-/Pages-/Stable-Gates vollständig success sind. Nachweis: `docs/design/MID_PARAMETER_LINE_AUDIT_0.9.85.378.md`.

## MID v0.9.85.377 · 30.10.2026 · Buildparität und Retry-Diagnose

- Zwei getrennt gesicherte Kandidaten #527/#528 auf freigegebener .376-Basis zu einem vollständig neu geprüften Quellbaum integrieren; eine Version, keine doppelte Veröffentlichung.
- Source: optionale Remote-npm-Cache-Abhängigkeit nach belegtem 605–606s-Account-Egress-Stall explizit deaktiviert; Node/Lockfile/npm ci/Build/Audits/alle Gates unverändert.
- Zwei unabhängige, exakt SHA-gebundene npm-Installationen/Builds; vollständige Ausgabeinventare und Fingerprints; keine neuen Deployment- oder Attestierungsrechte, keine automatische Artefaktübernahme.
- Read-only-Timing mit allen Versuchen, ausgeführten Runnersekunden, Abbruch-/Timeoutzählung, Schutz vor gemischten Rerun-Beobachtungen und automatischem Audit nach erfolgreichem Installer.
- Source-Bot queue:max bei unverändertem SHA-Merge-/ZIP-/Installerpfad. Bestehende Installer-Supersession bewusst unverändert; P0 darf keine unnötige Queue abwarten.
- Vollständige Tests/GitHub-Abnahme für den kombinierten Head separat nachweisen. Echtmessreihe, signierte Attestierung und unabhängige A/B-Freigabe in #526 weiterhin offen.

## MID v0.9.85.376 · 30.10.2026 · Vollständiger Installer-Core parallel und sichere Draft-Bündelplanung

- Sourcekandidat von bestätigtem main=mid-stable `.373` @ `05798c4134431a5fb0455ef5f71441b4a7051e38`; unabhängiger Design-Draft #524 bleibt erhalten. .375-Branch beim Abgleich identisch mit Stable. Kein ZIP im Source-PR.
- Vier disjunkte vollständige Installer-Core-Shards auf demselben event-/SHA-/Manifest-/Byte-gebundenen Snapshot; Build/Audit/Worker-Syntax/iOS und sechs Heavy-Gruppen bleiben unverändert Pflicht. Aggregator verlangt alle vier Verifikationsgruppen erfolgreich. Normativer ergänzter Vertrag `MID_CHATGPT_GITHUB_CONTRACT.md`.
- Read-only-Planung ausdrücklich für Draft-Kandidaten, ohne Ready-/Merge-Aktion: autorisierte Branchfamilie, exakte Basis/Head, vollständige Dateiliste einschließlich Rename-Quelle, erneute Metadaten-/Ref-Prüfung. Provenienzpilot bindet jeden Job an ID, Head und Run-Attempt und prüft nach dem Lesen erneut. Keine produktive Testergebnis- oder Buildartefaktwiederverwendung.
- Fokussierte CI-/Diagnose-/Provenienztests lokal 33/33; reproduzierbare npm-Installation, Types/Produktionsbuild und Installer-/Security-/RUC-/Workflow-Sentinels erfolgreich. Vollständige lokale Core-/GitHub-Source-/Installer-/Pages-/Worker-/Stable-Abnahme separat nachweisen. Keine Laufzeitgarantie aus dem bisherigen Core-Pilot abgeleitet; Issue #526 bleibt bis attestierter A/B-Qualifikation offen.

## MID v0.9.85.373 · 30.10.2026 · Source-SHA-gebundene RUC-Wiederverwendung

- **Aktuelle freigegebene Basis**: main=mid-stable=v0.9.85.372 @ `e8e8c60ecc36447dbd21cde239fac06d58314a7d`; #521 vollständig gemergt; Installer [41037391196](https://github.com/MeteoMartini/MID/actions/runs/41037391196) einschließlich Core, Heavy, Worker, Pages und Stable erfolgreich. Fünf Rulesets aktiv; offene Parallel-Drafts #425/#449/#480/#513 und Dependabot #474 nicht überschrieben.
- **Tatsächlich aufgedeckter RUC-Produktionsfehler**: Preprocessing #41040092625 erhielt `reuse_run_id=41036330432` (alter Event-SHA .371 `76fef22a9f10af06faa0566a01a93df150f2cdf9`). `prepared_snapshot.admit` lehnte korrekt ab: `prepared data contract incompatible with current Stable`. .372 veränderte WMS-Layercode in `worker-src/20-composite-models.js`, einer expliziten Eingabedatei des unveränderten RUC-Kompatibilitätshashs. Kein unqualifizierter Snapshot veröffentlicht.
- **Quellenfix**: `tools/release/ruc_resume_preflight.py` prüft bei durch Workflow und Artifact-Proof authentifiziertem Wiederverwendungskandidaten SHA-Identität, Git-Ancestry, vollständige relevante Quelldifferenz und die beiden ausdrücklich erlaubten Versionsnormalisierungen (Worker-Version im `00-core-observations.js`, Root-Versionsfelder im npm-Lockfile). Die Pfadmatrix entspricht dem unveränderten `tools/ruc/prepared_snapshot.py:compatibility`; jede sonstige Worker-/RUC-/ForecastFusion-/Pipeline-/Dependency-Änderung blockiert die Wiederverwendung konservativ. Git-/Netz-/Provenienzunsicherheit bedeutet **keine** Wiederverwendung und reguläre Neuaufbereitung, nicht Datenfreigabe.
- `tools/release/select_ruc_resume.py` ruft die Prüfung **vor einem Replay-Dispatch** auf; ein bestätigter inkompatibler neuer Kandidat sperrt ältere Produzenten und löst durch leeren `reuse_run_id` den bestehenden regulären Rebuild aus. Bestehende Limitierungen (10 Kandidaten,90min,18min Cooldown, SHA, Provenienz, Immutable Artifact, tatsächlicher Freshness-/900-MB-/Codec-/Pages-/Worker-/Stable-Zulasser) unverändert.
- Negative und positive isolierte Git-Historienprüfungen in `test_select_ruc_resume.py`; Source-/Workflow-Regression `test-ruc-resume-watchdog-0985370.mjs` ergänzt. Kein Test abgeschwächt, beide Baselineinventare mit 1050 Core-Fällen unverändert. Repräsentativer lokaler SHA-/Git-Normalisierungs-Negativtest bestanden; vollständige GitHub Source-/Installer-Gates weiterhin erforderlich.
- Version `v0.9.85.373`, Worker-/PWA-/iOS-Build 374, Registry, Baseline sowie externer/interner Changelog synchron; kein automatischer Ausweis einer echten RUC-Publikation ohne separaten datenbezogenen Betriebsnachweis. Keine fachliche Gewichtung, Warnung, Modelldatenberechnung, Decoder-, Radar- oder Publikationsregel geändert.

## MID v0.9.85.372 · 30.10.2026 · echte WMS-Kartenverfügbarkeit und sichere Kombinationen

- Verifizierte Stable-Basis .371 `76fef22a9f10af06faa0566a01a93df150f2cdf9`; offene PRs #513/#474/#480/#449/#425 berücksichtigt.
- Worker-Katalog-Endpunkt `weather-map-catalog`: exakt ein DWD- und ein ECCC-GetCapabilities-Read je Antwort; feste WEATHER_MAP_LAYER_CONFIG-Allowlist; Status `listed`/`absent`, numerische Zeit-, Lauf- und Ebenenanzahlen, geprüfte Anbieterprovenienz; Provider-/Netzfehler bleiben `unchecked`, dabei wird ein unvollständiger Status vollständig verworfen.
- Beide Kartenmodelle `WeatherMapsPanel` und `UnifiedWeatherMap` nutzen dieselbe veröffentlichte Capabilities-Matrix. Eine confirmed-absent- oder ohne bestätigten Zeit-/Run-/Höhenwert unbrauchbare WMS-Kombination wird bei neuen Wahlen herausgenommen, ohne bestehende gespeicherte Auswahl/andere native Raster zu vernichten. Synoptik- und Wolkenkombinationen nur bei geladenen Originalkatalogen anbieten.
- `weatherMapFrameReady` verhindert WMS-GetMap ohne Layer+Zeit+Lauf+Ebenenbindung. Zeitabhängiger NowCastELEC benötigt den echten valid-time-Schritt, aber keine fiktive deterministische INIT. Statische Gewitter-/Warnpolygone bleiben ohne Wetterereignis legitim leer. Worker-Routen, Aggregat und Alias bytegleich; GeoMet-Attribution korrigiert.
- Neuer reproduzierbarer Production-Worker-Contract `test-map-combination-availability-0985372.mjs` mit isolierten Original-GetCapabilities-Mocks: positive/negative Layer, unbekannte Anbieterfehler, valid/invalid Time/Run/Elevation, 2 UI-Matrizen, Native-/Preferences-Schutz. Beide vollständigen Inventare jetzt 1050 Tests. `scripts/audit-weather-map-live.mjs` für späteren expliziten externen GetMap-PNG-Read-only-Nachweis mit hartem Budget; ein PNG allein belegt nicht nichttransparente Daten.
- `v0.9.85.372` Versionsspiegel, iOS-Buildcounter 373, Worker, PWA, Registry, Nutzer-/interner Changelog und Baseline synchron. Ohne erfolgreiche tatsächliche CI-, Worker-/Pages-, Installer- und Stable-Gates nicht als veröffentlicht zu melden. Keine heimlichen Modell-/Warn-/Raster-/Zeitachsenänderungen.

## MID v0.9.85.371 · 30.10.2026 · Open-Meteo BOM ACCESS-G deterministisch außer Betrieb

- Offizielle Provenienz: seit 26.06.2025 18 UTC keine aktuellen BOM ACCESS-G-Läufe. Trotz weiter gelisteter API-ID keine aktuelle deterministische Quelle.
- Den aktiven Kandidaten aus kanonischem Forecast-Katalog und generiertem weather.ts entfernt; Worker-Fusionsmodell und globalIds in kanonischer Quelle, worker.js und metar-proxy.js entfernt.
- Bestehende globale Ersatzmodelle, Best-Match-Anker, 20er-Modellbudget, Unabhängigkeitsgruppen, RUC-/Warn- und Missing-Data-Semantik unverändert.
- BOM Ensemble und BOM ACCESS-S2 saisonal explizit bewahrt; keine historischen Prognosen verändert.
- Zwei veraltete Modellfamilien-Assertions angepasst; neue tatsächliche Worker-Auswahl-Regression test-openmeteo-bom-retirement-0985371.mjs für DE/AU/US, Katalog-/Mirror-Parität und Saison/Ensemble; 1049 Tests in beiden Inventaren.
- Versions-/PWA-/iOS-/Worker-/Lockfile-/Baseline-/Registry-/Nutzer-Changelog synchron auf 0.9.85.371, iOS Build 372. Source-Gates und Release nicht als erfolgreich bezeichnen, bis GitHub die Schritte belegt.

## MID v0.9.85.366 · 29.10.2026 · Karteneinstellungen und Ensemble-Cachevertrag

- Legacy-Composite-Layer-Mirror kann den kanonischen v3-Record nicht mehr überstimmen. Fehlender 2. Write, falsche/fehlende Werte und vollständiger Snapshot müssen die bewusste Auswahl `false` erhalten.
- Radar und UnifiedMap verwenden den letzten dauerhaften Zustand beim Patchen und aktualisieren mehrere Instanzen/Tabs. DWD-Warngebietsdarstellung verwirft nicht die Benutzerpräferenz.
- Sieben konkrete Ensemble-UI-Schlüssel vom vergänglichen Forecast-Cache getrennt, direkte Durable-Speicherung, Backup-/Quota-Events.
- Neuer tatsächlicher Produktionshelper-Test `test-composite-settings-durability-0985366.mjs` in beiden vollständigen Regressioninventaren; Browser-/Build-/Native-/Release-Prüfungen bleiben Pflicht.
- Fachlich offene 250m-Auswahl bei Nichtverfügbarkeit, vollständige Geräteabnahme sowie Schnee-/RUC-Qualifikation nicht als geschlossen deklarieren.
- Buildversion `v0.9.85.366`, iOS Buildcounter 367, synchronisierte Worker-/PWA-/Registry-/Baseline-Spiegel. Nur SHA-Bot mit Installer/Pages/Stable darf veröffentlichen.

## MID v0.9.85.361 · 29.10.2026 · transaktionale Security-Diagnostik

- Exklusiv reservierte Erstfehler-Berichte mit sofort gültigem JSON-Zwischenstatus und atomarem Endbericht.
- Sicherer Fehler-Fallback bei Collector-Rejection, zyklischem/undefiniertem oder nicht-objektförmigem Payload ohne Übernahme vertraulicher Fehlermeldungen.
- Parallele 32-Writer-, In-Flight-, Symlink-, Datei-0600-/Screenshot-/Timing-Regressionsprüfungen; keine Pflichtprüfung deaktiviert.
- Der WebKit-320px-Kaltstart-CSS-Paritätsblocker wird mit echten stabilen Frame-Snapshots und präziser DOM-Diagnose statt gelockerter Parität überprüft; die gesamte Browser-/Pixelmatrix bleibt Pflicht.
- Versionsspiegel für App, Worker, Service Worker, iOS und Registry synchronisiert. Freigabe ausschließlich über den MID-Releasebot.

## MID v0.9.85.355 · 2026-10-28 · Bergwetter-Installer-Recovery

- SHA-verifizierter Stable-.353-Nachfolger mit übernommenem .354-Source-Tree, ohne rotes Release-ZIP.
- Echte CDP-Hit-Geometrie nach Layoutframes, Browserfehlersicherung, Persistenz und erneute Einheitenauswahl.
- ZIP-Git-Merge-Provenienzprüfung mit fünf Git-Laufzeitproben; rootfreie Release-Notizen.
- Push-Settings-Chromium hat bei echtem Startausfall maximal einen weiteren frischen Port-0-/Profilversuch (2 × 12 s) mit klarer Diagnose; vollständige 12-Fälle-UI-Prüfung bleibt zwingend.
- Alte meteorologische, Accessibility-, Responsive-, Browser- und Sicherheitsprüfungen bleiben Pflicht.
- Ausschließlich kompletter geschützter MID-Releaseweg.

## MID v0.9.85.335 · 2026-10-25 · Fusion resume

Begrenzte Auswahlmarkierung im Tagesdiagramm beseitigt den im bestehenden Heavy-Browsergate reproduzierten epoch-Absturz. Nachholen versäumter Fusionsabrufe, begrenzter Fehlerbackoff, Lifecycle-Cleanup und explizite fehlende Übernahmeverifikation. Wetterwerte und Workerkern unverändert.

## MID v0.9.85.316 · 2026-10-23 · Parameterlinien, Rasterextreme und runde Windskalen

- Verifizierte Basis main = mid-stable = 48692e0cd168302f1dd035f5d79200a4812a00a6 / 0.9.85.314. PR449 reserviert .315 für unabhängige DWD-Geometrieinventur; keine Duplikation oder Aktivierung dieses WIP.
- Stückweise lineare Konturen auf jedem gültigen Rasterquad, deterministische Dreiecksteilung, keine räumliche Ausdünnung oder Glättung; fehlende Ecke sperrt den Quad. Wettercodes sind keine skalare Größe. Originalwerte bleiben unverändert.
- Gemeinsame nativeScalarAnnotations für UnifiedWeatherMap, NativeModelMap und native PNG/SVG; bestehende adaptive MSLP-Isobaren und T/H-Konvention bleiben erhalten. Min/Max beziehen sich ausdrücklich auf das veröffentlichte Raster, nicht auf volle native DWD-Gebietsabdeckung.
- niceWindRange wählt 1/2/5-Teilstriche nach Anzeigeumrechnung; Koordinaten und Spitzen bleiben kanonisch in Knoten. Pflichtregression test-map-scalar-annotations-0985316.mjs.

## MID v0.9.85.314 · 2026-10-23 · Konsolidierte Konturen und strenger Domänenauditor

- Nutzerfreigabe: geprüfte Konturen-/Exportkorrekturen #445 und ausschließlich lesender Auditor #447 gemeinsam veröffentlichen; Vollgebiet #446 bleibt ausdrücklich separat offen.
- Basis main=mid-stable 7cabe4ca23d86dbf3aadccdb03aa3fc0dbf20885 (.311); keine alten Versionen, Draft-Workflows oder ungeprüften Dependency-Upgrades übernommen.
- Vollständiges vorhandenes Druckraster statt Sechser-Ausdünnung, gemeinsame verlustfreie Linienzüge in Karten und nativen/Wolken-Wetter-SVG-/PNG-Exporten.
- Auditor prüft volle Quellzeitachse, SHA, Einheiten, Intervalle und Missing-Masken; 17 Fälle im bestehenden Pflicht-Test registriert. Keine produktive Crop- oder Datenquellenänderung.
- Release ausschließlich nach erneuten kombinierten Source-/RUC-/Heavy-/Browser-/Installer-/Worker-/Pages-Gates und Stable-Promotion. #433/#432/#425 sowie nicht qualifizierte Dependency-PRs bleiben separat; keine ECMWF- oder Open-Meteo-RUC-Aktivierung.

## MID v0.9.85.311 · 2026-10-22 · Gepaarte Prognoseverifikation

- Basis main=mid-stable 8e829d2e1d474f4beb10937194773d65e12c69fe (.309). Parallel-PR #443 reserviert .310 und bleibt unberührt.
- Reproduzierter Fehler: asymmetrisch fehlende optionale Parameter erzeugen bei identischen gemeinsamen Fehlern einen scheinbaren MID-Vorteil. Report verglich außerdem Gesamtarchive mit unterschiedlicher Falldeckung.
- Gemeinsame Parametermaske pro archiviertem Stand, Tagesmittel vor Gesamtmittel, identische Fallmenge für Anzeige, adaptive Obergrenze und Aktivierungsentscheidung. Keine neue Kalibrierung und keine rückwirkende Änderung gespeicherter Prognosen.
- Neuer dynamischer Pflicht-Test test-paired-verification-0985311.mjs; Altcode rot, Korrektur grün. Release erst nach vollständigen Source-/Installer-/Pages-/Stable-Gates.

## MID v0.9.85.309 · 2026-10-21 · Extremwetter-Polygon-Ersatzmodus (Source-Kandidat)

- Reproduzierter P1-GeoJSON-Geometriefehler: fünf verschachtelte Originalringe ergaben vier statt drei MultiPolygon-Teile (Insel doppelt), sechs Ringe vier statt drei. Der neue ausschließlich direkte Hole→Island-Rekursionspfad erhält jeden Ring exakt einmal und normalisiert Außen- und Lochorientierung. Bestehende Pflichtregression test-extreme-outlook-geodata-096614 wurde um Ringtiefen 1–6, Multipolygonanzahl, Duplikatfreiheit, Ringanzahl und Winding erweitert. Kein Schluss auf WebGL-Pixel, Live-Ursache oder amtliche Warnungen.

- Basis: erfolgreich nach Pages/Worker promovierter Stable-SHA b57f07081a2b92ae763af9c909aa3f65b9e211ac, v0.9.85.307; paralleler blockierter RUC-PR #440 v0.9.85.308 und Draft #433 unberührt.
- Die maplibre-gl@6.7.0-GeoJSON-Flächen werden wie bisher zuerst verwendet. Ein zeitversetzter Source-/Layer-/Render-Check mit map.isSourceLoaded, queryRenderedFeatures und erfassten Workerfehlern aktiviert bei tatsächlichem Fehlen einen Canvas-Ersatz aus derselben Konturserie.
- Canvas zeichnet dieselben I1–I4-Konturen inklusive Schraffur, Inseln und Löchern; kann aber im Ersatzmodus über gezeichneten OSM-Ortsnamen liegen. Zustand wird optisch und per role=status deklariert. Nicht als amtliche Warnung ausgeben.
- Unterdrückte synchronen Fehler bei der nativen Installation dürfen nicht länger zu alleinstehenden Gefahrenlabels führen. Wiederherstellung über map.idle erneut prüfen, Eventlistener beim Wechsel freigeben.
- Neue Pflichtregression scripts/test-extreme-outlook-render-fallback-0985309.mjs, bestehende Label-/Canvas-/GeoJSON-Tests fachlich angepasst; Version, Worker, Service Worker, iOS und Verträge synchronisiert.
- **Freigabesperre:** Hier ist noch kein realer Browser-Pixel-/Viewport-/WKWebView-Nachweis vorhanden. Ein neuer Source-PR bleibt bis zum tatsächlichen Source-Gate, reproduzierbarer Polygon-Pixelprüfung, betroffener Heavy-Regression und dem regulären Installer/Pages/Worker/Stable-Pfad Draft. Kein öffentlicher Release durch diesen Commit allein.

## MID v0.9.85.307 · 2026-10-21 · P1-Datenintegrität

- Stable-Basis .306 a1f40fb42ea45bd3c695583a49a1310e0fc853fc verifiziert; parallele ECMWF-/RUC-Drafts unangetastet; vorhandene Workflownamen und Freigabepfade unverändert.
- Szenario-Ausreißerfilter und 6%-Sichtbarkeitsschwelle entfernt; RADOLAN nicht mehr bei 250 mm hart begrenzt, ungültige Daten uncovered.
- Lokale Güte- und Lernverifikation: nur measured/private-sensor, >=18h Deckung und Qualität >=0,55 aus ausschließlich Messquellen, jeweils >=12 Temperatur-/Niederschlagsproben; kein beobachtetes Regime rückwirkend als Ausgabe-Regime.
- Drei dynamische Pflichtregressionen zum gesamten Bestand hinzugefügt (1013); Source-, Installer-, Worker-, Pages-Gates noch nachzuweisen. Historische Archive bleiben erhalten; keine empirische 90-Tage- oder iOS-Gerätefreigabe behauptet.

## MID v0.9.85.296 · 2026-10-19 · Langfrist-Ausblick und Wiederherstellung

- PR419: Cache-/Workerpfad unabhängig von optionalem Direktmodul, Schema-Recovery und nutzergetriggerter Reload nach Modulfehler; keine meteorologische Änderung.
- Vier Source-Blocker ohne Gate-/Budgetausnahme repariert; dynamische Loaderprüfung und 24 tatsächliche Browserfälle, Types/Build und 1001/1001 lokal grün. Nachweis docs/implementation/MID_C36_EXTREME_RECOVERY_0.9.85.296.md.

## MID v0.9.85.295 · 2026-10-18 · Prägnante 7-Tage-Wettertexte

- Der 7-Tage-Trend priorisiert signifikanten Niederschlag, Schnee, Gewitter, markante Temperaturen und DWD-nahe Modellhinweise. Allgemeine Trocken- und Wolkenfloskeln wurden zurückgedrängt.
- Wetterphasen, markante Hinweise und Folgenächte werden über eine einheitliche chronologische Auswahl auf höchstens drei kurze Aussagen begrenzt. Doppeltes Gewitterworting bei gleichem Tag wird unterdrückt.
- Keine Veränderung an meteorologischen Prognosewerten, Warnquellen, Akkumulationszeiträumen oder Datenlücken; fehlende Daten bleiben unbekannt.
- Neue dynamische Pflichtregression test-seven-day-significant-timeline-0985295.mjs; Source- und Release-Gates noch ausstehend.
- Baseline v0.9.85.294 auf b0cf607c45746239ed6246ba1e473ee41877a96d.

## MID v0.9.85.294 · 2026-10-18 · Aktuell-Skybar mit exakten Sonnenübergängen

- MID-C36: optionale solare Aufteilung im zeitgebundenen Skybar-Adapter; segmentinterne Epochengrenzen vor dem Viewport-Clipping erhalten.
- Dynamische Regression für 12h-Geometrie, angeschnittene Sonnenübergänge, Missing, Wolkenschwellen, 15/60-min-Slots, DST und unveränderten Niederschlag erweitert.
- Basis main=mid-stable=5ad8be1fbafbcbfbc9d1aeda451b3e642a947617 (.293). #374 bleibt wegen klassischer Detailachse und weiterer Gesamtabnahme offen.

# MID v0.9.85.292 · Barcelona-Warnungsgebiete und CAP-Revision (Source-PR-Kandidat)

- Verifizierte Stable/main-Basis fbe9c758599928f4b5ba776de670505018750dbb, v0.9.85.291. Ursprung: gesicherter .290 Draft #412 @ 3ba91d51ae883df4b38c59b2fad09634994a01fe, unverändert erhalten. .291-API-NoData-Code und Regression beibehalten.
- #411: Eindeutige Warngebietsnamen/AEMET-Gemeinde Barcelona 08019 → Litoral 690804, CAP-Polygon/-Kreis zuerst, Schweregrad im semantischen Dubletten-Schlüssel, bei belegter CAP-ID/Referenz neue Ausgabezeit vor Beschreibungslänge. Eng begrenzter AEMET-Ortshinweis ohne behauptetes offizielles Gemeindegrenzenpolygon.
- Worker-End-to-End-Test scripts/test-barcelona-warning-area-dedupe-0985290.mjs mit **synthetischen** 26 Fällen, VIS-Fallback, CAP-Polygonen/Nachbargebieten/verschiedenen Zeitfenstern und Schweregraden sowie kürzerem amtlichem Update zu längerer Vorversion. Neuer Pflichttest neben unverändertem .291-API-NoData-Test.
- Grenzen: aktuelle echte 26-Warnungen-Liste nicht als Live-API-Objekte verfügbar; MeteoAlarm VIS-BBox ist keine exakte Geometrie, Cancel-/mehrsprachige CAP-Identität noch nicht abschließend abgenommen. Issue #411 bleibt offen. Keine physische iOS-/VoiceOver-Abnahme behauptet.
- Version- und Buildspiegel 0.9.85.292 synchronisiert; Source-, Build-, Security-, Worker-/Pages- und Stable-Gates noch ausstehend. Nur SHA-gebundener MID Source-PR → Release-Bot → serverseitiges ZIP → Installer → Worker/Pages → Stable, kein Direktmerge.

## MID v0.9.85.291 · 2026-10-18 · API-NoData-Verträge

- Reproduzierten Number(null/blank/boolean)-Fehler im API-Prüfer behoben; Min/Max-Unterschied erfordert gültiges Wertepaar.
- Echte CLI-Pflicht-/Optional-Providerfixtures und Serienregression in beiden Baseline-Inventaren. Open-Meteo #405 getrennt dokumentiert; keine unbestätigte Modellfreigabe oder historische Korrektur.

# MID v0.9.85.289 · C39 Kurzfristtext und mobile Kartenfläche (Source-PR-Kandidat)

- Verifizierte Basis: main=mid-stable=e54c237b2d21859638cf3b21b50a842d2f0f222d, v0.9.85.288; vollständiger Installer #39111144520 mit Worker/Pages und Stable-Promotion erfolgreich. Keine parallel offenen Produkt-PRs bei Start; bestehende Dependabot-PRs nicht verändert.
- #408: `ForecastCockpit.shortTermPointSummary` verwendet nun ausschließlich die `profileDisplayPoints`, die auch die 24-h-Kurve (`chartSourcePoints`) zeichnen. Der abweichende versteckte native 15-min-Anfang entfällt. Gemeinsamer Helper `src/shortTermSignificantBrief.ts` bewahrt absolute Epoch-Intervalle, unterscheidet laufenden/voraussichtlichen Niederschlag, bildet ein mögliches Ende nur mit zwei lückenlos gültigen Trockenintervallen und meldet Windböen nur >50 km/h als MID-Hinweis (nicht amtliche DWD-Warnung). Missing/NaN sind niemals 0 oder Trockenbeweis.
- #409: Auf schmalen Next-Karten werden Status- und Modell-Kachel einzeilig auf maximal 44 px begrenzt, abgeschnittene Namen mit CSS-Ellipse behandelt; geschlossene Legende ist ein kompakter 44-px-Schalter. Größere Layer-Beschreibung wird beim geschlossenen Untermenü ausgeblendet. Copyright-Attribution, volle Zeitsteuerung, vollständige Statusdetails und Karten-Interaktionen bleiben erhalten. Kein großflächiger Neubau des MapLibre-/Leaflet-Systems.
- Verbindliche neue Regression `scripts/test-short-term-brief-chart-0985289.mjs` in beiden Baseline-Regressionslisten: Build des echten TS-Helpers, unbekannte/gültige Niederschlagsintervalle, onset/off, 14/26/28/34 kt, 23-/25h-DST, fehlender Datenstatus, Quelltext- und CSS-Integrität. Echte komplette Source-/Browser-/Heavy-/Security-/iOS-/Worker-/Pages-Gates stehen zum Zeitpunkt dieses Kandidaten ausdrücklich aus.
- Versionsspiegel v0.9.85.289 in Package/Lock, Worker, Web/PWA, iOS, Baseline und Registry synchronisiert. Keine unabhängigen Open-Meteo-Modellfreigaben oder Replit-Handoffs. Replit bleibt wegen ungeklärter Admin-/Bypass-Rechte blockiert.
- Release ausschließlich Source-PR-Gate → SHA-gebundener Release Bot → ZIP aus Repository-Serverstand → install-mid.yml → erforderliche Worker/Pages-Gates → Stable. Browser-Screenshots sind keine physische WKWebView-/VoiceOver-Abnahme.

# MID v0.9.85.288 · Sichtweiten-NoData-Integrität (Source-PR-Kandidat)

- Verifizierte freigegebene Basis: main=mid-stable=ffcc37e37c6a143ff73a714494c3e9c52eea987c (v0.9.85.287), Installer #39108469858 und alle vorgeschriebenen Worker-/Pages-Gates erfolgreich; keine parallelen offenen MID-Produkt-PRs beim Entwicklungsstart.
- #405: `src/visibilityPhenomena.ts` konvertierte beim `finite(value)`-Helper `null`, Blanktext und weitere nicht-numerische Werte mittels `Number(value)` zu 0. Dadurch konnten bei unmittelbaren Caller-Eingaben eine 0-m-Sicht bzw. 0-%-Luftfeuchte erfunden und Nebel/Dunst abgeleitet werden. Zentrale `mapHours`-Maskierung war teilweise geschützt; kein unbewiesener App-Live-Screenshotfehler behauptet.
- Neue strikte finite-Grenze: ausschließlich endliche Nummern und nichtleere numerische Strings akzeptieren; echte Null, finite Sicht-gegen-Modell-Konflikte, WMO/DWD-Nebel-/Dunstschwellen und vertrauenswürdiges METAR unverändert erhalten.
- Pflichtregression `scripts/test-visibility-nodata-0985288.mjs` importiert den echten TypeScript-Classifier via esbuild und deckt NoData, echte Null, Modell-Wettercodes, Luftfeuchte/Taupunkt, Berichtskonflikte und Worker/JSON-null-Caching ab; beide Baseline-Inventare ergänzt.
- Quellstand, alle Versionsspiegel, externe/interne Changelogs und Implementierung dokumentiert: `docs/implementation/MID_C39_VISIBILITY_NODATA_0.9.85.288.md`. RUC-Kompression, neue native ICON-Modelle und amtliche Warnungen werden nicht geändert.
- Keine lokale/gerätebezogene Prüfung nach diesem Integrationscommit behaupten; verpflichtende vollständige Source-/Heavy-/Browser-/Worker-/Pages-/Native-Hüllen- und Installer-Gates stehen aus. Ein Changelog allein ist kein Release-Nachweis. Nur MID Source-PR-Bot → serverseitiges ZIP → install-mid.yml → Worker/Pages → Stable.

# MID v0.9.85.287 · Missing-Daily-Migration (Source-PR-Kandidat)

- Start nach erfolgreicher Promotion: main=mid-stable=394ff6f999accb5c4211490d44f52275faefa61c, v0.9.85.286 (18.10.2026). Übernahme des gesicherten Codex-Arbeitsstands ef34de34dd153d42ae6c9dfe267a99a5be440b36 in einen unabhängigen `chatgpt/*`-Branch; ursprünglicher Branch bleibt unverändert.
- Issue #397: explizite Verfügbarkeit von Tagesniederschlagsmenge und -wahrscheinlichkeit; Missing/null/NaN/Fehleinheiten dürfen nicht als trocken/0 interpretiert werden. Worker darf einen fehlenden mm-Wasseräquivalentwert insbesondere nicht aus Regen-mm plus Schnee-cm addieren. Tatsächliche Null bleibt gültig.
- Zeit-/Akkumulationsvertrag: 23/24/25-h-Lokaltage nur bei vollständiger Stundenabdeckung rekonstruieren; unabhängige Komponenten, Codes und Wahrscheinlichkeiten erhalten. Datenstatus wird bis Forecast-/Widget-/Cache-Konsumenten und additiver Swift-v1-Wire-Maske weitergegeben, mit rückwärtskompatiblen numerischen Pflichtfeldern.
- Regressionsinventare ergänzt: `scripts/test-missing-daily-source-0985287.mjs`. Der übernommene WIP dokumentiert 987/987 lokal bestandene Core-Tests und Type-/Probe-Build **vor** Migration auf .286; das ist ausdrücklich kein Testnachweis für diesen neuen Branch.
- Versionsspiegel: package/lock, Worker, Web/PWA, Native-Build und Contract-Registry auf .287 harmonisiert. Vollständige Source-PR-, Browser-/Heavy-, Security-, Worker-/Pages-, Installer- und Stable-Gates müssen **jetzt tatsächlich** erfolgreich laufen. Keine iOS-/VoiceOver-/Push-Realgeräteprüfung behauptet.
- Offene unabhängige Vorhaben bleiben Issue #352 (RUC-Transportkompression), #374 (Skybar bei geringer Bewölkung) und #405 (Open-Meteo Upstream). Kein Release, kein Production-Update aus dieser Dokumentation.

# MID v0.9.85.286 · Push-Präferenzen und Bestätigung (Source-PR-Kandidat)

- Basis .285 e8c3e4e61eff028797120fcecc6f3be58f993911 integriert. Keine neuen Dienste oder Berechtigungen.
- #400 reproduziert und durch geordnete Clientmutationen, konkrete Serverbestätigung und Schutz vor veralteten UI-/Scheduler-Antworten abgesichert.
- Neue echte Client-/Worker-Regression und React-Browsermatrix. Physische Geräteabnahme und globale KV-Atomarität nicht behauptet.
- Ausführliche Grenzen: docs/implementation/MID_C38_PUSH_CONFIRMATION_0.9.85.286.md. Freigabe nur über unveränderte Source-/Installer-/Deployment-Gates.

# MID v0.9.85.285 · Kalendertage und aktuelle Skybar (Source-PR-Kandidat)

- Freigegebene Basis: main=mid-stable=16b6c87906370b62315e0046dec64506304abcc4, v0.9.85.284.
- #401: Nur vollständige 23/24/25 reale Stunden, gültiges Folgestunden-Akkumulationsende und echte Rohwerte dürfen Tagesniederschlag/-anteile aus finalisierten Hour-Objekten neu berechnen. Vorhandene gültige Tageswerte haben bei lückenhafter Stundenfolge Vorrang; vergangener Niederschlag wird nicht durch „ab jetzt“ ersetzt.
- Meteodatenzeit: Epoch/TZ und echte lokale Mitternachtsgrenzen statt einer heuristischen Mindestzahl (18h); Sunshine-Daily-Fallback bei unvollständigen Stunden.
- Aktuell-Skybar: native, volle aktuelle Modellstunden für Basis, getrenntes zukünftiges 15-min-Nowcast für Niederschlag. Keine künstlichen Beobachtungen oder akkumulierten Mengen.
- Pflichtregression: `scripts/test-complete-calendar-day-current-skybar-0985285.mjs` für echtes 0, null/NaN, Tageslücken, 23/24/25h, 17:45 nach Morgenregen. Alle bisherigen Gates weiterhin verbindlich.
- #397 (Provider-Tagessumme vollständig missing), #352 (RUC Transport), #374 (Skybar bei niedriger Bewölkung) werden nicht still als erledigt ausgegeben. Keine echte iOS-/VoiceOver-Abnahme behauptet.
- Nur Source-PR → SHA-Bot → Release-ZIP → Installer → Worker/Pages → Stable; dieser Kandidatenkopf ist kein Veröffentlichungsbeleg.

- Native-Map-Popup: Nach dem Platzieren oberhalb eines teilweise aus dem Viewport ragenden Ankers wird die berechnete Position jetzt zwingend erneut geklemmt. Bisher war die Bounds-Prüfung ausschließlich im else-Zweig; dadurch konnten Kartenwert-Popups im Querformat unten hinausragen. Dieselbe Korrektur gilt für Punkt-Popups; die 844×390-Browserprüfung bleibt unverändert streng.

- Regression follow-up: immutables .169 CSS cascade restored without rewriting golden fingerprint; new maps-only CSS code-splits alongside lazily imported RadarPanel/WeatherMapsPanel (Vite cssCodeSplit=true) to preserve the 1.76 MB initial CSS budget. Source fixture includes the deferred stylesheet. Legacy push test now verifies the new compact Isobaren label while retaining default-on and persistence assertions; mountain baseline checks minimum .283 and version mirror rather than pinning a prior release.

# Map-Popup viewport bounds: Browserbefund 844×390 mit 7,5 px unterem Überlauf. Die Positionierung richtet sich jetzt nach der tatsächlich gerenderten Bounding-Rect-Höhe statt offsetHeight und begrenzt den sichtbaren Viewport konservativ; ResizeObserver reagiert auf Daten-/Labeländerungen. Echter Browser-Überlauftest bleibt verpflichtend.

# MID v0.9.85.284 · Mobile weather map canvas

- Baseline SHA 532f56a95a6d47a5cb2218146aaa038d7a74384c.
- RadarPanel: semantisch native details für Secondary-Layer/Modell und Linienstile, standardmäßig auf schmalen Viewports geschlossen. Beobachtungs-Master, Terminselector und Timeline bleiben jederzeit erhalten.
- WeatherMapsPanel: Basemap im Advanced-Menü, zwei primäre Dropdowns für Produkt/Modell; Statusleiste außerhalb des Wetterkarten-Canvas bei <=850px.
- Style rules: >70 svh map viewport, mobile line mini-trigger, 44px summaries, focus-visible, reduced-motion, landscape, Light/Dark via Tokens.
- No meteorological data transformations, contour-value conversions, API, warning, worker pipeline or RUC changes. Required script: scripts/test-map-canvas-mobile-0985284.mjs. CI/browser/installer gates must prove release.

# MID v0.9.85.283 · Technischer Entwicklungsnachweis (Source-PR-Kandidat)

- Ausgangsbasis `main=mid-stable=b02d1b018882807fbce114cf6816f520f52339d1`, v0.9.85.282, Installer #39038958909 grün. Issue #398; Branch `chatgpt/v0.9.85.283-forecast-mountain-resilience`.
- Exakter Core-Cache-Warmstart mit maximal 45 Minuten ohne Verwechslung von Orten/Höhen/Zeitzonen; gespeicherte Provenienz bleibt sichtbar. Netzaktualisierung, Sequenz- und Abort-Grenzen bleiben aktiv.
- Höhenkern unabhängig von optionalen Regionalmodellen. Nachträgliches Regional-Enrichment samt erhaltener stündlicher Zeitreferenz und erneuter UTCI-/Schneeaggregation. Abgebrochener Mehrpunkt-Request: gleichwertiger vollständiger Einzelpunkt-Retry mit Zeitlimit, 429-/Abort-Grenzen und fail-closed Schema-Prüfung.
- Regression `scripts/test-location-mountain-resilience-0985283.mjs`; alle bisherigen Pflichtprüfungen bleiben aktiv. Produktionsbuild und CI vor Merge und Installer zwingend; keine Behauptung realer iOS-/VoiceOver-Geräteabnahme.

# MID v0.9.85.282 · Technischer Entwicklungsnachweis (Source-Kandidat)

- Source of Truth: Nach erfolgreichem Installer #39029978638 stehen `main = mid-stable = 5153a43979a5b995008e554d1ee8bf111c8dbe5a`, veröffentlichte v0.9.85.281. Neuer Integrationsbranch `chatgpt/v0.9.85.282-calendar-day-skybar`, Source-Commit `3901dbb215ac275e11690a55e08b64320c54ad33`. Ausgabe folgt Issue #395 und Screenshot.
- Fachliche Zeitsemantik: Kalenderorientierte Tagesansichten werden als realer lokaler Zeitraum `[YYYY-MM-DD 00:00, Folgetag 00:00)` in verifizierter IANA-Ortszeitzone auf UTC-Epochen abgebildet. DST: 23/24/25 Stunden; wiederholte 02-Uhr-Stunde bleibt über Epoch-Zeitstempel unterscheidbar. Lokale Stundenwiederholungen werden nicht durch Uhrzeit-only-Sortierung kollabiert. Kein Datensatz darf vom ersten verfügbaren Forecast-Stundenwert an auf die komplette Tagesbreite gedehnt werden.
- `src/daySkybarTimeline.ts`: Kalenderfenster und punktgenaue reale Start-/Endpositionen, Ermittlung von unbekannten Stundenabschnitten; `src/detailSkyBar.ts` und `src/SkyBarSegments.tsx`: optionale echte Stundenenden für Bänder, Solar-Splits und Quadrate. Aufrufende 24-h-Nowcast-Verläufe ohne Kalenderfenster behalten ihren bisherigen rollierenden Vertrag.
- `src/ForecastCockpit.tsx`: sieben Tageskarten und Kurven/Widgets mit kalendergenauer Zeitachse, getrenntem Sonnen-/Nachtrendering und sichtbaren Missing-Slots. `src/SevenDayForecastSummary.tsx`: „Heute“-Tagescharakter aus allen verfügbaren Tagesstunden statt `epoch >= Date.now()`; nach vorne gerichtete Warnungs-/Nowcastfenster bleiben unabhängig. Tagesmengen werden weiterhin aus `Day.precipitation` und `Day.sunshineDuration` bezogen, nicht aus abgeschnittenen Stunden ab „Jetzt“ aggregiert.
- `scripts/test-full-calendar-skybar-0985282.mjs` testet 24h normal / 23h / 25h, Mitternacht, Sommer-/Winterzeit, doppelte lokale Stunde, fehlende erste 14 Tagesstunden, interne und komplette Datenlücken, korrekte Segmentenden, Widgets-/Tagesbeträge sowie unveränderten rollierenden Profileinstieg. Gesamtinventar: **986** Regressionen.
- Alle Produktions-/CI-Gates müssen auf dem genauen neuen Source-SHA vollständig durchlaufen; danach einzig kontrollierter MID-Bot-Merge → serverseitiges ZIP → `install-mid.yml` → Pages/Worker → Stable. Browserchecks ersetzen keine echte iOS/VoiceOver-Abnahme. **Kein Erfolgsnachweis vor den Gates.**

# MID v0.9.85.281 · Technischer Entwicklungsnachweis (Source-PR-Kandidat)

- **Source of Truth**: v0.9.85.280 auf `main=mid-stable=9bb12c712cce0d6a5f73460cbe76c4a498c9a01c` vollständig verifiziert, Installer `39023811560` inklusive ZIP, Core/Heavy, Pages, Worker und Promotion erfolgreich. Fortführung von Issue #392, vorbereiteter Quellstand auf `chatgpt/v0.9.85.281-pseudosat-land-water` (gesichert als `d13cd9aa0cbb4106c99ebd800199549dba6dc813`), ausschließlich nach Dateiüberlappungsprüfung auf aktuell stabile .280 übertragen.
- **Kartenbasis**: `src/pseudoSatelliteBasemap.ts` liefert gemeinsame Display-Palette; `UnifiedVectorBasemap` zeichnet Wasser aus OpenFreeMap-`source-layer:water` und Land im Hintergrund, beschränkt auf helles bestätigtes Pseudo-Modellbild. Native ICON-D2 verwendet dieselbe Basis mit negativen Karten-Layer-Prioritäten, damit Wetterraster mit `zIndex=0` sichtbar bleibt. Kein Eingriff in Modellwerte oder WMO-Palette.
- **Export**: `cloudWeatherSvg`/PNG verwendet die Wasserbasis und Country-Ringe plus alle 16 deutschen Bundesländer aus vorhandenem Natural Earth. Die vorhandene Country-Liste bildet Deutschland nicht als zusammenhängende Landfläche ab; Bundesländer schließen diese Lücke. SVG-/PNG-Raster liegt darüber. Kein erfundener Satellitendatensatz; bekannte land/water-Geometrieauflösungsunterschiede dokumentiert.
- **Regression**: neu `scripts/test-pseudo-satellite-basemap-0985281.mjs` (Farbkonstanz, Layerorder, Missing-/Clear-Transparenz, Export, 5 Land- und 3 Meer-Kontrollpunkte). In zwei bestehenden Pseudo-Sat-Tests wird lediglich die bewusst erweiterte Export-Aufrufsignatur mit `geography.countries` aktualisiert; fachliche Kontur-/WMO-Assertions bleiben erhalten. Vollständige Source-/Heavy- und Release-Gates müssen unabhängig erneut nachgewiesen werden.
- **Versionsspiegel**: v0.9.85.281 in package/lock, App/Worker, beiden Service-Workern, Build-/Release-Dokumentation, Baseline und Contract-Registry, iOS-Buildnummer 282 ohne behauptete physische iOS-/VoiceOver-Abnahme.
- **Freigabesperre**: Quell-PR zum geschützten `main`, SHA-gebundener MID-Release-Bot, serverseitiges ZIP, `install-mid.yml`, Worker-/Pages-Gates, Stable-Promotion. Keine PR-Completion-Standardmerges, manuelle Production-Releases oder Ausnahmen.

# MID v0.9.85.280 – Technischer Entwicklungsnachweis (Source, nicht automatisch veröffentlicht)

- Basis: v0.9.85.279 `afceb2d0b770a7f7c337cc1b9e69359dcfee19d6`, SHA-identische freigegebene Hauptbranches nach Installer #39019809930.
- Nutzerauftrag: #392; Regen-Vorlauf und Dauer neu formatiert; absolute Orts-/Gerätezeit als persistierte Push-Option; per-Modell-Synoptik-Isobaren sichtbar schaltbar, inklusive GFS/IFS.
- Worker-Quelle und die beiden generierten Worker-Aggregate sind bytegenau synchronisiert; Browser-/Worker-Vertrag bleibt abwärtskompatibel. Keine Änderung der meteorologischen Berechnung oder RUC-Kompression.
- Verifikation: neuer `test-mid280-push-time-isobars.mjs`; Source-PR-, Release-Core-, Heavy-, Worker-/Pages- und Stable-Prüfungen müssen nach Commit grün belegt werden.

## MID v0.9.85.279 · 17.10.2026 · Ortssuche-Recovery und pseudogeografische Kartenkonturen

- Source-of-Truth: freigegebener `main=mid-stable=ee2c00bfd0db42cf0f48715bccd0dbff1e221c42` (v0.9.85.278), erfolgreicher Installer #39012604444, keine konkurrierenden offenen Produkt-PRs.
- Nutzerfall #390: Sportplatz Rankenhohn, gelegentlich Timeout nach Open-Meteo-Direct (6,5 s) und Worker-Fallback; einmaliger automatischer erneuter Versuch bei `TimeoutError`, gebunden an den aktuellen Standort/Request-Generation. Manueller Wiederholungsbutton nach fortbestehendem Fehler, ohne unendliche Retry-Kette.
- Pseudo-Sat-Modus und Kartenauswahl waren schon persistiert; deren Speicherschlüssel bleiben unangetastet. Neuer unabhängiger gespeicherter 500-hPa-Isohypsen-Schalter, ergänzt zum MSLP-Isobaren-Schalter, nur für exakt identisches Modell/Run/Validität und bestätigte synoptische 500-hPa-Konturen. Kein GDPS-Mischprodukt.
- Bei aktivem schematischem Wolkenbild im hellen Design andere Kartenbasis nur in Prognoseframes; unbestätigte Wetter- und Satellitenframes behalten Originalgeografie. SVG/PNG passen Druck- und Höhenlinien mit eigenständigen Einheiten und Datenherkunft an.
- `scripts/test-mid279-pseudosat-isoheight-timeout.mjs`: Persistenz, Konturen mit falschem Modell/Run/Term ausgeschlossen, PNG/SVG-Quellgeometrie, fehlende Wetterwerte, Schutz früherer Light-/Dark-Maps, begrenzter Ortstimeout-Retry. Keine neuen Modell-/Warnschwellen, keine neuen kostenpflichtigen Datenquellen.
- Release ausschließlich Source-PR → kontrollierter SHA-gebundener Bot-Merge → ZIP → Installer → Worker/Pages → Stable. Kein reales iOS-/VoiceOver-Gerätezertifikat.

## MID v0.9.85.278 · 2026-10-16 · Exakte solare Skybar-Slotgrenzen (Issue #374)

- Ausgangsbasis: erfolgreich veröffentlichter `mid-stable` v0.9.85.277, SHA `6754d25358c809966a3e1d026c88f500a1699d69`. Keine konkurrierende Produkt-PR vor Arbeitsbeginn; RUC- und Revision-Runs separat in Arbeit und unverändert.
- `detailSkyBarSolarSegments` teilt ausschließlich **durchgehende Himmels-Grundbänder** auf echte Epochengrenzen aus `solarTimelineWindow.nightBands` auf. Punktbezogene Wolkenzustände werden an ihrem `hour.epoch` statt an möglichen anderen Niederschlagsakkumulationsankern aufgetragen. Unbekannte Zeitstempel behalten das bisherige Ergebnis.
- Niederschlagssegmente einschließlich WMO-/DWD-Phase, Intensitätsgrad, Farben, Menge, Lauf und Akkumulationszeit werden ohne geometrische Umdeutung exakt aus `detailSkyBarSegments` übernommen; kein erfundener meteorologischer Frame und keine Interpolation von Wetterwerten. Bestätigte Wolkenlücken werden nur in der astronomisch hellen Teilzeit als solche beschriftet, nicht als Sonnenscheinmessung ausgegeben. Bestehender .268-Schwellenfix bleibt aktiv.
- Eingebunden in 90 Minuten, 24 Stunden, Tageskacheln und 7-Tage-Kurvenübersicht, zusätzlich zum bisherigen SVG-/Widget-/Export-Fundament. Stundenquadrate bleiben diskret und unverändert. DST und Polarnacht/-tag ohne zusätzliche künstliche Zeiten.
- Neuer deterministischer Test `scripts/test-skybar-solar-epoch-split-0985278.mjs` deckt 15-/60-min-Intervallgeometrie, Sonnenauf-/-untergang, Niederschlagsunverändertheit, Missing, Vollnacht, Sommerzeitwechsel und ungültige Epochensemantik ab. Vorhandene reine Aufruftextassertionen ausschließlich an die neue Signatur angepasst; fachliche Prüfungen erhalten.
- Keine neuen kostenpflichtigen Datenquellen, Worker-/RUC-/Modell-/Warnschwellen-, WMO-Code- oder Sicherheitsänderungen. Ohne erfolgreiche Source-Core/Heavy, Browser-/iOS-Hülle, ZIP, Installer, Worker/Pages und Stable-Promotion ist dieser Branch keine veröffentlichte Version. Physisches VoiceOver/iOS nicht abgenommen.

## MID v0.9.85.277 · 2026-10-16 · Beobachtungsübergang und Isobaren

- Freigegebene Source-Basis ff30648863744759aca9b28c524662e3f65ba496, v0.9.85.276, Issue #386. Parallele Abhängigkeits-/RUC-PRs und Schutzregeln unverändert.
- Gemeinsame Radar-/Satellit-/Modellzeitachse: Wolkenmodelllayer nur bei bestätigtem forecast-Frame, Beobachtung/Nowcast ohne vorgezogene Modellwolken; Schematik klar ausgezeichnet, kein Satellitenradiometrie-Schein.
- Optionale DWD ICON-D2-/ICON-EU-/ICON-Global-MSLP-Isobaren hPa aus jeweils eigenem Modellfeld mit exakt gleichem Modell, Forecast-Run und Valid Time; native und gemeinsame Ansicht mit einer persistierten Auswahl; SVG und PNG verwenden überprüfte Konturpfade.
- Neue Required-Regression `scripts/test-pseudo-satellite-isobars-0985277.mjs`; bestehende v.276-WMO-/Null-/Exportregression bleibt bestehen. Release-Freigabe nur mit belegten Source-PR, ZIP, Installer, Worker-/Pages- und Stable-Gates.

## MID v0.9.85.276 · 2026-10-16 · Modell-Wolkenbild (Phase A)

- Stable-Basis 2879b8437123017bfc98bafcf54ec9e9b68a5b50, vorher v0.9.85.275; Issue #386. Parallel bestehende Dependabot-PRs und aktive RUC-Runs nicht verändert.
- DWD CLCT+WW unverändert; optionaler rein visueller RGBA-Kompositionsmodus ohne neue Modelle, Schein-Satellitenradiometrie, Änderung von WMO-Code, Schwellen oder Modelldaten. Fehlende Felder bleiben fehlend; bestätigte Wolkenfreiheit bleibt 0.
- Ein gemeinsamer Renderer für UnifiedWeatherMap/NativeModelMap und PNG/SVG-Export; Auswahl lokal persistent, Originalansicht rückwärtskompatibel. GDPS bleibt bei seiner ursprünglichen WMS-Kombination.
- Verbindliche Regression scripts/test-pseudo-satellite-cloud-render-0985276.mjs; vor Veröffentlichung Source-Core/Heavy, Installer, Worker, Pages und exakt SHA-gebundene Promotion erforderlich.

## MID v0.9.85.275 · 2026-10-16 · Parallele Extremwetter-Direktabrufe zuverlässig abbrechen

- Source of Truth: main=mid-stable=fabed02f7f42d4a430ba9478c33aadc0d0f98c25 v0.9.85.274 vor Entwicklung. Offene PRs zum Arbeitsbeginn nur Dependabot; keine v0.9.85.275-Parallelbranch.
- Problem #345 bestätigt: `let directRequestSignal` in `scripts/build-maintenance-aggregates.mjs` generierte eine modulglobale veränderliche Variable. Bei zwei gleichzeitig aktiven Direct-Fallback-Forecasts konnte der erste spätere `fetchWithDeadline` das Signal der zweiten Operation lesen.
- Die fachliche Worker-Quelle `worker-src/25-dach-extreme-outlook.js` bleibt unverändert. Der generatorseitig erzeugte Browser-Direktadapter bildet für jeden Vorgang einen eigenen lexikalischen Kontext mit dem jeweiligen Signal. Die beiden bisherigen Modul-Caches werden bewusst weitergeteilt, damit erfolgreiche Ergebnis-/Batch-Caches und Budgetschutz erhalten bleiben.
- Die generierte Datei `src/extremeWeatherOutlookDirect.generated.js` ist synchron. Zusätzlicher `signal.aborted`-Postcheck verhindert, dass ein mittlerweile abgebrochener Vorgang aufgrund des fachlich erlaubten Batch-Fallbacks als erfolgreicher frischer Direktwert zurückkehrt.
- Die bestehende Pflichtregression `scripts/test-extreme-outlook-worker-fallback-09664.mjs` schützt nun die ausschließlich cachebezogene Worker-Quelltexttransformation und enthält deterministische Konkurrenzfixtures: zwei gleichzeitig gestartete direkte Produkte, verzögerte zweite Teilabrufe, isolierter Abort und unabhängiger Abschluss. Keine neue externe Abhängigkeit, keine Workflow-/Gate-Schwächung, kein Server-Worker-Signalverhalten verändert.
- Alle Versionsspiegel für App/Worker/Pages/PWA/Capacitor/Verträge auf v0.9.85.275. Regulärer Source-Gate und MID Installer inklusive echter Worker-/Pages-Promotion sind Pflicht; physische WKWebView-/VoiceOver-Abnahme wird nicht behauptet.

## MID v0.9.85.274 · 2026-10-16 · Modellstand: Einzelne ältere Läufe nicht pauschal rot

- Basis 1b842f210c6f817693c8f117c91e4ee867248650, main = mid-stable, v0.9.85.273; keine überlappenden offenen Produkt-PRs oder 0.9.85.274-Branches vor Source-Arbeit.
- Die bisherige aggregierte Regel `any stale -> global red` war für heterogene Multi-Modellfusionen überstreng; gleichzeitig war `fusionLoaded=true` auch bei `usedInCanonical=false` relevant, während aktiver Ensemble-Fallback fehlte.
- Der neue Ampelvertrag verlangt für Rot >=2/3 der berücksichtigten Laufanzahl mit eigenem nachgewiesenen Stale-Status; ein einzelner tatsächlich verwendeter überfälliger Lauf bleibt Rot. Teilweise Stale=Gelb mit ungekürzter stale-Anzahl und Kennzeichnung `Einzelne Modellläufe überfällig`. Unbekannte Metadaten werden nie als grün interpretiert.
- Bewusst keine Änderung einzelner modell- und laufzeitabhängiger fachlicher Frischegrenzen, keine Glättung/Interpolation/WMO-Codeänderungen. Numerische Grenze 2/3 ist eine erklärte UI-Aggregationsentscheidung und kein meteorologischer Qualitätswert.
- Erweiterter existierender TS7-kompatibler Test für Mischstatus, Vollveraltung, ausdrücklich unbenutzte Fusion, echten Ensemble-Fallback und Missing. Keine CSS-Änderung, keine neuen Abhängigkeiten/Workflows, alle Release-Versionen synchron. Vollständige Source-, Heavy-, Installer-, Worker-, Pages- und Stable-Gates erforderlich.

## MID v0.9.85.273 · 2026-10-16 · Modellstand-Aktualität auf einen Blick

- Verifizierte MID-Stable-Basis 1a7eedbe49e35445619131d390d3991e218c164a; Branch chatgpt/v0.9.85.273-model-status-freshness bei 4dbb0ef9e36d75771fbfd075e523be73f14930b8 war exakt einen Commit voraus. Divergierter paralleler 273-Branch wurde nicht übernommen.
- Gemeinsamer CockpitModelRunDetails-Trigger für Kurzfrist, sieben und vierzehn Tage mit statusabhängiger Umrandung + Punkt, lesbarer Erklärung/ARIA, 60-s-Timer, explizitem Unknown und aktualisierungsfrequenzabhängigen Grenzwerten. Fachlich keine Modell-Skill- oder Warnstufeninterpretation.
- Quellnaher 979-Test-Registry-Eintrag einschließlich neuer Model-Freshness-Regression, bereinigter Version-/Worker-/Pages-/iOS-Spiegel und nur additivem CSS-Status. Source-Gate, reale Browser-/iOS-Prüfungen und Installer bleiben maßgeblich.
- Bestehende RUC-Vollkompression, Widget-Skybar, Ensemble-Meteorologie, Modellkarten und Cloudflare-Worker-Datenverträge sind unverändert.

## MID v0.9.85.260 · 2026-10-15 · RUC-Betriebsnachweis und Open-Meteo-Prüfstand

- Basis .259 / 9c0cd7cd0da3dcbd1d6cd72fc9ec1ad90311b021 nach erfolgreichem Installer 38689707057. Drei erfolgreiche nachfolgende RUC-Läufe; publiziertes Pilotobjekt und aktueller Worker-Basishealth belegt, Codec-Read im bisherigen Log nicht sichtbar.
- Source-Gate-Reparatur: gemischte Browserfixture hält ICON-06/18-UTC-Grenze von +120 h ein. Echter Produktionsleser prüft alle 24 UTC-Laufstunden; unzulässige +180 h bleiben abgewiesen. Keine Validator-/Kartenprüfungsabschwächung.
- check_ruc_health.py ergänzt getrennte laufgebundene Codec-Evidenz. Kein Ersatz von raw readiness durch Codecstatus; explizite Boolean-, Transport- und RawRetained-Prüfung. Regressionen decken echten Nachweis, falschen Lauf, fehlende Diagnostik, Abschaltung und Rohfallback ab. Keine Workflow-/Datenformatänderung.
- Frühere Open-Meteo-Prüfungen mit Original-PRs/SHAs konsolidiert: docs/implementation/MID_OPEN_METEO_RUC_AUDIT_0.9.85.260.md. Keine ungeprüften Aliaswechsel, wissenschaftlichen Doppelkorrekturen oder rückwirkenden Kalibrierungsänderungen. MID #345 bleibt separat offen.

## MID v0.9.85.259 · 2026-10-15 · Installer dependency repair

Installer 38686567282 correctly rejected .258: the byteplanes publisher imported NumPy through storage_audit. Load the optional delta diagnostic helpers only when selected; require the complete dual-read fixture to run under python3 -S. No dependency/workflow/gate change, no compression-wire or meteorology change. .258 never reached Stable.

## MID v0.9.85.258 · 2026-10-15 · Bounded dual-read pilot

One optional <=512-KiB deterministic tail chunk, raw retention, exact post-allocation budget, strict manifest/geometry/SHA, bounded shared decoder, legacy and rollback equivalence. No full storage migration or cache deletion.

## MID v0.9.85.257 · 2026-10-14 · RUC transport canary

Shared bounded SHA-verifying decoder in isolated browser and fixed-origin Worker diagnostic; synthetic all-int16 fixtures, raw legacy reads, CacheStorage round trips, rejection of auto-decoded opaque wire. Actual hosting is GitHub Pages behind Cloudflare, not Cloudflare Pages. No production grid.v2 migration or budget change.

# MID v0.9.85.256 · RUC-Kompression sicher für Browser und Worker vorbereiten

- Der neue Prüfschritt kann künftig verlustfrei komprimierte RUC-Wetterdaten in JavaScript wieder exakt in ihre ursprünglichen Werte umwandeln. Dabei werden auch fehlende Werte korrekt erhalten.
- Ein zusätzlicher automatisierter Test prüft alle 65.536 möglichen 16-Bit-Muster und echte Python-Kompressionsdateien. Beschädigte, verkürzte oder unerwartete Daten werden zurückgewiesen.
- Die Messung eines vollständigen RUC-Laufs zeigt für Byteplane-gzip rund 70,8 Prozent theoretisches Einsparpotenzial beim bisher veröffentlichten Datenbestand. Das ist eine Messung, noch keine aktivierte Speicherreduktion.
- Die bisherige RUC-Veröffentlichung, Wetterberechnungen, Karten und das bestehende Datenformat bleiben unverändert, bis Web-/Worker-Dual-Read, echte Leistungsprüfungen und die alten App-Caches sicher getestet sind.

# MID v0.9.85.255 · Kartenprüfung bei hoher Browserlast zuverlässiger

- Die regelmäßige Qualitätsprüfung der Wetterkarten verteilt gleichzeitig geöffnete Kartenfenster schonender. Dadurch wird die Software-Grafikdarstellung weniger stark überlastet.
- Alle 24 Bildschirmgrößen-, Design- und Hell-/Dunkel-Prüffälle bleiben erhalten. Die Anzeige der ICON-EU-Isobaren muss weiterhin tatsächlich funktionieren; eine fehlende Karte bleibt ein Fehler.
- Sollte die Prüfung scheitern, zeigt der Bericht jetzt deutlicher, welche Displayvariante, Modellkarte und Kartenlayer betroffen waren.
- An Wetterberechnungen, Modelllaufzeiten, Farben, Karteninhalten und der Bedienung ändert sich nichts. RUC-Datenformate und Speichergrenzen bleiben unverändert.

# MID v0.9.85.254 · Veröffentlichte Modellkarten wieder vollständig erreichbar

- Ein Fehler im Kartenkatalog wurde behoben: Gültige zusätzliche ICON-D2-Wolken-/Wettertermine bei +13, +14, +16 und +17 Stunden führten bisher dazu, dass die App den gesamten Synoptik-Katalog ablehnte. Die bereits veröffentlichten Karten von ICON-D2, ICON-EU, ICON, GFS und IFS sind dadurch wieder auswählbar.
- Die Prüfung bleibt streng: Zusatzstunden gelten ausschließlich für ICON-D2. Lauf, Gültigkeitszeit, Modellhorizont, Größe, Datenformat und Prüfsummen müssen weiterhin stimmen. Fehlende Karten werden nicht geschätzt oder künstlich ergänzt.
- Automatische Kartenprüfungen verwenden auch beim vollständigen Revisionslauf die bestehenden vollständigen Teilgruppen. Alle 24 Größen-/Theme-/Designfälle bleiben erhalten; die Zeitgrenze pro Teilgruppe wird nicht erhöht.
- Neue Regressionen prüfen den tatsächlich veröffentlichten Katalog und zusätzliche Kartenstunden. Wetterberechnungen, Darstellung, Speicherbudget und das RUC-Datenformat bleiben unverändert.

# MID v0.9.85.253 · Sicherheitsprüfungen mit eindeutigem Datenstatus

- Eine hohe Sicherheitslücke im Build-Werkzeugpfad wurde durch den kompatiblen Patch von `source-map-js` auf 1.2.2 behoben.
- Die Prüfung der Produktionsabhängigkeiten unterscheidet jetzt ein geprüftes Ergebnis von einem unbekannten Zustand bei ausgefallenen Prüfdiensten. Ein unbekannter Zustand wird nicht mehr als „keine hohen Sicherheitsbefunde“ bezeichnet.
- Prüfzeit, geprüfter Paketstand und verwendete Quelle werden nachvollziehbar dokumentiert. Bei Dienstausfällen wird eine notwendige Nachprüfung ausgewiesen.
- Unvollständige oder ungültige Antworten gelten nicht als erfolgreiche Prüfung. Bestätigte hohe und kritische Befunde blockieren weiterhin die Freigabe.
- Wetterdaten, Modellkarten und Darstellung bleiben unverändert. Die bestehende Regel für reine externe Dienstausfälle und die unabhängigen Release-Prüfungen bleiben erhalten.

# MID v0.9.85.252 · Modellkarten bei echten Datenlücken besser erreichbar

- Bei geöffneten Modellkarten wählt die gemeinsame Zeitleiste zum Einstieg einen tatsächlich vorhandenen Modelltermin statt eines reinen Radar-/Beobachtungszeitpunkts. Das reduziert leere Synoptik-Komposite bei ungleichmäßig verfügbaren Modellzeiten.
- Bei „Wolken und signifikantes Wetter“ kann ICON-D2 für einzelne fehlende Termine ein schon vorhandenes, zeitgleiches natives Wolken-/Wetterfeldpaar nutzen. Fehlende oder unpassende Felder werden weiterhin nicht ergänzt oder geschätzt.
- Zusätzliche Regressionen prüfen die Terminwahl und stellen sicher, dass nur gemeinsam verfügbare Modellfelder verwendet werden.
- Modellberechnungen, Warnschwellen, RUC-Datenformat, Speicherschutz und die Bedienung anderer Wetterkarten bleiben unverändert.

# MID v0.9.85.243 · Orte sortieren und verständliche Wetterwerte

- Prognose-Radar unter Vorhersage eindeutig benannt. Die erweiterte Ensembleanalyse im Prognose-Cockpit zeigt dieselbe Auswertung nicht doppelt; eigenständige Ensembleansichten und Änderungsbenachrichtigungen bleiben erhalten.
- Die Mehrort-Übersicht folgt standardmäßig deiner Favoritenreihenfolge in den Einstellungen. Sortiere alternativ nach Ortsname, Warnlage, Temperatur, Niederschlagsmenge, Böen oder Entfernung. Deine Wahl bleibt gespeichert.
- Übersicht und „Wetterfenster vergleichen“ haben klar unterschiedliche Aufgaben: kompakte Wetterkarten gegenüber einer Rangliste mit hervorgehobenen passenden Stunden und konkreten Trockenphasen.
- Ganzzahlige Temperaturen in der Ortsübersicht; gleiche gerundete Minima und Maxima werden nur einmal angezeigt.
- Einheitliche parameterabhängige Anzeigepräzision: keine Hundertstel bei Niederschlagswerten, ganzzahlige Windwerte auch in m/s, Sichtweiten in fachlich passenden Stufen. Kleine positive Niederschläge bleiben als „<0,1 mm“ sichtbar.
- Neuer verbindlicher Präzisionsvertrag unterscheidet SYNOP-Berichtsregeln von MID-Prognosedarstellung. Die unveränderten Originalwerte bleiben Grundlage für Berechnungen und Vergleiche.

## MID v0.9.85.236 · Ortsanzeige und verlustfreie RUC-Deduplizierung

- Die ausgewählte Ortsleiste bleibt beim Scrollen über dem Suchkopf scharf lesbar. Der überlagernde Kopf-Blur wird bei sichtbarer Ortsleiste abgeschaltet; Karten-/Einstellungsgrenzen und Dialoge bleiben erhalten.
- Bytegleiche RUC-Chunks werden nach Hash, Größe und vollständigem Bytevergleich einmal gespeichert. Der Worker unterstützt geprüfte Chunk-Aliase sowie unverändert ältere Snapshots. Missing, trockene Nullen, Zeitachsen und Datengenauigkeit bleiben bitidentisch.
- Gemessener Lauf2026-10-11T05:00:899950367 Objektbytes,20103168 Duplikatbytes. Der tatsächliche Gewinn jedes neuen Laufs fließt vor der Synoptik-Budgetierung ein und erhält damit mehr validierte Modelltermine, sofern verfügbar.1MB Reserve plus exakte Manifestprüfung schützen das unveränderte900MB-Budget.
- Gzip/Byteplane-Kompression bleibt Messkandidat bis vollständige Lauf-/Decoder-/Performance-Evidenz vorliegt. Keine zusätzlichen Felder oder Modelle werden zur Einsparung gestrichen, kein kostenpflichtiger Speicher aktiviert.

# MID v0.9.85.235

Kompakter gemeinsamer Profilkopf, kanonischer Sticky-Ortskontext und reversible Byteplane-Kompressionsmessung. Basis fd6890e; keine Decoder- oder Budgetänderung. Details: docs/implementation/MID_C27_COMPACT_PROFILE_0.9.85.235.md.

## MID v0.9.85.231 · 2026-10-10 · Missing-Vertrag RUC-Phasen

- Kartenparameter sigwx wird bei gleicher persistierter ID zur gemeinsamen Wolken-/Wetterkarte. Gemeinsamer Renderer/Legende/Ortswert/Export; native Legacy-Route nutzt dieselbe Kombination. GDPS nutzt zwei verifizierte GeoMet-Produkte desselben Laufs und Termins, begrenzte Niederschlagsart ausdrücklich gekennzeichnet.
- Optionale ICON-EU/ICON-Global-Anreicherung erhält Synoptikkerne bei Quellenfehlern. CLCT/WW-Raw-Identität, Einheiten, gültiger Termin und identisches Raster zwingend. Sechs reale DWD-Header belegen WW-Parameter0/19/25, keine hypothetischen WW-WMS-Layer. Kategoriale Raster auch im Kartenrenderer nearest statt linear.
- Neue Pflichtregression und zwei Pythonfälle prüfen Paarung, Missing, WMO-Intensitätsgrenzen, Katalogfilter und Atomizität. Bestehender echter Karten-Browsergate prüft die Kombination zusätzlich in allen Viewport-/Theme-/Designfällen.

- Fehlender Graupel bleibt NaN/int16-Missing statt trockener0. Wire-Struktur unverändert.
- Worker erhält Decoder-null und zählt nur endliche Phasenwerte. All-missing nicht verfügbar; echte trockene0 gültig.
- Overlay erzeugt aus null/Leerwerten keinen thermischen Schnee-/Gefrierbeleg. Zwei zusätzliche Pflicht-Pythonfälle und erweitertes reales Worker-/phaseFor-Gate.
- Basis .230 Stable116cc09e9fdd9605cfbc5154e6e84c4065793b78, Gates unverändert. Separate offene RAIN_GSP-Units/accum-Frage dokumentiert.

## MID v0.9.85.230 · 2026-10-10 · Skybar, alphabetische Karten und MU-Energieverträge

- Alphabetische Modelle und gruppenweise Parameter in UnifiedWeatherMap und WeatherMapsPanel; gemeinsamer deutscher Collator mit natürlichen Zahlen, kopierte Listen statt Mutation. Fallbackprioritäten/persistierte IDs unverändert.
- Vier echte CAPE_MU/CIN_MU-DWD-Header2026-10-10T15:00 +0/+1h mit Hash/Raw-Codes/Grid archiviert; reproduzierbarer begrenzter Probe. Separate MU193-Matrix und Energieeinheiten J/kg statt stiller Übernahme beliebiger Einheiten. Drei neue Python-Pflichttests, keine vollständige optionale Werte-/E2E-Abnahme.
- C21-CI-Browserfixture erhält den neuen expliziten minutes15-Prop;28 lokale Fälle grün. Karten-Browsergate prüft alphabetische sichtbare Reihenfolge in beiden Auswahlrichtungen; reine ThetaE-Reihenfolgeassertion folgt bewusst dem neuen Alphabetvertrag bei gleicher Anbieter-Menge.

- Verifizierte Basis main=mid-stable b88efe2f3ba580aad5a0e692037f2c9814f69547 (.229), Installer38059674163 erfolgreich; keine überlappende Source-PR.
- Current bekommt displayMinutes15 und shortTermAnchor wie Heute. buildShortTermForecast und die wiederverwendete shortTermProfileHourlyPoints-Aufbereitung erhalten geringe native Mengen und korrekte vorwärts gerichtete Zeitintervalle. Kein zweites Radar-Blending auf bereits finalisierten Daten.
- Gemeinsame detailSkyBarTimedSegments zeichnet ausdrücklich Anfang/Ende, clippt Geometrie ohne Mengen-/Intensitätsänderung und erhält Lücken. Current und Heute verwenden denselben Niederschlagsrenderer; Current-Stundenquadrate dieselbe Stundenaufbereitung und echte Epoch-Positionen.
- Regression reproduziert zuvor fehlende 0,06 mm, vergleicht Zeitpunkt/Phase/Intensität, Squares, trocken/Missing, Clipping, Lücken und Input-Unveränderlichkeit. Browser prüft echte Current-/Heute-Komponenten in sechs Viewports, beiden Themes/Designs und beiden Skybar-Modi.
- Bestehende wissenschaftliche, Sicherheits- und Freigabeverträge bleiben verbindlich; weitere Gesamtauditpunkte aus .229 bleiben offen.

## MID v0.9.85.229 · 2026-10-10 · UTCI, kompakte 14d-Entwicklung und reale Werte-Referenz

- Verifizierte Basis main=mid-stable ada0f6c54a7ed1faf56d4d202d8a897abf567157 (.228). Keine überlappende offene Source-PR; Releasegates unverändert.
- CurrentUtciHighlight erhält ausschließlich den bestehenden kanonischen UTCI; eigene Wertgruppe, Einheit und Kategorie. Nicht endliche Werte zeigen keine Behaglichkeitskategorie.
- Gemeinsamer HorizonSignalChart verbindet nur aufeinanderfolgende UTC-Kalendertage bei explizitem connectDaily; Missing und fehlende Tage unterbrechen die Linien. Periodenprodukte bleiben diskret. 14d nutzt kompakte Höhe und konsolidierte Phasen.
- derive_core_fields extrahiert unverändert die bisherige Produktionsrechnung; Werte-Referenz und Produktion teilen denselben Normalisierungs-/Ableitungs-/Packing-Pfad.
- DWD-Lauf 2026-10-10T09:00: 66 Dateien, zwölf Kernparameter/Koordinaten und EPS1..20 bei +0/+1h; vollständiges Gitter542040, QC und Niederschlagskonservation bestanden. 35 dekodierte Zellvektoren mit URL/Hashes und Bit-Goldens eingefroren. Keine rohe GRIB-Archivierung oder volle14h-/Rapid-/Lookup-/E2E-Abnahme behauptet.

## MID v0.9.85.228 · 2026-10-10 · Wissenschaftsaudit: kalibrierte Kern-GRIB-Verträge

- Basis main=mid-stable bc7c73a818714420474b688b48b7ef3fdf2893b1 (.227), Releasegates unverändert.
- CORE_CONTRACTS umfasst zwölf Kernfelder und CLAT/CLON; EPS TOT_PREC wird im Prozessdecoder ausdrücklich gebunden. Raw Fixed-Surface-Codes statt unknown-Anzeigenamen.
- Unstrukturierte Felder müssen UUID c6b12daa91ad64045b26c1b6452a2a20, Grid47/Reference1 und542040 Punkte treffen; Revisionen benötigen Neukalibrierung.
- UTC init+lead=valid, instant/accum/max-Bounds und explizite m/h/s-Schritte; additive sourceGribContract-Metadaten ändern keine Binärlayouts.
- Pflicht-Negativfixtures und read-only Header-Achsenprobe einschließlich20 EPS-Mitgliedern; keine vollständige Werte-/QC-/Packing-/E2E-Verifikation daraus behaupten.
- Vollständiger Produktions-Mitgliedersatz1..20 und Host-zeitzonenunabhängige UTC-Laufkennungen. Reale584 Header mit URL/Hash/Bounds/Grid archiviert;47 GRIB-/Integritäts- und3 Temperaturtests,955 App-Regressionen und14 Browserfälle lokal bestanden.

# MID v0.9.85.216 · Widget-Render-Gate

Geladene Fonts/Bilder, zwei Paints und sichtbare Geometrie sind gemeinsame Voraussetzung für URL-/PNG-/Clipboard-Export. Echte Bild-/Fontfehler erzeugen keine Ready-Freigabe. CDP bewahrt den ersten Fehler mit Screenshot und begrenztem Versions-/Stable-/Render-/Netzwerkbezug über Retry/Recovery. Fehlerartefakte bleiben im CI-Artefakt außerhalb des öffentlichen Widget-ZIP. Alte Source-Wiring-Prüfungen folgen dem extrahierten Helper; ihre Font-/Paint-/SVG-Restore-Verträge bleiben erhalten. Keine Wetterwerte, Skybar-Geometrie, Release-Gates oder Produktionsberechtigungen geändert.

# MID v0.9.85.215 · MID-C24: durchgehende Skybar und konkrete Intensivaudit-Abnahme

Gleiche angrenzende Skybar-Darstellungen werden im gemeinsamen SVG-Renderer einmal gezeichnet; Originalintervalle/Titel, Datenlücken und Niederschlags-Paint-Reihenfolge bleiben erhalten. Konkrete offene Auditschritte und Abnahmegrenzen: docs/implementation/MID_C24_SKYBAR_AUDIT_STATUS_0.9.85.215.md. Basis main=mid-stable a4e0031df84d46614b7fc5889f92577236d01680 (.214). Veröffentlichung ausschließlich durch Source-Gate, bestehenden Bot und Installer/Pages/Stable-Promotion.

# MID v0.9.85.214 · Intensivaudit Phase 3b: isolierte Karten-Speicherprobe

Verifizierte Basis main = mid-stable = 19b28d9e28bb05efa6e5e690f5e224566f62c551 (.213), Installer 37882113485 erfolgreich. Paralleländerungen .207–.213 vollständig erhalten. Branch codex/v0.9.85.214-audit-map-memory.

Die bestehende vollständige 24-Fälle-Kartenmatrix bleibt erhalten. Nach ihrem Abschluss läuft im Heavy-Shard 2/3 (oder lokal ohne Shard) ein zusätzlicher, isolierter 390px/Light/Next-Fall. Zwei Warmup-Rundwechsel ICON-EU→ICON-D2 füllen beide geprüften Modellcaches; danach 20 echte Rundwechsel über dieselben sichtbaren Controls. Jeder Wechsel wartet auf den aktuellen Modellstatus ohne Ladezustand sowie genau eine Synoptik-Flächenebene. Dieselbe ursprüngliche MapLibre-Instanz und genau eine Karte bleiben Pflicht. Die zusätzliche Probe ist klar als isolated-memory-cycles gekennzeichnet, damit ihre GC-/Stress-Frametimings nicht als unveränderte Phase-3a-Baseline verglichen werden.

Chrome DevTools Protocol sammelt nach Garbage Collection H0/H5/H10/H15/H20: V8-Isolate used/allocated heap, optional ArrayBuffer/external-string backing storage sowie DOM-Dokumente/Knoten/Listener. Das ist weder gesamter Browser-/GPU-/Worker-Speicher noch ein WKWebView-Profil. Ein synthetischer Trend allein beweist keinen Leak. Ausgabe enthält absolute Proben, Deltas, strictlyIncreasingHeap als rein beschreibenden Befund und p95 der 20 Roundtrip-Laufzeiten. Keine willkürlichen Heap-/FPS-Grenzen, keine Budgetlockerung, keine User-Telemetrie. Defekte/unvollständige Pflichtmessungen oder fehlerhafte Modellwechsel bleiben fatal; fehlende optionale backingStorage-Metrik wird null statt 0.

MID_MAP_TRACE=1 schreibt einen Chromium devtools.timeline/v8/blink.user_timing-Trace ausschließlich während der isolierten Zyklen nach /tmp/mid-map-cycles-390-light-next.json. Der Trace wird auch nach einem Zyklusfehler gestoppt; CDP-Session wird per finally freigegeben. CI-Normalweg erhebt Speicherproben ohne Tracing-Overhead. Schema mid.map.runtime.fixture.v2 nennt die echte package.json-Version statt der bisher fest codierten .210. Raw-JSON bleibt in bestehenden CI-Logs und /tmp; kompakte Speicherwerte ergänzen das Step-Summary. Keine Workflow-/Secret-/Ruleset-Änderungen.

Pflichtregression scripts/test-map-memory-profile-0985214.mjs prüft 2+20 Cycles, fünf GC-Proben in richtiger Reihenfolge, wachsende/fallende Werte, fehlende/kaputte Messungen, Durchreichen von CDP-/Modellfehlern und vollständiges Browser-Wiring. Beide Baseline-Inventare verlustfrei erweitert. Bestehende Core/Heavy/Responsive/iOS/Release-Gates bleiben unverändert.

Parallelstand: RUC-Bitmap-Reparatur .213 freigegeben. Issue #305 bleibt bis zur erfolgreichen neuen echten DWD-RUC/RUC-EPS-/Pages-Freshness-Abnahme offen. Die aktuelle Repo-Synchronität allein beweist keine frischen Wetterdaten. Weitere Auditpakete: Widget-readiness/Erstfehlerdiagnostik, produktfeste GRIB-Level-/shortName-Verträge mit echten Headern, Cross-Model-/Missing-Data-Prüfungen, A11y-Kartenalternative und iOS-Simulator-Lifecycle. SEC-001 aus dem PDF war durch aktive Rulesets bereits widerlegt (.207); Schutz nicht neu/parallel umbauen.

Primärquellen: https://chromedevtools.github.io/devtools-protocol/tot/Runtime/#method-getHeapUsage ; https://chromedevtools.github.io/devtools-protocol/tot/Memory/#method-getDOMCounters ; https://chromedevtools.github.io/devtools-protocol/tot/HeapProfiler/#method-collectGarbage . Freigabe ausschließlich über Source-PR-Gate → MID Agent Source Release → serverseitiges ZIP → Installer → Worker/Pages → SHA-gebundene Stable-Promotion.

# MID v0.9.85.213 – Intensivaudit: DWD-RUC/GRIB2-Bitmap-Reparatur

## Gesicherte GitHub- und Produktivbasis
Verifizierter Ausgangsstand `main = mid-stable = e71171c0d477c0fbef51e17e9c21c399525ec94d`, v0.9.85.212. Vollständig freigegeben über PR #306 und Release-Installer. Neuer Branch: `chatgpt/v0.9.85.213-ruc-bitmap-recovery`. Offener Produktionsblocker #305.

## Ursachennachweis (nicht aus bloßer Vermutung)
Reale GitHub-Action-Protokolle, u.a. Run 37876446456: Pro `T_2M`-Vorhersageschritt genau 542.040 dekodierte Werte, Kelvin, davon 16.968 konstante 9999-K-Einträge (ca. 3,13 %) entlang des ICON-D2-RUC-Gitterrandes. Der bisherige Parser übernimmt ecCodes-`values` vor Prüfung des GRIB2-Section-6-`bitmap` direkt; seine Kelvin-Umrechnung macht daraus 9725,85 °C. Die korrekte Validierung `validate_core_fields` stoppt deshalb fail-closed mit `temperature_2m: decoded values exceed physical/semantic bounds`. Mehrere Stundenläufe nach v0.9.85.212 reproduzieren dieselbe maschinenlesbare Ursache.

## Umsetzung und semantische Grenzen
`tools/ruc/grib_bitmap.py`: Die GRIB2-`bitmapPresent`- und tatsächliche ecCodes-`bitmap`-Maske wird verbindlich angewendet, bevor die Originalwerte interpretiert oder in Einheiten normiert werden. Bitmap-Bit 0 = nicht definiertes Gitterelement (IEEE NaN). Bitmap-Bit 1 = physikalischer Modellwert. **Alle Zellen und ihre Indizes bleiben erhalten; keinerlei Kürzung, Neugitterung oder Maskenraten**. Unbekannte Indicator-Werte, fehlende/anders lange oder mehrwertige Bitmaps führen zu `MeteoIntegrityError`. Bloßer Zahlenwert 9999 ohne authentische Bitmaske darf nicht stillschweigend eliminiert werden. Auf dieselbe Funktion gehen die Kernfelder, optionalen Rapid-/Phasendaten, RUC-EPS-Member und Koordinaten-Grib. Unmaskierte CLAT/CLON bleiben unverändert.

Im bestehenden Wire-Packer werden IEEE NaN als der bereits etablierte Int16-Wert -32768 (oder bei EPS der UInt16-Wert 65535) kodiert. Unmaskierte, real falsche physikalische Werte werden weiterhin abgewiesen. Der bisherige WMO-/DWD-Phasenvertrag, native DWD-Signatur-/Provenienzprüfer, meteorologische Grenzwerte, fehlende Provider-Backups und alle RUC-Wire-Schemas bleiben unverändert.

## Tests und Abnahme
`tools/ruc/test_grib_bitmap.py`: produktive echte Zellanzahl und fehlender Randbereich, Kelvin->°C nur für gültige Zellen, native Grid-Ausrichtung, Wire-NODATA, fehlende/kaputte/mehrwertige Bitmap, kein unerlaubtes Erraten fehlender Daten bei unmaskierten 9999, physikalischer Validator weiterhin fail-closed. Die Tests sind in den verbindlichen Python-Testpfad `tools/ruc/test_fetch_resilience.py` eingebunden. Nach grünem vollständigen Source-Gate/Installer **muss ein echter vollständiger DWD-RUC-/EPS-Job inklusive Pages-Free-Veröffentlichung und Worker-Datenaktualität grün nachgewiesen** werden; vorher Issue #305 nicht schließen und niemals behaupten, die gesamte Produktionspipeline sei wiederhergestellt.

## Audit-Fortsetzung
Offene Schritte: vollständiger RUC-Probelauf samt Maskenquoten/Panel-Freshness; dokumentierte DWD-Parameter-/Level-Matrix; Karten-Timeline-Traces, mehrfache Performance-Proben, mobile Barrierefreiheit, iOS-WKWebView-Simulator. Bestehende Risiken #270 (Audit-Dependencies), #246 (alte einzigartige Branches), #176 (Agent-Broker) und PR #252/#253/#260 unverändert getrennt.

## Referenzen
DWD ICON-Modellbeschreibung https://www.dwd.de/SharedDocs/downloads/DE/modelldokumentationen/nwv/icon_d2/icon_d2_dbbeschr_aktuell.pdf ; DWD ICON-D2-RUC Open Data https://opendata.dwd.de/weather/nwp/v1/m/icon-d2-ruc/ ; dokumentierter Bitmap-Befund mit 16968 Randzellen https://github.com/KnownStormChaser/master-weather-model-list/blob/main/models/nwp_models/regional/germany/icon-d2-ruc.md .


# MID v0.9.85.212 · Intensivaudit: Karten-Themekontrast und RUC-Provenienz

Source-of-truth-Basis: main = mid-stable 055a6ead7b76b68751079935f1994fc8984bf534 (v0.9.85.211); ausschließlich chatgpt/v0.9.85.212-dark-map-ruc-audit für den Source-PR.

## I. Dark Mode, Accessibility, mobile Darstellung

Screenshotbefund: Die direkte Karten-Terminsteuerung in RadarPanel.tsx besitzt in UnifiedWeatherMap.css die Regel background:var(--card,#fff). --card ist nicht kanonisch definiert und der weiße Fallback produziert unter dunklem Theme ein kontrastarmes, sehr helles Formular mit nahezu unsichtbarer Schrift. Appweite native MID-Farbvariablen --surface, --text und --border statt nicht definiertem --card oder hartem Weiß; korrekter nativer color-scheme und Option-Hintergrund, sichtbarer Tastaturfokus, 44px Ziele, mobil <=430px Aufteilung des zusätzlichen Aktuell-Buttons auf volle Zeile. Keine JS-Zeit-/Radar-/Datenänderung.

Tests: scripts/test-map-direct-time-theme-0985212.mjs schützt CSS/Fokus/Touch-/Theme-Vertrag als Core-Regression. Die bestehende echte Chromium-/MapLibre-Matrix scripts/verify-unified-map-browser-0985167.mjs prüft für alle dort verfügbaren Viewport-/Light-/Dark-/Designkombinationen Hintergrundhelligkeit und WCAG-AA-Textkontrast >=4,5 der aktivierten Bedienelemente sowie bereits vorhandene 44px und Overflow-Prüfungen. Browserwerte stammen aus synthetischer kontrollierter Kartenfixture, nicht aus Telemetrie realer Nutzender.

## II. RUC-Integrität: ISSUE #305, bewusst offen

Lauf https://github.com/MeteoMartini/MID/actions/runs/37853501210 scheitert in prepare weiterhin an unplausibel dekodiertem T_2M; Fail-Closed-Meteorologie-Gate bleibt unverändert. Bis zur nachgewiesenen Ursache darf kein ungeprüfter Fallback in die produktive RUC-Veröffentlichung einfließen. tools/ruc/build_ruc_bundle.py protokolliert nur bei Validierungsfehlern begrenzte per-Lead-Provenienz: GRIB-Dateiname, UTC-Valid-Time, Einheiten, Anzahl und Zahl nicht endlicher Zellen, Minimum/Maximum nativer und normierter Werte, Anzahl außerhalb des bestehenden °C-Sanity-Bereichs. Kein Rohfeld, kein Geheimnis, kein vollständiges GRID-Logging; Validator wird weder abgeschwächt noch abgefangen, sondern Fehler bleiben fatal. tools/ruc/test_temperature_decode_audit.py prüft Kelvin->C, C unverändert, NaN/Sentinel-Aggregat und fortdauernde Fehler bei physikalisch ungültigen Temperaturen. Der nächste echte DWD-Preprocessing-Run muss erst Ursache (Encoding, Bitmap/Missing, Unit) belegen. Anschließend separate validierte Korrektur, erneuter vollständiger RUC-Run und Pages-Snapshot. Issue NICHT abschließen ohne Produktivbeleg.

## III. GitHub offene Arbeit geprüft, nicht überstürzt gelöscht oder gemergt

- #305 offen: blockierter DWD-RUC-Produktivlauf; .212 liefert Diagnostik, keine Ursachenbehauptung, keine Gate-Umgehung.
- #270 offen: nächtliche Revision Audit failure; Beispiel https://github.com/MeteoMartini/MID/actions/runs/37764900622 bestätigt npm-audit-Befunde uuid@7.0.3 sowie source-map-js@1.2.1. Auch im verifizierten .212-Lockfile vorhanden; @capacitor/cli steht bereits bei 8.5.2. Abhängigkeitsgraph, Advisory-Fix und CI-/iOS-Kompatibilität müssen separat nachgewiesen werden. Keine npm-audit-Ausnahmeregel.
- #246 offen: zwei alte Branches mit einzigartigen Commits, niemals ohne SHA-verifizierte Sicherung löschen.
- #176 offen: Agent-Ref-Broker ist bewusst ein dauerhaftes Steuer-/Integrationsobjekt.
- PR #260 (13 Dependencies), #252 (pako v2→v3, API-/Export-Breaking-Change) und #253 (Wrangler Action) sind aktuell mergeable=false, z. T. veraltet. Keine automatische Versionserhöhung, Rebase, manuelle Merge-Umgehung oder Workflow-Änderung. Nach getrennten Kompatibilitäts-/Security-Tests und neuem Stable-Base-Check über normalen Source-PR einarbeiten.

## Auditfortsetzung und Freigabe

Map-/Timeline-Performance-Baseline aus .210 bleibt unverändert (Phase 3a); weiterführende Profile für Speicher und Interaktion (3b) erst aus reproduzierbaren Chromium-Traces, getrennt von diesem UI-/RUC-Blocker. Vollständiges Source-PR-Gate, deterministische Regressionen, Heavy-Map/Responsive, Python/RUC, Security/Build/iOS, Agent-Automerge, Release-ZIP, Installer und Worker/Pages- sowie SHA-geprüfte Stable-Promotion bleiben verbindlich.


# MID v0.9.85.211 – Sonderprüfung WMO-Niederschlagsphase und Kurzfrist-Zeitbezug

SHA-verifizierte Basis: main = mid-stable fb289175c0eb4e414900d6d645f9c5ed814c5d44 / v0.9.85.210. WMO-4677 Codes 66/67 stehen für gefrierenden Regen, 68/69 für Regen und Schnee gemischt. Positive Lufttemperatur allein schließt gefrierenden Regen bei kalter Oberfläche nicht aus. MID prüft die modellierte warme Oberfläche >=1,5 °C sowie T2m >=1,5 °C und Feuchtkugel >=1 °C als konservative Plausibilitätskorrektur nur von unbestätigten Forecast-Codes auf gewöhnlichen Regen. Fehlende oder kalte Bodenwerte bleiben vorsichtshalber kein Widerspruch. Ein bei positiver Luft-/Feuchtkugeltemperatur verbleibendes unbestätigtes Gefriersignal wird als möglich formuliert, ohne den WMO-Code oder vorhandenes Gefährdungssignal zu verfälschen. Diese MID-Fachgrenzen sind keine amtlichen DWD-Warnschwellen. Beobachtete Phänomene werden niemals umklassifiziert. FZRA und FZDZ verwenden ein eigenes Glätte-Oberflächenzeichen statt der mit Schneeregen verwechselbaren Schneekristallmarkierung; Schneeregen bleibt Regen plus Schneekristall.

Die Kurzfristüberschrift referenziert nun dieselben aggregierten vorwärts gerichteten Stundenintervalle wie das sichtbare Wetterprofil, bevorzugt innerhalb der ersten betroffenen Stunde den frühesten tatsächlich nassen nativen 15-min-Slot und verwendet dessen Intervallbeginn. Wahrscheinlichkeit bei 0 mm ist kein sicherer Regenbeginn. Die 90-min-Kacheln zeigen keine redundante Wolken-%-Zeile; der wissenschaftliche Skybarwert und seine Erklärung bleiben erhalten. Regressionen: scripts/test-precipitation-shortterm-coherence-0985211.mjs und aktualisierter C23-Sunset-Browsercheck; bestehende Mountain-Kälte-/Regen-Gates unverändert. Kein neuer Datenprovider, kein Release-Shortcut, keine Workerfunktion oder Kosten. Vollständige Source-/Installer-/Pages-/Stable-Gates erforderlich.

Primärquellen: https://confluence.ecmwf.int/spaces/ECC/pages/45023980/WMO%2B6%2Bcode-flag%2Btable ; DWD https://www.dwd.de/DE/leistungen/pbfb_verlag_vub/pdf_einzelbaende/vub_16_gesamt_pdf.pdf?__blob=publicationFile&v=5 .

# MID v0.9.85.210 · Intensivaudit – Schritt 3a: automatische Karten-/Timeline-Laufzeitbaseline

Verifizierte Basis main = mid-stable 722ca3b96f142e96cb6e99d1b7038f48d6386fec (v0.9.85.209). Das bestehende echte Headless-Chromium-QA-Szenario scripts/verify-unified-map-browser-0985167.mjs erhält optionale, nichtproduktive PerformanceObserver- und requestAnimationFrame-Proben. In allen vorhandenen isolierten Heavy-Karten-Shards werden 390px/Tablet/Desktop sowie weitere bisherige Viewports, Light/Dark und klassisches/modernes Design durchlaufen, sofern bereits vom Shard unterstützt. Gemessen werden Zeit bis zum initialen interaktiven Kartenstatus, p95 der aufgezeichneten Frame-Abstände, Anzahl/Maximum der Long Tasks und die im Browser verfügbare letzte LCP-Zeit. Vor vorhandenen Page-Reloads und am Testende werden einzelne Phasen snapshotsicher ausgewertet. Messwerte stehen als schema-versionierte JSON-Datei /tmp/mid-map-runtime-baseline-<shard>.json und als Tabelle im jeweiligen GitHub-Step-Summary. Neue nichtproduktive Statistik-/Browser-Probe-Module: scripts/lib/mapBaselineStatistics.mjs und scripts/lib/mapBrowserPerformanceProbe.mjs; der Pflichtregressionstest scripts/test-map-runtime-baseline-0985210.mjs prüft positive/negative Perzentilfälle und das reale QA-Wiring.

Abgrenzung: Dies ist eine **synthetische Vite-/MapLibre-Karten-Fixture mit simulierten Daten** unter CI-Last, nicht Real-User-Monitoring und nicht die Feldmetrik p75-LCP/INP/CLS. Daher werden keine unkalibrierten Laufzeitgrenzwerte oder feste FPS-Regressionsgates eingeführt; bestehende harte Bundlesicherheitsbudgets aus MID_PERFORMANCE_BASELINE.json und sämtliche Produkt-/Source-/Installer-Gates bleiben unverändert. Der nächste Audit-Schritt vermisst nach mehreren stabilen CI-Durchläufen die Varianz, erstellt gegebenenfalls Chrome-Trace/Heap-Baselines für 20 Karten-Zyklen und prüft Preview-Lighthouse und mobile/Native-WKWebView separat. Keine kostenpflichtigen Angebote, keine Datenquellen-/Workerlogik- oder UI-Änderungen.

Freigabe ausschließlich über Source-PR-Gate → Bot-Merge → serverseitiges Release-ZIP → Installer → Worker-/Pages-Prüfung → Stable-Promotion.

# MID v0.9.85.209 · Intensivaudit – GRIB2-Metadatenhärtung (Schritt 2b)

Verifizierte Basis main = mid-stable 419da8d3d780a142a9b25e50ae6e210be06acddb (v0.9.85.208). GRIB-Herkunft in tools/ruc/grib_metadata.py, fetch_and_build_ruc.py und build_ruc_bundle.py gehärtet: GRIB-Edition 2 und WMO-Ursprungszentrum 78 (DWD/Offenbach) aus der tatsächlichen Nachricht prüfen, Herkunft und Initialisierung der dynamischen deterministischen, Rapid-, optionalen und Ensemble-Felder sowie deren Gültigkeitszeiten kontrollieren. Innerhalb jedes logischen Produktparameters bleiben GRIB discipline/parameterCategory/parameterNumber/typeOfLevel/level/gridType/numberOfPoints invariant; doppelte Rapid-Zeiten oder EPS-Member-Zeitpaare werden abgewiesen. Koordinaten-GRIBs prüfen Edition und Zentrum, bleiben aber aufgrund ihrer Zeitunabhängigkeit von der strikten Run-Initialisierung ausgenommen.

Neue ecCodes-Positiv-/Negativtests in tools/ruc/test_grib_metadata.py sind im bereits verbindlichen Source-PR-Python-Testpfad aufgenommen. Die meteorologischen Plausibilitäts-, Taupunkt- und Niederschlagsakkumulationsprüfungen von v0.9.85.208 bleiben vollständig erhalten. Kein Parameter darf allein aufgrund des Dateinamens als fachlich richtig gelten. Weiter offen bleiben produktfeste shortName-/Level-Abbildungen nach vollständiger Verifikation echter DWD-v1-Produktheader: die jetzige Signaturprüfung erkennt innerhalb eines Produkts gemischte Felder, aber keine vollständig gleichförmig falsch etikettierte Produktfolge. Kein Sicherheits-/Workflow-/Secret-Umbau und keine neuen Kosten.

Quellen: WMO Manual on Codes 306 (gültig 01.06.2026) https://community.wmo.int/site/knowledge-hub/programmes-and-initiatives/wmo-information-system-wis/about-manual-codes-volume-i2/latest-version ; DWD GRIB2 https://www.dwd.de/DE/leistungen/opendata/help/modelle/grib2_erlaeuterungen.pdf?__blob=publicationFile&v=1 ; DWD ICON-D2-RUC v1 https://opendata.dwd.de/weather/nwp/v1/m/icon-d2-ruc/p/ . Freigabe ausschließlich über Source-PR-Gate, Agent-Merge, serverseitiges ZIP, Installer, Worker/Pages und Stable-Promotion.

# MID v0.9.85.208 · Intensivaudit – DWD/RUC-Integrität (Schritt 2)

Verifizierte Basis main = mid-stable: 2f3cd42a56fbf6625a901d68329d388889350754 / v0.9.85.207. Neuer fail-closed-Guard in tools/ruc/meteo_integrity.py; GRIB-Datenlauf-Initiierung und doppelte deterministische Gültigkeitszeiten werden im frühzeitigen Core-Coverage-Check geprüft. Vor der verlustbehafteten Serialisierung werden physikalische Grenzen der RUC-Kerndaten und der Taupunkt/Temperatur-Vertrag geprüft. Vor allen kumulativ→Intervall-Umrechnungen werden echte negative Sprünge unter -0,05 mm erkannt, statt wie bisher ohne Befund auf 0 mm gekappt zu werden (Deterministik, Rapid/Phase, EPS). Der numerische Toleranzwert ist ausdrücklich ein MID-Validierungs-Gate und keine amtliche DWD-Warnschwelle. Test: neue Offline-Positiv-/Negativfälle einschließlich extremer gültiger Temperaturen und fehlender Daten in tools/ruc/test_meteo_integrity.py, automatisch zusammen mit dem bereits Source-Gate-pflichtigen tools/ruc/test_fetch_resilience.py. Keine neue Quelle, kein Secret, keine UI-Änderung und keine abgeschwächten Release-Gates.

Offene weitere Schritte des Audits: strikter GRIB-Parameter-/Level-Metadatenvertrag auf Basis real nachgewiesener DWD-Felder, granulare Missing-Data-Quoten, Cross-Model-Prüfung, Performance-Baselines und iOS-Simulator-Smokes. Release ausschließlich nach vollem Source-Gate, Server-ZIP, Installer, Worker/Pages und Stable-Promotion.

# MID v0.9.85.207 · Intensivaudit – Build-Identität

Intensivaudit-Schritt 1: Der Auditbefund, main/mid-stable seien ungeschützt, war falsch. GitHub bestätigt aktive MID Production Branch Guard, MID Stable Protection mit Pflichtcheck und gesonderte Agent-/Replit-Regeln. Verifizierte Basis: main = mid-stable = 541ba0b77dc932288bf68ab78b0efd7925045a47 (v0.9.85.206). Nach dem Vite-Build erzeugt scripts/write-build-identity.mjs eine dist/mid-build-identity.json mit exakter Quellversion, möglicher Quell-SHA, Build-UTC, Anzahl Dateien und SHA-256 der gebauten Assets. Fehlerhafte Versionen oder fehlende JavaScript-Assets stoppen den Build. Neue Positiv-/Negativregression scripts/test-build-identity-0985207.mjs. Build-Quell-SHA, Release-Packaging-SHA und Stable-Promotion-SHA sind verschiedene vertragskonforme Identitäten und dürfen nicht blind gleichgesetzt werden. Wetter-, Daten-, Release- und Sicherheitsfunktionen bleiben unverändert.

# MID v0.9.85.206

Die 90-Minuten-Kacheln zeigen zusätzlich den Bewölkungswert ihres jeweiligen Zeitschritts. Die Skybar erklärt ihre Schwellen und die breite Nacht-Hinterlegung. Vorhandene Werte unter den Bandschwellen bleiben als solche erkennbar und werden nicht als fehlende Daten bezeichnet.

Fehlende Bewölkungswerte werden in gemeinsamen Wetterzeichen, Periodenmitteln, Wolkenschichten und Kurzfrist-Fallbacks nicht mehr als 0 % ausgewertet. In den 3-Stunden-Details folgen trockene Wetterbeschreibung und Wetterzeichen nun demselben Bewölkungsmittelwert. Das 24-h-Profil besitzt einen korrigierten Erklärungstext und kompakter angeordnete Hinweise auf breiten Bildschirmen. Echte Nullwerte, Bandfarben und meteorologische Schwellen bleiben erhalten.

Verifizierte Basis: main = mid-stable = 5abd95581f254b2612d94612dcab73b6c8ba75ce (.205). Details: docs/implementation/MID_C23_CLOUD_AUDIT_0.9.85.206.md. Synoptikhorizonte und sämtliche Veröffentlichungsgates bleiben erhalten.

# MID v0.9.85.200 · C21

Europäische native Synoptik, 60-kt-Windpfeile, Theta-E-Stufen/RH700-Konturen, budgetabhängige zusätzliche Termine und gepufferte Bildwechsel einschließlich OPERA und 250-m-Radar. Parallele Widget-Korrektur aus .199 erhalten. Details: docs/implementation/MID_C21_SYNOPTIC_BUFFERING_0.9.85.200.md. Bestehende Release-/Datenbudgets unverändert.

# MID v0.9.85.199 · kompakter Kurvenwidget-Kopf

Basis 36110a193328b0e4a5978e742e3768a8fcd9664f (.198). Widget-Präsentation blendet nur die zwei redundanten Unterüberschriften aus; App-Prognose bleibt erhalten. Bestehende Pflichtregression erweitert, keinerlei Wetterlogik-/API-/Sicherheitsänderung. Dokumentation: docs/implementation/MID_C21_CURVE_WIDGET_COMPACT_0.9.85.199.md.

# MID v0.9.85.198 · MID-C21 Karten und RUC-Veröffentlichung

Basis b27bd472e228c59a9cc36e7305307b775623288a (.197). Details: docs/implementation/MID_C21_MAP_RUC_0.9.85.198.md. Bestehende Source-/Installer-Gates bleiben verbindlich.

## MID v0.9.85.197 · 2026-10-08 · MID-C21 Wetterkarte, Synoptik und iPad-Rückkehr

- Basis main = mid-stable = 55bde6e4ed20127a32403c54546379fb6e86943c (.196). SHA-gebundener Replit-Handoff 6e4d3fc39ace83ae17c3b5a71e6ed9c06a902030, Tree ca4fbd13f4b6337262ee854b992ec6b1cad5f847, grün in Run 37694186641. Replit lieferte lokale Vorschläge ohne belastbaren ursprünglichen Git-Commit; ChatGPT rekonstruierte und verifizierte die neun UI-Dateien auf Stable. Zusätzliche UI-QA-Korrektur erhöht nur das innere Browserlimit 480 auf 900 Sekunden bei unveränderten 24 Fällen.
- Current verwendet einen scoped kanonischen CSS-Layer und echte DOM-Reihenfolge Skybar → gemeinsame Temperaturkurve → Zeitachse. UTCI, Werte, Messwertpriorität und Einheiten unverändert. Sichtweite weiterhin über Mehr. Alte .169-Cascade-Golden-Deklarationen bleiben separat geschützt.
- OSM country/admin2 und region/admin4 disjunkt; maritime Polygone ausgeschlossen. Entfernte Boundary-Fallback- und Natural-Earth-Canvas-Doppelgeografie; fünf persistente Touch-Optionen. Untere Vektorkarte zeichnet nur Land/Wasserflächen.
- Immutable RUC-Pages-Pfad wie DWD-Niederschlagssummen: ecCodes prüft alle sieben GRIB-Komponenten (IFS acht inklusive q/T700), Lauf/Termin/Level/Einheit/regular-grid. Downloads parallel, ecCodes durch Lock geschützt. ICON-D2 0,02°, ICON-EU 0,0625°, veröffentlichte GFS/IFS 0,25°-Raster. Neun vollständige Termine je Modell, keine Mischung von Läufen; fehlende Quellen explizit nicht verfügbar.
- Native Contourpy-Konturen aus vollständigen maskierten Rastern, moderate 0,65-Rasterzellen-Glättung, GH500 4 dam schwarz, MSL 4 hPa weiß, RH700 ab 60% blau gestrichelt; echte U/V300-Pfeile. Bitmap-Missing null/transparent. Bilineares Mercator-Theta-E-Rendering mit höherer Pixelauflösung behauptet keine höhere Modellauflösung.
- Bolton-1980-LCL korrigiert im gemeinsamen Theta-E-Erzeuger. Vier unabhängige MetPy-1.7.1-Referenzen: maximal 0,3 K Toleranz für unterschiedliche Bolton-/Ambaum-Sättigungsdampfdruckformeln. Alte inkonsistente Formel wich bei warm-feuchter Luft um mehrere K ab. Keine Änderung am operativen Punkt-Forecast.
- Frontend prüft Indexdigest, Bytes/SHA, sichere Dateinamen, vollständige aktuelle Termine, Einheiten, native Achsen, Masken, Konturlevel und Windvektoren. Höhenlinien allein ohne Theta-E-Probe. Gleiche bereits SHA-geprüfte immutable Zyklen können wiederverwendet werden; neue Zyklen werden zuerst gesucht. Budget unverändert 900 MB.
- iPad: transienter gemeinsamer Drawer-Hook startet geschlossen, schließt bei pagehide/pageshow/visibilitychange und überschreibt keine dauerhafte Inhaltswahl. Alte More-Speicherung behält gültige Inhaltssektion; ungültige fällt auf Current zurück. Deep Links priorisiert.
- Prüfung: 28 echte Current-Browserfälle, vier wiederholte iPad-Chromium-Touchansichten, vollständige 24-Fall-Kartenmatrix und neue wissenschaftliche ecCodes-/Kontur-/MetPy-/Manifest-Regressionen. Physisches iPad/Safari nicht geprüft. Alle bestehenden Source-/Installer-/Worker-/Pages-/Stable-Gates bleiben verbindlich.

## MID v0.9.85.196 · 2026-10-07 · MID-C21 Handoff-Zeitbudget

- Verifizierte Basis: main = mid-stable = cd3f88d3852591a6375fb46701f11708d118b6f1 (.195).
- Handoff Run 37683018228 für Head 3a30e125417d990a3764df73781ca1141426360a brach nach 15 Minuten ab. Bis 900/938 Prüfungen waren null Fehler gemeldet; Build, Dependencies und geschützte Pfade bestanden.
- Ausschließlich das Zeitbudget des vollständigen npm run verify im kanonischen und aktiven read-only Handoff-Gate steigt von 15 auf 25 Minuten; der Jobrahmen bleibt 30 Minuten.
- Keine Prüfungen ausgelassen, keine Schwellen angehoben, keine Tokens/Rechte/Actions-Pins/Releasegrenzen geändert. Die bestehende Collaboration-Regression schützt nun zusätzlich den vollständigen Verify-Aufruf und das Zeitbudget.
- Die UI-Integration bleibt bis zum grünen Handoff getrennt. Danach erneute Prüfung gegen die freigegebene Stable-Basis und normaler Source-/Installer-/Worker-/Pages-/Stable-Pfad.

## MID v0.9.85.188 · 2026-10-07 · Widget-Export auf vier automatische Läufe pro Tag begrenzt

- Basis: main = mid-stable = v0.9.85.187 @ `2a8370734e98f2c9c1d6da30ad30d9ee5a87aa34`.
- Bisher: stündlicher Cron plus automatischer Release-Abschluss-Trigger plus `mid-stable`-Push-Trigger; dadurch konnten zusätzliche bzw. doppelte Renderläufe entstehen.
- Neu: genau ein automatischer Cron `17 0,6,12,18 * * *`, also 00:17/06:17/12:17/18:17 UTC.
- Automatische `workflow_run`- und `mid-stable`-Push-Trigger entfernt.
- `workflow_dispatch` bleibt für bewusste manuelle Diagnose-/Notfallläufe erhalten.
- Aktiver und kanonischer Workflow bleiben bytegleich; Regressionen schützen die Viermal-pro-Tag-Taktung und das Verbot der entfernten Zusatztrigger.
- Widgetprofile, Renderlogik, Datenlogik, Integritätsprüfung und rollierendes Downloadpaket unverändert.
- Source-Gate-Befund: Unified-Map bestand in drei Versuchen jeweils 20/24 reale Browserfälle, bevor das feste 360-s-Unterprozesslimit griff. Testabdeckung/Assertions unverändert; Zeitbudget auf 480 s Unterprozess, 10 min Heavy-Schritt und 15 min Heavy-Job erweitert, damit alle 24 Fälle tatsächlich geprüft werden.

## MID v0.9.85.186 · 2026-10-06 · Karten-Layer

- Native Linien ohne Flächenraster; tatsächliche WMS-Stile, responsive Layer-Auswahl und unabhängige Beobachtungsschalter.
- Nativer Bild-Lifecycle: direkte dekodierte Bilder statt erneutem Data-URL-fetch; verspätete Bilder nach Layer-Abwahl werden verworfen.
- Paralleländerungen .181–.185 erhalten; DNS-Token-Regression wartungsversionstauglich bei unveränderten Gate-/Least-Privilege-Prüfungen.

## MID v0.9.85.185 · 2026-10-06 · DNS- und Worker-Berechtigungen strikt getrennt

- Basis: main v0.9.85.184 @ `d35659371f48099676409f93add33c4599bf07ec`; mid-stable weiterhin v0.9.85.182 @ `34d41442de1bb8e984dedca0e786dabb5b9f5ee1`.
- Installer Run `37489510896`, Versuch 2: Worker v0.9.85.184 bestand Versionsoverride-Smoke und produktiven Smoke; der DNS-Schritt erhielt erneut HTTP 403 und rollte den Worker danach korrekt zurück.
- Ursache im Workflow: Der DNS-Proxy-Schritt verwendete noch `secrets.CLOUDFLARE_API_TOKEN` statt des separat vorgesehenen DNS-Credentials.
- Korrektur: ausschließlich der DNS-Proxy-Schritt liest `secrets.CLOUDFLARE_DNS_API_TOKEN`; Worker-Upload, Worker-Promotion und Same-Origin-Route bleiben auf `secrets.CLOUDFLARE_API_TOKEN`.
- Die drei Installer-Spiegel bleiben bytegleich und eine Regression schützt die Credential-Trennung.
- Kein Credential-Fallback, keine Erweiterung des Worker-Tokens und keine meteorologische Fachänderung.

## MID v0.9.85.184 · 2026-10-06 · www.midwx.app für Same-Origin-Workerpfad sicher proxied

- Basis: main v0.9.85.183 @ `61fc2634651b865e571496da6eaf3dd0378c760b`; mid-stable weiterhin v0.9.85.182 @ `34d41442de1bb8e984dedca0e786dabb5b9f5ee1`.
- Befund aus Installer Run `37480541081`: Worker v0.9.85.183 bestand 0-%-Smoke, 100-%-Smoke und RUC ready/fresh; die Workers Route `www.midwx.app/api/mid-worker*` wurde bestätigt, der anschließende Same-Origin-Health-Check erhielt jedoch HTTP 404.
- Ursache: Die Route war vorhanden, aber der bestehende `www.midwx.app`-DNS-Record lief noch nicht durch den Cloudflare-Proxy; deshalb erreichte der Browserpfad weiterhin GitHub Pages statt der Workers Route.
- Neuer fail-closed Schritt `ensure_www_proxy.mjs`: exakt ein bestehender CNAME `www.midwx.app`, keine parallelen A/AAAA-Records, nur `proxied=true` per PATCH. Name, Typ und Zielwert werden vor/nachher verglichen.
- Kein neuer DNS-Record, kein Record-Ersatz, keine TLS-/Zone-Settings-Änderung, keine Änderung anderer DNS-Einträge.
- Reihenfolge: bestehender www-CNAME proxied -> exakte Worker-Route -> Same-Origin-Health/RUC -> Pages -> Stable.
- Benötigte zusätzliche Cloudflare-Berechtigung: Zone:DNS Edit ausschließlich für die Zone `midwx.app`.
- Meteorologische Fachlogik unverändert.

## MID v0.9.85.183 · 2026-10-06 · Corporate-safe Same-Origin Data Plane

- Basis: main = mid-stable = v0.9.85.182 @ `34d41442de1bb8e984dedca0e786dabb5b9f5ee1`.
- Produktives `www.midwx.app` verwendet für Worker-Daten ausschließlich `/api/mid-worker`; Browser-Fallbacks auf externe Worker-Adressen sind dort gesperrt.
- DWD-/EUMETSAT-WMS, RainViewer-Tiles sowie OpenFreeMap-Vektortiles/Glyphen werden über eng validierte MID-Worker-Endpunkte ausgeliefert; kein frei adressierbarer Proxy.
- Cloudflare-Route `www.midwx.app/api/mid-worker*` wird idempotent auf den bestehenden MID-Worker geprüft/angelegt; Konflikte blockieren fail-closed, DNS/TLS/andere Routes bleiben unberührt.
- Same-Origin-Health und bei aktivem RUC zusätzlich RUC-Health sind vor Pages/Stable verpflichtend.
- Neue In-App-Verbindungsdiagnose für Datendienst, Warnungen, RUC-Health, RUC-Lauf und Radar/Satellit.
- Keine Änderung an meteorologischen Schwellen, Warnstufen oder RUC-/Radar-/Satelliten-Fachlogik.

## MID v0.9.85.182 · 2026-10-06 · Widget-Rendering gegen transiente Daten-Timeouts gehärtet

- Basis: main = mid-stable = v0.9.85.181 @ `a855f418c3fa00af40da8ccedcd2b1a7c05b02b9`.
- Reproduzierter Fehler: Widget-Workflow Run `37464695591` erzeugte acht PNGs erfolgreich und scheiterte danach bei `kuerecik-kompakt-5d-light.png` an `Wetterabruf hat das Zeitlimit überschritten`.
- Pro Widgetvariante maximal drei Render-Versuche, Capture-Zeitfenster 180 s, kurzer Backoff und Entfernung partieller Zieldateien vor jedem Retry.
- Der Job-Zeitrahmen steigt kontrolliert von 30 auf 45 Minuten; nach dem dritten Variantenfehler bleibt die gesamte Veröffentlichung fail-closed.
- Regressionstest schützt Retryzahl, Zeitfenster, Cleanup und kanonisch/aktive Workflow-Synchronität.
- Keine Änderung an Meteorologie, Widgetprofilen, Orten, UI, Karten, RUC oder SharePoint-Uploadlogik.

## MID v0.9.85.181 · 2026-10-06 · Widget-Renderer auf GitHub-Linux lauffähig

- Basis: main = mid-stable = v0.9.85.180 @ `3fe968e5127a34d2e820e0d2e367d9cfb388ca35`; keine offenen PRs beim Start.
- Reproduzierter Betriebsfehler: Widget-Workflow Run `37456137572` startete korrekt auf der Stable-Promotion und verifizierte v0.9.85.180 öffentlich gegen mid-stable, scheiterte aber beim ersten PNG an `Edge-Debuggingport wurde nicht bereitgestellt`.
- Ursache: `capture-widget.mjs` erwartete effektiv Windows-Edge; der Ubuntu-GitHub-Runner verwendet Chrome/Chromium.
- Renderer unterstützt jetzt explizites `MID_WIDGET_BROWSER`/`--browser` sowie Edge/Chrome/Chromium auf Windows, macOS und Linux.
- Linux nutzt zusätzlich `--no-sandbox` und `--disable-dev-shm-usage`; Browserstart/-exit wird überwacht und Fehler werden sofort statt erst nach Timeout gemeldet.
- Widget-Workflow führt vor dem Rendern einen fail-closed Chrome/Chromium-Preflight durch und übergibt den gefundenen absoluten Browserpfad.
- Neue Required Regression `test-widget-export-browser-runtime-0985181.mjs` schützt den plattformübergreifenden CDP-Vertrag.
- Keine Änderung an meteorologischer Fachlogik, Widget-Inhalten, Ortsmatrix, Warnungen, RUC, Karten oder Worker-Funktion.

## MID v0.9.85.179 · 2026-10-06 · Widget-Trigger gehärtet

- Basis: main = mid-stable = v0.9.85.178 @ `16c007b264599c7162bd174d03179b2a4363d7e2`.
- Befund nach .178: App-Release vollständig grün, der neu eingeführte Widget-Workflow war jedoch weder nach dem Installer noch beim ersten Stundenfenster als Lauf sichtbar.
- Ergänzt: deterministischer `push`-Trigger auf `mid-stable`.
- Beibehalten: `workflow_run` nach erfolgreichem Installer, stündlicher Cron und manueller Start.
- Neuer Regressionstest `test-widget-export-stable-trigger-0985179.mjs` schützt den Triggervertrag.
- Keine Änderung an Meteorologie, UI, RUC, Workerlogik oder Widgetprofilen.

## MID v0.9.85.178 · 2026-10-06 · Serverautomatisierung der festen Widget-PNGs

- Basis: main = mid-stable = v0.9.85.177 @ `d771d9cfaec65f6c13538a143f2c52b620c997c0`; keine offenen PRs beim Start.
- Neuer kanonischer Workflow `widget-export.yml`: Trigger nach erfolgreichem Installer-Release, stündlich Minute 17 und manuell.
- Render-Job strikt read-only; Checkout ausschließlich `mid-stable`.
- Fail-closed vor Rendering: package.json, MID_BASELINE und public/version.json müssen übereinstimmen; zusätzlich muss `www.midwx.app/version.json` dieselbe Version melden.
- `render-widget-matrix.mjs` bezieht die Matrix ausschließlich aus `src/widgetUrlExports.ts`, erzwingt exakt zwölf Varianten und validiert PNG-Signatur, IHDR-Abmessungen und SHA-256.
- Ergebnis enthält zwölf PNGs, `manifest.json` und `SHA256SUMS.txt`; zusätzlich wird ein reproduzierbares `mid-widget-export-latest.zip` samt eigener SHA-256 erzeugt.
- Actions-Laufartefakte werden 14 Tage aufbewahrt.
- Rollierende Veröffentlichung erfolgt als Prerelease `widget-latest`; Schreibzugriff ausschließlich über den etablierten MID Release Bot mit kurzlebigem `contents: write`-Token.
- Fester Download: `https://github.com/MeteoMartini/MID/releases/download/widget-latest/mid-widget-export-latest.zip`.
- Neuer `Download-MID-Widgets.ps1`: reine Windows-/PowerShell-Bordmittel, Benutzerverzeichnis als Standardziel, ZIP- und Einzeldateiprüfsummen werden vor Überschreiben validiert.
- Keine Änderung an meteorologischer Prognose-, Warn-, RUC-, Karten-, Worker- oder Widgetdarstellungslogik.

## MID v0.9.85.177 · Atmosphärische Höhengrenzen

Geografisch feste Zellwahl in Höhenabrufen einschließlich Legacy-Pfad; freie Diagnostik ohne Oberflächen-Downscaling und mit Modellgeländehöhe. Unterste Wolkenbasis getrennt von lokaler Wolkenschicht-/Sichtprüfung und lokalem LCL. Fehlende DWD-Eingaben/Profilkoordinaten bleiben unbekannt.

## MID v0.9.85.176

- Bergwetter: getrennte Tagesmaxima für Wind und Böen; fehlende Werte bleiben unbekannt.
- Dezente Wind- und Neuschneefarben in Tages-, Stunden- und Periodenansichten.
- Gleichmäßige Tablet-Spalten für Sonnenstunden; vollständige Wettertexte.
- Gemeinsame Prüfung klar warmer Gefrierregen-Prognosen mit Feuchte; kalte Böden, Beobachtungen und Grenzlagen bleiben geschützt.
- Neuschnee-Methodik transparent: Modell-Schneewasser und feste Anbieterumrechnung, getrennt von der Schneedecke.

## MID v0.9.85.175 · 2026-10-06 · Widget-Exportprofile Malatya, Kürecik und Ämari

- Basis: main v0.9.85.174, Commit c5bcdc09ae97072ec3c6b7c9fca75d8debd248a5; keine offenen PRs und keine Widget-Differenz zu mid-stable v0.9.85.173.
- Feste Exportorte: Malatya, Kürecik und neu Ämari (59,26°N, 24,20°E); Wiesbaden entfällt aus dem kanonischen Batch.
- Kanonische Profile: 7d Kurve = Wind + Niederschlag + Sonne + ECMWF; 5d Kompakt = Wind + ECMWF. Hazards sind in diesen SharePoint-Exports deaktiviert.
- Beide Profile werden in Light und Dark erzeugt: 3 Orte × 2 Profile × 2 Themes = 12 PNGs.
- Sichtbarkeiten werden explizit über die Widget-URL übertragen und können nicht durch lokale Widget-Einstellungen verfälscht werden.
- Alte direkte 5-/7-Tage-Kompakt-/Kurven-URLs bleiben lesbar; außerhalb der neuen kanonischen Profile gilt ihr bisheriges vollständiges Sichtbarkeitsverhalten weiter.
- Der bestehende CDP-Exporter wartet weiterhin auf `midWidgetReady=ready` und erfasst ausschließlich die aktuelle `.weatherwidget`-Fläche von www.midwx.app.
- Keine meteorologische Prognose-, Warn-, RUC-, Karten- oder Worker-Fachlogik geändert.

## MID v0.9.85.174

Nebel-/Dunsttexte bleiben mit den Wetterpiktogrammen konsistent. Bergwetter verwendet vorhandene Modell-Schneefallgrenzen vor der vereinfachten Höhenableitung. Temperatur und Taupunkt erreichen die bestehende Kurzfrist-Phasenprüfung.

## v0.9.85.173 · RUC-Workflow-Koordination

Pages-/Worker-Konvergenz getrennt; Health-only Upstream-Probe; später Snapshot-Guard innerhalb bestehender Pages-Sperre; eindeutige Ergebnis-Summaries. Keine Änderungen an Sperrgruppen, Zeitplänen, fachlichen Daten oder Retry-Budgets.

## MID v0.9.85.172 · 2026-10-05 · Konsolidierung und RUC-Downloadrobustheit

- Stable .170 und vollständig geprüfte .171-Source-Gate-Aufteilung mit RUC-PR #262 zusammengeführt.
- Vier begrenzte Netzwerkversuche; atomare Streambereinigung; frühe GRIB-Gültigkeitsprüfung; Offline-Tests vor RUC-Ingestion.
- Keine meteorologische Fachänderung und kein fachlicher Worker-Deploy erforderlich.
- Release bleibt bis zur erfolgreichen Vorgänger-Promotion gesperrt.

## MID v0.9.85.171 · 2026-10-05 · Heavy-Regressionen im Source-Gate isoliert parallelisiert

- Vollständiges automatisch entdecktes Testinventar bleibt erhalten und wird exakt einmal auf Core + drei Heavy-Shards verteilt.
- Native-Map-, Unified-Map- und Berg-Visual-QA laufen in eigenen GitHub-Runnern auf demselben PR-Merge-SHA mit eigenem Produktionsbuild.
- Der bestehende Required-Check ist ein fail-closed Abschlussjob; nur Core + vollständige Heavy-Matrix gemeinsam können die Freigabe erteilen.
- Installer und Deployment-Gates bleiben in diesem Build unverändert.
- Keine meteorologische Fachlogik, UI-Funktion oder Sicherheitsregel verändert.

## MID v0.9.85.170 · 2026-10-05 · Widget/Bergwetter und CSS-Konsolidierung

- Basis main = mid-stable = 9b917ed7054903df6da983ed79fe20561af45ab9 (.169).
- 74 Bergwetter-, 7 Widget- und 36 gemeinsame Darstellungsdeklarationen aus App.tsx ausgelagert; 117 Definitionen byteidentisch zur .169-Basis.
- Lokale Suspense-Adapter und typisierte Props; Memo-, Standort-, Abbruch-, Persistenz- und Widget-URL-Verträge bleiben bestehen.
- 65 geordnete CSS-Quellen mit rekursiv aufgelöstem Import werden zu einer globalen Ausgabe. 1122 frühere identische Deklarationen konsolidiert; Selektoren, Werte, Importance, Bedingungen und Kaskadenreihenfolge erhalten.
- Statische Feature- und CSS-Ladereihenfolgetests lesen die kanonischen Modul-/Manifestquellen; fachliche Assertions bleiben erhalten. Neue Integritäts-, Lazy- und Browserprüfungen ergänzen die Suite.
- PostCSS 8.5.28 als bereits vorhandene Vite-Parser-Version direkt und exakt für den Aggregate-Builder deklariert; keine Laufzeit- oder Framework-Upgrades.
- App-/Wetterkern als unverändert eager geladenes index-Bundle; WidgetGenerator und MountainWeather bleiben separate Lazy-Chunks. Haupt-JS-Budget zählt nun sämtliche index-Chunks, Grenzen unverändert.

## MID v0.9.85.169 · 2026-10-05 · Schonende Wartung und bessere Touch-Bedienung

- Basis main = mid-stable = 9fc04b670047ebe00f61ef4e6e376e4a69972b55 (v0.9.85.168); Releasepfad-Beschleunigung, gemeinsame Karte und geschützte Altmodule erhalten.
- Nur unmittelbar aufeinanderfolgende identische Selektoren innerhalb desselben CSS-Kontexts zusammengeführt; Deklarationsreihenfolge bleibt identisch.
- AppleWidgetSettings und DashboardModuleSettingsPanel mit lokalen Suspense-Grenzen lazy geladen; Typimporte bleiben ohne Laufzeitkante.
- Capacitor Core/iOS/CLI 8.5.2, Share 8.0.2 und jsfive 0.4.2; keine Major-/Framework-Updates oder Security-Overrides.
- Statische Apple-Widget-Importprüfung an beauftragte Lazy-Architektur angepasst; Rendering-/Feed-/Native-Verträge unverändert.

## MID v0.9.85.168 · 2026-10-05 · Releasepfad ohne Gate-Abstriche beschleunigt

- Vollständige Regression-Suite bleibt erhalten; konservativ read-only erkannte Tests laufen mit begrenzter Parallelität, alle risikobehafteten Tests seriell.
- Gate/Auto-Release/Installer verwenden flache Snapshots; nur ein echter main-Race lädt im Installer die vollständige Historie nach.
- Pages-Artefakt wird parallel zum Worker-Gate vorbereitet; Veröffentlichung selbst bleibt strikt nach grünem Worker-Gate.
- Stable-Promotion verwendet SHA-genaue GitHub Compare/Refs-API, `force=false` und finale Ref-Verifikation statt eines vollständigen Git-Checkouts.
- Keine meteorologische Fachlogik, UI-Funktion oder Sicherheitsfreigabe wurde reduziert.

## MID v0.9.85.167 · 2026-10-05 · MID-C17 gemeinsame Wetterkarte

- Basis main = mid-stable = a40e2fbc12ea4c24b206e4904c3f03a3293fadc6 (.166); keine Replit-, Workflow- oder Governance-Änderung.
- Ein lazy/memoisiertes MapWorkspace mit unabhängigen Rasterlayern; shared MapLibre lässt optionale leere Stilfelder weg und bündelt Canvas-Repaints ohne Render-Starvation.
- Native Felder behalten SHA256-, Größen-, Lauf-, Raster- und Einheitenschutz. Summen werden auf Anfrage validiert; WMS nur aus freigegebenem Katalog mit bestätigtem Termin, Lauf und Druckfläche.
- Historische Trennungs-/Importassertionen werden durch Ein-Karten-Verträge ersetzt; numerische, Export- und Zeitwahrheitsprüfungen bleiben erhalten. Neue Pflichtregression mit zwölf echten Browser-Viewport-/Themefällen.

## MID v0.9.85.155 · 2026-10-03 · Reale ICON-EPS-Mitglieder für Tag 3–7

- Live nachgewiesen: HTTP 200 ist kein Nachweis auswertbarer Daten. Globales Mean-Modell liefert rain_spread, gust/spread und snowfall_spread vollständig null. Seamless-Mean liefert ebenfalls keinen rain_spread.
- Kanonischer Worker-/Browserpfad fordert 40 tatsächliche ICON-EPS-Seamless-Mitglieder an; Mittel und Populationsstreuung werden nur aus mindestens 32 endlichen Mitgliedern berechnet. Keine Übernahme von null als Nullwert.
- Tagesperioden bleiben erhalten, wenn mindestens eine Wettergefahr mindestens 65 % des Rasters vollständig abdeckt. Jede Gefahr erfordert separat denselben vollständigen 24-h-/Rastervertrag. Fehlende Böen werden ausdrücklich als Datenlücke dargestellt; Karte und Entwarnung sind dann ausgeblendet.
- Historische .151/.154-Regressionen an bewusst korrigierten Request-/Fixturevertrag angepasst; alle Schwellen-, Cache-, Abbruch-, Provenienz- und Fehlerassertionen erhalten. .154-Versionprüfung gilt ab ihrer Einführung auch für Wartungsreleases.
- Neue Regression mit realer API-Antwort als Fixture sowie Mitgliedsminimum und fehlenden Zeitfenstern. Keine CI-/Releasekonfiguration geändert.

## MID v0.9.85.154 · 2026-10-03 · Extremwetter-Langfristpfad gegen API-Tageslimit gehärtet

- Live-Reproduktion des Screenshots: produktiver `dach-extreme-outlook?range=extended`-Pfad lieferte HTTP 502 mit `Daily API request limit exceeded`; die verwendete ICON-EPS-Mean-Anfrage selbst wurde separat mit HTTP 200 verifiziert.
- Worker bleibt der bevorzugte Datenweg. Bei Worker-/Open-Meteo-Ausfall nutzt Tag 3–7 nun dieselbe kanonische `dachExtendedExtremeOutlookData`-Logik als Browser-Direktpfad.
- Separater persistenter Langfristcache: 3 h frisch, bis 24 h als Stale-Fallback. Ein erkanntes zentrales Tageslimit wird bis zum nächsten UTC-Tag gemerkt, um Wiederholungsfehler zu vermeiden.
- Worker-Fachcache und Cloudflare-Upstreamcache für die ICON-EPS-Langfristfelder auf 6 h angehoben; die DWD-ICON-EPS-Schwellen-, Zeitfenster- und Gefahrenlogik bleibt unverändert.
- Neue Regression `scripts/test-extreme-outlook-extended-resilience-0985154.mjs` prüft Quell-/Aggregatgleichheit, Cachevertrag, Fallback-Reihenfolge sowie die vollständige direkte Tag-3–7-Berechnung mit 169 Stunden Mean/Spread.

## MID v0.9.85.153 · 2026-10-03 · Warnungsseite und Extremwetter-Langfristpfad

- Verifizierte Basis: `main == mid-stable == 1cceaf812fa1491c687d8552a69762a1d263bdb3` (v0.9.85.152).
- Warnzentrum: redundanten, großflächigen Warnhorizont-Absatz entfernt; vorhandene Warn-/Hinweisstruktur unverändert.
- Extremwetter: Range-Router korrigiert (`u.searchParams` statt nicht definiertem `url`); produktive Worker-Aggregate aus den kanonischen Worker-Fragmenten neu erzeugt.
- Erweiterter Bereich maskiert interne Laufzeitfehler und liefert bei echtem Ausfall nur eine nutzergeeignete Meldung. Abbruchsemantik bleibt erhalten.
- Neue Regression: `scripts/test-warning-extreme-regression-0985153.mjs`; Schwellen, meteorologische Logik und Warnklassifikation unverändert.

## MID v0.9.85.152 · 2026-10-03 · MID-C13 Skybar-Intervallkonsistenz

- Basis main = mid-stable = d6d7e0e5d5f6fb20a0e3dbaaf2351ed93c1857bc. Kontinuierliche 24h-Skybar erhält dieselben Viertelstunden wie 90 min; stündliche Diagramme/Quadrate bleiben.
- Null-/Leerzustände sind keine Nullwerte. Ausführbare Regression prüft Farben/Dicken und echte Nullwerte; historische Stundentokenassertion an explizit geänderten Streifenvertrag angepasst.
- Replit-Bestandsabfrage Timeout; kein ungeprüfter Import. Keine Änderungen an Schwellen, Kalibrierung, CI oder Worker-Fachlogik.

## MID v0.9.85.151 · 2026-10-03 · Gestaffelte Warnhorizonte und regionaler Langfristausblick

- Basis main = mid-stable = 0d9205720c177243a2dec3f4f8169216cc620162 (.150); keine Überschneidung mit offener Agent-PR.
- Gemeinsame Vorlaufbezeichnung für Warnzentrum, Tagesansichten und Ensemble; bestehender Stundenauflösungs-Schutz bleibt erhalten.
- Separater Worker-Langfristcache und grobes Raster; Regen/Schnee ausschließlich vollständige 24-h-Summen. EPS-Prozentwerte unkalibrierte Näherungen. Keine langfristige Konvektions-/Eisregendiagnostik.
- Neue Laufzeitregression prüft 48–168 h, Schwellenfenster, Herkunft und Fehlerzustand bei fehlenden Feldern. Historische 24-h-Erwartungen bewusst auf neuen beauftragten Vertrag angepasst.

# v0.9.85.150 · iOS Bottom-Bar-Verankerung

Aus veröffentlichter .149, e6386ca6ed8fbab563261e7b78a96ea15e015c17. Narrow-iOS-Dokumentanker hält die bestehende Body-Portal-Navigation am sichtbaren unteren Rand; stale VisualViewport.offsetTop wird geometrisch begrenzt. Safe-Area und Desktop-/Tablet-Regeln unverändert. Browsermatrix ergänzt echten Bottom-Gap sowie Scroll-/Resize-/Keyboard-Rückkehr. Keine meteorologische Logik oder empirische Kalibrierung verändert. Details: docs/implementation/MID_BOTTOM_BAR_ANCHOR_0.9.85.150.md.

# v0.9.85.149 · Runde Kartenskalen und temporäre Ortswerte

Verifizierte .148-Basis c578a947e02a6d06638870d5d762c16ecb9be8bf. Runde Grenzen in der ausgewählten Einheit, gemeinsam für Raster/Legende/Export. Temporäre geografische Portal-Abfrage schließt nach sechs Sekunden oder bewusster Außen-/Karteninteraktion; keine dauerhaften Ortswert-Popups. Favoritenzustand und Exportfortschritt vereinheitlicht. Details: docs/implementation/MID_MODEL_MAP_PROBE_0.9.85.149.md.

## v0.9.85.148 · MID-C12 Modellkarten-Einheiten und Wertebereich

- Verifizierte Ausgangsbasis .147: main = mid-stable = e28fdd42a3e68decf4b2671d3cd71751a3e711af. Paralleländerungen .146/.147 erhalten; Abhängigkeiten, Budgets, CI- und Datenpublikationsregeln unverändert.
- Unveröffentlichte .148-Parallelarbeit e3d9f7ac2567b66bfbd0f769ffc5fa5d415eb5fb abgeglichen: begonnene Einheitenweitergabe vollständig zusammengeführt, Navigation-Portal erhalten und mit neutralem Namespace-Wrapper für bisherige mobile/Desktop-Stile sowie Forecast-Höhenmessung abgesichert. Ursprünglicher Branch bleibt unangetastet.
- Eine kanonische Windumrechnung für Karten, Favoriten, Popups, Legenden und PNG/SVG; Rohfelder bleiben unverändert km/h. Nicht unterstützte Roh-Einheiten werden abgewiesen.
- Ein gemeinsamer kontinuierlicher sRGB-Farbkern für Raster/Legenden/Exports. Relative Wertebereichsskala erfasst alle gültigen Feldextrema ohne Quantilabschneidung; feste Skala für Vergleiche und Animation. Konstante Felder ohne künstlichen Kontrast.
- Kategoriale Wettercodes unverändert diskret; trockene Niederschlagszellen transparent, fehlende RADOLAN-Zellen grau. Originale WMS-Bilder behalten ihre Anbieterpalette; standardisierte Windfiedern erhalten umgerechnete Erklärung.
- Bestehende Pflichtregression um vier Windeinheiten, Skalen-/Exportgleichheit, kontinuierliche Anker und responsive echte Kartenansichten erweitert. Der bestehende Summen-Testloader bündelt die neue Modulabhängigkeit statt einer isolierten data:-Transpilation; sämtliche fachlichen Assertions bleiben erhalten.
- Ungültige Replit-Dormant-Testausnahme nicht übernommen, kein unfreigegebener Handoff promoted. Legende eigenständig im Trusted-Branch fertiggestellt; originale Architekturprüfung bleibt unverändert. Neue Sichtbarkeitsprüfung erfasst auch übergeordnete Paint-/Overflow-Grenzen, nicht nur Elementgeometrie.

## v0.9.85.145 · MID-C12 Unterscheidbare Prognoseansichten

Basis .144, main = mid-stable = 3951e8ce58239634ed48b4f13e5a58ee23c73c91. Nutzerkorrektur: Spurenmengen ohne Abschneiden, keine Quantil-Kürzel vor sichtbaren Werten, 7d mit gemeinsamem Tmin/Tmax, 14d mit eigener Ensemble-Hierarchie. Meteorologische Werte und Median-/Quantilverträge bleiben erhalten. UI-Handoff ccb4800f3d015313dcf3224270dc934f4f640140 auf exakter Stable-Basis und read-only Gate 37030686168 verifiziert: Build/Types, 899 Regressionen, unveränderte Budgets und Web-/iOS-Hülle grün. Vollständige 96 Kartenfälle mit sichtbaren Tmin/Tmax-Feldern und unbeschnittenen Spurenwerten sind zusätzlich in der Source-Freigabe verpflichtend; Zusätzliche vollständige Source-Prüfung fand abgeschnittenes Temperaturfeld bei 1024 px und diagnostizierte eine nur 25 px breite Tageskarte durch geerbte klassische Rasterplatzierung; moderne Tablet-Zeilen setzen Spalte/Zeile explizit zurück, Temperaturspalte im Integrationsstand auf 114 px berichtigt und Beschriftungen im bestehenden Zahlen-Badge oberhalb der Werte angeordnet, mit natürlicher Badge-Größe und unverändert strengen Sichtbarkeits-/Budgetprüfungen. Details im Implementierungsbeleg.

## MID v0.9.85.144 · 2026-10-02 · Wochenunsicherheit, Trend und Karten

- Tatsächliche stündliche P25/P50/P75-Mitgliederquantile in bestehendem Ensemblebundle; eigenständige Familien-/Frischegewichtung, keine Pseudomitglieder oder Extrapolation, Cachegeneration v18.
- Wetterabschnittsauswahl erhält Niederschlagsbeginn trotz reserviertem Nacht-/Hazardsatz; ausführbare Mittwoch-/Donnerstag-Fixture.
- GRIB-RELHUM-Supersättigung getrennt von CLCT-Grenzen; echter GRIB-Regressionsnachweis und 48 Live-Kartenfelder erfolgreich.
- WMS-Terminwahl berücksichtigt das vollständige Akkumulationsfenster des gewählten Modelllaufs.
- Replit-UI-Handoff für kompakte numerische P25–P75-Grenzen; Integration SHA-verifiziert vor Release.
- 899 CI-Regressionen; zusätzliche responsive Wochenband-/Balkenprüfung, aktuelle DWD-Katalog-/PNG-Verifikation.

## MID v0.9.85.143 · 2026-10-02 · MID-C11 kompakte Unsicherheit

- Basis .142 4282232533fc70545d9b64676a9de1b4839f1b2e. Kein überlappender Produkt-PR.
- Kurze Tmax/Tmin/Regen/Böen-Bänder, echte gewichtete P50-Marker, keine Mittelwindzeile. Fehlende P50 nicht ersetzt.
- Echte stündliche P25–P75-Polygone nur im vorhandenen Warnungsensemble-Horizont. Kein künstlicher Halo und keine Tagesquantil-Interpolation. Historische Halo-Tokenprüfung absichtlich migriert.
- Umsetzung und Quellen: docs/implementation/MID_COMPACT_UNCERTAINTY_0.9.85.143.md.

## MID v0.9.85.142 · 2026-10-02 · MID-C11 Verlustfreies Kartenbudget

- Basis: vollständig veröffentlichte .141, main = mid-stable = ff2e310d107a745468d788fcec678693d507a68d.
- Live-Snapshot belegt bereits ca. 864,4 MB; unkomprimierte neue Raster würden das bestehende 900-MB-Budget überschreiten. Native Feldobjekte deshalb gzip-JSON in immutable .bin-Objekten, ca. 5,8 MB statt 39,5 MB; keine Auflösungs-/Wertreduktion.
- SHA256/Bytezahl vor Inflation, deklarierte entpackte Größe mit laufender Obergrenze; Legacy-JSON bleibt lesbar. Stream-Decoder bevorzugt, vorhandenes pako 2.2.0 explizit gepinnt als Lazy-Fallback für ältere Safari/WebViews.
- Pflichtregressionen um native/fallback gzip-, Größen-, Truncation- und Hash-Prüfungen erweitert. Browser prüft komprimierte Niederschlags- und Legacy-Temperaturfelder sowie PNG/SVG.
- Lokale Typ-, Decoder-/Python- und Browserprüfungen bestanden. Vollständige Suite bis mindestens 500/898 ohne Fehler protokolliert; lokale Ausführungsumgebung beim Abschluss ausgefallen. Verbindliches Source-PR-Gate muss den vollständigen Stand vor Veröffentlichung erneut prüfen.

## MID v0.9.85.141 · 2026-10-02 · MID-C11 Adaptive Prognosen und native Karten

- Basis main/mid-stable 87875585c773edf5fcb508cbe3466c7f98c08481, keine überlappende Produkt-PR.
- Parameterunabhängige Tages-Quantilbänder, kanonische Windumrechnung, echte Null kompakt ohne Spurenwerte zu nullen; Kurzfristgrenzen explizit.
- RADOLAN RW :50-Stunden ohne Rollingsummen-Doppelzählung; fehlende Zellen bleiben -1/grau, fehlende Stunden sperren Fenster.
- Acht native ICON-D2-Felder × sechs verifizierte Termine, nur gewähltes SHA256-geprüftes Raster im Browser. Gleiche Karten-/Favoriten-/Downloadergonomie; Bestandsschutz anderer WMS-Modelle.
- Neue Inhalte über bestehendes immutable Pages-Objektmanifest und unverändertes kostenloses Budget, keine neue API-/Schlüssel-/Bezahlabhängigkeit.
- 898 Pflichtregressionen, zusätzliche Python-Decoder-/Publikationstests und Browser-QA. Zwei historische Testauslese-/Formatverträge bewusst auf neue Typstruktur bzw. kompakte Zahlendarstellung migriert, meteorologische Assertions erhalten.
- Einzelheiten und Grenzen: docs/implementation/MID_ADAPTIVE_NATIVE_MAPS_0.9.85.141.md.

## MID v0.9.85.140 · 2026-10-01 · MID-C11 Radar kompakt

- Ursache der leeren Pille: globale `.top`-Headerregeln auf `.radar-nowcast-grid.top`; Gridlines explizit auf Höhe 0 und transparenten Hintergrund zurückgesetzt, Browsertest prüft diese Geometrie.
- Bright-Sky-Livekennung `RADARCOMP::RV` zusätzlich zur historischen `RADOLAN::RV` akzeptiert; Liveabruf Berlin liefert 24/24 verfügbare Prognoseschritte.
- Chart mit eigener ID gegen alte Layoutregeln isoliert; Summenpille entfernt, Phasentext verkürzt.
- Vollständige native RV-Reihen im schnellen und ausführlichen Pfad unmittelbar nutzen; keine WMS-Abhängigkeit für deren Mengen.
- Native Kontrollbeobachtung darf RV-Zeitschritte und Referenzzeit nicht ersetzen. Kein Auffüllen fehlender Werte mit Null.
- Browserfixture um tatsächliches CurrentNowcards-Umfeld erweitert. Historischer Wortlauttest auf ausdrücklich gewünschten kompakten Phasenvertrag aktualisiert.

# MID v0.9.85.139

## Radar-Nowcast und sichtbare Vorhersagespannen

- Radar-Balken und der unsichtbare Auswahlanker sind Grafikmarkierungen statt Buttons. Globale Touch-Mindesthöhen können Mengenunterschiede nicht mehr verdecken. Die gesamte Zeitachse bleibt per Berührung und Tastatur bedienbar.
- Ein kompakter nativer DWD-RV-Abruf über Bright Sky liefert Fünfminutenwerte ohne Ausdünnung. Einheiten, Referenzlauf, Aktualität und fehlende Werte werden geprüft; der direkte DWD-Pfad bleibt als Reserve erhalten. Fehlende Daten werden nicht interpoliert oder als trocken bilanziert.
- Summen, Hinweise, Achsen und Jetzt-Markierung erhalten ein abschließendes, eng begrenztes Layout. Auswahlanker werden auf einen unsichtbaren Pixel begrenzt.
- 7- und 14-Tage-Übersichten zeigen verfügbare P10–P90-Modellspannen für Tageshöchsttemperatur und Niederschlag. Das Temperaturband markiert zusätzlich P25–P75 und den angezeigten Wert auf einer gemeinsamen Skala. Fehlende Ensemblewerte erzeugen keine erfundenen Spannen.
- Eine aufklappbare Erklärung trennt Modellübereinstimmung von Trefferwahrscheinlichkeit und erläutert den zunehmenden Stellenwert von Tendenzen.

## Prüfung

- Basis: `main == mid-stable == 72c19e18f48cc9997d3ad65c69e3b00d8d723bf4` (v0.9.85.138).
- Neue Pflichtregression prüft native Einheiten, 24 Prognoseintervalle, Summen, Referenzläufe, fehlende/veraltete Werte und echte Mengenunterschiede.
- Im CI werden zusätzlich echte Browserprüfungen mit vollständiger CSS-Kaskade auf sechs Displaygrößen in Hell und Dunkel ausgeführt.
- UTCI-, Quellen-, Niederschlagsintervall- und gemeinsame Modellkartenänderungen aus .138 bleiben erhalten.

Native Quelle: https://github.com/jdemaeyer/brightsky/issues/144 und https://github.com/jdemaeyer/brightsky/blob/master/brightsky/query.py. Pixelwerte sind 0,01 mm/5 min; Prognosen werden nur aus dem neuesten frischen RV-Referenzlauf übernommen. Die verwendete öffentliche API benötigt keinen kostenpflichtigen Schlüssel. DWD-Daten und Bright-Sky-Bereitstellung werden in der Herkunft getrennt angegeben.

# MID v0.9.85.138

## Radarintensität, konsistente Niederschlagsstufen und UTCI appweit

- Die 5-Minuten-Balken des Radar-Nowcasts folgen jetzt der tatsächlichen DWD-RV-Intensität des jeweiligen Zeitschritts. Unterschiedlich starker Niederschlag wird deshalb wieder durch unterschiedlich hohe Balken sichtbar; Datenlücken bleiben ausdrücklich schraffiert und werden nicht als trocken interpretiert.
- Die Radar-y-Achse zeigt Maximum, halbe Skala und Null gleichmäßig am selben Raster wie die Balken. Die Einheit bleibt fachlich eindeutig mm/5 min.
- Niederschlagsangaben verwenden appweit dieselbe zentrale WMO-/DWD-basierte Intensitätsklassifikation. Angezeigte Rate und Textstufe stammen aus demselben Intervall; 1,9 mm/h Dauerregen wird beispielsweise als „mäßig“ eingeordnet.
- UTCI (Universal Thermal Climate Index) ist nun der kanonische Index für die gefühlte Außentemperatur in Aktuell, Kurzfrist, 24-h-Profil/Cockpit, Event- und Wassersportansichten sowie Bergwetter. Temperatur, Feuchte, Wind und Strahlungseinfluss werden gemeinsam berücksichtigt; die sichtbaren Belastungsstufen folgen den Standard-UTCI-Klassen.
- Wo keine direkte mittlere Strahlungstemperatur verfügbar ist, schätzt MID sie transparent aus Tageszeit, Bewölkung, UVI und Höhe. Unbrauchbare Eingangsdaten erzeugen keinen erfundenen UTCI-Wert.

## Technischer Nachweis

- Verifizierte Basis: `main == mid-stable == b013e6664966111fa2c466ba8cabb3520421b435` (v0.9.85.137).
- Radar-Grafik: visuelle Zeitschrittmenge = native Rate × 5/60; Summen-/Coverage-Vertrag bleibt davon getrennt.
- Aktuell-Niederschlag: zentraler Deskriptor hat für die sichtbare Rate Vorrang vor einem separaten Beobachtungslabel; Phasen- und WMO-/DWD-Code bleiben Eingaben der zentralen Klassifikation.
- UTCI: kanonische stündliche Neuberechnung erfolgt nach appweiten Forecast-Korrekturen. Provider-`apparent_temperature` ist nicht mehr die sichtbare fachliche Endgröße der betroffenen Module.
- Fokusregression: `scripts/test-radar-utci-consistency-0985138.mjs`; vollständige Suite und Build laufen im Source-PR-Gate.

# MID v0.9.85.137

## DWD-Radar im Fünfminutentakt und gemeinsame Modellkarten

- DWD GetFeatureInfo wertet RV_ANALYSIS, RV_FORECAST und RV_PREDICTION als native mm/5 min aus und normalisiert korrekt nach mm/h. Die bisher nicht erkannten numerischen Bandwerte verursachten Lücken zwischen den ausgedünnten Kartenbildern. Der bestehende kostenlose DWD-Pfad bleibt erhalten.
- Native Fünfminutenintervalle erhalten explizite Start-/Endzeiten. Die Forecast-Fusion zählt bei 15 Minuten genau drei native Intervalle. Lücken werden weder verbreitert noch als trocken interpretiert oder über RS-Mengenanker aufgefüllt.
- Die sichtbare Summe verwendet die tatsächlich verfügbaren zentralen, final kalibrierten Mengen eines ausdrücklich angegebenen 120-Minuten-Fensters. Nur 24 gültige Schritte ergeben eine vollständige Zweistundensumme und Ensemble-Spanne; ansonsten stehen Teilsumme, auswertbare Minuten und Datenlückenhinweis im Vordergrund. Frühere Summen bei Lücken sind nicht als vollständige Zweistundensummen belastbar.
- Unter Karte bleiben zwei Einstiege: Radar/Satellit/Blitz und Modellkarten. Niederschlagssummen sind ein ICON-D2-Kartenprodukt innerhalb der gemeinsamen, nach Wetterparameter gruppierten Auswahl. Alte Summen-Einstiege und gespeicherte Auswahl werden migriert; Favoriten, Zeitfenster und PNG-/SVG-Downloads bleiben erhalten.
- Kostenlose Natural-Earth-Grenzen (Public Domain) liegen über sämtlichen Modellfeldern. Ländergrenzen immer, Bundesländer ab Zoom 4,8 und kollisionsgeprüfte Ortsnamen ab Zoom 5,7. Bundeslandgrenzen sind auch im PNG-/SVG-Export sichtbar. Auf Smartphones sind die Auswahlfelder mindestens 44 px hoch.
- Neue funktionale Regression prüft Datenfeld/Einheit, 37 Fünfminutenabfragen, Intervallgrenzen, vollständige/partielle Mengen, RS-Lückenschutz, Intervallfusion, Navigationmigration und Zoomstufen. Betroffene historische Oberflächentests werden wegen der ausdrücklich gewünschten Zusammenführung und korrigierten Summenbasis angepasst; alle übrigen Assertions bleiben erhalten.

# MID v0.9.85.136

## ICON-D2-Abgrenzung und konsolidierte Regressionen

- Extremwetter-Ausblick: Außenbereich der gekrümmten ICON-D2-Modellabdeckung dunkel eingefärbt; Grenzpolygon entspricht exakt der bestehenden Analyse. Dunkler Bereich in der Kartenlegende erklärt, unabhängig von Hazard-Auswahl, Zeitraum und temporären Datenlücken.
- Alle 894 Regressionen bleiben unverändert wirksam. Automatische Dateierkennung und beide Baseline-Pflichtlisten werden jetzt als vollständige identische Inventare geprüft; fehlende, veraltete und doppelte Registrierungen brechen die Suite ab.
- Ein gemeinsamer Runner meldet Fortschritt, Gesamtdauer und langsamste Prüfungen; Fehler enthalten weiter die vollständige Ausgabe. MID_REGRESSION_VERBOSE=1 zeigt auch erfolgreiche Einzelausgaben. Ausführung bleibt isoliert und seriell, damit gemeinsam verwendete Artefakte keine Rennen verursachen.
- Neue Regression schützt die identische Modellgeometrie sowie positive und negative Fälle der Testregistrierung. Keine bestehenden Assertions entfernt, keine zusätzlichen Kosten oder Datenquellen.

## v0.9.85.133 · 2026-10-01 · Konsistenzfix Radar/Niederschlag/Pollen/Startnavigation

- Verifizierte Ausgangsbasis: `main == mid-stable == 3816a4332f90be6b73fd04b33bfa46e7918ac66b` (v0.9.85.132). Die Nutzer-Screenshots zeigen ausdrücklich noch diesen Stable-Stand.
- DWD-RV: Die vollständige 5-Minuten-Zeitachse wird gegen die tatsächlich verfügbaren RV-Zeitpunkte vervollständigt. Technisch nicht auswertbare GetFeatureInfo-Zeitschritte bleiben explizite Datenlücken (`dataAvailable=false` / `hitClass=missing`) und zählen weder im Renderer noch in der Forecast-Fusion als trockene Evidenz.
- Niederschlagsdauer: `Aktuell` verwendet dieselbe kanonische 24-h-Niederschlagszeitreihe wie die übrigen Prognosedarstellungen und wertet alle relevanten Phasen aus. Wahrscheinlichkeit allein verlängert keine sichtbare Niederschlagsphase.
- Niederschlagsart/-intensität: 15-Minuten-Mengen werden auf die tatsächliche Intervalllänge normiert. Zusätzlich wird eine frische, vertrauenswürdige lokale SYNOP-/METAR-Niederschlagsart kontrolliert in die kanonischen WMO-Prognosecodes übersetzt und mit expliziter Provenienz durch Stunden-, 15-Minuten- und Kurzfristpfad geführt. Nachgelagerte Modell-`rain/showers`-Heuristiken dürfen diese beobachtete Art im unmittelbaren Zeitfenster nicht zurücküberschreiben.
- Lokalitätsgrenze der beobachteten Niederschlagsart: maximal 40 min alt und maximal 20 km entfernt; die genaue Beobachtungszeit, Entfernung und Quelle werden auch durch die hyperlokale Stationsaggregation erhalten. Diese Grenze ist als MID-Assimilationsregel im Prognosekonsistenzvertrag dokumentiert.
- Pollenflug: Kalender-`Heute` wird vom lokalen Datum abgeleitet, DWD-`EFFECTIVE` als Produktstand ausgewiesen, Worker-Cache verkürzt. Die PWA lädt das Produkt zusätzlich alle 10 min und nach Rückkehr in den Vordergrund neu; ein temporärer Refreshfehler entfernt einen bereits geladenen verwertbaren Produktstand nicht.
- Regression `scripts/test-precipitation-radar-pollen-navigation-0985133.mjs` deckt DWD-RV-Datenlücken, 24-h-Phasen, 15-min-Intensität, beobachteten Schauercharakter, Pollen-Datum/-Refresh und Navigations-Race ab. Der bestehende Hyperlokal-Testharness wurde auf den neuen Beobachtungsvertrag angepasst.
- Worker betroffen: DWD-Radar-Nowcast und DWD-Pollenroute müssen im Release-Gate geprüft/promoviert werden.
- Gesundheitswetter-Platzierung bewusst nicht in diesem funktionalen Patch geändert. Read-only-Replit-IA-Review empfiehlt anschließend `Mehr → Gesundheitswetter` als erweiterbaren Unterbereich; in `Aktuell` höchstens kompakter Tagesstatus/Deep-Link. Umsetzung erst als separater SHA-verifizierter Replit-Handoff auf dem dann freigegebenen Stable-Stand.

## v0.9.85.132 · 2026-10-01 · Niederschlags-Endzeiten appweit vereinheitlicht

- Verifizierte Basis: `main == mid-stable == eb1f8e5bd4dce82a1af18c762a054d5184e51806` (v0.9.85.131), Release- und Stable-Quality jeweils grün.
- Fehlerursache: `precipitationBeyondTwoHours` wertete rohe stündliche Akkumulationswerte aus und addierte auf den letzten nassen Zeitstempel nochmals pauschal eine Stunde. Da die Providerwerte bereits das Ende des vorangegangenen Intervalls markieren, konnte die Aussage bei jedem Stundenwechsel um eine Stunde nach hinten wandern.
- Neue kanonische Funktion: `canonicalPrecipitationTimeline` in `src/precipitationIntervals.ts`.
- Bevorzugte Kurzfristbasis: finalisierte 15-Minuten-Reihe inklusive RUC-/Radar-/Modellfusion; bei unvollständiger Abdeckung vollständiger Fallback auf normalisierte Stundenwerte.
- Sichtbare Dauer wird nur aus messbarem Niederschlag gebildet; Wahrscheinlichkeit allein erzeugt keine künstliche Phase.
- Bestehende `precipitationPresentationHours`/`precipitationPresentationMinutes15` bleiben die gemeinsame Intervallnormalisierung für Aktuell, Prognose, 24-h-Profil und Widgets.
- Regression: `scripts/test-precipitation-timing-consistency-0985132.mjs` schützt insbesondere den früheren +1-h-Endzeitversatz.

## v0.9.85.131 · 2026-10-01 · C11-Kartensteuerung und schneller, korrekter Radar-Nowcast

- Verifizierte Basis: `main == mid-stable == 0daf09160c8f9de514d3fbb3d78c03df275604d1` (v0.9.85.130).
- Verifizierter C11-Replit-Handoff: `37e726c7be865402f4ee348c8b732233e98430fb`, 3 Commits vor Stable und 0 zurück.
- Radar-Preload startet auf normalen Verbindungen nach 20 ms statt 85 ms; Data-Saver/2G bleibt vorsichtiger gestaffelt.
- Der Fast-Path verwendet die bereits geladene DWD-Rasterprobe und vermeidet zusätzliche GetFeatureInfo-Runden pro grobem Schnellzeitschritt.
- Fast-Resultate werden 45 s kurz zwischengespeichert; bei kurzem Upstream-Hänger darf maximal 120 s auf den letzten Fast-Stand zurückgegriffen werden.
- Die vollständige 5-Minuten-Punktserie startet nach dem Fast-Signal nach 40 ms (statt 240 ms) und lädt exakte Punktwerte in 12er- statt 6er-Paketen.
- Fehlerkorrektur: Ausgelassene Fast-Zeitschritte werden nicht länger als künstliche 5-Minuten-Trockenphasen visualisiert. Die periodische Folge „drei Balken, eine Lücke“ war ein Samplingartefakt.
- Echte Trockenphasen des vollständigen DWD-Punktpfads bleiben unverändert erhalten.
- Echo-Gate unverändert: Radar-Nowcast bleibt unter „Aktuell“ verborgen, wenn kein relevantes Standort- oder Umfeldecho vorliegt.
- Regression: `scripts/test-radar-startup-fastpath-0985131.mjs`.

## v0.9.85.130 · 2026-09-30 · Gesundheitswetter sichtbar und Hauptnavigation wiederhergestellt

- Screenshot-Befund reproduziert: `.settings-split-navigation` blendete die gemeinsame Optionssektion vollständig aus; dadurch waren die bereits implementierten Bereiche „Gesundheitswetter“ und „Inhaltsmodule“ unsichtbar.
- CSS-Vertrag korrigiert: Im Navigation-Tab bleiben ausschließlich die navigationseigenen Optionslisten plus Modulreihenfolge sichtbar; Darstellungs-/Wetteroptionen bleiben ausgeblendet.
- Gesundheitswetter steht vor den übrigen optionalen Inhaltsmodulen; Pollenflug bleibt über `mid:pollenDisplaySettings` persistent schaltbar.
- Primärnavigation erhält einen eigenen gerätelokalen Schlüssel für Aktuell / Heute / Vorhersage / Karten / Mehr. Untermodul- und Forecast-Horizon-Zustand bleiben zusätzlich erhalten.
- „Mehr“ kann beim App-Neustart wieder geöffnet werden; bewusstes Schließen stellt den darunter aktiven Hauptbereich als letzten Bereich wieder her.
- Der alte Startpfad entfernt `#mid-section-…` nicht mehr; explizite Deep-Links behalten damit Vorrang.
- Keine Änderung an meteorologischer Logik, Datenquellen, Warnungen oder Worker-Fachlogik.
- CSS-/Budget-Nachgang: Gesundheitswetter und optionale Inhaltsmodule liegen nun als eigene Navigationselemente außerhalb des bewusst ausgeblendeten Darstellungscontainers. Die bestehenden CSS-Splitregeln bleiben unverändert; es entsteht kein zusätzliches CSS-Budget.
- Persistenz-Härtung: Primärbereich dient als Fallback bei fehlendem/ungültigem Modulwert, wird vor Suspend/Schließen erneut gesichert und bleibt gerätelokal.\n- Source-Gate-Nachgang: zwei veraltete Hash-Neutralisierungs-Assertions auf den neuen Deep-Link-Vorrang umgestellt; Pollen-v0.9.85.129-Regressionsvertrag vorwärtskompatibel gemacht.\n- Regression: `scripts/test-health-settings-primary-navigation-0985130.mjs`.

## v0.9.85.129 · 2026-09-30 · Gesundheitswetter/Pollen kompakt

- Reales iPhone-Screenshot-Follow-up: mehrspaltiger Pollen-Kopf entfernt; Region/Quelle/Aktualität als kompakte Metazeile; Defaultzustand auf heutige Relevanz reduziert.
- 3-Tage-Progressive-Disclosure: erste Detailstufe maximal vier relevante Pollenarten, nach höchster 3-Tage-Stufe priorisiert; vollständige 8-Arten-Matrix erst nach explizitem „Alle anzeigen“.
- DWD-Fachkorrektur: siebenstufige Belastungssemantik 0 / 0–1 / 1 / 1–2 / 2 / 2–3 / 3 wird robust aus den gelieferten Text-/Codewerten abgeleitet. „keine bis gering“ ist nicht mehr gleich 0.
- Responsive: keine 420-px-Mindestbreite der Pollentabelle; vier Spalten passen in mobile Karten, Detailblock erhält Bottom-Bar-Scrollabstand.
- DWD-WFS, Regionen, Vorhersagewerte und Worker-Datenlogik bleiben unverändert.
- Replit-Follow-up: zweiter Detailschalter auf ≥44 px angehoben; erste Detailstufe bleibt auch bei acht relevanten Arten auf maximal vier Zeilen begrenzt.
- Source-Gate-Nachgang: CSS-Budget ohne Grenzerhöhung korrigiert; nur nicht notwendige Scrollbar-/Overscroll- und Metazeilen-Deklarationen entfernt.\n- Regression: `scripts/test-pollen-compact-dwd-levels-0985129.mjs`.

## v0.9.85.128 · 2026-09-30 · Screenshot-/Security-Nachgang und Gesundheitswetter

- CodeQL #92–#98: unkontrollierte Textausgabe und dynamische Browser-Testausdrücke entfernt; CDP-Argumente werden strukturiert übergeben und der lokale Chromium-Port wird nicht mehr aus einer Datei in eine Netzwerkadresse übernommen.
- Dependency-Audit: `brace-expansion` lock-only 5.0.9 → 5.0.12; kein `npm audit fix --force` für den getrennten `uuid`-/Capacitor-Tooling-Pfad.
- GitHub Actions: `download-artifact` v4.3.0 → v8.0.1, SHA-gepinnt, kanonischer und aktiver RUC-Workflow identisch.
- Gesundheitswetter: eigener Einstellungsblock; Pollen bleibt gerätelokal optional. Aktive DWD-Pollen werden nach vorhandener Belastungsstufe priorisiert; keine Änderung der DWD-Datenlogik.
- Replit wurde auf Stable v0.9.85.127 synchronisiert und für die Designprüfung eingesetzt; Integration und Release bleiben bei ChatGPT/GitHub.
- Source-Gate-Nachgang: vorbestehenden RUC-Workflow-Drift zugunsten der neueren Release-Race-Sicherung kanonisiert; veraltete Versions-/Action-Assertions aktualisiert; CSS-Budget ohne Grenzerhöhung durch Entfernung ungenutzter Pollen-Legacyregeln korrigiert.
- Required Regression: `scripts/test-security-pollen-maintenance-0985128.mjs`.

## MID v0.9.85.127 · 2026-09-30 · Repository-Hygiene, Versionssynchronisierung und Governance

- Verifizierte Basis: `mid-stable/main 81d2bfb9d872ba97f4e2a3fec82e92a6f8aefab0`.
- PR #208 war funktional bereits integriert, obwohl alle Versionsspiegel auf v0.9.85.126 verblieben; v0.9.85.127 synchronisiert den tatsächlichen Stand.
- Historische, nicht mehr baselinegebundene Root-Dokumente werden nach `docs/` verschoben; eine Regression verhindert neues Root-Wachstum ab diesem Build.
- Branch-Cleanup, Vertragsregistry, KNMI-Workflow-Audit sowie Vitest-/Coverage-Bootstrap werden im selben Wartungsstand regressionsgeschützt.
- Keine Änderung an Wetterdaten, Warnschwellen oder meteorologischer Fachlogik.

## MID v0.9.85.107 · 2026-09-27 · Kompakte Vorhersage- und Bergwetteransichten

- Basis und Source of Truth: mid-stable 17e5fa60e9bee26ec2485a08b33b4ebdc2bfe77e (v0.9.85.106).
- Verifizierter Replit-Handoff: replit/mid-18-2-15-compact-forecast-mountain@59f74d0715e3012ef166030aed21a8718d35ddf8; Handoff-Gate #107 grün mit 873 Regressionen sowie Web-/iOS-Hülle.
- ChatGPT hat den Handoff selektiv in chatgpt/mid-18-2-15-v0985107 integriert und die Diff-Audit-Funde korrigiert: aktive cockpit-fourteen-sun-uvi-Klasse, semantische Schneemengenflächen, kompakte Warn-/Lawinen-/Methodikflächen und bedingungsabhängiger Matrix-Scroll.
- Die Schneemengen-Flächenstaffelung ist reine UI-Skalierung und ausdrücklich keine WMO-/DWD-Warn- oder Intensitätsschwelle.
- MID_CHATGPT_GITHUB_CONTRACT.md wurde auf Source-PR-Gate → kontrollierten Merge → serverseitiges Release-ZIP → Installer → Worker/Pages → Stable-Promotion umgestellt; ZIP-im-PR ist regressionsgeschützt ausgeschlossen.

## MID v0.9.85.105 · 2026-09-26 · Bergwetter kompakter und schneller

- Finaler Replit-Handoff 9d166f7a083aac991f11856608fa0b93178e6aec aus replit/mid-18-2-14-v0-9-85-105-handoff-20260926 selektiv auf den Stable-Quellstand übernommen.
- Kernprognose und 7-Tage-Werte rendern vor GeoSphere-, Schneefallgrenzen-Ensemble- und Diagnose-Enrichments; Fehler und Verzögerungen der Zusatzdaten bleiben isoliert.
- 872/872 Regressionen, Typecheck und Produktionsbuild grün; 6 Viewports × Light/Dark sowie verzögerte und fehlerhafte Enrichment-Szenarien geprüft.
- Replit-Metadaten, Anhänge und vorgebaute dist-Artefakte wurden nicht in den vertrauenswürdigen Source-Branch übernommen.

## MID v0.9.85.105 · 2026-09-26 · Bergwetter kompakter und progressiv geladen

- Finaler Replit-Handoff `9d166f7a083aac991f11856608fa0b93178e6aec` aus `replit/mid-18-2-14-v0-9-85-105-handoff-20260926` selektiv auf den aktuellen Stable-Quellstand übertragen; Replit-Metadaten, Anhänge und vorgebaute dist-Artefakte wurden nicht übernommen.
- Berg-/Wintersportwetter zeigt Kernprognose und 7-Tage-Werte vor GeoSphere-, Ensemble- und Diagnose-Enrichments; verzögerte oder fehlerhafte Zusatzdaten blockieren die Kernansicht nicht.
- Die Hauptansicht ist weiter verdichtet; redundante Analyse-/Methodikblöcke liegen in kompakten Disclosures. Sonnenstunden und Tages-Max-UVI bleiben in 7-/14-Tage-Zeilen kompakt sichtbar.
- Replit-Abnahme: 872/872 Regressionen, Typecheck und Produktionsbuild grün; reale 6-Viewport-×-Light/Dark-Matrix sowie verzögerte/fehlerhafte Enrichment-Szenarien geprüft.
- Veröffentlichung ausschließlich über Source-PR-Gate → Auto-Merge → Release-ZIP → Installer/Pages → Stable-Promotion.

## MID v0.9.85.104 · 2026-09-26 · Berg-/Wintersportwetter responsiv nachgeschärft

- Finaler Replit-Handoff fe80b066739f40b1ede633a1124b3f18d9d366b4 wurde als Remote-Snapshot 155cd7aa11915cdc60229bd1b380d35a9939cd33 verifiziert und selektiv auf den aktuellen Stable-Quellstand übertragen.
- Neue Format- und Schneeabdeckungsregressionen schützen 0 cm, Spurenmengen unter 1 cm und fehlende Daten.
- Die Bergwetter-Visualmatrix prüft iPhone schmal/breit, Android-Breite, iPad hoch/quer und Desktop in Light/Dark sowie Expand/Collapse.
- Meteorologische Datenlogik, Einheitenwahl und Worker-Fachlogik bleiben unverändert.

## MID v0.9.85.103 · 2026-09-25 · Berg-/Wintersportwetter neu strukturiert

- Höhenprognose auf 168 Stunden erweitert; Tagesaggregate stammen aus derselben Höhenzeitreihe wie die geöffneten Details.
- Punktwerte und Intervallsummen bleiben fachlich getrennt; Missing-Snow-Fenster liefern NaN statt künstlichem Nullwert.
- Neue Regression scripts/test-mountain-seven-day-domain-1813.mjs schützt 7-Tage-, Höhen-, Niederschlags- und Schnee-Verträge.
- Replit-Designabnahme 09c3358cfe39f348f866b8f547d91183daebfca7 wurde in den geschützten Sourceweg übertragen.

## MID v0.9.85.103 · 2026-09-25 · MID 18.2.13 · Berg-/Wintersportwetter

- Höhenbezogene Bergprognose auf 168 Stunden erweitert; Tal/Mitte/Berg bleiben getrennte Punktprognosen.
- Zentrale 7-Tage-Aggregation leitet Temperatur, Wind/Böen, Niederschlag, Schnee, Sonnenschein sowie Nullgrad-/Schneefallgrenze aus derselben gewählten Höhenzeitreihe ab.
- Fehlende Schneefallintervalle erzeugen keinen künstlichen Nullwert mehr.
- Neue mobile-first Oberfläche mit Höhenwahl, horizontaler Istwert-Leiste, sieben geschlossenen Tageszeilen und maximal einem geöffneten 3-Stunden-Detail.
- Bestehende MID-Wetterpiktogramme, Windpfeile und DWD-Warnschwellen werden wiederverwendet; Winter-/Sommerpriorisierung ist getrennt.
- Replit-Abnahme: fokussierte Bergwetter-Regressionen, Typecheck, Produktionsbuild und Light/Dark-Viewportmatrix grün; finaler lokaler Design-Handoff 09c3358cfe39f348f866b8f547d91183daebfca7. Übernahme erfolgt in den geschützten GitHub-Sourceweg, nicht per Replit-Publish.

## MID v0.9.85.102 · 2026-09-25 · Bottom-Bar-Tippverhalten und Forecast-Horizont stabilisiert

- Der explizite Forecast-Horizont wird deklarativ aus activeNavSection an ForecastCockpit übergeben und beim Mount vor localStorage priorisiert.
- ForecastCockpit synchronisiert navigationHorizon auch nach dem Mount ohne Timeout- oder Delay-Hacks.
- Neue Regression scripts/test-bottom-bar-forecast-horizon-race-0985102.mjs schützt Mount/Remount und Bottom-Bar-Responsive-Verträge.

## MID v0.9.85.102 · 2026-09-25 · Bottom-Bar-/Forecast-Horizon-Stabilisierung

- Bottom-Bar „Heute“ übergibt den gewünschten Kurzfrist-Horizont deklarativ an das Forecast-Cockpit.
- Explizite Navigation gewinnt beim Mount/Remount vor `mid:forecastCockpit:activeHorizon`; der gespeicherte Wert bleibt nur Wiedereinstiegs-Fallback.
- Bereits gemountete Forecast-Cockpits synchronisieren den Navigationshorizont ohne Timeout-/Delay-Hacks.
- Neue Regression `scripts/test-bottom-bar-forecast-horizon-race-0985102.mjs` schützt Vorhersage→Aktuell→Heute, Heute→Karten→Vorhersage sowie Safe-Area-/Touchzielverträge.
- Wetterdaten, Modellfusion, Warnlogik, Worker und fachliche Prognosewerte werden nicht verändert.

## MID v0.9.85.101 · 2026-09-25 · MID 18.2.13 · Sky-Kohärenz, Nacht-Skybars und Kartenfokus

- Numerische DWD-SYNOP-ww-Codes 0–3 werden nicht als Open-Meteo weather_code 0–3 übernommen; ww=3 kann nicht mehr allein Bedeckt setzen.
- Frische fieldFresh(cloudCover)-Beobachtung steuert aktuellen Code/Label und das Hauptpiktogramm gemeinsam; Modell-Wolkenschichten werden dann nicht in den beobachteten Sky-Visual gemischt.
- 7d day-card und 14d fourteen-row projizieren solarTimelineWindow mit MID-Nachtfarbe und weichen 14/86-Prozent-Fades hinter Band/Squares.
- PwaInstallButton erhält einen transienten, nicht persistenten Kartenfokus-Unterdrückungsvertrag; der manuelle App-Button bleibt aktiv.
- Neue Regression scripts/test-mid-18-2-13-sky-coherence-night-skybars-install.mjs.

## MID v0.9.85.101 · 2026-09-25 · MID 18.2.13 · Aktuelles Wetter, Nacht-Skybars und Kartenfokus

- Aktuelles Wetter nutzt für Zustandslabel und Hauptpiktogramm denselben kanonischen Bewölkungsstand: frische beobachtete Gesamtbewölkung gewinnt gemeinsam; ohne frische Beobachtung greifen Text und Symbol gemeinsam auf den Modellhintergrund zurück.
- Numerische DWD-SYNOP-Wettermeldungen ww=0–3 werden nicht mehr als Open-Meteo-Wettercodes 0–3 interpretiert; insbesondere kann ww=3 nicht fälschlich „Bedeckt“ erzwingen.
- Die Bewölkungs-Info weist verwendete Quelle, Beobachtungsstand/Alter und Modellfallback nachvollziehbar aus.
- 7-Tage-Tageskarten und 14-Tage-Zeilen erhalten astronomisch berechnete Nachtflächen aus der zentralen solarTimelineWindow-Geometrie; Band- und Quadratdarstellung teilen dieselbe Nachtgeometrie.
- Der transiente PWA-Installationshinweis wird im Karten-/Komposit-Fokus temporär unterdrückt, ohne den manuellen „App“-Knopf oder den Installationsstatus zu verändern.
- Neue Regression `scripts/test-mid-18-2-13-sky-coherence-night-skybars-install.mjs`; vollständiger Source-Gate prüft Build, Regressionen und Web-/iOS-Hülle vor Veröffentlichung.

## MID v0.9.85.100 · 2026-09-25 · MID 18.2.12 · Mobile Einstellungsnavigation

- Geprüfter Replit-Handoff `e05bca0aa305a938c886b77e5062ca1c635d4994` vom Branch `replit/settings-mobile-tabs-098599`; read-only Handoff-Gate vollständig grün.
- Die mobile Einstellungsnavigation bleibt einzeilig horizontal scrollbar und führt den aktiven Bereich automatisch vollständig ins sichtbare Scrollfeld.
- Dezente linke/rechte Fortsetzungshinweise zeigen nur dann weitere Tabs an, wenn tatsächlich zusätzlicher Inhalt vorhanden ist; permanente Scrollbars entfallen.
- 44-px-Touchziele und Safe-Area-Abstände bleiben auf 360×800 und 390×844 erhalten; Light/Dark visuell geprüft.
- Neue Regression `scripts/test-settings-mobile-horizontal-tabs.mjs`; bestehender MID-18.2.7-Responsive-Test sowie Handoff-Build/Web-/iOS-Hüllenprüfung grün.
- Keine Änderung an Wetterdaten, Modellfusion, Warnlogik, Schwellen, Parameterfarben, Worker- oder iOS-Fachlogik.

## MID v0.9.85.99 · 2026-09-25 · MID 18.2.11 · Responsive Forecast-Horizontnavigation

- Geprüfter Replit-Handoff dcdfc8c18b1fcc84c19547a8f4d85c163ce07960 über den read-only Handoff-Gate übernommen.
- navigateToDashboardSection verwendet bei modernen Forecast-Modulen die unmittelbar vor dem Modul liegende Horizontnavigation als Scrollziel.
- Mobile Forecast-Horizontnavigation erhält Safe-Area-Scroll-Margin und Abstand zum nachfolgenden Forecast-Modul.
- Neue Regression scripts/test-modern-forecast-horizon-viewport.mjs; Handoff-Build und Web-/iOS-Hüllenprüfung grün.

## MID v0.9.85.99 · 2026-09-25 · MID 18.2.11 · Forecast-Horizontnavigation responsive stabilisiert

- Replit-Handoff aus geprüftem SHA `dcdfc8c18b1fcc84c19547a8f4d85c163ce07960` übernommen; Handoff-Gate vollständig grün.
- Bottom-Tab-Forecastnavigation scrollt bei Prognosemodulen auf die unmittelbar zugehörige Horizontleiste statt den darunterliegenden Modulcontainer, sodass die Leiste nicht oberhalb des Viewports verschwindet.
- Mobiler/Querformat-Abstand und Scroll-Margin berücksichtigen Safe Areas; keine Sticky-/Fixed-Navigation eingeführt.
- Neue Regression `scripts/test-modern-forecast-horizon-viewport.mjs`; vorhandener MID-18.2.7-Responsive-Test und Produktionsbuild grün.
- Reale Sichtprüfung 360×800 Light bestätigt; weitere Zielgrößen sind zusätzlich regressionsgeschützt, die Replit-Browserautomation war dort nicht zuverlässig genug für eine behauptete Sichtabnahme.

## MID v0.9.85.98 · 2026-09-24 · MID 18.2.10 · 90‑Minuten-Skybar mit Nachtkennzeichnung

- ForecastCockpit.ShortTermRibbon leitet now90StartEpoch/now90EndEpoch aus den realen 15‑Minuten-Intervallen ab und nutzt solarTimelineWindow gemeinsam mit Aktuell/24 h.
- now90NightBands werden auf die 120×16-Skybar-Geometrie projiziert und vor SkyBarSegmentsSvg/SkyBarHourCellsSvg gerendert; MID-Nachtfarbe und 14/86-%-Fade entsprechen Aktuell.
- Neue Regression scripts/test-mid-18-2-10-now90-night-098598.mjs schützt Solarquelle, Layer-Reihenfolge, Fade, Farbe und Baseline-Vertrag.

## MID v0.9.85.98 · 2026-09-24 · MID 18.2.10 · 90‑Minuten-Skybar-Nachtkennzeichnung

- 90‑Minuten-Skybar „Heute / Ab jetzt“ nutzt dieselbe zentrale Solar-Geometrie wie „Aktuell“ und das 24‑h‑Profil.
- Nachtbereiche werden aus den realen 15‑Minuten-Intervallen auf die Skybar-Geometrie projiziert und hinter Wettersegmenten bzw. Stundenquadraten gerendert.
- MID-Nachtfarbe und weiche 14/86-%-Fade-Geometrie entsprechen „Aktuell“; Niederschlag, Bewölkung und Sonne behalten ihre bestehende Fachlogik.
- Regression: `scripts/test-mid-18-2-10-now90-night-098598.mjs`.

## MID v0.9.85.97 · 2026-09-24 · MID 18.2.10 · Replit-Audit: Cache, Fokus und lokale Zeitbasis

- Forecast-Core-Cachevertrag Frontend v4 und Worker-Edge v3 dimensionieren Koordinaten, gerundete Höhe und effektive IANA-Zeitzone; unsichere Legacy-Einträge werden nicht migriert.
- Forecast-Fusion-Localcache v10 trennt Höhenstände; Lead-Time-Reconciliation und Tagesfusion nutzen reale lokale Stunden-Epochen.
- forecastPeriods.addForecastDays verwendet reine gregorianische Kalenderarithmetik ohne UTC-Date-Mutation; SevenDayForecastSummary nutzt diesen Vertrag für die Folgenacht.
- AppPortalPopover stellt den gemeinsamen verschachtelbaren Fokusstack bereit; Mehr-Drawer, Event-Center, Impressum und Einstellungen sind angeschlossen.
- Neue Regression test-mid-18-2-10-replit-audit-098597 schützt Cache-Dimensionen, Fokusvertrag, DST-/Datumsgrenzen und Release-Version.

## MID v0.9.85.97 · 2026-09-24 · MID 18.2.10 · Replit-Audit-Fixes

- Forecast-Core-Cache Frontend v4 und Worker-Edge v3 trennen Koordinaten, Höhe und effektive Ortszeitzone; unsichere Legacy-Caches werden nicht mehr als frischer Stand migriert.
- Direktabruf und Worker-Pfad reichen Höhe und Zeitzone konsistent an Open-Meteo weiter; der explizite Worker-Request-Key enthält dieselben Dimensionen.
- Forecast-Fusion-Cache v10 trennt Höhenstände; Tages-Lead-Time basiert auf realen lokalen Stunden-Epochen statt auf festem 12:00Z.
- Gemeinsamer Fokusstack für Dialoge/Popover/Sheets mit Initialfokus, Tab-/Shift-Tab-Fang, Escape nur auf oberster Ebene und Fokus-Rückgabe; Mehr, Event-Center, Impressum und Einstellungen angeschlossen.
- Zivile Kalenderarithmetik für Folgenächte arbeitet ohne UTC-Date-Mutation und ist für CET/CEST, Datums-/Jahresgrenzen sowie weit entfernte IANA-Zeitzonen regressionsgeschützt.
- Neue Regression: `scripts/test-mid-18-2-10-replit-audit-098597.mjs`.

## MID v0.9.85.96 · 2026-09-23 · MID 18.2.9 · METAR-Beobachtung und kompakte 14-Tage-Ansicht

- METAR-Current-Auswertung endet vor Trend-/Remark-Gruppen wie TEMPO, BECMG, NOSIG, INTER, PROB30/40, FM-Zeitgruppen und RMK.
- Der reproduzierende EDDG-Fall `... Q1020 TEMPO SHRA BKN025TCU` kann Current Weather nicht mehr fälschlich auf Regenschauer/Trendbewölkung setzen.
- 14 Tage: Default je Tag nur Wetterkopf, Tmin/Tmax, eine Skybar, Niederschlag, Wind/Böen und Konfidenz; Sekundärwerte ausschließlich im ausgewählten Inline-Detail.
- Doppelte 24-h-Detail-Skybar sowie separate Defaultblöcke für Sonnenscheindauer, Temperaturabweichung und Regime wurden entfernt.
- Replit vor Designänderung auf mid-stable v0.9.85.95 synchronisiert; Veröffentlichung weiterhin ausschließlich über den kanonischen GitHub-Releaseweg.
- Regressionen: `test-metar-trend-observation-boundary-098596.mjs` plus aktualisierter `test-fourteen-day-replit-fluid-grid-098593.mjs`.

## MID v0.9.85.95 · 2026-09-23 · MID 18.2.9 · Gewitter-, RUC-, Skybar- und Performance-Härtung

- J.1: signalScore-only-Vertrag für Detail-/Rapid-Gewitterdiagnose; Legacy-percent-Pfade aus UI und Spezialmodulen entfernt.
- J.2: MU-CAPE/CIN in nativen stündlichen Specialist-Pfad verschoben, Valid-Time-Grenze 35 min eingeführt; VIS/CEILING feldspezifisch als native 15-min-Zustände gekennzeichnet.
- J.3: Skybar trennt direkte Sonnenscheindauer von Wolkenkomplement; alter Komplement-Vertrag und Wissenschaftstest aktualisiert.
- J.4: WeatherNext 2 mit nativeTemporalHours=6/interpolatedHourly markiert, aus stündlichen Warn-/Event-Ensembles ausgeschlossen und in Tagesgewichtung konservativ berücksichtigt.
- J.5: Feature-Chunk-Budgets, Aggregate-Source-of-Truth, Entfernung von weather.tsfrag und dokumentierter Dependency-Review ohne partielle Lockfile-Migration.

## MID v0.9.85.95 · 2026-09-23 · MID 18.2.8 · J.1–J.5 Härtung

- J.1: signalScore-only-Vertrag für Detail-/Rapid-Gewitterdiagnose; Legacy-percent-Pfade aus UI und Spezialmodulen entfernt.
- J.2: MU-CAPE/CIN in nativen stündlichen Specialist-Pfad verschoben, Valid-Time-Grenze 35 min eingeführt; VIS/CEILING feldspezifisch als native 15-min-Zustände gekennzeichnet.
- J.3: Skybar trennt direkte Sonnenscheindauer vom Wolkenkomplement; Wissenschaftsregression entsprechend aktualisiert.
- J.4: WeatherNext 2 mit nativeTemporalHours=6/interpolatedHourly markiert, aus stündlichen Warn-/Event-Ensembles ausgeschlossen und in Tagesgewichtung konservativ berücksichtigt.
- J.5: Feature-Chunk-Budgets, Aggregate-Source-of-Truth, Entfernung von weather.tsfrag und dokumentierter Dependency-Review ohne partielle Lockfile-Migration.

## MID v0.9.85.89 · 2026-09-22 · Arbeitspaket H · Responsive Gesamtabnahme und 7-Tage-Korrektur

- Replit-Abnahme: 7-Tage-Fix sowie H.1/H.2a/H.2b/H.2c umgesetzt; H.1 und H.2c jeweils mit vollständiger Light/Dark-Viewportmatrix grün, Typecheck/Produktionsbuild/Regressionen ohne Befund.
- Produktive Übernahme erfolgt bewusst als Mapping auf ForecastCockpit, MeteogramPanel und WaterSportsPanel statt durch Kopieren des Mockup-Sandbox-Codes.
- Neue finale UI-Schicht midC18WorkPackageH.css erzwingt die vertikale 7-Tage-Tagesliste unabhängig vom früheren Orientierungsvertrag, ordnet die aktive Detailfläche hinter allen sieben Zeilen an und schützt H.2c-Overflow-/Touchverträge.
- Regression test-mid-18-2-6-h-responsive-handoff-098589.mjs schützt die produktiven 7-Tage-, Meteogramm- und Tide-Verträge; meteorologische Daten-, Warn-, Schwellen-, Modellfusions- und Skybar-Fachlogik bleiben unverändert.

## MID v0.9.85.88 · 2026-09-22 · Arbeitspaket G · Ensemble, Klima und Widgets

- Replit-Abnahme vollständig grün: Typecheck, Produktionsbuild, fokussierte Regressionen sowie Light/Dark auf 360×800, 390×844, 430×932, 844×390, 768×1024, 1024×768 und 1440×900.
- Produktintegration verwendet die bestehenden EnsemblePanel-, ClimatePanel- und AppleWidgetSettings-/Export-Verträge; Datenquellen, Schwellen und Berechnungen wurden nicht geändert.
- Neue finale UI-Schicht midC18WorkPackageG.css schützt Umbruch, Tooltipbreite, Touchziele und Overflow; Regression test-mid-18-2-5-g-ensemble-climate-widgets-098588.mjs sichert die Verträge.

## MID v0.9.85.87 · 2026-09-22 · 14-Tage-Zeilen responsiv entzerrt

- Replit-Abnahme: Light/Dark auf 360×800, 390×844, 430×932, 844×390, 768×1024, 1024×768 und 1440×900 sowie längere mobile Detailansichten grün.
- Mobiler 14-Tage-Header nutzt flexiblen Textbereich plus getrennte Konfidenzspalte mit mindestens 132 px; verschachtelte Elemente erhalten min-width:0 und wesentliche Texte keinen Truncate-Vertrag.
- Neuer Regressionstest schützt ForecastRow-Struktur, Konfidenzpille, Umbruch und Overflow-Vertrag.
- Der v0.9.85.86-Heute-/24-h-Viewport-Regressionsvertrag ist vorwärtskompatibel auf 0.9.85.86 oder neuer fortgeschrieben; seine fachlichen Viewport-Assertions bleiben unverändert.

## MID v0.9.85.86 · 2026-09-22 · Heute-/24-h-Viewport-Fix

- Replit-Abnahme für Smartphone, Tablet und Desktop in Light/Dark vollständig grün.
- Künstliche 600/640-px-Mindestbreiten des 24-h-Profils entfernt; der Profiltrack bleibt durchgehend stündlich.
- Außencontainer der Heute-Arbeitsfläche gegen horizontalen Overflow abgesichert; der bewusste 90-Minuten-Innenscroll bleibt lokal begrenzt.
- Untere Profilachse erhält sicheren Rendering- und Padding-Raum; meteorologische Fachlogik und Daten bleiben unverändert.
- Neue Regression test-mid-18-2-5-today-viewport-098586 schützt den Responsive-Vertrag.

## MID v0.9.85.85 · 2026-09-22 · MID 18.2.5 · gesammelte Current-/24-h-/7-/14-Tage-Korrekturen

- Beide Replit-Einschübe gemeinsam abgenommen: Typecheck, Produktionsbuild und fokussierte Regressionen grün.
- Responsive Abnahme für Light/Dark auf Smartphone, Tablet und Desktop inklusive Hoch-/Querformat ohne offene Restpunkte.
- Produktive Übernahme schützt Current-Windrichtungspfeil, getrennten +12-h-Header, ausschließlich stündliches 24-h-Profil, aktive 7-/14-Tabs, kollisionsfreie 7-Tage-Zeilen, lesbare Konfidenz-Pillen und ganzzahlige Haupt-Sonnenstunden.
- Neue Regression scripts/test-mid-18-2-5-ui-fixes-098585.mjs und nach Arbeitspaket F geladener Designlayer src/midC18ResponsiveCorrections.css.

## MID v0.9.85.84 · 2026-09-22 · Arbeitspaket F · Map-first Kartenarbeitsraum

- Replit-F-Abnahme einschließlich Transparenz-Follow-up vollständig grün.
- Neuer Designlayer `src/midC18MapFirstWorkspace.css`, geladen nach Arbeitspaket E.
- Produktive Fachverträge verbleiben in `RadarPanel.tsx`, `WeatherMapsPanel.tsx` und `SynopticPanel.tsx`; keine Änderung der meteorologischen Datenlogik.
- Neue Regression `scripts/test-mid-18-2-5-f-map-first-098584.mjs` schützt Timeline, Playback, Jetzt, Layer-Deckkraft, Synoptik und Responsive-Komposition.
- Light/Dark-Abnahme: 360×800, 390×844, 430×932, 834×1112, 1112×834 und 1440×900.

## MID v0.9.85.83 · 2026-09-22 · Arbeitspaket E

- ForecastCockpit: gemeinsame MidForecastRow-Familie für 7-/14-Tage.
- 7 Tage: selectedDate ist alleiniger Inline-Detailzustand; unabhängiges expandedDate entfernt.
- 14 Tage: bisherige Fokuskarte direkt unter die aktive Tageszeile verschoben; kompakte Skybar und Tmin/Tmax-Faden aus bestehenden Daten ergänzt.
- Neuer zuletzt geladener Designlayer für Desktop, Tablet hoch/quer und Smartphone.
- Neuer Regressionstest schützt gemeinsame Row-Struktur, genau eine Inline-Erweiterung, vorhandene Datenquellen und Responsive-Vertrag.
- Replit-Vorprüfung: Typecheck/Produktionsbuild und Light/Dark-Viewportmatrix grün; kanonischer GitHub-Gate bleibt maßgeblich.

# MID v0.9.85.39

## MID-C9 · Mobile Layoutkorrektur nach Screenshots

- Aktuell: vier Kernparameter tatsächlich als 2×2-Raster; alte übergreifende Zellbelegungen zurückgesetzt. Wetterkopf, Quellenzeile und Niederschlagsinformation kompakter; doppelte Freifläche vor dem Footer reduziert.
- Kurzfrist: alle Zeitpunkte bleiben in genau einer horizontal scrollbareren Zeile. Die feste Sechs-Spalten-Begrenzung entfällt, auch der siebte Zeitpunkt bleibt oben.
- Favoriten: einzeilige Anordnung mit klarer Auswahl, separater Verwaltung und einmaliger Standard-Kennzeichnung; keine überlagerten Grid-Bereiche oder doppelte Abkürzung.
- Aktiver Kurzfrist-Schalter mit lesbarem Textkontrast. Wetterwerte, Quellen und Bedienfunktionen bleiben erhalten.

# MID v0.9.85.38

## MID-C9 · Einheitlicheres Design und ruhigere Bildsteuerung

- Die 90-Minuten-Vorschau bildet eine durchgehende Zeitleiste mit klar hervorgehobenem Zeitpunkt.
- Auf Tablets passen Seitenleiste und Inhaltsabstand zusammen; auf großen Bildschirmen sind die Navigationsziele wieder beschriftet. Lange Ortsnamen bleiben lesbar.
- „Mehr“ erhält übersichtliche Einstellungszeilen und einen beim Scrollen erreichbaren Kopf. Flächen und Abstände sind ruhiger und einheitlicher.
- Das DWD-Originalbild lässt sich in feineren Schritten von 50 bis 500 Prozent zoomen. Der betrachtete Ausschnitt bleibt beim Zoomen erhalten; „Standort“ und „100 %“ führen gezielt zurück.
- Verzögerte Zentrierungssprünge entfallen. Die eingebettete Originallegende wird nicht mehr durch allgemeine Bildgrößenregeln verkleinert.
- Wetterwerte, Warnschwellen, Parameterfarben und die bisherige geografische Bildkalibrierung bleiben unverändert.

# MID Build-Changelog · v0.9.85.37

## Redesign-Stufe C17 · DWD-Ortsausschnitt wieder exakt lokalisiert

- Der reale Mobil-Sichtvergleich zeigte, dass „Wolken + Niederschlagsart“ trotz unveränderter DWD-Georeferenzierung nicht in jedem Öffnungs-/Resize-Zyklus sichtbar auf dem gewählten Ort stehen blieb. Ursache war die Darstellungsfolge: der Bildcanvas konnte nach dem ersten Zentriervorgang noch seine Größe ändern beziehungsweise animieren.
- DwdPrecipitationTypeRadar zentriert jetzt mit der tatsächlich gerenderten Canvas- und Viewportgröße. Ein zusätzlicher ResizeObserver überwacht sowohl Viewport als auch Canvas und zieht den gewählten Standort nach jeder relevanten Größenänderung wieder exakt in die Mitte.
- Bildladen löst nach dem Layout zusätzlich eine Standortzentrierung aus. Die Wiederholungen liegen bei unmittelbarem Layout, zwei Animation Frames sowie 80/180/360 ms, damit iOS-/PWA-Layoutwechsel und aufklappende Bereiche nicht mehr in einem halbverschobenen Zustand enden.
- Der Standortmarker ist nun ein konsistentes MID/Lucide-MapPin mit zusätzlichem 6-px-Ankerpunkt exakt auf dem georeferenzierten Originalpixel. Der bisherige Emoji-Pin entfällt.
- src/midC17DwdLocationFix.css entfernt die Breitenanimation des Originalbild-Canvas, schützt Auto-Scroll-Zentrierung und reduziert die eingebettete Originallegende mobil leicht, ohne DWD-Inhalt oder Pixelanalyse zu verändern.
- scripts/test-c17-dwd-location-centering-098537.mjs schützt die etablierte Kalibrierung einschließlich des realen Elsig-Sichtvergleichs (50,67° N / 6,76° E → normierter Originalbildpunkt 0,33102793 / 0,46836195) und prüft exakte Zentrierbarkeit auf 320/390/430/768 px Viewports.
- Keine Änderung an DWD-Quelle, Originalbild, Niederschlagsartenklassifikation, Pixelanalyse, Radar-/Satellitenzeit, Nowcast-/RUC-Logik oder meteorologischen Schwellen.

# MID Build-Changelog · v0.9.85.36

## Redesign-Stufe C16 · Heute-Proportionen nach realem iPhone-Sichtvergleich

- Der Sichtvergleich mit v0.9.85.35 zeigte, dass das 24-h-Wetterprofil auf schmalen Viewports die volle Desktop-Y-Geometrie von 632 Einheiten beibehielt und dadurch gegenüber der verfügbaren Breite sichtbar überdehnt wirkte.
- `ForecastCockpit` skaliert die komplette Y-Geometrie des 24-h-Profils jetzt gemeinsam und konsistent: Smartphone bis 560 px auf 72 %, mittlere Viewports bis 860 px auf 86 %, Desktop unverändert auf 100 %. Zeitachse, Solarereignisse, Wetterpiktogramme, Wolken-, Temperatur-, Niederschlags-, Wind-, Druck- und Hazardspuren folgen derselben Skalierung.
- `src/midC16TodayProfileFix.css` schützt Textfluss und Containerbreiten. Die Kurzfrist-Zusammenfassung darf umbrechen, die 90-Minuten-Kopfzeile wird auf sehr schmalen Geräten von redundantem Zusatztext befreit.
- Der DWD-Disclosure verwendet nun einen expliziten Button statt des nativen `details`-Zustands. Dadurch kann eine vom Browser wiederhergestellte `open`-Eigenschaft das große DWD-Originalbild nach Rückkehr oder Reload nicht ungefragt erneut öffnen. Das Bild wird weiterhin erst nach Nutzeraktion gerendert. Zusätzlich wurde der nicht definierte helle `--card`-Fallback entfernt; die Disclosure-Fläche verwendet jetzt die aktiven MID-Themeflächen `--surface`/`--s2`.
- Wetterdaten, DWD-Originalprodukt, Pixelanalyse, Zoom, Nowcast-/RUC-Fusion, Warnschwellen, Parameterfarben und Zeitsemantik bleiben unverändert.
- `scripts/test-c16-today-profile-density-098536.mjs` schützt die responsive Profilgeometrie, den Textfluss und den explizit geschlossenen DWD-Startzustand.

# MID Build-Changelog · v0.9.85.35

## Redesign-Stufe C15 · Heute-Dichte und progressive DWD-Ansicht

- `DwdPrecipitationTypeDisclosure` hält das amtliche DWD-Originalprodukt vollständig verfügbar, rendert die große Bildfläche in „Heute“ und Kurzfrist aber erst nach bewusster Öffnung. Originalbild, Radar-/Satellitenzeit, Pixelanalyse und Zoom bleiben unverändert erhalten.
- `ForecastCockpit` und `ShortTermForecast` verwenden denselben Disclosure-Vertrag, damit das DWD-Bild nicht mehr mehrfach als dauerhaft dominante Fläche erscheint.
- `src/midC15TodayDensity.css` wird nach C14 geladen und verdichtet das mobile 24-h-Wetterprofil. Abgeleitete Signale werden auf schmalen Viewports als horizontale, touchfreundliche Leiste geführt; Auflösungswahl, Legende und Info bleiben erhalten.
- Die Profil- und Hilfeflächen sind weiterhin an ihren eigenen Viewport gebunden. Die meteorologischen Spuren, Warnschwellen, Parameterfarben, Quellprovenienz und Zeitsemantik werden nicht verändert.
- `scripts/test-c15-today-density-098535.mjs` schützt die progressive DWD-Ansicht, die C15-Kaskadenposition und die mobile Profil-Dichte. Der bestehende C11-Vertrag wurde ausschließlich auf den gemeinsamen Disclosure-Namen fortgeschrieben.

# MID Build-Changelog · v0.9.85.34

## Redesign-Stufe C14 · Karten als Arbeitsraum und reale Viewport-Korrekturen

- `src/midC14MapWorkspace.css` vereinheitlicht den Kartenbereich als Map-first-Arbeitsraum. Komposit und DWD-Wetterkarten verwenden denselben Dichtevertrag für Smartphone, Querformat, Tablet und Desktop.
- Der bestehende Komposit-Fokus bleibt fachlich unverändert: Radar, Satellit, Nowcast und Modell/Synoptik teilen weiterhin die bestätigte Produktzeitachse. Überschrift, Moduswahl und Zeitleiste werden visuell deutlich kleiner, die Karte erhält den größten Viewport-Anteil.
- `WeatherMapsPanel` entfernt die dauerhaft doppelte Zeitschritt-Auswahl. Direkt sichtbar bleiben nur Modell und Kartenprodukt; die Karte trägt Produkt, Gültigkeit und Lead Time kompakt als Overlay.
- Druckfläche/Höhe, Kartenbasis, Deckkraft und Reload liegen nun in `Darstellung & Ebenen`; Quelle, INIT und Gültigkeit liegen in `Quelle & Lauf`. Beide Bereiche sind standardmäßig eingeklappt und bleiben vollständig zugänglich.
- Die gemeinsame Kartenzeitleiste behält Zurück/Play/Vor/Range und ergänzt einen `Jetzt`-Sprung zum fachlich bevorzugten verfügbaren Termin.
- Der Screenshot-Abgleich zeigte eine zentrale Kaskadenursache: `v078` wurde nach den Redesign-Dateien geladen und konnte C7–C13 auf realen Smartphones teilweise wieder überschreiben. `src/main.tsx` lädt den Legacy-Layer nun vor sämtlichen Redesign-Stufen; C14 bleibt als letzte visuelle Schicht maßgeblich.
- `src/midC14ViewportFixes.css` verdichtet Kopf, Suche, Favoriten, Orts-/Warnkontext und aktuelle Kernwerte. Die primäre Smartphone-Ansicht zeigt vier Kernparameter; Sichtweite bleibt in den Zusatzdetails erreichbar.
- Das Impressum erhält einen strikt viewportgebundenen Dialog mit dauerhaft zugänglichem, sticky Schließen-Kopf und intern scrollendem Inhalt. Hoch- und Querformat verwenden Safe-Areas und `100dvh`.
- DWD-Originalbildzoom und breite Diagramme dürfen ihre äußeren Container nicht mehr verbreitern. Vergrößerung und horizontales Scrollen bleiben auf den jeweiligen Bild-/Diagrammviewport beschränkt; die App selbst wird horizontal geklemmt.
- `CompositeTimelineContract.phaseSources` bereitet die gemeinsame Kartenzeitachse auf einen späteren transparenten Übergang von Satellitenbeobachtungen zu modellbasierten Pseudo-Satellitenbildern vor. Jede Phase kann eine eigene Quelle tragen; weiterhin werden ausschließlich bestätigte Produktzeitpunkte verwendet und keine Zwischenbilder erfunden.
- Datenquellen, DWD-WMS/Raster, Radar-/Satelliten-/Nowcastlogik, Modellkonturen, Warnregeln, Farbcodierungen und Zeitsemantik wurden nicht geändert.
- `scripts/test-c14-map-workspace-098534.mjs` schützt Map-first-Hierarchie, eine gemeinsame Zeitleiste, einklappbare Sekundärsteuerung und Responsive-Verträge. `scripts/test-c14-viewport-fixes-098534.mjs` schützt Kaskadenreihenfolge, Portrait-Impressum, Zoom-Containment, Smartphone-Dichte und den künftigen Quellenwechsel Satellit → Pseudo-Satellit.

## Redesign-Stufe C13 · mobile Dichte und Aktuell

- `src/midC13MobileDensity.css` wird nach C12 geladen und korrigiert die im realen Smartphonebild noch zu große, kachelartige Aktuell-Darstellung.
- Der Orts-/Warnkontext erhält verbindlich die Reihenfolge vor `Aktuell`; die alte CSS-Sortierung darf den Ort nicht mehr ans Abschnittsende verschieben.
- Der bestehende `hidden`-Vertrag der Zusatzwerte wird auf Autorenebene geschützt. `mehr/weniger` blendet die Sektion damit tatsächlich ein bzw. aus.
- Geöffnete Zusatzwerte werden als eine zusammenhängende, ruhige Detailfläche mit Zeilentrennung dargestellt; UVI-/AQI-Skalen und Sonne/Mond bleiben erhalten, ohne wieder eine gleichrangige Kachelmatrix zu bilden.
- Auf Smartphonebreiten scrollt der große Kopf mit der Seite statt den knappen Viewport dauerhaft zu belegen. Logo, Aktionsflächen, Suche, Favoriten, Ortskopf, Atmosphärenkarte, Radar-Nowcast und Bottom-Bar erhalten reduzierte Höhen und Schriftgrößen mit Safe-Area-Schutz.
- Wetterdaten, Nowcast-/RUC-Logik, Warnschwellen, Piktogramme, Parameterfarben, Quellenbewertung und Zeitsemantik bleiben fachlich unverändert.
- `scripts/test-c13-mobile-density-098533.mjs` schützt Reihenfolge, echte Klappung, De-Kachelung, mobile Dichte und die wichtigsten Breakpoint-/Safe-Area-Verträge.

## Redesign-Stufe C12 · Vorhersage

- `src/midC12ForecastRedesign.css` wird nach C11 geladen und setzt die verbindliche visuelle Hierarchie der Vorhersage um.
- 7 Tage: Verlaufsgrafik bleibt Primärvisualisierung; Tageswerte bilden ein zusammenhängendes Band; die stündliche Detailansicht wird in denselben Arbeitsraum integriert.
- 14 Tage: Ensemble-/Konsistenzinformationen bleiben vollständig erhalten; Tagesdarstellung wird als fortlaufende Spalten organisiert; der gewählte Tag erhält eine integrierte Detailtiefe statt einer zweiten gleichgewichteten Karte.
- Responsive Verträge schützen Smartphone Hoch-/Querformat, Tablet, Desktop, Safe-Areas, horizontale Prognosebereiche und reduzierte Bewegung.
- Keine Änderung an Wetterdaten, Nowcast-/RUC-Logik, Warnschwellen, Piktogrammlogik, Parameterfarben oder Zeitsemantik.
- `scripts/test-c12-forecast-redesign-098532.mjs` schützt Struktur, Auswahlzustände, Responsive-Verträge und den ausgelieferten, nichttechnischen App-Changelog.

## Veröffentlichung

Verbindlicher Pfad: **Source-PR-Gate → Auto-Merge → Release-ZIP → Installer → Stable-Promotion**. Der Stand darf erst nach grünem Gate und erfolgreicher Stable-Promotion als veröffentlicht gelten.

- Renderprüfung von PR #442 um native Fill-Style-Sichtbarkeit (`layout.visibility`, numerisches `fill-opacity`) ergänzt. Der positive MapLibre-Query allein konnte bei unsichtbarem Fill eine falsche Gesundmeldung auslösen. Zusätzliche Vitest- und TSX-MapLibre-Mockfälle für `none`/`0`; unveränderte Feature-, GeoJSON-, Modell- und Source-PR-Gates. Sichtbare WebGL-Pixel und tatsächlicher Browser-/Recovery-Check weiterhin offene Release-Blocker.
