# DE2612.4: selektive Requalifikation des bestehenden Prognoseklarheitsdonors

## Ergänzte produktive Reflow-Abnahme

Eine gesonderte echte Zellmessung auf320px/Inter/200% fand trotz fehlendem
Seitenoverflow überlappende Prozentlabels: erste Zelle rechts237,25px,
nächste links203,281px (Überlappung33,969px). Deshalb zusätzlich zur
Hostkorrektur eine produktive Layoutursache behoben: Tabelle mindestens16rem
breit, mit Schriftgröße skalierend und weiterhin innerhalb der bestehenden
horizontalen Scrollregion. Keine Seiten-Overflow-Unterdrückung oder verkleinerten
Zahlen. Ursprüngliche Rohwerte/Schwellen/Missing-Semantik bleiben gleich.

Alle48 Ansichten prüfen nun bei100% und200% außerdem paarweise getrennte
Prozentlabels und die Erreichbarkeit der letzten Spalte durch die bestehende
Scrollregion. System- und Inter/sans-serif-Stapel,14Tageszeilen und echter
Wind-/Tag9-/Enterweg lokal PASS. Nur das eigene Tabellen-CSS, dieselbe
Browserprobe und diese Dokumentation ergänzt. Neue vollständige Sourcegates
auf dem tatsächlichen Fast-forward erforderlich; keine alten Gates umetikettieren.

## Source-Nachprüfung: unabhängige Schriftmetriken und überflüssige Demo

Original Source50761125805/1 am86911be0bafb2b930b48e4ba2644d5536bcf2332
bleibt FAILURE, kein Replay. Core2job156640525822 meldet mit echtem
Chromium158.0.8127.0 bei320px/Light/200% einen Overflow in der Standalone-
Vorschau; davor24 bestehende Horizon-/UTCI-Fälle und85SSR PASS.
Lokal auf Chromium141 mit Inter reproduziert: ausschließlich der hart codierte
Demo-SMALL-Absatz „Grob gerundete Modellwerte, keine Unsicherheitsgrenzen.“
liegt rechts bei321,609px statt maximal321px. Der Produktgrid ist im
Offender-Inventar nicht enthalten. Die zusätzliche, nicht aus echten
Formattern gerenderte Demo-Mengenkarte samt eigenem CSS ist entfernt.
Produktkomponenten und Produkt-CSS bleiben bytegleich; keine größere
Toleranz, kein Verbergen/Abschneiden des Overflows und kein Browserdowngrade.

Die unveränderten Assertions laufen erweitert in48 Ansichten mit zwei
Schriftstapeln (system-ui und Inter/sans-serif, ggf.Fallback). Die volle
Workspace-Probe verwendet14 tatsächliche Tageszeilen und prüft zusätzlich
das Öffnen der Windgrafik,28 echte Signalpunkte, Auswahl von Tag9 mit
Enter und gemeinsame ca.15/ca.25kt-Labels bei100%/200%. Alle48 lokal PASS.
Geometrische Diagnostik gibt bei erneutem Overflow den tatsächlichen
Element-/Schrift-/Rechteckbefund aus. Ein neuer Fast-forward im bestehenden
Ready-PR benötigt vollständige frische Sourcegates; kein neuer Queue-/Claim-/
Producer-/Ready-Aufruf. Native158-Endabnahme dieses Fixes noch ausstehend.

## Kanonischer Leit-Intake .652

Dieses kleine Sourcepaket baut ausschließlich auf tatsächlicher Stable .651 auf.
`MID_RELEASE_TARGET.json` benennt .651→.652 samt Katalognotizen als bedingtes
Releaseziel, keine Versionsreservierung. Vor Queue/Ready bleiben frische exakte
kombinierte NativeDraft- und alle vertraglichen Source-/Signatur-/Consumer-/
Produktionsgates erforderlich. Bestehende Leit-Integration verwenden, kein
zweiter Publisher/Train. Vorbereitungs-Draft #1295 bleibt bis belegtem Stable-
Transfer als unveränderliche Vorqualifikation erhalten und wird danach selektiv
konsolidiert geschlossen. Die folgenden NO-QUEUE-/ohne-Target-Angaben halten
vorherige reine Vorbereitungsphasen fest, nicht eine Freigabe dieses Sourcepakets.

