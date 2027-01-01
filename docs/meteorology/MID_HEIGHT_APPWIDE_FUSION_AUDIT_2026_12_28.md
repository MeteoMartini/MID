# Höhen- und App-Fusion: Befunde und Ausbaugrenzen

Prüfung 27.12.2026 spät UTC / 28.12.2026 MEZ. Erweiterter Nutzerauftrag: Höhen-Temperatur, tatsächliche Phase einschließlich Tal-Schnee, Wind und die bisherige Fusion appweit verbessern. Erster kohärenter Korrekturblock, keine abgeschlossene appweite wissenschaftliche Gütequalifikation.

## Basis und Zuständigkeit

Promovierte Stable/Main2026.12.27.7: `f9019ad3bf98915ca41552cd6953d05facd3468c`, Tree `8f8f86dae71e12a5a64c2d714a64ea1216dd4969`. Gesicherter vorheriger Fachhead#1488 `12c964bc469fd707145a0a59bc65d8518d4ec917`, Tree `fdb39979ae1129f585f1b36976568aa015052266`; alter Head bleibt Elternteil. Seine29 Fachpfade überschneiden sich nicht mit den107 .6→.7-Änderungen. Neuer Head/Tree und frische QA werden am PR gebunden; alte Vollrevision52178016507/1 nicht übertragen.

MID-Data Main-Ref unverändert `511508ab45f71b8f2a400ff753170bdb38a05808`, Tree `94858e46260ae173925f06979b9f386aee8acef8`; kein neuer Datenautoritätsnachweis aus diesem App-Audit. Bestehender Claim#1488/8133328046, direkte LC-Abstimmung#1503/8133328316. Zwei vorhandene Vorbereitungsschwerpunkte, kein dritter. Worker-/Widgetpfade gehören#1503; keine konkurrierende Implementierung. Target/Queue/Ready/Merge/Release bleiben LC.

## Bestand, Fehler und Grenzen

