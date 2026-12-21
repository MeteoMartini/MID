# Aktueller Integrationsstand · 21.12.2026 · Stable .655

Main=Stable=Tag v0.9.85.655: fb649932b5598e84f420f1a77642c7b15fd99c88 / Tree91cbf068811fe0affb816746c0eb93a413ef40a2. Originalinstaller50849688185/1 und getrennte Code-Revision50852906167/1 erfolgreich. R4 Aktuell/Orte/Pollen sowie R2 Tagesachse und ungenutzte7d-Altansicht veröffentlicht; Donoren#1300/#1298 nach Stabletransfer geschlossen. Die früheren Vorbereitungsangaben darunter sind historisch.

Der LC-Sicherheitskandidat#1306 ist der einzige aktive Source-Train; sein eingefrorener Donor#1305 ist keine weitere Implementierung. Karten#1304 und dieses R3-Paket sind getrennte Folgevorbereitungen. R3 nutzt für Ab jetzt denselben semantisch beschrifteten WeatherWorkspace wie Aktuell/Orte/Pollen; Wetterzusammenfassung, Modellinformationen,90min,24h und alle Fachdetails bleiben erhalten. Die seit .648 ungemountete DWD-Disclosure und24 rein unproduzierte CSS-Regeln entfallen. Unveränderter wissenschaftlicher Originalbildrenderer und historische CSS-Golden werden unabhängig erhalten. Genau gebundene inverse Retirement-Daten dienen ausschließlich dem historischen Vergleich, nie der Produktivdarstellung. C15/C16 verlangen keine tote Oberfläche mehr; ihre aktiven Profil-/Viewportzwecke bleiben erhalten. Keine Änderung der Pflichtinventare, fünf geschützten Planner, Workflows, Budgets, Datenautoritäten oder Wetterberechnung.

R3 ist dadurch weiter umgesetzt, noch nicht vollständig abgenommen oder veröffentlicht. Der letzte lokale Baselinevergleich umfasste24 Chromium141-Profile/168 Zustände plus3 Viertelstundenfälle; das ist ausschließlich der unveränderte .655-Vorgänger. Frische Head-QA, selektiver Leit-Intake auf tatsächlicher Stable und vollständige Produktionsgates bleiben erforderlich. Kein eigener Target/Queue/Ready/Claim/Publisher. R0/R1/R3/R5 bleiben teilweise; R4 nur für die genannten Verbraucher veröffentlicht; R6–R11 weiterhin offen. Native Geräte/VoiceOver/WidgetKit n/a.

---

# Aktueller Integrationsstand · 21.12.2026 · Stable .654

Promovierte Main=Stablefc4e18a20cdc28ec8cb3fb8c2c042aa53add6be6/Tree29427736f0146bb3597ba282bbb2ca0ece89491c. Installer50821837159/1, Nachrevision50825173031/1 und Katalog491360678 erfolgreich. Kanonischer Design-Nachfolger#1303/.655 enthält ausschließlich R4 Aktuell/Orte/Pollen, R2 grobe Tageszeitachse und Stilllegung der nicht importierten SevenDayDesignModes samt CSS.75gesicherte Design-Deltapfade aus53ac1765ab087df3cc8c1022e874cf54051ca916; Native50821348552/1 ist erfolgreiche historische Vorläuferabnahme. Frische Abnahme auf tatsächlicher.654 erforderlich.

Die optionale Umfeld-Latenzänderung wurde nach P1-Leitreview7916405358 aus dem Designpaket entfernt und in der eigenständigen pfaddisjunkten Vorbereitung#1304 gesichert:024671e89a60a859e87335bf402757088929ef1f/Tree2dfecced4a5616e25d416ccb72b4109c1b1b3127. Dort ist der zusätzliche frische-Katalog-Frame-Retry entfernt und die bewährte Zeitbindung wiederhergestellt; tatsächliche React-Probe deckt den14→15UTC-Gegenfall ab. In#1303 sind alle Umfeld-/Kartenhelfer und zugehörigen Prüfungen byteidentisch zu.654. Kein Verzicht auf Pflichtgates, kein zweiter produktiver Train.

Aktueller Handoff: MID_DESIGN_655_INTEGRATION_2026_12_21.md und R-Matrix. Donoren#1300/#1298 erst nach Stable-Transfer schließen. R0/R1/R3/R5 teilweise, R4 in Vorbereitung, R6–R11 weiterhin offen. Historische Darstellungs-/Aufbewahrungsangaben darunter gelten nur für ihren damaligen Stand.

---

# Aktuelle Präzisierung · Stable .648 und Korrektur in #1285

Maßgeblich ist jetzt Stable .648 `a289e2e0c6e4335bb7e5005fc40af9225b458995`, Tree `3ec26193ff7fb3f157528e59984055b1b2d27ca9`. R2-Grundlage und Entfernung des überholten Ab-jetzt-Bildmounts wurden in .648 veröffentlicht. Neueste Nutzerentscheidung: die originale 7d-Stundenkurve beziehungsweise 14d-Ensemble-Übersicht bleibt oben sichtbar, die fünf Einzeldiagramme starten geschlossen und sind unabhängig aufklappbar. Schriftvererbung und tatsächliche Legendengeometrie werden im selben Paket korrigiert.