## Fortschreibung nach tatsächlicher .651-Promotion

Promovierte Stable/Main/Tag .651 jetzt
`704d89653027f310997ba3dd3137317fc16e6792` /Tree
`901275723780d591be855af97a51bf769c707b07`; Originalinstaller
50755896795/1 vollständig SUCCESS, Katalog490886708 am21.12.2026
08:15:18Z veröffentlicht. P0 #1294 ist abgeschlossen, keine erneute Aktivierung.
Genau18 geprüfte UI-/Test-/Dokumentationspfade aus Vorqualifikationshead
`5483a725f61448a963aaf5d26f38e9ee32853c02` selektiv auf diesen echten
Stable-Baum übertragen. Alle18 Vorgängerpfade sind zwischen Stable650 und651
unverändert; aktuelles Baseline-Inventar mit1104 Tests und sämtliche neuen
Kurzfristkorrekturen stammen vollständig aus Stable651. AGENTS, Releasevertrag
und fünf geschützte Planer weiterhin bytegleich650. Keine Baseline-Änderung,
kein Target/Queue/Ready/Claim/Source-Start. Frische kombinierte Qualifikation
auf genau diesem Nachfolgebau; frühere NativeDraft50756773824/1 bleibt Beleg
nur seines exakten ursprünglichen Heads (1649Unit/3SKIP,2335Infrastruktur/2SKIP,
138gezielteRegressionen PASS). Vorher-/Nachher-Bilder und vergleichbare
Buildgrößen beziehen sich ausdrücklich auf .650 versus identische UI-Blobs
vor dieser neuen Stable-Integration. Die folgenden Abschnitte halten diese
abgeschlossene Vorqualifikation fest und reservieren keine Nachfolgeversion.

## Aktuelle Basis und Koordination

Tatsächlich promovierte App-Stable .650, Main=mid-stable=Tag:
`c621d3121839f0bdb4a4e3c8f3b10b91e5c46f92`, Tree
`aedcf16ca5c2c4981e194fb51fe1e2b3eca1861f`.
Originalinstaller50747348568/1, tatsächliche Revision50749761964/1 und
Postqualifikation50749836558/1 vollständig SUCCESS. Donor
`6ed5c4afcbc023eb4492eccba5aabb7404cd5734` /Tree
`5c6e7cef7168abea0a973e0090de09410080f02d` selektiv auf Stable übernommen.
Data-Main separat `96b8deccbf0093089a2a080b928ee7920bb3d514` /Tree
`399f6177d6f1a99470d010bac99ee84fc21454db`. Das ist keine neue aktive
Publisherqualifikation; keine Daten-/Autoritätsänderung durch dieses Paket.

P0 #1294/Head `63b5a8f24763e2b82d4634980a46073000b32e54` /Tree
`18e33c119da90b07f349266be0a1dd89b6c5293d` hat Vorrang im bestehenden
Leit-Train. Produktpfade sind disjunkt; Baseline, beide vollständigen Testinventare und die fünf geschützten Planer
bleiben exakt Stable650. Hier keine neue
Versionsreservierung, kein Target/Queue/Ready/Claim/Source-Release-Start.

## Ergänzungen aus der erneuten Abnahme

- Zusätzliche85 Assertions in der bestehenden verpflichtenden Horizontregression
  gebündelt (`scripts/qa/forecast-horizon-readability.mjs`); kein zusätzliches
  alphabetisch einsortiertes Top-Level-Testskript. Beide vollständigen Inventare
  und sämtliche geschützten Planner bleiben bytegleich. Die erste native
  Draft50754848627/1 deckte sonst eine ungültig verschobene Core-Partition auf
  (`Stale core balance swap`). OriginalFAIL erhalten, keine Ausnahme/Lockerung.
  Neuer separater unabhängiger Git-Plan-Test142PASS/1SKIP. Nativer GitHub-Lauf
  führt die echte Browserprobe mit gemeinsamem Executable-Resolver aus.
- Fehlgeformte Fenstersammlungen und Null-/Nichtobjektzeilen werden defensiv
  abgewiesen; keine Renderexception, keine fiktiven Nullwerte.
