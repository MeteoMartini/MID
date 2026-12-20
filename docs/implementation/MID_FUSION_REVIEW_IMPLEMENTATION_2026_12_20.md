# Reviewte Modellfusion: Implementierungsabgleich und Integritätspaket

## Verifizierte Ausgangsbasis

Main = promovierte mid-stable v0.9.85.638:
`349f64dd9493cbe29759deb57619cce8187ff715`,
Tree `2220588a65b6cbe169153803e5cc41d428808324`.
AGENTS, Baseline, Source of Truth, Paket/Lockfile, aktive Vertragsregistry,
Forecast-/Hyperlokal-/Downscaling-Verträge und acht aktive Rulesets geprüft.
MID-Data unabhängig: Main `b1bbf6fa51e397e40815ab831c1c291da5586f27`;
kein Publisher-, Datenautoritäts-, Workflow-, Dependency- oder Versionswechsel.

## Was tatsächlich implementiert ist

| Review/Umfang | Stable .638 | verbleibende Grenze |
| --- | --- | --- |
| #1046: hyperlokaler Einzelparametererhalt, strikte Anker und zeitkohärente Temperatur | produktive Funktionen und Regressionen vorhanden; PR gemergt | keine pauschale Feldzeit-/Intervallqualifikation aller Parameter |
| #1120: unvollständiges MOSMIX-Niederschlagsbündel nicht als trocken übernehmen | fusionWeatherBundleAdmissible im operativen Stundenpfad; PR gemergt | unabhängige Wind-/Böenlücke bestand weiter |
| #905: Parameter-Vergleichstage für Bias-Erklärungen | parameterSamples und twinBiasEvidenceText im produktiven Aufrufer vorhanden | keine zusätzliche empirische Gütebehauptung |
| #910: fehlenden beobachteten Regen nicht zu trockener Wetterlage umdeuten | strikte numerische Regimeprüfung im operativen Verifikationsmodul vorhanden | Quelle, vollständiger Tageszeitraum und Repräsentativität separat |
| #911: unabhängige Stations-Skill-/Capture-/Tagesbelege | reine Analyse-/QA-Module und Tests vorhanden | kein zentraler Beobachter oder vollständiger originaler MID-Vorhersagearchivbetrieb daraus |
| #922: nativer Ensemble-CRPS | reiner Analysescorer und Tests vorhanden | keine produktive automatische Gewichtskalibrierung ohne qualifizierte Originalpaare |
| #1045: ursprünglicher Mapper-/Böen-Donor 7cf353f1 | nicht vollständig übernommen | dieses Paket erhält das bestehende geprüfte Delta selektiv |
| #1045: Radarvorrang nach Stationsniederschlag | 15-min-Finalisierung überschrieb Radar anschließend erneut | in diesem Paket korrigiert |

Eine geschlossene Donor-PR mit merged=false ist allein kein Transfernachweis.
Die Tabelle beruht auf tatsächlichen Funktionen, Aufrufern und Tests der Stable.
Nicht verkabelte CRPS-/Capture-Scorer werden nicht als aktive Lernpipeline ausgegeben.

## Kleines kohärentes Delta

1. Vorhandenes Elfpfad-Delta aus Donor
   `7cf353f1632306c9d70545c030bef0191dda8b7b`, Tree
   `6c0ca4b8627f743e9141a4b900dc84ec3f5c2d5f`, selektiv auf .638 angewandt.
   Strikte primitive numerische Rohwerte, unabhängiger Erhalt bekannter Böen/
   Mittelwind und begründete UTCI-Eingangszulassung bleiben erhalten.
   Das kanonische Mapperfragment wird aggregiert; kein alter vollständiger
   generierter Source-Stand wird über aktuelle Quellen kopiert.
2. Beide Stundenfusionspfade erhalten bekannte Böen unabhängig vom Mittelwind.
   Nur wenn beide Werte bekannt sind, gilt weiterhin die vorhandene Paarregel
   gust >= wind. Reale Null und Originalextreme werden nicht verworfen.
3. Der vorhandene Stationsbeitrag wird in finalizeForecastMinute15 genau einmal
   **vor** den bestehenden zentralen Radarblend verschoben. Seine Berechnung
   wird nicht geändert. Anschließendes erneutes Anheben von Menge/PoP nach der
   Radarentscheidung entfällt. Unabhängige Stationsstütze bleibt bei fehlendem,
   vollständig unbekanntem, modellbasiertem oder nicht abgedecktem Radar erhalten.
4. Echter Modul-/Consumer-Test für Radarvorrang und beide Böenpfade; keine neue
   Forecast-Engine, Gewichtung, Warnschwelle, Anfrage oder UI-Schicht.

Die vorhandene Stationsmengen-Umrechnung ist weiterhin eine begrenzte Heuristik,
kein Beleg gleicher nativer Mess-/Modellintervalle. Die separate offene Aufgabe
aus #1045 zur exakten Akkumulationsdeckung wird durch Umordnen nicht gelöst.
Radar-Zulassung, Frische, Teilabdeckung und die Möglichkeit unvollständiger
Legacy-Radarinputs werden hier nicht neu qualifiziert. Insbesondere beweist
ein einzelner trockener oder fehlender Radarwert keine vollständig trockene
15-Minuten-Periode. Dafür bleiben die vorhandenen NoData-/Intervallarbeiten
und Source-Originalprüfungen verbindlich. Keine pauschale globale Qualitätsfreigabe.