Aktueller gemeinsamer Quellnachfolger ist #1285 auf tatsächlicher .648; LC2.52 bleibt exklusiver Release-Owner. Details und aktuelle Prüfung in MID_FORECAST_SINGLE_VIEW_2026_12_20.md. R0/R1 sind teilweise verwirklicht; R4–R11 und vollständiges Ab jetzt bleiben offen. Die folgenden Stände sind historische Ausgangsbefunde, keine aktuelle Betriebsautorität und kein appweiter Fertigstatus.

---

# Historische Runtime-Vorqualifikation auf Stable .646

Die bisherige isolierte Vorschau war **keine veröffentlichte Neugestaltung**. Am 20.12.2026 auf www.midwx.app und im exakten Stable-Importgraph geprüft. Die nachfolgenden historischen Ausgangsmessungen gehören zu .643 und werden nicht als aktueller Betriebsstand übernommen.

Verifizierte Basis dieser Runtime-Vorqualifikation: promovierte Stable `df1b0e4c316c3c73bccc57324e655dbfe236dc28`, Tree `ce2b6ae38730f10572c2148370bd6f125cb2577e`, Version .646. Daten-Main `b802f605d45a1bc8bc43e89c83025b433f999e41` unverändert. Die kanonische Leit-Integration #1283 (Nachfolger des historischen Donors #1282) ist separat und enthält zusätzliche Mengenklassen. Beobachtung 20.12.2026 18:38Z: #1283 als Main `8b0c47e488b58aa991461d7f4fdbec2acf0c53de`, Tree `3f5d56f2792aee133c8401bdabe19cd3b1bf49fb` übernommen; Installer 50663880853 läuft, Stable weiterhin .646. Vor Übernahme die dann tatsächliche Stable erneut prüfen und beide Deltas gezielt vereinigen. Keine Aktivierung aus dieser Beobachtung ableiten.

Aktiver Design-Donor ist **#1284** auf tatsächlicher .646. #1277 bleibt ausschließlich historische Vorbereitung auf seinem ursprünglichen Tree und darf nicht parallel aktiviert werden.

**Produktentscheidung:** Beide Detailstufen erhalten dieselbe Premium-Gestaltung. Einstellungen wählen ausschließlich **Kompakt / Profi-Ansicht**. Keine zweite Wetterlogik und kein zweiter Profilspeicher.

**Dieser Quellkandidat ersetzt jetzt den tatsächlichen 7/14d-Laufzeitpfad:** gemeinsamer `ForecastWorkspace`, ein Parameterdiagramm, ein Tageslisten-Renderer, eine ergänzende Datentabelle, pro Tag genau ein aufklappbares Detail. Die alten A/B/C-Primäransichten sind im Cockpit nicht mehr gemountet. Echter Tages-/Folgenachtcharakter, Kalender-Skybars mit 23/24/25h und fehlenden Slots, Mengenklassen und APR-Nachweise, getrennte Wahrscheinlichkeit, Wind/Böen, UVI, Stundenprofil und Ensembleanalyse bleiben angebunden. Modellanalyse und Wetterphasen werden erst auf Nachfrage geladen. Wetteränderungen bleiben unter dem primären Ausblick erreichbar.

Das neue CSS-Modul besitzt seine Fläche und Bedienelemente selbst. Keine 69. globale Gestaltungsschicht. Der gemeinsame Renderer wird bei Bedarf geladen und ausdrücklich in den bestehenden geprüften Offline-Shell-Baum aufgenommen. Aktuelle Budgetgrenzen bleiben unverändert. Der alte `SevenDayDesignModes` wird ausschließlich für historische unabhängige Unit-Fixtures aufbewahrt und darf nicht erneut produktiv gemountet werden.

**Bewusste Vertragspräzisierung:** Alte Source-Tests verlangten die inzwischen abbestellten A/B/C-Umschalter und genaue Legacy-Klassen. Nur diese konkreten Darstellungsannahmen werden durch den gemeinsamen Runtime-Vertrag und die verpflichtende echte Browserprüfung ersetzt. Physik-, Kalender-, Missing-/Null-, Herkunfts-, Signatur-, Wahrscheinlichkeits- und sonstige unabhängige Assertions bleiben bestehen. Die 1103 bestehenden Regressionen und ihre ursprüngliche Shard-Zuordnung bleiben vollständig erhalten. Keine Test- oder Budgetreduktion.

**Grenzen:** R2 ist Quellkandidat, noch keine Stable-Promotion. R0/R1 sind damit nur teilweise verwirklicht. R4–R11 und die vollständige Ab-jetzt-Neugestaltung sind weiterhin offen; die folgende vollständige Bereichsmatrix ist ein Arbeitsplan und keine appweite Fertigmeldung. Native Build-/Geräte-/WidgetKit-/VoiceOver-QA und die vollständige neue Source-/A/B-/Signer-/Consumer-/Produktionskette bleiben getrennte Pflichtnachweise der Leit-Integration.

