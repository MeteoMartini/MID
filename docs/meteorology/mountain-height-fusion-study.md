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

### Enger operativer D2-Selektionsfix (Donor #1472)

Bestehende Shared-Worker-Modellselektion: Auf einem 0,25°-Raster von 42–59°N, -7–27°E (9.453 Punkte, 7.869 in D2-Registry-BBox) fehlte ICON-D2 an 153 Punkten hinter dem regionalen Cap. Vorziehen vor das Cap verdrängt ICON-2I (144 Punkte) oder CH2 (9). Daher einen deduplizierten D2-Fallback *nach* der Regionalwahl einfügen, nur innerhalb des bereits bestehenden Anwendungsgebiets. Kein eigener Requestpfad, kein neues Modell und keine doppelte Unabhängigkeitsstimme. Raster: 153 Ergänzungen, keine Verdrängung, außerhalb kein D2, maximal 19 Modelle statt 18 unter bestehendem Gesamt-Cap 20. Regional maximal 8 statt 7 in diesem Raster. BBox ist nur bestehende grobe Auswahl, kein Nachweis des exakten Provider-Rasters. Zusätzliche Modellarbeit im bestehenden Batch an den betroffenen Punkten (kein Beleg konstanter Provider-Quota); vor Release Nutzungs-/Latenzbudget am tatsächlichen Adapter belegen. Keine neuen Kosten genehmigt; keine neue geschützte Datenautorität. D2-Änderung wirkt im gemeinsamen Forecast-Worker, nicht automatisch als echte höhenspezifische Bergwetterfusion.

**Evidenzstatus:** ursprüngliche technische Draft-QA plus zwei direkt ausgewertete Original-Archiv-/Stationsfälle; keine allgemeine Modellzulassung, keine bisher aktivierte höhenspezifische Fusion, keine qualifizierte Veröffentlichung.