- Unbekannte Ensemblequalität wird nicht mehr stillschweigend als native
  Memberherkunft ausgegeben. Native, geschätzte, Stundenmaximum- und unbekannte
  Herkunft getrennt; Prozentwert erhalten, keine erfundenen Zeitfenster.
- Heute behält die bestehende Mengen-/Spannenpräzision. Identische native
  Quantilendpunkte werden nicht durch Rundung zu einem neuen Intervall.
- Median, zugelassene äußere Spanne und höchster Modellmember bleiben auch in
  zugänglichen Beschreibungen erhalten. Wet-tail-Schwellen sind bestehende
  Ereignisdefinitionen und werden nicht als Prognosepunkt grob gerundet.
- Der echte Widget-Test besitzt jetzt eine explizite Uhr; seine heutige
  Spur-/Missing-/mm/cm-Abnahme hängt nicht vom Rechnerdatum ab. Weitere Tests
  prüfen neue Tagespräzision zusätzlich, ohne heutige Auflösung zu verlieren.

Abnahme: 85 deterministische/SSR-Assertions und beide TypeScript-Projekte PASS;
vollständige Unit-Suite einschließlich Extrem-/Spannentests
1647 PASS/5 bedingte SKIP (131 Dateien PASS/3 SKIP).
24 Chromium-Komponenten-/Workspace-Ansichten in Light/Dark, einschließlich
320×568,390×844,430×932,768×1024,1024×768,1440×1000, 200%-Schrift,
44px-Detailsziel, erster Touch und Enter schließen/öffnen. Kontrollierter
Host und synthetische Eingaben; kein appweiter Safari-/Geräte-/VoiceOvertest.
Build und alle13 ursprünglichen Budgets PASS; Vergleich auf identischem lokalem
Runtime-/Dependency-Stand (Node24.24.0, identische Lockdatei/Installation): initiales
CSS1756090 B roh/249128 B gzip-9 bytegleich; initiales JS719514→720391 B
gzip-9 (+877 B), Code/Text gzip2054517→2058156 B (+3639 B), Assets151→153.
Kein Byte-/Laufzeitgewinn behauptet; bestehende CSS-Rohgrenze1760000 B bleibt
mit3910 B Reserve knapp. Keine Behauptung verbesserter Forecastgüte,
Feldperformance oder allgemeiner WCAG-Konformität.

Aktuelle Orientierung: W3C WCAG2.2 Recommendation12.12.2024
https://www.w3.org/TR/WCAG22/ (Reflow, Resize Text, Fokus, Zielgrößen).
Apple Weather iPhone26: https://support.apple.com/en-euro/guide/iphone/iph1ac0b35f/26/ios/26
zeigt getrennte Stunden-/Tagesübersicht und aufrufbare Parameterdetails. Daraus
abgeleitet wird progressive Offenlegung, keine Übernahme fremder Schwellen oder
Prognosegenauigkeit. Originalreferenz „MID Design Evolution1.0“ weiterhin ohne
belegbare Originalquelle/Version; historische Recherche nicht wiederholt.

OpenRouterMID r31: genau ein Nullkosten-Reviewauftrag
`mid-de26124-clarity-display-review-20261221-01`, HTTP429 OUTCOME_UNKNOWN,
keine externe Antwort/Abnahme und kein Kostenbeleg. Nur lesender Receipt-Recheck,
kein Inferenzreplay oder bezahlter Fallback. Native Prüfung unabhängig fortgesetzt.

## Historische Donor-Vorqualifikation (vor .650-Promotion)

Die folgenden Angaben dokumentieren den ursprünglichen Donorstand, nicht die
aktuelle Stable, die kombinierte Endqualifikation oder eine Veröffentlichung.

# Prognoseverständlichkeit: Grafik statt Fließtext, angemessene Tagespräzision

## Auftrag und Basis