---

# MID Design Recoding · Grundentwurf und Update-Blöcke

Stand: 20.12.2026. Nutzerauftrag I–IV. **Vorbereitung, keine veröffentlichte Neugestaltung.**

## 1. Verifizierte Ausgangsbasis

| Identität | Belegter Stand |
|---|---|
| App Main = promovierte Stable | `e46ddc9293a06766f54cf05ebf53fac6d7eb0324` |
| Stable Tree | `91ea6a8bbc6816e149f5ae851b38ce9b388f45d9` |
| Version / Baseline / Registry | `0.9.85.643` |
| Installer | `50621712547`, Attempt 1, completed / success |
| Release-Katalog | `v0.9.85.643`, Release `489987549` |
| MID-Data Main | `b1bbf6fa51e397e40815ab831c1c291da5586f27` |
| MID-Data Tree | `08506bb649a61bbd3aa717c2f259f28a0276a45c` |
| Berechtigung | GitHub-Connector: pull/push; Agent-Zone zugelassen; Main/Stable-Guard für aktuellen Akteur nicht umgehbar |
| Laufende Veröffentlichung bei Eingang | Kein in_progress App-Run; spätere Änderungen vor Integration erneut prüfen |
| Bestehender Design-Owner | Draft #1274, Head `97b27c3f42011728ff638e17b90cac6194d72997`, Tree `37546cc6567b915335199f4aa5b79aabd4cf36c5`, NO_QUEUE / NO_READY |

AGENTS.md, MID_BASELINE.json, MID_SOURCE_OF_TRUTH.md, package.json, contracts/index.json,
UI-Architektur-, Präzisions-, Parameterfarben-, Logo- und Release-Train-Vertrag wurden gelesen.
MID-Data bleibt unverändert. Sein Main-SHA ist keine neue Datenautoritätsqualifikation.

## 2. Strukturprüfung von Grund auf

Messung aus dem exakten Stable-Tree, unkomprimierte Quelldateien, **keine Aussage zur übertragenen Startlast**:

| Befund | Messung / Quelle | Konsequenz |
|---|---|---|
| Aufeinanderfolgende globale Gestaltungsschichten | 68 Quellen in `src/styles-src/presentation-order.json`; 93 CSS-Dateien direkt unter src | Neues System bekommt eindeutige Komponenten- und Style-Owner. Keine weitere globale Override-Datei. |
| Sehr große generierte Style-Projektionen | `midPresentation.css` 1.882.509 B; `styles.css` 1.282.674 B | Nicht pauschal addieren: getrennte Aggregate mit Überschneidungen. Alte Regeln je vollständig ersetztem Bereich löschen, Aggregate neu generieren. |
| App-Einstieg enthält zahlreiche Aufgaben | `App.tsx` 487.900 B | Daten-/Lifecycle-Koordination von Shell, Einstellungen und Ansichten trennen. Keine zweite Wetterlogik aufbauen. |
| Prognose verbindet mehrere UI-Generationen | `ForecastCockpit.tsx` 203.723 B, zusätzliche SevenDayDesignModes/FourteenDayDevelopment/EnsemblePanel | Ein Prognose-Workspace, ein Datenprojektor, ein Tagesdetail-Pfad. |
| 7 Tage: eigener Dreifachschalter | Live und Source: Übersicht / Diagramme / Tabelle | Alternativen durch einen gemeinsamen Wetterverlauf mit Tagesliste und ergänzender Datentabelle ersetzen. |
| 14 Tage: zusätzlicher eigener Dreifachschalter plus Ensemble- und Entwicklungsansichten | Live: Ensemble-Übersicht, Entwicklung, Tageskarten, Wetterphasen, Kompass und voller Kalender | Eine primäre Darstellung; vertiefte Ensembleanalyse wird kontextbezogen geöffnet. Keine mehrfachen Tagesübersichten. |
| Ab jetzt: separates DWD-Bild zwischen 90 min und 24 h | Live und beide Source-Einstiege | Bildmount und überflüssigen Einstellungsschalter entfernen. |

Die Live-Prüfung umfasste Aktuell, 7 Tage, 14 Tage und Ab jetzt in der Desktopansicht.
Die übrigen Bereiche wurden anhand ihrer Source-Einstiege und des Dashboard-Modulregisters inventarisiert.
Das ist **keine vollständige visuelle App-Abnahme** und kein Beweis, dass jeder einzelne Bereich einen sichtbaren Layoutfehler aufweist.

## 3. Neue Informationsarchitektur

**Premium-Qualität gilt für beide Detailstufen.** Die Standardauswahl heißt **Kompakt**, die zusätzliche Detailstufe **Profi-Ansicht**. Premium bezeichnet weder einen wählbaren Modus noch einen Tarif oder eine Bezahlschranke.
Die Hauptaufgabe der jeweiligen Seite steht zuerst. Zurückhaltende Flächen, klarer Textkontrast,
wenige Typografiehierarchien und fachlich definierte Farben ersetzen dekorative Kartenverschachtelung.
Logo und vorhandene Wetterpiktogramme bleiben erhalten. Systemschrift vermeidet zusätzliche Font-Requests.