| Bereich / untersuchte Quelle | Ergebnis |
|---|---|
| App.tsx, forecastFusion.ts | Gemeinsame operative Kette: Fusion → optionaler lokaler Wetterzwilling → Radar/Konvektion → feldbezogene lokale Beobachtungen → Phasen-/Mengenabgleich → finale15min/Stunden → Tagesaggregation. displayHours/displayMinutes15 sind bereits gemeinsame Verbraucherbasis; kein zweiter UI-Fusionspfad erforderlich. |
| worker-src/00-core-observations.js: fusionWeightFactors, independentFusionRows | Regional-, Wetterlagen-, Horizont-, Frische-, Rapid- und Familienbudgetfaktoren existieren. Das ist heuristische Adaptivität, kein Nachweis höhen-/parameterkalibrierter Güte. Höhere Auflösung ist kein ausreichender Skillbeleg. |
| forecastVerification.ts: regularizedWeights, applyLocalTwinHours | Parameterbezogene Fehler/Gewichte, Inversions-/Föhnregime, Standortprofil und zeitlich getrennte Validierung vorhanden. Diese bestehende Lernlogik qualifiziert die verworfenen neuen Alpengewichte nicht nachträglich. |
| weather.ts: hyperlocalAnalysis/residualField | Ziel-/Stationsmodellhintergrund, feldbezogene Qualität/Frische/Höhe/Morphologie, Restfeldtransfer und Inversionsdiagnostik vorhanden. Kein zweiter pauschaler −0,65K/100m-Zuschlag oder Zwangsmonotonie Tal→Gipfel. Neuer empirischer Höhen-Skill ungeprüft. |
| mountainSports.ts: fetchSnowLineMeanModel | **Repariert:** direkte Schneegrenze zuerst statt gröberer850hPa-Ableitung; Streuung vom gewählten Verfahren, fehlend bleibtNaN; nichtnumerische Providerwerte erzeugen keine0-m-Grenze oder Nullstreuung. |
| precipitation.ts / coherentWeatherHours | Zusammengehörige Mengen/Phase/Wettercodes, gemischte Wasseranteile, native Feuchttemperatur und frische beobachtete Phase werden bereits verarbeitet. Bodentemperatur oder Intensität allein qualifizieren keine sichere neue Schneephase. Keine doppelte Niederschlagsabkühlung. |
| MOSMIX in00-core-observations.js | **Neu reproduzierter offener Fehler:** 48 kontrollierte Stunden mit fehlendem Wind/Böe/Richtung werden48×0/0/0 und zwei Tagesmaxima0/0. Bekannter18.52km/h-Wind bei fehlenderBöe erzeugt10kt-Böe. Actual-Parser-/Tagesblock ausgeführt, keine Netzwerkdaten oder Häufigkeitsbehauptung. [Direkt an zuständigen LC-Owner](https://github.com/MeteoMartini/MID/pull/1503#issuecomment-8133464428); kein paralleler Workerwrite. |
| Bergwetter | Je Höhenpunkt kohärentes Bündel; kein unabhängiger Mehrmodellmittelwert der Phase. Native C-LAEF-Zulassung und experimentelle Gewichte bleibenHOLD. |
| eventWeatherEngine.ts / routeWeather.ts | Events können die kanonischen Stunden beziehungsweise dieselbe Finalisierung verwenden. Vollständige Browser-/Ortswechsel-E2E nicht durch die lokale Quellprüfung bewiesen. |
| travelForecastFusion.ts | Klima-/EC46-/Ensembleszenarien haben andere Horizontregeln. Tagesklimaszenarien nicht als Stundenereignis, native Messung oder direkte Schneefallphase ausgeben. Keine Übertragung kurzfristiger Alpengewichte in Klima/Saison. |
| Widgets | #1503 verantwortet Parser/Swift/UI. Keine eigene Behauptung vollständiger Geräte-/WidgetKit-/VoiceOver-Abnahme. |

## Neue Korrektur und Nachweise

Kontrolliertes Gegenbeispiel: direkte Schneegrenze300m, T850=4°C, Z850=1500m lieferte vorher1807.69m. Nun wird die vorhandene `preferredSnowfallLimit`-Funktion auch im Ensemblepfad verwendet. Sie erhält ein vom Modell geliefertes niedrigeres Schneesignal; kein echter Schneefallnachweis aus dieser Fixture. Direkte Höhe nutzt nur direkte Streuung;850hPa-Näherung nur vollständige T/Z-Streuungen; Gefrierhöhennäherung nur deren Streuung. Keine fremden Ersatzspannen. Vorhandene RSS-Annahme, Kappungen und als Näherung bezeichnete Modellbänder bleiben unverändert, keine empirischen Quantile.

Getrennte RED→GREEN-Nachweise: falsche Höhe1807.69 statt300; Boolean false wurde als gültige native Höhe gezählt. Danach vollständiger bestehender Schneegrenzentest PASS, einschließlich178 Intervall-Assertions, DST/UTC, echter0, CH2-Fünftagesrequest, Familienbudget, Fehlertail und neuer Methodenauswahl. Gleich viele produktive Requests, keine neue Quelle/Gewichte/Scheduler.

Auf Git-Blob-geprüften Stable-Dateien:

- `test-forecast-fusion-canonical-weighting-09610.mjs` PASS, einschließlich164 ausgeführter ICON-Antwortzuordnungsszenarien. Architekturassertionen teilweise statisch, kein vollständiger Live-Fusionslauf.
- `test-phase-evidence-0985187.mjs` PASS: Frontend-/Worker-Mischphase, native Feuchttemperatur, beobachtete Phase, Kaltboden-Glatteisschutz.
- `test-fog-snowline-consistency-0985174.mjs` PASS: Phänomenerhalt und native Schneegrenzenpriorität.
- `test-hyperlocal-downscaling-09520.mjs`: Quellvertragsabschnitt durchlaufen; ausführbarer Abschnitt lokal BLOCKIERT, fehlendes `typescript-strada`. Kein vollständigesPASS. CI mit regulären Abhängigkeiten erforderlich; nichts abgeschwächt.
- MOSMIX-Reproduktion bestätigt einen Fehler, kein Bestehen der Produktlogik. Originaloutput/Code im Evidenzarchiv gebunden.

OpenRouter MID request `mid-snowline-source-spread-review-20261228-v1`, Generation `gen-1798414816-krYc2UwDPkjQ0XNexm79`, Particle AI `particle-ai/particle-1-20261027:free`: vollständige Antwort, finish stop, VERIFIED USD0. Serverseitig begrenzter Ablauf: erster Provider429 vor Generierung abgelehnt, zweite Route geliefert; kein Hostretry. Inhalt abgelehnt, Score.883<.90/materialError=true: behauptet falsch, false bleibe von0 getrennt. Eigenständiges Gegenbeispiel bestätigt den Parserfehler; jetzt streng behoben. Kein akzeptiertes externes Gesamt-/Neurevisionsreview. Copilot war zuletzt tatsächlich quotenabgewiesen; keine neue ungeklärte Kreditbeauftragung.

## Nächste kohärente Schritte

1. Diesen technischen Korrekturblock nach exakter neuer QA über LC integrieren. Quell-/Build-/Release-/Stable-/Katalogkette bleibt zwingend. Keine eigenständige Veröffentlichung.
2. MOSMIX-Windfehler im bestehenden Ownerclaim beheben: Felder unabhängig; echte0 gültig, Missing/negative/Boolean/Objekt unbekannt; Böe ohne Mittelwind erhalten, Richtung ohne BelegMissing. Stunden-/Tageskorrekturen prüfen. Erst Owner-Abnahme schließt den Befund.
3. Kandidaten getrennt nach echter Zielhöhe/Relief, Parameter, tatsächlichem Prognoselead und Wetterlage prüfen; bereits angewandtes API-Downscaling und gemeinsame Modellfehler beachten. Kein zusätzliches Familiengewicht durch Alias/Control/EPS.
4. Neue Tal-Schnee-Erkennung benötigt qualifizierte Wetter-/Phasenreferenzen mit Höhen-/Instrument-/Zeitbezug, Vertikalprofil einschließlich warmer Schichten, Feuchttemperatur, Intensität/Dauer und Wind-/Luftaustauschkontext. Vorab eingefrorenes Fenster28.12.06UTC–29.12.12UTC erst nach tatsächlich qualifizierter Messverfügbarkeit auswerten.
5. Veränderte Gewichte nur mit neuem Training und unabhängigem Kontrollblock: Temperatur-MAE/Bias/Intervallabdeckung; Wind-/Böen-MAE und Schwellenfehler; Regen/Schnee/Mischung/gefrierend mit Konfusionsmatrix/Brier/Reliabilität; Wasserbilanz. Originalpaare und stärkstes vorab gewähltes Einzelmodell als zusätzliche Referenz. Extreme erhalten, kein Holdout-Tuning.

Alle neun bisherigen Höhen×Parameter×Lead-Aktivierungsgates bleibenFAIL. Keine nachgewiesene appweite Prognoseverbesserung, keine neue aktive Überwachung und keine Kosten-/Rechte-/Publisheränderung.

## Wissenschaftliche Primärgrundlage

[Unterstrasser & Zängl2006](https://elib.dlr.de/50027/), Cooling by melting precipitation in Alpine valleys, QJRMS132,1489–1508, DOI10.1256/qj.05.158: idealisierte Wirkung von Schmelzabkühlung und Luftaustausch. Kein empirisch qualifizierter Meterabschlag für reale MID-Täler. Verdunstung/Sublimation und Schmelzabkühlung getrennt führen. Amtliche Warnungen bleiben unverändert.
