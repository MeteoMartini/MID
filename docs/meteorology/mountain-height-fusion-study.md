# Bergwetter – höhenbezogene Fusionsstudie (Draft, nicht aktiviert)

Basis: MID v2026.12.27.4, `d15016ebf39ff2409c912d689b2488e4c6f62213`, Tree `bb133da82f2f5b3ae04be9771732b89930831843`. Fachclaim [#509](https://github.com/MeteoMartini/MID/issues/509#issuecomment-8119003348); temporäre Nutzerübernahme der ruhenden Alpenarbeit. #1472-Donor `c50b97cf4f5e3fe09bb0940f44d9c5f645b17fa3`, Tree `ee479c2f896b37c9a4c16845bb034bfbd4cbffb0` bleibt unverändert. Keine Target-, Publisher- oder neue Quellenautorität.

## Stufe und Ziel

Bergwetter besitzt bisher eine Best-Match-Höhenbasis und höchstens eine länderbasierte Regionalergänzung. Das ist keine unabhängige Modellfusion. Dieses Paket korrigiert zunächst die tatsächliche Beitragszulassung und -anzeige und liefert in `scripts/lib/mountainHeightConsensusStudy.mjs` einen ausführbaren **Offline-Vergleichskandidaten**, ohne neue produktive Requests oder Gewichte. Der Kandidat liefert bei weniger als zwei unabhängigen Gruppen kein Ergebnis. Best Match ist eine Vergleichsgrundlage und bleibt Fallback, nicht eine unabhängige Stimme. Keine künstliche Höhenmonotonie; jeder Tal-, Mittel- und Gipfelpunkt wird separat gerechnet. Gleiche Modellfamilie erhält nur eine Stimme. Das bestehende MID-Familienmodell wird wiederverwendet.

Die Ausgangsvariante gewichtet die unabhängigen Gruppen gleich; Auflösung dient nur zur Wahl eines Vertreters innerhalb derselben Gruppe und ist kein hinreichender Gütenachweis. Temperatur und Taupunkt gemeinsam; RH als begrenzte Magnus-Diagnostik (über Wasser, ohne künstliche Extrapolation), kein Feuchtkugelwert ohne Druck. Windgeschwindigkeit als mittlere skalare Geschwindigkeit, Richtung aus geschwindigkeitsgewichteten Kreisvektoren, keine Richtung bei geringer Übereinstimmung. Der maximale Einzelmodell-Böenwert bleibt ausdrücklich als Szenarioobergrenze der verwendeten deterministischen Vorhersagen erhalten (kein Quantil, keine amtliche Warnung und kein physikalisches Maximum). Weder Schnee, Phase, Niederschlagswahrscheinlichkeit, Gewitter, Föhn noch Windextreme werden aus einem Mittelwert als neue operative Prognose aktiviert.

## Kandidaten / Zulassung

| Quelle | Rolle |
|---|---|
| GeoSphere C-LAEF AlpeAdria | natives 1-km-Raster, Kontrolllauf sowie Ensemble; alle 3 h, 60 h. #1472 bleibt Modellzulassungs-HOLD. Kontrolllauf und daraus abgeleitete Quantile nicht als getrennte unabhängige Stimmen. |
| ICON-CH1 / CH2 | gemeinsame MeteoSwiss-Familie; kürzere/feinere und längere Variante, nur belegte tatsächliche Adapterhorizonte. Native Produkte nicht mit einem API-Alias gleichsetzen. |
| ICON-D2 / ICON-EU | gemeinsame DWD-Gruppe; tatsächliche Domäne pro Punkt, keine Staatsgrenze als Stellvertreter. |
| ICON-2I / AROME HD | regionale Kandidaten; Modellfamilien/Abhängigkeiten und reale Abdeckung pro Höhenpunkt anhand der aktuellen MID-Quellenverträge und Originalantworten bestätigen. |
| ECMWF und andere bereits zugelassene großräumige Quellen | längerfristiger Hintergrund; nur eigenständige, zeitlich passende Modellläufe. |
| Best Match | Kontrolle/Fallback; keine zusätzliche Stimme. |

Das native Auflösungsraster ist nicht die tatsächliche Punktvorhersagegüte. Gitterorographie, Gitterzelle, Höheninterpolation, Exposition und Modellabhängigkeit sind separat zu prüfen. Das Studienmodul hat keine eigene aktive Modellregistry und nimmt eine aus Originalbelegen geprüfte Modellplantabelle als Eingabe. Eingabe: `{plans,rows,point,issuedAt,validAt}`; jede Zeile besitzt exakte Modell-ID, Laufzeit, belegten Verfügbarkeitszeitpunkt, Gültigkeit (UTC), Zielkoordinaten und Zielhöhe, Einheiten, Werte und SHA256-Referenz des Originals. SHA256-Strings allein beweisen weder Domäne noch Originalität, die Belege sind unabhängig rückzulesen. Ein bestehender API-Stundenverlauf, der Läufe zusammenfügt, ist kein Beleg für einzelne Modellinitialisierungen.

## Präregistrierter Vergleich vor Aktivierung

1. Originalquellen: pro Kandidat tatsächlichen Run (Initialisierung und Verfügbarkeit vor dem Prognoseausgabezeitpunkt), Rasterzentrum/-orographie, Domain, Requested Point/Höhenkorrektur, Feld-/Einheiten- und Akkumulationssemantik, Endhorizont, fehlende Werte und Kosten-/Nutzungsbudget archivieren. Open-Meteos Single-Runs-Endpunkt kann exakt angegebene Initialisierungen aus dem Archiv liefern; aktuelle, zusammengefügte Reihen dürfen nicht rückwirkend als Einzelruns ausgegeben werden. Für reale Best-Match-Kontrolle historische **zum damaligen Ausgabezeitpunkt** gespeicherte Basis, nicht heutige Rekonstruktion aus Beobachtungen. Keine neue Kostenfreigabe voraussetzen.
2. Amtliche unabhängige Stationsbeobachtungen (TAWES/GeoSphere, MeteoSwiss, DWD und weitere qualifizierte Alpenstationen): QC, Instrument-/Messhöhe, Beobachtungsintervall, Standorthöhe, Lage, Exposition und Zeitstempel prüfen. Vorab räumlich/höhenbezogen stratifizieren; Höhe des Vergleichspunkts ist die Stationshöhe. Nicht mit aktuellem Modelloutput oder assimilierter Analyse als Wahrheit trainieren. Keine fehlenden Messwerte auffüllen. Unabhängige Ereignisse aus mehreren Regionen, Höhenklassen sowie Wetterlagen (u.a. Inversion, Föhn/Sturm, Schneefall/Front und ruhige Lage) statt eines einzelnen Ereignisses.
3. Identische Fälle für Best Match, heutige Regionalergänzung, jedes geeignete Einzelmodell und Equal-Family-Kandidat; Lead-Bins 0–12, 12–24, 24–48, 48–72 und >72 h nur soweit tatsächlich verfügbar; gleiche Punkte, Ausgabezeitpunkte und gültige Zeitstempel. Paarzahl und Abdeckung je Verfahren und Stratum separat, auch Fälle ohne Fusion dokumentieren. Gewichtsanpassung ausschließlich auf Trainingsblöcken, unabhängige Zeit-/Stationsblöcke für die Endprüfung sperren. Keine Datenleckage durch die Beobachtung oder später veröffentlichte Läufe.
4. Temperatur/Taupunkt: Bias, MAE, RMSE; Wind: MAE und Bias, Zirkularfehler nur bei ausreichend beobachtetem Wind und bekannter Richtung; Böen: Fehler oberer beobachteter Quantile, Treffer/Fehlalarme/verpasste Ereignisse und Extremwert-Bias bei vorab fachlich festgelegten Schwellen. Mit paarweiser Block-Bootstrap-Auswertung über Wetterereignisse/Stationen Unsicherheit und Abhängigkeit berücksichtigen. Für später echte probabilistische Produkte: CRPS, Abdeckung und Kalibrierung, nicht Rohmodellspannweite als P10/P90 etikettieren. Mindestens stratumbezogene Nichtverschlechterung gegenüber dem qualifizierten Referenzverfahren und nachweisbarer Nutzen, mit vorab definierten praktisch relevanten Grenzen und ausreichend unabhängigen Ereignissen; Einzel-Ausreißer und Schutz für Extremwetter separat prüfen. Stichprobengröße, QC, Abdeckung und Unsicherheit publizieren; bei unzureichender Evidenz HOLD. Keine neuen Modellgewichte aus Claude #1472s einzelnem Winterereignis ableiten.
5. Nur nach dokumentierter fachlicher Annahme der Adapter und Vergleichsdaten den bestehenden Höhen-Consumer auf den vorhandenen gemeinsamen Fusionspfad umstellen (kein paralleler produktiver Registry-/Fetch-/Schedulerpfad). Erst dann passender Provenienzstatus pro Höhe, Parameter und Zeitfenster; fehlende Fusion transparent als Fallback. Gesamte tatsächliche Datenkette, Laufzeit/Request-Budget, Browser-/Geräte-/Releasepflichtgates prüfen; Leit-Integration setzt Target/Ready. Kein eigenständiger Release.

## Quellen

- GeoSphere Austria, operativer C-LAEF AlpeAdria: https://geosphere.at/de/aktuelles/news/geosphere-austria-leistungsstaerkeres-vorhersagesystem-fuer-den-alpen-adria-raum ; nativer Kontrolllauf: https://data.hub.geosphere.at/en/dataset/nwp-v2-1h-1km
- MeteoSwiss, ICON-CH1/CH2 und gemeinsames Assimilationssystem: https://www.meteoswiss.admin.ch/dam/jcr%3Ab6456128-18d3-4c48-ae75-0eefc4591649/User-Consultation-2023-Teil-2.pdf
- Open-Meteo, Archiv einzelner Läufe und Unterschiede zur zeitlich zusammengefügten Historical-Forecast-Reihe: https://open-meteo.com/en/docs/single-runs-api ; https://open-meteo.com/en/docs/historical-forecast-api
- Gneiting et al. (2005), EMOS, Bias-/Spread-Kalibrierung und CRPS: https://doi.org/10.1175/MWR2904.1
- MeteoSwiss-Verifikationskonferenzbeitrag zu Wind in komplexem Gelände (2019): https://meetingorganizer.copernicus.org/EMS2019/EMS2019-516.pdf ; Konferenzabstract, kein unabhängiger MID-Skillnachweis.

## 27.12.2026 – unabhängiger Originaldaten-Canary und D2-Fallbacktransfer

### Tatsächliche Quellen (öffentlich, ohne API-Key)

- Forecast-Archiv: [Open-Meteo Single Runs](https://open-meteo.com/en/docs/single-runs-api), unveränderte Auswahl vor Ergebnissichtung: 18.11. und 10.12.2026, jeweils 00 UTC. Request an `https://single-runs-api.open-meteo.com/v1/forecast` mit `latitude=47.25986,46.86694,47.05417&longitude=11.38425,11.02444,12.9575&elevation=578,1941,3109&models=icon_d2,meteoswiss_icon_ch1,geosphere_claef_austria&hourly=temperature_2m,wind_gusts_10m&wind_speed_unit=ms&timezone=GMT&forecast_hours=48&run=2026-11-18T00:00&cell_selection=nearest` (zweiter Run: `2026-12-10T00:00`). Diese zwei Antworten lieferten 48 Stunden pro Station; CH1 nur bis +33 h. Vergleich ausschließlich auf gemeinsamen gültigen Zeitpunkten. Modellrun über archivierte Abfrage gewählt, tatsächliche historische Verfügbarkeitszeit je Run nicht belegt.
- Beobachtungen: GeoSphere Austria [klima-v2-1h](https://data.hub.geosphere.at/en/dataset/klima-v2-1h), `https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h?parameters=tl,tl_flag,ffx,ffx_flag&station_ids=39,66,213&start=2026-11-18T12:00:00Z&end=2026-11-19T12:00:00Z`; zweiter Zeitraum 10.–11.12. entsprechend. 39 Innsbruck Uni (578 m), 66 Obergurgl (1941 m), 213 Sonnblick (3109 m). Temperatur °C und max. Böe m/s; QC=10, fehlende Werte/Flags ausgeschlossen. Paare nach Stations-ID, Zielhöhe, UTC-Stunde und Einheit: 120 Temperatur, 132 Böe. Alle Werte an verlangter Stationshöhe, API-Gitterpunkt nicht identisch mit Standort; Modellorographie/Exposition und vollständige Intervalldefinition der Böe noch nicht separat auditiert. Keine Stations- oder Punktdaten aus Nutzerinformationen verwendet.
- Live-Tauglichkeitsprobe `geosphere_claef_austria` via öffentliche Forecast-API an zwei Alpenpunkten (1360/2900 m): 56/60 h finite Werte für je 8 angeforderte Felder, 4 Endstunden null, keine künstliche Ergänzung. Teilweise Böe < mittlere Geschwindigkeit in schwachwindigen Stunden; striktes kohärentes Bündel muss diese Fälle verwerfen. Metadaten: letzter Init 27.12. 06 UTC, Verfügbarkeit 10:32:10 UTC, Raster-BBox 43.002–51.498° N / 5.0317–22.5682° E. Laufmetadaten einer zeitlich zusammengesetzten Forecast-Abfrage beweisen nicht den Einzelrun jeder Stunde. Der native 1-km-60-h-C-LAEF bleibt nicht zugelassen.

### Ergebnis: gepaarte absolute Fehler / Bias

Rechenweise: gleiche vollständige Modell-/Stationspaare, nominal gleicher UTC-Gültigkeitszeitpunkt, Leads +12–33 h, MAE = Mittel |Prognose−Messung|, Bias = Mittel Prognose−Messung. Keine Gewichtsanpassung. Arithmetisches Mittel der zwei bzw. drei Lieferfamilien als Vergleich; zusätzlich Sensitivitätsvariante 68% gewichteter Median (erste kumulierte Hälfte) + 32% gewichtetes Mittel, feste aus Donor übernommene Beispielgewichte D2/CH1/C-LAEF 1.77/1.62/1.34. Kein Nachweis der realen operativen MID-Fusionskette. Modelle über IDs, nicht als unabhängig kalibrierte Ensemblemitglieder behandelt; Korrelationsprüfung bleibt offen.

| Parameter | n | D2 | CH1 | C-LAEF | Mittel 2 | Mittel 3 | Mix 2 | Mix 3 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Temperatur MAE °C | 120 | .780 | 1.227 | 1.634 | .866 | .745 | .773 | .703 |
| Temperatur Bias °C | 120 | .175 | -.910 | .593 | -.367 | -.047 | .009 | -.161 |
| Böe MAE m/s | 132 | 2.453 | 2.593 | 4.629 | 2.228 | 2.715 | 2.299 | 2.562 |
| Böe Bias m/s | 132 | -.826 | -.639 | .180 | -.732 | -.428 | -.797 | -.722 |

| Stratum | n T / Böe | T MAE Mix 2 → 3 °C | Böe MAE Mix 2 → 3 m/s |
|---|---:|---:|---:|
| Innsbruck | 32 / 44 | 1.164 → .957 | 1.741 → 1.816 |
| Obergurgl | 44 / 44 | .864 → .817 | 2.121 → 2.526 |
| Sonnblick | 44 / 44 | .397 → .404 | 3.036 → 3.343 |
| 18.11. | 66 / 66 | .898 → .818 | 2.416 → 2.730 |
| 10.12. | 54 / 66 | .619 → .563 | 2.182 → 2.393 |
| +12–23 h | 60 / 72 | .823 → .659 | 2.031 → 2.505 |
| +24–33 h | 60 / 60 | .722 → .747 | 2.622 → 2.629 |

C-LAEF kann thermisch ergänzen, aber ein pauschaler zusätzlicher Beitrag ist fachlich **nicht** bestanden: bei Böen verschlechtert sich jede ausgewiesene Stationsgruppe; Sonnblick-Temperatur und spätere Leads verbessern sich nicht überall. Kein operativer Gewichtsbeschluss. Das sind zwei Ereignisse aus einem Land, kein repräsentativer Test, keine unabhängigen Wetterregime-/Extrem-/Schnee- oder probabilistische Verifikation, keine historische Best-Match-Ausgabe zur selben Zeit, keine vollständigen Laufverfügbarkeits- oder Original-Blob-Digests. Original-API-Antworten wurden direkt gelesen und gepaart, nicht als unveränderliche Wire-Bytes archiviert. Kein Konfidenzintervall aus scheinbar unabhängigen Stunden berechnen. Vollständiges Studienprotokoll bleibt erforderlich.

### Historisches D2-Selectionsexperiment (Donor #1472, durch LC-Review zurückgestellt)

Bestehende Shared-Worker-Modellselektion: Auf einem 0,25°-Raster von 42–59°N, -7–27°E (9.453 Punkte, 7.869 in D2-Registry-BBox) fehlte ICON-D2 an 153 Punkten hinter dem regionalen Cap. Vorziehen vor das Cap verdrängt ICON-2I (144 Punkte) oder CH2 (9). Daher einen deduplizierten D2-Fallback *nach* der Regionalwahl einfügen, nur innerhalb des bereits bestehenden Anwendungsgebiets. Kein eigener Requestpfad, kein neues Modell und keine doppelte Unabhängigkeitsstimme. Raster: 153 Ergänzungen, keine Verdrängung, außerhalb kein D2, maximal 19 Modelle statt 18 unter bestehendem Gesamt-Cap 20. Regional maximal 8 statt 7 in diesem Raster. BBox ist nur bestehende grobe Auswahl, kein Nachweis des exakten Provider-Rasters. Zusätzliche Modellarbeit im bestehenden Batch an den betroffenen Punkten (kein Beleg konstanter Provider-Quota); vor Release Nutzungs-/Latenzbudget am tatsächlichen Adapter belegen. Keine neuen Kosten genehmigt; keine neue geschützte Datenautorität. D2-Änderung wirkt im gemeinsamen Forecast-Worker, nicht automatisch als echte höhenspezifische Bergwetterfusion.

**Evidenzstatus:** ursprüngliche technische Draft-QA plus zwei direkt ausgewertete Original-Archiv-/Stationsfälle; keine allgemeine Modellzulassung, keine bisher aktivierte höhenspezifische Fusion, keine qualifizierte Veröffentlichung.

## 27.12.2026 – unabhängiger zweiter Screening-Zeitraum, Drei-Höhen-Adapter und reproduzierbare Regression

Die **neue** Stichprobe 12.–25.12.2026 (14 UTC-Tage, nicht überlappend mit den obigen zwei Ereignistests) umfasst Innsbruck 578 m, Obergurgl 1941 m und Sonnblick 3109 m. Je Station 336 stündliche Temperatur- und Böenpaare; 1008 je Parameter, 2016 insgesamt. Die GeoSphere-Stationsbeobachtungen sind eine unabhängige Referenz zur Modellprognose, sämtliche QC-Flags = 10. Das sind zeitlich korrelierte Stunden, keine 2016 unabhängigen Ereignisse. Offen: exakte Modellorographie, Exposition, Messhöhen- und Böenintervallvergleich, weitere Länder/Höhen/Wetterlagen sowie echte issue-time-Läufe. Der nominelle Day-1-Offset ist ein 24-h-Lead-Archivproxy; die historischen tatsächlich verfügbaren Best-Match-Ausgaben sind dadurch **nicht** bewiesen.

### Originalquellen & aufbewahrte Stichprobe

- [Open-Meteo Previous Runs](https://open-meteo.com/en/docs/previous-runs-api): `https://previous-runs-api.open-meteo.com/v1/forecast?latitude=47.25986,46.86694,47.05417&longitude=11.38425,11.02444,12.9575&elevation=578,1941,3109&models=best_match,icon_d2,meteoswiss_icon_ch1,geosphere_claef_austria&hourly=temperature_2m_previous_day1,wind_gusts_10m_previous_day1&wind_speed_unit=ms&timezone=GMT&start_date=2026-12-12&end_date=2026-12-25&cell_selection=nearest` (zweiter Abruf mit `models=meteoswiss_icon_ch2,italia_meteo_arpae_icon_2i`). CH1 war über diesen Offset an allen drei Punkten vollständig null, daher **kein** Ersatzwert und nicht in der paarweisen Stichprobe. D2, CH2, ICON-2I, C-LAEF und Best Match waren vollständig. Best Match = ICON-D2 bei jeder der 2016 Einzelpaarungen, nur für genau diese Probe.
- [GeoSphere Austria Stationsdaten klima-v2-1h](https://data.hub.geosphere.at/en/dataset/klima-v2-1h): `https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h?parameters=tl,tl_flag,ffx,ffx_flag&station_ids=39,66,213&start=2026-12-12T00:00:00Z&end=2026-12-25T23:00:00Z`. Original-Zielhöhen 578/1941/3109 m. Modell-Responsekoordinaten höchstens .04° je Koordinate vom Ziel entfernt; gemeinsame Responsekoordinate ist kein Einzelmodell-Gitterpunkt. Datenquellen: GeoSphere Austria, Open-Meteo und die über Open-Meteo genannten Modellanbieter; ausschließlich öffentliche meteorologische Daten.
- Sichtbarer JSON-Text (UTF-8, nicht HTTP-Wirebytes) SHA256: Forecast 1 `e1b2fc814bc00ac8f4038b6dac1c613ff7d0f94b9cd8d090e65733263b7dbde2`, Forecast 2 `bd35e7429a4c65498353c3832d76ed7a4a4120b915aa8d41f52700c037c33d76`, Stationsantwort `d2a2f1d625814f8d16c8b1ef32b4439054688327d34d7c4682bd025e029c3007`. Originalantworten live direkt gelesen, nicht unveränderte Vollantworten archiviert.
- Normalisierte, tatsächlich gepaarte Daten [alpine-day1-20261212-25.csv](evidence/alpine-day1-20261212-25.csv), SHA256 `066d4221953039431f5e1947b46e0efcfaeb6771ceb3522d76f3f12cb3e14642`. Headerlos, Spalten `station_id,valid_utc,parameter,qc,observed,best_match,icon_d2,meteoswiss_icon_ch2,italia_meteo_arpae_icon_2i,geosphere_claef_austria`, tl °C, ffx m/s; Reihenfolge Station 39,66,213, Stunde, tl/ffx; eine Dezimalstelle aus Originaldaten; abschließendes LF pro Zeile. Die drei stationsweisen UTF8-SHA256 wurden vor dem lokalen Transport berechnet und danach exakt rückgeprüft: 39 `fd40b1d8eccd0313f7295bf98e68ab836c4eec8a3848818185c8b4a38e45768b`, 66 `ca06583ce4226eabe9bda10995ee3683142056da0fbd2281d423906629ceb8d6`, 213 `63fd99bdc4003a1705527d47b8d73adbcca42b515990f9a926c4dae9b9813053`. Kein nachträgliches Glätten oder Imputieren.

### Resultate: identische vollständige Paare, ungefitte Kandidaten

| Parameter/Metrik | Best Match/D2 | CH2 | ICON-2I | C-LAEF | Mittel D2/CH2 | Mittel +2I | Mittel +C-LAEF |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temperatur MAE °C | 1.250 | 1.611 | 1.479 | 1.469 | 1.378 | 1.357 | 1.275 |
| Temperatur Bias °C | -.112 | -.100 | .248 | -.436 | -.106 | .012 | -.100 |
| Temperatur RMSE °C | 1.599 | 2.147 | 2.106 | 1.881 | 1.775 | 1.800 | 1.675 |
| Böe MAE m/s | 3.167 | 4.886 | 3.017 | 3.427 | 3.557 | 3.030 | 2.963 |
| Böe Bias m/s | -1.523 | -3.111 | .222 | -1.705 | -2.317 | -1.470 | -1.529 |
| Böe RMSE m/s | 4.190 | 7.652 | 4.304 | 4.785 | 5.083 | 4.271 | 4.154 |

| Station/Zeitraum | Temperatur MAE Best Match → Mittel4 °C | Böe MAE Best Match → Mittel4 m/s |
|---|---:|---:|
| Innsbruck | 1.411 → 1.635 | 2.937 → 2.103 |
| Obergurgl | 1.410 → 1.203 | 2.602 → 2.063 |
| Sonnblick | .929 → .988 | 3.960 → 4.723 |
| 12.–18.12. | 1.278 → 1.353 | 3.157 → 3.010 |
| 19.–25.12. | 1.223 → 1.197 | 3.177 → 2.916 |

CH2 am Sonnblick: Böen-MAE 9.992 m/s, Bias -9.714 m/s. Gesamt-MAE allein verbirgt insbesondere dieses Gipfelrisiko.

| Beobachtete Böe | Anzahl Stunden >= Schwelle | Best Match Treffer / verpasst / Fehlalarm | Mittel4 Treffer / verpasst / Fehlalarm | Maximum der vier Einzelmodelle Treffer / verpasst / Fehlalarm |
|---|---:|---:|---:|---:|
| >=15 m/s | 244 | 207 / 37 / 17 | 171 / 73 / 11 | 229 / 15 / 44 |
| >=20 m/s | 171 | 117 / 54 / 30 | 63 / 108 / 15 | 144 / 27 / 44 |

MAE bei beobachteter Böe >=15 m/s: 4.730 → 5.597 m/s (Mittel4); >=20 m/s: 4.361 → 6.150 m/s. Exploratives Maximum über die vier Modellwerte: 4.430 / 4.396 m/s. Die beiden Schwellen sind Studienscreening, keine amtlichen Warnschwellen. Die erhöhte Trefferquote des Maximums kostet Fehlalarme; keine Wahrscheinlichkeit daraus ableiten. Kein *zentraler* Punktwert aus dem Maximum, kein operativer Extrem-Skillnachweis.

**Erstes Screening nicht bestanden:** alle drei Mittelvarianten verschlechtern einzelne kritische Stationen bzw. Extreme. `evaluateAlpineDay1Pairs` berechnet die Kennzahlen und protokolliert Gründe (aggregierte/Stations-MAE, verpasste Stunden, Extrem-MAE); konservatives Screeninginstrument, nicht statistisch inferenzielle Nichtunterlegenheit, bei fehlenden Extremfällen ebenfalls kein positives Screening. Es liefert stets `operationallyQualified:false`. Kein selektives Nachjustieren der Gewichte auf dieser Stichprobe; erst neue unabhängige Validierung. Die CH2-/D2-/2I-Liefergruppen sind keine nachgewiesen statistisch unabhängigen Mitglieder.

### Tatsächlicher Drei-Höhen-Adapter-Canary

Abruf am 27.12.: `https://api.open-meteo.com/v1/forecast?latitude=46.97,46.945,46.92&longitude=11.0,10.96,10.92&elevation=1360,2100,2900&models=icon_d2,meteoswiss_icon_ch2,italia_meteo_arpae_icon_2i&hourly=temperature_2m,dew_point_2m,relative_humidity_2m,wet_bulb_temperature_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation,rain,showers,snowfall&forecast_hours=48&timezone=GMT&wind_speed_unit=kn&cell_selection=nearest`. Drei getrennte Zielhöhen, 48 h ab 27.12. 12 UTC; D2 46/48, CH2 und ICON-2I 48/48 finite Werte je angefragtem Feld. Null nie als 0. Tatsächlicher sichtbarer Antworttext SHA256 `00f63b137fbed905cacf93590793b11ca66089957a33c505a6ba0f4bf2300dea`; Browsernavigation + Lesen 3548 ms, 33169 Zeichen, kein Produktionslatenz-/Kostenbudgetnachweis.

| Zielhöhe | D2 thermisch / Wind kohärent | CH2 thermisch / Wind kohärent | ICON-2I thermisch / Wind kohärent |
|---|---:|---:|---:|
| 1360 m | 46 / 45 | 48 / 48 | 48 / 48 |
| 2100 m | 40 / 46 | 48 / 48 | 43 / 48 |
| 2900 m | 29 / 46 | 17 / 48 | 34 / 48 |

Strenge Studienprüfung: Td <= Tw <= T, RH 0–100 %, Wind >=0, Böe >= Wind, Richtung 0–360°; kleinere Abweichungen können Rundung/Eis-/Wasserphase oder Modellsemantik sein. Keine künstliche Korrektur oder generelle Verwerfung einer Quelle aufgrund dieser Stichprobe; Ursachen separat qualifizieren. Keine Passaussage über Niederschlagsphase/Schneewasseräquivalent.

`mountainStitchedModelScenarios` verarbeitet tatsächlich vorhandene modell-suffigierte Reihen aus diesem Adapter, validiert Höhe, UTC-Achse, Einheiten, numerische und physikalische Bündel separat. Liefert je Höhe und Stunde nur bei >=2 vollständigen Liefermodellen eine Temperaturspannweite bzw. ein maximales Böenszenario samt Beitrags-IDs; keine Punktmittelung, keine P10/P90, keine Warnung, keine operative Einstufung. Tatsächliche 2-h-Teilmenge: [alpine-live-20261227-subset.json](evidence/alpine-live-20261227-subset.json), SHA256 `5b851c5933aeadc95d52393295823fdee19cc524622cafe25e185c707a37895d`. Reproduzierbar mit bestehendem `node scripts/test-mountain-seven-day-domain-1813.mjs`: inklusive falscher Höhe, UTC-Duplikaten, fehlendem Wert/falscher Einheit, separaten thermischen/Windbündeln, vollständigem 2016-Paar-Screening. Beispiel realer Gipfel 2900 m 13 UTC: keine qualifizierte Temperaturspannweite nach strenger Bündelregel, eigenständige Wind-Szenarioobergrenze 24.7 kn. Kein Hochrechnen aus dem Tal. Der Kandidat hat **keine Live-Integration**: Ausgabe explizit `unbound-stitched-model-scenarios`, `operationallyQualified:false`, kein zusätzlicher produktiver Request.

**Nächste Abnahme:** echte issue-time-Läufe und belastbare mehrregionale Vergleichsdaten, Wärme-/Windregime getrennt, beobachtete Schneehöhe/SWE und Phasenvalidierung, Korrelation und Terrainrepräsentanz, abgestimmte unabhängige Quellen-/Budgetqualifikation. Erst danach operative Auswahl/kalibrierte Fusion; Szenarioanzeige benötigt eigene Abnahme (Quellen/zeitliche Gültigkeit, Verständlichkeit, keine amtliche Warnwirkung). D2-Selektionsfix und korrekte Regionalbeitragsdeklaration dürfen allein nicht als Abschluss der Alpenfusion gelten.

## 27.12.2026 – sichtbarer Höhen-Modellvergleich und räumlich/zeitlich getrennter Kontrollblock

**Produktänderung:** Die bereits geladenen Regionaldaten behalten pro Höhenstufe die tatsächlich zugelassenen UTC-Stunden je Feldbündel und die wirklich übernommenen aktuellen Felder. Der Stunden-Consumer verwendet exakt seine sichtbaren Zeitpunkte, nicht die Union des gesamten Forecasts. In einer kompakten aufklappbaren Quellenzeile erscheinen Abdeckung je Bündel und zwei Böen-Maxima auf identischen, vollständigen Vorstundenintervallen (Best Match und das Regionalmodell). Die höhere alternative Böe geht nicht durch die bisherige regionale Ersetzung verloren; sie ist ausdrücklich kein zentraler Modellwert, kein Quantil und keine Warnung. Fehlende Paare sind nicht 0, eine echte Null bleibt gültig. Best Match kann das Regionalmodell bereits enthalten. Regionalabrufe nur, wenn alle angeforderten Höhenpunkte in der vorhandenen groben Modell-Registry-BBox liegen. Kein Land-/Modellwechsel, kein zusätzlicher Netzabruf/Publisher, keine neue aktive Gewichtung oder Kostenfreigabe. Für Österreich bleibt das retired AROME deaktiviert; C-LAEF/CH2/2I werden nicht durch diese Anzeige neu produktiv aktiviert. Aus technischen Unit-Fällen abgeleitet, gezielt Browser-/Geräteabnahme des tatsächlich dargestellten Vergleichszustands noch offen.

**Getrennter Kontrollblock:** vor Sichtung der Forecast-Antwort festgelegt: 01.–09.12.2026 UTC, neue Stationen Lienz (17901, 661 m), Patscherkofel (14812, 2251 m), Brunnenkogel (17320, 3437 m) gemäß amtlicher [Stationsmetadaten](https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h/metadata). Kandidat T = .8 D2 + .2 ICON-2I, Böe = max(D2, .6 D2 + .4 ICON-2I), bewusst nicht kalibriert; feste Wahl auf Grundlage der vorangegangenen Arbeit. Screening: kein Anstieg der MAE insgesamt oder je Station und bei Böen >=20 m/s weder mehr verpasste Stunden noch mehr Fehlalarme als Best Match. Keine nachträgliche Anpassung; selbst ein bestandener Screen ist keine Zulassung.

Originalquellen:
- `https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h?parameters=tl,tl_flag,ffx,ffx_flag&station_ids=17901,14812,17320&start=2026-12-01T00:00:00Z&end=2026-12-09T23:00:00Z`; [unveränderter sichtbarer Stations-JSON-Text](evidence/alpine-holdout-20261201-09-observations.json), SHA256 `be4e7ccc0b9020121dd114ffa730551d0b758849a500b25be53b579aeefcbe17`.
- `https://previous-runs-api.open-meteo.com/v1/forecast?latitude=46.82555,47.20889,46.91278&longitude=12.80639,11.46222,10.86167&elevation=661,2251,3437&models=best_match,icon_d2,meteoswiss_icon_ch2,italia_meteo_arpae_icon_2i&hourly=temperature_2m_previous_day1,wind_gusts_10m_previous_day1&wind_speed_unit=ms&timezone=GMT&start_date=2026-12-01&end_date=2026-12-09&cell_selection=nearest`; [unveränderter sichtbarer Modell-JSON-Text](evidence/alpine-holdout-20261201-09-forecast.json), SHA256 `915f4fd196474784bbfb7e7e5ed15de4da5da6a09c658564e4ed9ced5eb7bc0c`. GeoSphere Austria, Open-Meteo / DWD / MeteoSwiss / ItaliaMeteo-ARPAE.
- Der lokale Test rekonstruiert aus den zwei Original-JSON-Texten (keine HTTP-Wirebytes) alle 1296 Paare (648 je Parameter), strikt QC=10, Höhe/Stations-ID, UTC und Einheit, keine Imputation/selektive Teilmenge. Rekonstruierter CSV-SHA256 `20b7148935146da6f9778f71a5a84746d5633b52c70e255f03abf34760d62728`. Best Match = D2 bei allen Paaren. Grid-Responsekoordinaten höchstens .04° je Koordinate von Stationszielen, keine modellindividuelle Gitter-/Run-Provenienz. Der Kontrollblock enthält nur drei Böenereignisstunden >=20 m/s, kein ausreichender Extrem-Skillnachweis.

| Station (je 216 Stunden) | Temperatur MAE Best Match → Kandidat °C | Böen MAE Best Match → Kandidat m/s |
|---|---:|---:|
| Lienz 661 m | 4.353 → 5.107 | .954 → .752 |
| Patscherkofel 2251 m | 3.003 → 2.949 | 2.172 → 2.023 |
| Brunnenkogel 3437 m | 2.530 → 2.762 | 1.942 → 1.626 |
| Gesamt (648 je Parameter) | 3.295 → 3.606 | 1.689 → 1.467 |

Best Match und Kandidat verpassen im neuen Kontrollblock je 3 beobachtete >=20-m/s-Stunden (keine Treffer, keine Fehlalarme). Auf dem vorherigen 12.–25.12.-Block sinkt Böen-MAE 3.167 → 2.816 m/s, in allen drei Stationen; verpasste >=20-m/s-Stunden 54 → 45, jedoch Fehlalarme 30 → 31. Der vorab definierte Screen ist für die Kombination beider Blöcke **nicht bestanden**; ein vorteilhafter Windkandidat für weitere unabhängige Wetterregime, kein aktiver Wind- oder Temperaturparameter. Die Temperatur verschlechtert sich in zwei neuen Höhenlagen und scheitert unabhängig vom Wind. Kein Umetikettieren der Modellvergleichsanzeige zu einer echten Fusion. Vor weiterer Produktaktivierung exakte Laufverfügbarkeit, Gebiets-/Korrelationsevidenz, Extrem-/Fehlalarmbewertung und Kostenbudget nachweisen.

**Reproduzierbarkeit:** `node scripts/test-mountain-seven-day-domain-1813.mjs`, bestehender Test erweitert um UTC-/Höhen-/Einheiten-/NoData- und Quelle-/Alternativböenfälle; zwei Original-Blobs mit SHA-Prüfung, Rekonstruktion des neuen Kontrollblocks; Screening bleibt separat von operativer Qualifikation.

### Native C-LAEF AlpeAdria: Lauf- und Rasterqualifikation (27.12.2026)

GeoSphere Austria veröffentlicht seit 2026 den [deterministischen Kontrolllauf](https://data.hub.geosphere.at/en/dataset/nwp-v2-1h-1km) und die [Ensemble-Statistiken](https://data.hub.geosphere.at/en/dataset/ensemble-v2-1h-1km) des nativen 1-km-Rasters (CC BY 4.0, 3-h-Modellzyklus, 60-h-Horizont, stündliche Werte). P10/P50/P90 aus 16 gestörten Läufen plus Kontrolllauf sind reale **marginale** Modellperzentile, keine 17 unabhängigen Modellfamilien und keine kalibrierten MID-Intervalle. Keine zusätzliche Stimme für denselben Kontrolllauf oder einen Alias.

Originalpunktantworten (öffentliche API, abgerufen am 27.12.2026; unveränderter sichtbarer Browser-JSON-Text, keine HTTP-Wirebytes):
- [Kontrolllauf](https://dataset.api.hub.geosphere.at/v1/timeseries/forecast/nwp-v2-1h-1km), Parameter `2t,2r,10u,10v,10fg,tp,rain,sf,snowlmt`, drei `lat_lon`-Punkte (46.97,11; 46.945,10.96; 46.92,10.92).
- [Ensemble](https://dataset.api.hub.geosphere.at/v1/timeseries/forecast/ensemble-v2-1h-1km), dieselben Punkte, je `2t,10fg,tp,sf` mit Suffix `_p10,_p50,_p90`.
- [Klärung der Laufwahl](https://dataset.api.hub.geosphere.at/v1/docs/user-guide/mode.html): `forecast_offset=1` am Kontrolllauf lieferte den tatsächlich in der Antwort überprüften 09-UTC-Lauf anstelle des neuesten 12-UTC-Laufs. Der Offset selbst ist keine dauerhafte Laufidentität; immer `reference_time` prüfen.

| Antwort | Lauf UTC | Stunden je Rasterzelle | Datenpunkte | SHA256 |
|---|---|---:|---:|---|
| [Neuester Kontrolllauf](evidence/alpine-claef-control-latest-20261227.json) | 27.12. 12 | 56 | 1512 | `05c8de0a04450a5d4f2861dddf757e8bbbd5fe84ad0ce04c7ce7e173f64a4510` |
| [Laufgleicher Kontrolllauf](evidence/alpine-claef-control-matched-20261227.json) | 27.12. 09 | 53 | 1431 | `2c2a7df33d765b4a09fdb6706df3a8362a262eec3d70f99275ada7594f309a02` |
| [Ensemble](evidence/alpine-claef-ensemble-20261227.json) | 27.12. 09 | 53 | 1908 | `8c7370b068c7347c398df559c9afe67e05dc716bc0f9d667b4313e0cca9cce1b` |

159 lauf-/zeit-/rastergleiche Zellstunden (27.12. 17 UTC bis 29.12. 21 UTC), **keine nachgewiesenen Höhenstunden**. Tatsächliche Koordinaten gerundet: 46.971°/10.9987°, 46.944°/10.9582°, 46.917°/10.9177°. Die Zielhöhen 1360/2100/2900 m sind Wunschhöhen, nicht native Modellorographie. Die amtlich verlinkte [Orographie-NetCDF](https://public.hub.geosphere.at/public/resources/misc/nwp_oro-v2-1km.nc) ließ sich im Browser nicht vollständig herunterladen (Timeout); keine Höhenwerte erfunden, keine Korrekturfaktoren angewandt. Die Rasterkoordinaten sind auf das veröffentlichte Raster gebunden; ein doppelt genutzter Gitterpunkt darf nicht verschiedene Höhen repräsentieren.

Beispiel erste Rasterzelle, 28.12. 07 UTC, gleiche Referenzzeit:

| Parameter | Kontrolllauf | P10 / P50 / P90 |
|---|---:|---:|
| Temperatur (°C) | −2.1 | −2.6 / −2.0 / −0.6 |
| Böe (m/s; Vorstunde) | 3.5 | .8 / 2.5 / 5.4 |
| Gesamtniederschlag (mm Wasser; Vorstunde) | .370 | .111 / .258 / .553 |
| Schneefall (mm Wasser; Vorstunde) | .343 | .112 / .250 / .491 |

**Feldgrenzen:** Die Niederschlagsgrößen `tp,rain,sf` sind deakkumulierte Vorstunden-Wasseräquivalente (kg/m² entspricht mm Wasser); ohne empirisch qualifizierte Schneedichte kein cm-Neuschnee. Originalwerte separat erhalten, weil Feldsummen nicht überall exakt übereinstimmen. Keine Summierung marginaler Perzentile. `snowlmt` nur roher Wert in m, kein gesicherter vertikaler Bezug. Bei 8/53 Gipfel-RH-Stunden Werte über 100 %; als fehlender qualifizierter RH-Wert markiert, nicht auf 100 umgeschrieben. Zwei Tal-Windstunden mit Böenwert kleiner als der Momentan-Windbetrag: beide Werte bleiben erhalten, Bündel als nicht kohärent markiert, keine künstliche Glättung. Intervalle vor dem Referenzzeitpunkt werden nicht ausgegeben.

`mountainNativeClaefEvidence` im bestehenden Offline-Prüfmodul prüft native UTC-/Lauf-/Raster-/Einheiten-/Formidentität, separates Vorstundenintervall, meteorologische Richtung aus U/V, echte Null vs. Missing Data, gültige Perzentilordnung. Laufversatz bleibt ungepaart; falsche Einheiten, Duplikatraster und unzulässige Zeitachsen werden verworfen. Testet die drei SHA-gebundenen Originalantworten und Fehlerfälle innerhalb des bestehenden `node scripts/test-mountain-seven-day-domain-1813.mjs`, ohne zusätzlichen Testworkflow.

**HOLD für produktive Höhenfusion:** Native Orographie und historische tatsächliche Verfügbarkeit der issue-time-Läufe fehlen, ebenso unabhängige höhen-/regimeabhängige Kalibrierung und Extrem-/Schneevalidierung. Der GeoSphere-Forecast-API-Modus ist ausdrücklich prerelease mit möglichen inkompatiblen Änderungen; kein neuer produktiver Endpunkt, keine neue Autorität, keine Kostenannahme. Auf Basis der bisherigen fehlgeschlagenen Gewichtsscreens bleibt die Schätzung nicht freigegeben. Als Nächstes Orographie revisionsgebunden beschaffen, Lauf-/Verfügbarkeits- und Beobachtungsdaten an denselben Rasterstellen (inkl. Schnee/Windextreme) qualifizieren, erst danach Modellfusion und MID-Unsicherheitsband abnehmen. Anbieter: GeoSphere Austria, CC BY 4.0; MID-Adapter, Ausnahmeprüfung und Analyse sind eigene Bearbeitung.

### LC-Integrationsentscheidung: Worker-Experiment separat gehalten (27.12.2026)

Der [unabhängige LC-Review](https://github.com/MeteoMartini/MID/pull/1488#issuecomment-8126397222) widerlegt die ursprüngliche Annahme eines ausschließlich nachgelagerten D2-Fallbacks: Auch bei verfügbarem ICON-D2-RUC verändert sich der Beitrag der gemeinsamen DWD-ICON-Gruppe; zusätzliche Abruf-/Freshness-Auswirkungen sind unquantifiziert. Der oben dokumentierte Rasterversuch ist historische Abdeckungsevidenz, **keine weiterhin zur Integration vorgesehene Worker-Änderung**. Die drei Worker-Pfade `worker-src/00-core-observations.js`, `worker.js`, `worker/metar-proxy.js` und der ausschließlich dazu neu erweiterte `scripts/test-regional-model-domain-fusion-097714.mjs` werden exakt auf Stable `d15016ebf39ff2409c912d689b2488e4c6f62213` zurückgeführt. Der vollständige experimentelle Code samt unveränderten zugehörigen Assertions bleibt SHA-gebunden im direkten Vorgänger [8ecfd80be85f4389afd4284f83de29958db1f916](https://github.com/MeteoMartini/MID/commit/8ecfd80be85f4389afd4284f83de29958db1f916), Tree `8f7b513327047631e82c124d9e0f4eadd7a6bc2a`; kein Force-Push, kein zweiter Branch, keine stillschweigende Testlockerung. Bestehende Stable-Tests bleiben unverändert. Sicherer Teiltransport: die Höhen-/Intervall-/NoData-/Quellenanzeige sowie Offline-Studien einschließlich der nativen C-LAEF-Evidenz, ohne Worker-Semantikänderung. D2-Experiment erst nach LC-Abstimmung, nachgewiesener RUC-Priorität bzw. bewusst qualifiziertem Konsens, realer Request-/Quota-/Latenzparität und Nichtverschlechterung erneut prüfen. Donor #1472 bleibt offen bis nachgewiesenem Stable-Transfer.