**Profi-Ansicht wird unter Einstellungen → Darstellung gewählt.** Sie ergänzt innerhalb derselben
Komponenten zusätzliche Parameter, Modellvergleich, Quantile, Metadaten und Diagnose.
Es gibt keinen zweiten Layoutbaum und keine alternative Fachlogik.
Warnungen, relevante Unsicherheit, veraltete/fehlende Daten, Einheiten und erreichbare Herkunftsinformationen
bleiben in beiden Ansichten zugänglich. Profi reduziert keine wissenschaftlichen Schutzmechanismen.

Der bestehende gespeicherte `mid:layoutMode` bleibt der einzige Profilzustand:
`standard` wird als Kompakt bezeichnet, `advanced`/historisch `full` als Profi. Die interne Kennung `premium` des bestehenden Komponentenadapters bleibt aus Kompatibilitätsgründen erhalten; sie wählt ausschließlich den kompakten Detailgrad.
Neue Installationen beginnen wie bisher mit `standard`; bestehende bewusste Profi-Wahl bleibt erhalten.
Informationsdichte (`auto/compact/comfortable`) bleibt eine unabhängige ergonomische Einstellung.
Ein Profilwechsel darf weder Orte, Favoriten, Warnungen noch Nutzerentscheidungen zu Modulen zurücksetzen.

Navigation: Aktuell, Heute/Ab jetzt, Vorhersage, Karten und Mehr. Ein konsistenter Ortskopf,
eine Warnstatus-Komponente und ein Navigationseinstieg. Keine zweite Navigationsleiste innerhalb einer Seite.
Smartphone: vertikaler Lesefluss; Tablet/Desktop: adaptive Inhaltsbreite statt gestreckter Handykarte.

### Zielbild für 7 und 14 Tage

1. **Zeitraum:** 7 Tage / 14 Tage; derselbe Workspace und dieselbe Tagesidentität.
2. **Verlauf:** ein Diagramm mit auswählbarem Parameter: Temperatur, Niederschlag, Wind/Böen, Sonne.
3. **Tagesliste:** Datum, Wetterzeichen und Kurzcharakter, Tmin/Tmax, Menge und getrennte Wahrscheinlichkeit, Wind/Böen.
4. **Tagesdetail:** gezielt aufklappen, darin das bestehende kanonische Stundenprofil einschließlich Nacht, Wolken-/Niederschlagsphase und Zeitintervallen.
5. **Tabelle:** ergänzende, für alle erreichbare tabellarische Darstellung derselben Werte. Kein eigener Prognosemodus, keine zweite Datenaufbereitung.
6. **Profi:** vorhandene Ensembleanalyse bei Bedarf laden, einschließlich P25/P75, Modellgruppen, Lauf-/Gültigkeitszeiten, Coverage und Provenienz.

Die erste Woche muss in beiden Zeiträumen dieselben kanonischen Wetterwerte zeigen.
Der Wechsel auf 14 Tage erzeugt keine neue Punktprognose und skaliert Werte nicht um.
Ensemblequantile stammen ausschließlich aus tatsächlich verfügbaren Ensemblewerten; die MID-Punktprognose
wird nicht zum Ensemble-Mittelwert umbenannt. Fehlende Zeit-/Parameterdaten bleiben fehlend.
Tagesmenge, Stundenintensität, Niederschlagswahrscheinlichkeit, Konfidenzindex und Modellübereinstimmung
erhalten getrennte Bezeichnungen und Einheiten. Keine Glättung von Extremen für ein ruhigeres Bild.

## 4. Jeder App-Bereich und sein Update-Block

Alle 19 IDs aus `DASHBOARD_MODULE_DEFINITIONS` sind enthalten. Ergänzende Querschnittsbereiche stehen darunter.
„Neu gestalten“ ist der nächste Implementierungsschritt; es ist keine Behauptung, dieser Bereich sei bereits ersetzt.