Neue ausdrückliche Nutzerkorrektur mit Screenshot am21.12.2026. Kleine fachliche
Darstellungsänderung im vorhandenen Forecast-/Designschwerpunkt #1147/#1277.
Promovierte Stable0.9.85.649:
`056ecd78308acbc338a41e3d8c6bb4931aa457d8`, Tree
`a4cdb42c5e1968afebb46678e9422fd1982d016f`.
Main separat `.650`-Quellpaket
`12dd95f8555ccbfc6c4752455e0bf1d0b6308ef6`, Tree
`3f7b04eea36dc0a497207c714c46864dafc6f216`.
Data-Main `b802f605d45a1bc8bc43e89c83025b433f999e41`, Tree
`fdb4215e1bc0012df96d80bcc4f969a26a9d2332`; keine Data-Aktivierung.

## Umsetzung und Akzeptanz

Die echte ForecastWorkspace-Tagesdetailansicht zeigt die Screenshotinformation
als4-Spalten-Tabelle mit direkten Balken und Prozentlabels:00–06/06–12/12–18/18–24
Uhr, getrennte Zeilen >0,2mm und >5mm. Tageswert getrennt79% versus Fenstermaximum47%
im kontrollierten Screenshotfall. Das Raster wird auch im Ensemble-Regentooltip
verwendet. Datenbasis/Memberanzahlen aufklappbar, weiterhin zugänglich. Eigene
MID-Auswertung ist keine amtliche DWD-Vorhersage. Keine Addition/Maximierung der
Fensterwahrscheinlichkeiten, kein PoP×Menge. Fehlend als–, echte0 als0%; doppelte
Fenster und ungültige Wahrscheinlichkeiten nicht durch Null ersetzen. Geschätzte
Ensembleverteilungen und Stundenmax-Fallback erhalten keine vorgetäuschten nativen
6h-Balken. Die bestehenden Rohdaten-/Provenienzqualifikationen werden nicht durch
die neue Grafik ersetzt.

Gemeinsame Tages-Anzeigeregel in Tagesliste/Details/Tabelle, Tagesmengen-Consumer,
Signaldiagrammen und primären Ensemble-Regen-/Windtooltips. Ab lokalem Folgetag
gröber, ab Tag8 weitere Mengenvergröberung;7d/14d-Toggle allein ändert denselben Tag
nicht. Stunden-/Radar-/Messwertformatter unverändert. Regen/Wasser-mm und Schnee-cm
getrennt; positive Spuren <1 statt0. Beispiele an Tag9:13,71mm→ca.15mm,
13,71cm→ca.15cm,23,4kt→ca.25kt. Tatsächliche vorhandene Quantilgrenzen nach außen
gerundet; native Werte, Warnschwellen, Sortierung und Plotgeometrie unverändert.
Punktwerte werden weder in erfundene Mengenklassen noch in künstliche
Unsicherheitsintervalle umgewandelt. Grenzrundung wird als Darstellungsregel
verstanden, nicht als Kalibrierung der ursprünglichen Quantile.

Die5kt/10kmh/2ms/5mph- und1/5mm/cm-Schritte sind ausdrücklich **MID-UX-Policy**,
keine WMO-Messauflösung oder nachgewiesene Prognosegenauigkeit. Neue normative
Ergänzung in MID_PARAMETER_DISPLAY_PRECISION_CONTRACT.md. Unknown lead verwendet
konservative Präzision; lokale Kalendertagsrechnung mit DST und Datumsvalidierung.

## Wissenschaftliche Grundlage und Grenzen

Am21.12.2026 aktuelle Primärseiten gelesen:

- ECMWF Medium-range forecasts:
  https://www.ecmwf.int/en/forecasts/documentation-and-support/medium-range-forecasts
  Ensembleinformationen bis15Tage; Streuung als Unsicherheitskontext.
- ECMWF Forecast User Guide6.1, zuletzt24.05.2026 aktualisiert:
  https://confluence.ecmwf.int/spaces/FUG/pages/673550765/Section+6.1+Medium+Range+Forecasting+-+ENS
  Einzelne detaillierte Lösungen nicht überinterpretieren; Wahrscheinlichkeiten
  und Streuung berücksichtigen; Mittelwerte können Extreme unterschätzen.