## Reproduzierte Prüfung

- Dieselben zwei tatsächlichen Unitmodule gegen unveränderte Stable:
  **26 FAIL / 33 PASS**. Davon 19 Mapper-/UTCI-Fälle und sieben Fusionfälle
  (vier unabhängige Böen, zwei Radar-dry/Gauge-Fälle, ein wet-Radar-Kompositionsfall).
- Nach Korrektur **59/59 PASS**. Sechzehn neue Fusionsfälle prüfen echte Null,
  fehlenden Mittelwind/Böe, Extreme, bekannte Paarregel, zwei trockene Horizonte,
  Nass-Radar, fehlende/NoData-/Modell-/Coverage-Fallbacks, deaktivierte bzw.
  unbeobachtete Anker und Unveränderlichkeit der Originale.
- Ganze Suite lokal: **1434 PASS / 5 bedingte SKIP**, 122 Dateien PASS/3 SKIP.
- Beide TypeScript-Projekte und vollständiger Vite-Build erfolgreich.
- Bestehender echter mapHours -> applyForecastFusionHours-Test enthält zusätzlich
  40 Kombinationen einschließlich Nichtidentität, Metadaten und Originalintervallen.
  Genaue abgeschlossene Preflight-/Native-/Build-SHA-Nachweise im GitHub-Handoff.

Die ersten lokalen Testannahmen wurden vor dem endgültigen RED/GREEN-Abgleich
fachlich präzisiert: Stationsstütze darf den Eingang in den Radarblend beeinflussen;
deshalb wird beim Nassfall die Komposition mit dem echten gemeinsamen Blend
geprüft, keine wissenschaftlich unbegründete numerische Gleichheit mit komplett
fehlender Stationsstütze. Trockene qualifizierte Fenster dürfen dadurch nicht
nachträglich wieder nass werden. Historische Fehlerlogs werden erhalten.

## Wissenschaft und Grenzen

Die WMO beschreibt den nahtlosen Übergang zwischen beobachtungsbasiertem
Nowcasting und NWP. Daraus folgt keine ungeprüfte feste universelle Gewichtung:
https://space.oscar.wmo.int/applicationareas .
Open-Meteo unterscheidet instantane Stundenfelder von Summen/Mitteln der
vorangehenden Stunde: https://open-meteo.com/en/docs . Das begründet die getrennte
Behandlung von Windzustand, Böen und Akkumulation, ersetzt aber keine eigene
gepaarte Vorhersageverifikation. UTCI-Domäne siehe unveränderte Donordokumentation
und https://confluence.ecmwf.int/spaces/CKB/pages/340759409/UTCI+-+User+Guide .

Keine neue CRPS-/FSS-/MAE-/Bias-Verbesserungszahl, keine kalibrierten Wahrscheinlichkeiten,
keine reale P50/P95-Verbesserung und keine räumliche oder Out-of-sample-Güte behauptet.
Für empirisch angepasste Gewichte fehlen qualifizierte unabhängige Originalpaare,
zeitlich/räumlich ausgehaltene Kohorten und ausreichende Stichprobenabdeckung.
Kein zusätzlicher zentraler Scheduler, keine Speicherung persönlicher GPS-Verläufe.
Fachlich nicht betroffene Rendering-/Geräte-/VoiceOver-QA wurde nicht vorgetäuscht.

## Integration

Bestehender Owner #1045. #1268/LC2.50 bleibt der einzige produktive App-Train;
#1269 ist qualifiziertes passiv wartendes Bergwetter, Design #1150 bleibt bei
seinem Owner. Kein zusätzlicher Source-PR/Ready-/Queue-/Claim-/Release-Start.
Unsignierter ref-freier Donor ist nur ein SHA-verifizierbarer Intake, keine
Source-/Signer-/Consumer-/Deployment-/Stable-Autorität.
Vor Transfer auf tatsächliche neue Stable requalifizieren. Berührungen im
kanonischen Mapping/Fusion und generierten weather.ts gegen #745/#868/#1148
konsolidieren; aktuelle Fachquellen nie durch ganze historische Blobs ersetzen.
Issue1045 erst nach belegtem tatsächlichem Stabletransfer und Scope-Abnahme schließen.

Zusätzliches enges OpenRouter-Review am 20.12. blieb trotz geprüfter Nullpreisroute
ohne Antwort: INTELLECT-4, Revision prime-intellect/intellect-4-20261218:free,
Provider primeintellect/mxfp8, Request
mid-meteo116-fusion-priority-review-20261220-01: HTTP429/OUTCOME_UNKNOWN.
Einmalige Receipt-Abfrage bestätigt den Zustand. Keine Modellantwort,
Kostenquittung oder unabhängige Reviewabnahme erfunden; kein Inferenz-Replay,
Paidfallback oder Ersatzmodell. Die beschriebenen Befunde sind durch eigene
Quellprüfung und deterministische RED/GREEN-Gegenproben belegt.