| Bereich / aktueller Einstieg | Gemeinsame Premium-Gestaltung / Kompakt | Profi-Ergänzung | Ersetzung / Vereinfachung | Block |
|---|---|---|---|---|
| Aktuelles Wetter (`current`, App.Current) | Ein Wetterkopf, Hauptwert, vier Kernwerte, kurzer Verlauf | weitere Messwerte, Strahlungsproxy, Messwertabgleich | doppelte Kacheln/Details und historische Hero-Styles ersetzen | R4 |
| Meine Orte (`favorites`) | ruhige Ortsliste, Wetter und Warnstatus, Vergleich auf Abruf | Abdeckung, Quellen und lokale Lernqualität | Karten-/Listenvarianten mit gemeinsamem Row-Renderer vereinen | R4 |
| Lüftungsassistent (`ventilation`) | nächstes begründetes Lüftungsfenster, Sensorstatus | Feuchte-/Taupunktverlauf und Kriterien | gemeinsame Status-/Wertbausteine | R8 |
| Berg- und Wintersport (`mountain`, MountainWeather) | Höhe, Berg/Tal, Schnee, Wind und Sicherheitskontext | Profile, Schichten, Lauf-/Stationsdetails | gleiche Stations-/Messwertkarten; Schneearten strikt getrennt | R8 |
| Wassersport (`water`, WaterSportsPanel) | Pegel/Gezeiten, Wind, Wasserbedingungen | Modell-/Messreihen, Repräsentativität und Abdeckung | amtliche Messung, Modell und Risikoansicht sauber ordnen | R8 |
| Warnungen und Gefahren (`warnings`) | amtliche Warnlage vor ergänzenden MID-Hinweisen | Kriterien, Scope, Originalquelle, Änderungsverlauf | gemeinsame Warnkarte; keine gemischte Ampelautorität | R6 |
| Extremwetter-Ausblick (`extreme-outlook`) | Karte, Zeitfenster und klarer MID-Status | Ereignisschwellen, Wahrscheinlichkeit, Modellabdeckung | Kartenlegenden und Provenienz mit R5 teilen | R6 |
| Kurzfrist (`short-term`, ShortTermForecast/ShortTermRibbon) | Ereignis → 90-min-Verlauf → 24-h-Profil | Wolkenschichten, Taupunkt, Strahlung, Quellen | DWD-Wolken-/Niederschlagsartbild aus Ab jetzt entfernen; zwei Einstiegspfade zusammenführen | R3 |
| 7-Tage-Prognose (`forecast`) | gemeinsamer Wetterverlauf und Tagesliste | Modellvergleich / vollständige Stundenparameter | SevenDayDesignModes-Dreifachansichten nach Funktionsparität entfernen | R2 |
| Radar/Satellit/Komposit (`composite`) | Karte, Layer, Gültigkeitszeit und Quelle | Originalprodukte und kombinierbare fachliche Layer | eine Kartenshell statt zusätzlicher Kartenrahmen | R5 |
| 14-Tage-Ensemble (`ensemble`) | derselbe Verlauf und dieselbe Tagesliste wie 7 Tage; echte Unsicherheit sichtbar | Ensemblepanel mit Quantilen und Modellgruppen | separate Development-Dreifachansicht, doppelte Tageskarten und Vollkalender ersetzen | R2 |
| Trend 14d+ (`long-range`) | Perioden und Abweichungen statt scheinpräziser Stunden | Multi-Modell-/Membervergleich und Wochen-Coverage | ein Periodenrenderer für 46 Tage und Saison | R7 |
| Klima (`climate`) | Monats-/Saisonbild mit Referenzperiode und Einheiten | Verteilung, Windrose und Detailreferenzen | gemeinsamer Perioden- und Abweichungsrenderer | R7 |
| Prognosegüte / Rückblick (`forecast-verification`) | verständlicher Vergleich Prognose/Messung mit Stichprobenumfang | CRPS, Fehlermaße, unabhängige Referenzen und Qualitätsdiagnose | ein Beleg-/Qualitätslayout, keine erfundenen Gütescores | R10 |
| Reiseplaner (`travel-planner`) | Reisezeitfenster, Ort, Zeitraum und Wetter-/Klimabezug | Quelle, Modellhorizont und Verteilungen | gemeinsame Orts-/Zeitraumauswahl und Ergebniszeilen | R9 |
| Eventplaner (`event-planner`) | Termine, Zeitfenster und begründete Umsetzbarkeit | Kriterien, Aktualisierung und Modellvergleich | vorhandenen EventAdvice wiederverwenden, kein zweiter Wetterscore | R9 |
| Flugmeteorologie (`flight-meteorology`) | klarer Einstieg zum fachlichen Werkzeug mit amtlicher Briefing-Abgrenzung | Meteogramm, Druckflächen, Querschnitt und Streckenanalyse | gemeinsame Plot-/Zeit-/Quellenbausteine, Fachfunktionen erhalten | R9 |
| Wetterkarten (`weather-maps`) | gemeinsame Karte mit verständlichen Auswahlmöglichkeiten | Modell/Run/Höhe/Originaldaten und Export | gemeinsames Layer-/Legenden-/Zeitlayout mit Komposit | R5 |
| Widgets / PNG (`widget`) | einfaches konfigurierbares Ausgabeformat | Parameter-/Quellen-/Exportoptionen | dieselben Werte und fachlichen Renderer wie App | R11 |
| Ortskopf / Suche / Hauptnavigation | ein Einstieg und ein einheitlicher Ortskontext | gleiche Navigation, zusätzliche Werkzeuge über Mehr | parallele Drawer-/Bottom-/Cockpit-Logik konsolidieren | R1 |
| Einstellungen / App-Info / Impressum | Premium/Profi, Theme, Einheiten, Optionen logisch gruppiert | Diagnose kontextbezogen | keine technische Release-/Pipeline-Sprache im Produktfluss | R1 |
| Wetter im Umfeld / LocationIntelligence | kompakte Umgebungskarte im Ortskontext | Quellen-/Raster-/Zeitdetails | Kartenshell R5 nutzen; Orts-/Viewportbindung erhalten | R4/R5 |
| Pollen / Luftqualität / UV / Astronomie | fachlich eindeutiger Gesundheits-/Tageskontext | Parameter, Station, Referenz und repräsentative Zeit | gemeinsame Messwert-/Quellenkomponente; Messung und Modell trennen | R4 |
| Prognoseänderungen / Wetterzwilling / Messstation | Änderung mit gleichem Zeitraum und Datenkontext | Lern-/Referenz-/Abdeckungsbelege | gleiche Qualitätsbausteine wie Prognosegüte | R10 |
| Push / Event-Center / verbundene Sensoren | wirksamer Zustand und reparierbare Fehler | Ende-zu-Ende-Diagnose | zentrale Status- und Einstellungsbausteine; keine neue Polling-Kette | R1/R10 |
| Start / PWA / Offline / Update / Sync / Backup | verständlicher Lade-/Stale-/Reparaturzustand | technische Details bei Bedarf | Lifecycle-/Persistence-Engine erhalten; UI entkoppeln | R11 |