- DWD ISABEL-Dokumentation, StandMai2020, als produktspezifische Definition:
  https://www.dwd.de/DE/fachnutzer/landwirtschaft/dokumentationen/isabel/niederschlagswahrscheinlichkeiten_dokumentation.pdf?__blob=publicationFile&v=4
  Wahrscheinlichkeit ist weder Zeitanteil noch Menge/Phase. >0,2/>5mm sind dort
  konkrete Produktschwellen, keine universelle WMO-Regel und kein Nachweis einer
  aktuellen DWD-API oder14Tage-Produktfreigabe. MID vorhandene Schwellen bleiben.

Übertragung auf MID: angemessene Darstellung und unveränderte echte
Modellverteilung. Keine Behauptung, gröbere Zahlen steigerten Forecastskill oder
die neue UI sei durch Nutzerstudien besser. MAE/CRPS/empirische Coverage,
unabhängiger Messdaten-Testzeitraum, Fallzahl realer Wetterereignisse: n/a.
Software-/Integritäts-/Layoutprüfung getrennt von Prognoseverifikation.

## Tatsächliche Vorqualifikation

-61 deterministische/SSR-Assertions am tatsächlichen Formatter, Raster und
 Workspace: Missing/Null/Spur/Extrem, drei Zeitzonen, beide DST-Wechsel, ungültiges
 Datum, Einheiten, unbekannte/duplizierte Fenster, native/geschätzte/Fallback-
 Herkunft, unveränderte Rohwerte und identische7d/14d-Labels.
- Beide TypeScript-Projekte PASS; vollständiger lokaler Vitebuild PASS; alle13
 ursprünglichen Buildbudgets PASS. Kein Budget erhöht, keine neue Dependency.
-24 echte Chromium-Komponenten-/Workspace-Ansichten:320/390/430/768/1024/1440px,
 Light/Dark,200%Schrift und Tastaturöffnung der Datenbasis. Produktionskomponenten
 und CSS-Module mit kontrolliertem Hosttheme und synthetischen Screenshotwerten;
 kein echter Liveprovider-/Geräte-/VoiceOver-/appweiterBrowsernachweis. Tabelle
 bleibt bei großer Schrift innerhalb einer fokussierbaren Scrollregion.
- Fünf bestehende Fachregressionen PASS: DWD-Zeitfenster inkl.Originalintervall-
 Vollständigkeit; Ensemble-Tooltiphelper, MetricDeck, kumulierter Regen,
 Wochenunsicherheit. Vollständige Vitest-Suite NOT_RUN, exakte Version offline
 ENOTCACHED. Vollständige Source-/Produktionsgates fehlen.

Ursprüngliche lokale Zwischenfehler bleiben offengelegt: ungenutzte Imports;
UTC+14-Test musste den tatsächlichen lokalen Folgetag berücksichtigen;200%-Reflow
in320px erhielt eine begrenzte fokussierbare Tabellen-Scrollregion. System-Chromium
war ein defekter Wrapper; tatsächlich ausgeführt wurde der vorhandene
chromium_headless_shell1194. Keine abgeschwächte fachliche Pflichtprüfung.

## Integration und Restumfang

Keine neue Source-PR/Queue/Ready/Claim/Deploymentaktion. Main-.650-Paket betrifft
Current/UTCI und überschneidet diese Prognosepfade im gelesenen Delta nicht;
vor Übernahme trotzdem frisch requalifizieren. Leit-Work übernimmt selektiv auf
tatsächlich promovierter Stable und führt vollständige Pflichtgates bis zur
Veröffentlichung. Historischen1277Draft nicht reaktivieren. Der frühere
Kurzfrist-NoData-/Schneeeinheitendonor08e3929fc1473fafa727860a542146e0cbca2efa
bleibt separat nachzuverfolgen; dieses Paket ersetzt ihn nicht.

Rohdatensicherung und Regressionstestinventar erhalten. Rollback ausschließlich
über geschützten Gegenrelease/selektiven Revert, niemals direkte Main-/Stable-
Writes. Implementiert/lokal teilqualifiziert ist nicht gemergt/veröffentlicht.
Releaseanzahl dieses Pakets0, PR-/Issue-Nettoabbau0, Release-Durchlaufzeit/P95n/a.
GitHub/Library/Webprimärquellen/OpenRouterMID(Status-only,0Modellaufrufe) verwendet.