## 5. Ausführbare Reihenfolge und Abnahme der Blöcke

| Block | Liefergegenstand und Altcode-Abbau | Akzeptanz vor Übernahme |
|---|---|---|
| R0 · Fundament | Tokens, Typografie, Surface, Value/Status, Control, PlotFrame, Detail und Source; CSS Modules mit einem Owner. Keine neue globale Datei in presentation-order. | Theme-/Kontrast-/Reflow-/Keyboard-Prüfung; Importgraph ohne historische Cascade; gleiche Parameterfarben. |
| R1 · Shell / Einstellungen | Ortssuche, Warnstatus, Navigation, Premium/Profi und ein Dialogsystem extrahieren. Bestehenden Profilkey weiterverwenden. | Favoriten/Ort/Profile bleiben nach Neustart/Sync erhalten; Safe Areas, Tastatur, Fokus und Schließen funktionieren. |
| R2 · 7/14 Tage | ForecastWorkspace an die wirklichen App-Daten und Stunden-/Ensemblemodule anschließen. Nach belegter Funktionsparität alte Schalter, Renderer und ausschließlich zugehörige Styles entfernen. | erste 7 Tage in beiden Horizonten identisch; gleiche Tabelle/Details; Null/fehlend/Extreme, Ensemble- und Tages-/Nachtparität; Rücknavigation und Exporte. |
| R3 · Ab jetzt | Bild entfernen; danach einen gemeinsamen 90min-/24h-Renderer für beide Navigationseinstiege. | kein Bildmount/Import/Abruf/Toggle; originales Radar und übrige Karten bleiben funktionsfähig; Intervalle und Nowcast-Vorrang unverändert. |
| R4 · Aktuell / Orte / Gesundheit | neue Current-, Ortszeilen- und Messwert-Komposition; schichtweise alten Hero-/Kachelcode löschen. | gemessen/modelliert/geschätzt, Zeit und Ort korrekt; lange Namen, Pollen/AQI/UTCI-Missing-Fälle, Ersttipper. |
| R5 · Karten | gemeinsame Shell, Toolbar, Timeline, Legende und Probe; bisherige Kartenadapter erhalten. | echte Originalfelder, NoData-Masken, CRS, Zeitsemantik, Legenden, Pan/Zoom/Resize, Reduced Motion, GPU-Recovery und Export. |
| R6 · Warnungen | amtliche und MID-Bewertungen in getrennten, wiederverwendbaren Karten; doppelte Warnübersichten abbauen. | amtlicher Scope, Beginn/Ende, Stufen und Quelle erhalten; kein Profi-Filter für kritische Warnungen. |
| R7 · Klima / Langfrist | ein Periodenlayout; Tages-/Wochen-/Saisonsemantik beibehalten, historische Shells ersetzen. | Referenzperiode, absolute Werte/Anomalien, Memberzahl, fehlende Wochen und Unsicherheit korrekt. |
| R8 · Sport / Sensoren | Berg/Tal, Schneemessung, Wasser und Lüftung auf gemeinsame Karten-/Profilprimitive migrieren. | Schneedecke vs. Neuschnee, Station/Entfernung/Höhe/Zeit, Gezeiten-/Pegelbezugsflächen, sichere Verhaltenshinweise. |
| R9 · Planer / Flugwetter | gemeinsame Eingaben und Resultate; keine eigenen konkurrierenden Detaildialoge. | Termin-/Zeitzonen-/Routen-/Prognosegrenzen; EventAdvice unverändert; amtliche Flugbriefing-Abgrenzung. |
| R10 · Qualität / Historie | ein Evidence-/Status-System für Modelllauf, Zwilling, Referenzen, Änderungen und Diagnose. | vergleichbare Intervalle und Quellen, echte Stichproben, keine n/a→0-Umdeutung, kein neuer Sammler. |
| R11 · Export / Lifecycle | Widget-/PNG-Darstellung und Systemzustände an dieselben Primitive anbinden; Rest-CSS nach Nutzungsbeleg löschen. | gleiche Werte/Einheiten/Farben, Offline/Update/Rollback, native/WidgetKit separat und vollständige Source-/Produktionsgates. |

Ausführung: zuerst R0/R1, dann R2 und der eng abgegrenzte Bildabbau aus R3; anschließend R4–R11 nach Nutzen und Abhängigkeiten.
Das ist eine Arbeitszerlegung, keine gleichzeitige Aktivierung von zwölf Baustellen.
Genau ein App-Train; höchstens zwei priorisierte Vorbereitungsschwerpunkte. Der Design-Recoding-Auftrag gehört
zum vorhandenen Designschwerpunkt, neben der bestehenden unabhängigen Toolchain-Vorbereitung.
Bestehende Donoren werden selektiv übernommen oder nach dokumentierter Ersetzung geschlossen; kein paralleler Design-Publisher.

## 6. In diesem Kandidaten konkret vorhanden

- Ein neuer `ForecastWorkspace` mit CSS Modules, gemeinsamem Präsentationsmodell, Premium-Default, Profi-Ergänzung,
  7/14-Schalter, Parameterverlauf, Tagesdetails und Tabelle. Der vorhandene wissenschaftliche `HorizonSignalChart`
  wird wiederverwendet; kein zweiter Kurven-/Skalenalgorithmus.
- Eine isolierte React-Vorschau mit Theme- und Profilwahl, echten Marken-/Wetterassets und deutlich gekennzeichneten
  synthetischen Beispielen. Keine Beispieldaten im produktiven Datenpfad.
- Der neue Workspace ist **noch nicht** im produktiven ForecastCockpit verdrahtet. Die alten 7/14-Renderer
  sind deshalb im App-Code noch vorhanden. Deren Entfernung gehört zur noch offenen R2-Funktionsparitätsabnahme.
- Im Source-Kandidaten entfernt: DWD-Bildmount und Import in beiden Ab-jetzt-Einstiegen sowie der unbenutzte
  Einstellungsschalter. Der alte Backup-Schlüssel bleibt lesbar, löst aber keine Anzeige aus. DWD-Originalprodukt-/
  Worker-/Zoom-Code wird nicht global gelöscht, weil sein eigenständiger Schutzumfang unverändert bleibt.
- Bestehende Ansichtsoptionen im Source-Kandidaten als Premium und Profi-Ansicht bezeichnet. Das allein
  ist noch keine vollständige appweite Premium-Neugestaltung.
- Ein alter Test forderte ausdrücklich das jetzt abbestellte Bild. Diese einzelne Positivforderung wird durch
  Negativprüfungen für beide Einstiegspfade und den Einstellungsschalter ersetzt. Alle übrigen 90min-/24h-,
  NoData-, Originalprodukt- und Zoomprüfungen bleiben erhalten.

## 7. Prüfung und klare Grenzen

Die Quellprüfung und Tests werden im zugehörigen Ausführungsbeleg mit exakten Ergebnissen geführt.
Die Vorschau lässt sich lokal bauen. Die Cloud-Browserverbindung zum lokalen Entwicklungsserver wurde
mit `ERR_CONNECTION_REFUSED` abgewiesen; keine visuelle Abnahme der neuen Oberfläche behaupten.
Kein physisches iPhone/iPad/Android, kein VoiceOver, kein WidgetKit und kein nativer Build sind hier abgenommen.
Die neue Komponente ist nicht als produktiv, vollständig barrierefrei oder releasefähig zu bezeichnen.

Verbindliche Zielmatrix vor R2-Integration: 320/390/430/768/1024/1440 CSS px, Hoch/Quer, Light/Dark,
Premium/Profi, Text 100/200 %, Browserzoom/Reflow, lange Ortsnamen und lokalisierte Beschriftungen.
Tabelle und Diagramm erhalten erreichbare Textalternativen. Ein horizontal scrollbarer Datenbereich
darf keine gesamte Seite horizontal scrollbar machen. 44px Hauptbedienflächen sind MID-Ziel; WCAG 2.2
AA 2.5.8 hat eine eigene kleinere Mindestanforderung und Ausnahmen, daher kein pauschales Gleichsetzen.

Primärquellen, am 20.12.2026 geprüft:
- https://www.w3.org/WAI/WCAG22/Understanding/reflow
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum
- https://developer.apple.com/design/human-interface-guidelines/typography

## 8. Übergabe an die Leit-Integration

Draft / NO_QUEUE / NO_READY. Keine Version durch Branchname reservieren. Kein MID_RELEASE_TARGET für diesen
noch nicht qualifizierten Gesamtumbau. Vor Integration frisch Main/Stable, alle offenen PRs und #1274 lesen.
Die drei bestehenden App-Dateien überschneiden sich mit #1274: nur gezielte Hunks übernehmen, niemals
den vollständigen alten Kandidatenbaum. Seine fachlichen Verbesserungen zu Mengen, Fokus und Reflow
bleiben als Donor erhalten; diese Architekturentscheidung darf deren offene wissenschaftliche Gates nicht verdecken.

Ein integrierter Bereich zählt erst nach Funktionsparität, entfernter alter Implementierung, messbarer Lastprüfung,
aktuellen Reviews und allen vorgeschriebenen Gates als abgeschlossen. Kein pauschales Löschen der 68 Stylesheets.
Nur der etablierte Source-Gate → SHA-Bot → nativer Transport → Signer/Consumer → Installer → Stable → Katalog-Weg
darf veröffentlichen. Vorher kein Donor- oder Aufgabenabschluss mit behaupteter Stable-Lieferung.


## 9. Lokale Abschlussbelege dieses Entwurfs

- Reproduzierbares `npm ci --ignore-scripts --no-audit --no-fund`: PASS.
- Beide TypeScript-Projekte (`tsc -b`): PASS.
- Produktions-Vite-Build der kleinen Bestandsänderung (`npm run build:vite`): PASS.
  Das ist kein vollständiger Standard-Prebuild-/Source-/Installer-Nachweis.
- Isolierter Vorschau-Build mit eingebetteten offiziellen Logos: PASS; HTML benötigt keine externen Script-/Stylesheet-Dateien.
  Das Vorschauartefakt enthält React, zwei große PNG-Markenassets und kanonische Farbtoken als Quelldaten;
  seine Größe ist kein App-Startlast-Benchmark. Der neue Workspace ist noch nicht im App-Importgraph.
- Unit-Suite: 1.449 PASS, 5 bedingte SKIP, 123 Dateien PASS / 3 SKIP.
  Enthalten: 14 neue Daten-/Markup-Prüfungen; SSR ist keine Browser- oder Interaktionsabnahme.
- Vorhandene DWD-Originalprodukt-/Zoom-Prüfungen und aktualisierter Heute-Vertrag: PASS.
- `git diff --check`: PASS.
- Modulabdeckung aus dem tatsächlichen Dashboard-Register: 19/19, 12 Update-Blöcke.
- Better Design: Strukturprüfung des neuen Komponentenquelltexts PASS; Textprüfung ohne kritische/schwere Befunde,
  kleiner Hinweis zur dreiteiligen Beschriftung „Werte als Tabelle“ bewusst zugunsten der Klarheit beibehalten.
  Keine geometrische Browserprüfung und keine vollständige Accessibility-Zertifizierung.
- OpenRouter MID: nur Status und Live-Katalog gelesen (Nullkostenlimit und freie Quote vorhanden).
  Keine Inferenz, keine Originalantwort und kein externes KI-Review behauptet.
- Attachments: horizontales Light-Logo bytegleich mit Stable; Dark-ZIP abweichend.
  Keine ungeprüfte Übernahme: Die Vorschau verwendet beide aktuellen GitHub-Markenassets.
- Frischer Parallelabgleich: #1276 betrifft CI-/Runnerpfade, mit diesem Entwurf pfaddisjunkt.
  #1274 überlappt App.tsx und ForecastCockpit.tsx; Übernahme nur selektiv durch die Leit-Integration.

Die alten 7/14-Dreifachansichten sind weiterhin eine offene Integrationsaufgabe und werden nicht als ausgeliefert entfernt ausgegeben.


## Beschleunigte Umsetzung · Folgepaket R1

Die Premium-/Profi-Wahl ist jetzt als eigene kontrollierte Komponente tatsächlich in App.SettingsManager eingebunden.
Sie ersetzt den alten Buttonblock vollständig; bestehender mid:layoutMode und setLayoutMode bleiben alleiniger Owner.
Native Radiogruppen, Fokus und 72px Labelziele; eigene kleine CSS-Module-Datei. Der bisherige doppelte Vorschau-Renderer
und seine unbenutzten Styles wurden entfernt. Der Source-Prüfer folgt der neuen exakten Komponentenbindung und prüft
weiter alle elf Inhaltsgruppen/neun Einstellungsrouten; historische SHA-gesperrte Apply-Logik bleibt erhalten.

Der gemeinsame Prognosekern erhält die notwendige onSelectDay-Brücke zum kanonischen Stundenprofil, einen Ortskontext
zum Zurücksetzen temporärer Details und einen abschaltbaren Horizontschalter für die bestehende Hauptnavigation.
Echte geordnete P25/P75-Werte werden innerhalb P10/P90 erhalten; ungültige innere Quantile werden nicht gezeichnet.
Dies bereitet R2 vor, ersetzt aber noch nicht dessen vollständige Funktionsparitäts- und Browserabnahme.

### Integration auf Stable .644

Der Bildmount und der ungenutzte Schalter für das amtliche Wolken-/Niederschlagsbild
wurden aus beiden Ab-jetzt-Einstiegen entfernt. Die durch MID_BASELINE geschützte
Originalprodukt-Implementierung `DwdPrecipitationTypeRadar.tsx` bleibt unverändert
versioniert und wird weiterhin von ihren unabhängigen Quellen-, Zeit-, Originalpixel-
und Geometrieprüfungen geprüft. Sie ist ausdrücklich dormant; der Reachability-Guard
verbietet ihre unbeabsichtigte Rückkehr in den Produktionsgraph. Dies aktiviert weder
einen Ersatzlayer noch eine zweite Bild- oder Prognoseansicht. Eine spätere vollständige
Quell-/Backend-Bereinigung ist ein eigenes kohärentes Paket nach Vertragsinventur.
