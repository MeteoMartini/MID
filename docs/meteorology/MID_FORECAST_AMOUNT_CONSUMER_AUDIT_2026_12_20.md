# Appweite Prognose-Mengenklassen: Consumer-Delta und Redesign-Abnahme

20.12.2026. Geprüfte promovierte Appbasis .645: Main=mid-stable `35101756990ff3d8e30ab80c6901cd12bd785087`, Tree `bce3e55651d791e2211fd360eea7308efe1efdcd`. Einziger laufender Leit-Nachfolger #1281, Head bei Scopeabgleich `fcab32b016cd50971ca9a601b8b4df3abff2eb91`. Diese fachliche Ergänzung ist kein weiterer App-Train und keine Release-/Versionsreservierung. Rechte und aktive Production-/Stable-/Trusted-Agent-Rulesets gelesen; keine Änderung von Publishern, Datenautoritäten, Workflows oder Schutzgates.

## Umsetzung

Die bestehende Klassentabelle `aprAmountClass` bleibt alleinige Autorität. `forecastAmountFormat` erhält explizite Prognose-Akkumulationsfunktionen; der bisherige `compactPrecipitationAmount`-Export für Karten und Originalwerte bleibt unverändert. `ForecastAmountValue` liefert sichtbaren Klassentext, zugängliche Klassengrenzen und einen sinnvoll gerundeten Modellwert im Detail. `ForecastPrecipitationValue` erhält Gesamtwasser-mm und belegten Neuschnee-cm getrennt. Keine Rechen-, Akkumulations-, Warnschwellen-, Daten- oder Gewichtungsänderung. Keine neue Dependency, CSS-Schicht oder API-Anfrage.

| Verbraucher | Konkreter Anschluss | Fachlicher Schutz |
| --- | --- | --- |
| Bergwetter | 12-h-Tabelle, Tageszeilen, 3-h-Detailintervalle, modellierter Neuschnee −24/+24/+48 h | Höhenstufe, Originalintervalle und Intensitätsfarbe bleiben aus ungerundeten Daten. Mess-/Modellschneedecke bleiben cm-Einzelwerte. Zweistellige Schneemengen-Nachkommastellen im Fenstertitel entfernt. |
| Kurzfrist | 15-min-/Stundenkarten und gewählte Details | Akkumulation bleibt an bestehendes Intervall gebunden; Gesamtwasser und Schneefall bleiben getrennt. Radarintensität bleibt mm/h, keine Klassenumdeutung. |
| INCA | Vorhandene Niederschlagsprognose-Tabelle | Vorhandene verfügbare Modellintervalle; fehlende Menge bleibt fehlend. Keine Provider-/Intervallkonversion. |
| Events | Terminliste und Zusammenfassung für das tatsächliche Ereignisfenster | PoP und Phase separat; genaues Rohaggregat, Zeiten und Originalwarnungen unverändert. |
| Reisen | Zusätzliche Mengenanzeige nur auf als native Tagesprognose qualifizierten Tagen | Kein umetikettiertes Klima-/Wochentrendintervall; klimatologische Gesamtsummen und Schneedecken bleiben getrennt. |
| 7/14d, Tabellen, Widgets und R2-Projektion | Bestehendes Leitpaket #1281 | Dessen DailyPrecipitationValue-/Resolver-/Cockpit-/FourteenDay-/Recode-/Kontrastdateien in diesem Delta nicht parallel verändert. |

Klassen: 0, positive Spur <0,1, 0,1–1, 1–3, 3–5, 5–10, 10–20, 20–30, 30–50, 50–75, 75–100, ≥100 in der jeweiligen nativen Einheit. Untergrenze inklusive/Obergrenze exklusiv; keine Garantiegrenzen oder neuen Konfidenzintervalle. 4,999 bleibt 3–5 statt durch Vorrundung 5–10. Fehlende/nichtnumerische/negative Werte ergeben keine Klasse. Große zulässige Mengen bleiben ungekürzt im Rohwert und Detail. Dieselbe Regel unabhängig vom Horizont; Horizon bestimmt Datenprodukt und separat qualifizierte Unsicherheit. Echte Modellbänder bleiben numerisch/provenienzgebunden, werden nicht in Klassen eingerastet.

## Sonstiger Redesign-Stand: tatsächliche Einbindung statt Dateivorhandensein

Die Quelle registriert 19 Dashboardmodule. Der zwölfteilige Plan R0–R11 ist vollständig als Inventar, nicht als Implementierung. Aktuelle Source-Sichtung:

| Block | Verifizierter Stand | Verbleibende Abnahme |
| --- | --- | --- |
| R0 Fundament | Neues isoliertes CSS-Module-/Komponentenfundament vorhanden | Bestehende 68 globale CSS-Quellen weiter vorhanden; kein vollständiger Neuaufbau behaupten. |
| R1 Shell/Einstellungen | ExperienceSettings tatsächlich im App-Importgraph; Premium/Profi auf bestehender persistierter Auswahl | Vollständige Navigation-/Fokus-/Safe-Area-/Geräteparität am endgültigen gemeinsamen Head. |
| R2 gemeinsame 7/14d | ForecastWorkspace und gemeinsames Modell vorhanden, aber nicht aus App/ForecastCockpit produktiv eingebunden | SevenDayDesignModes und FourteenDayDevelopment weiter echte Lazy-Consumer. Einheitliche Ansicht, Funktions-/Detail-/Analyse-/Exportparität und Legacy-Abbau sind offen. |
| R3 Kurzfrist | Abbestellte Wolken-/Niederschlagsbild-Einstiege entfernt; bisherige Prognosefunktionen erhalten | Vollständige neue Informationsarchitektur nicht mit bloßer Bildentfernung gleichsetzen. |
| R4 aktuell/Orte/Gesundheit | Produktive Bestandsrenderer und bisherige Designfixes | Keine vollständige Neuentwicklung; Favoriten/Heute/App-Detail auf Mengenklassen im Leit-App-Owner nachziehen. |
| R5 Karten/Radar | Produktive native Raster-/Originaldatenrenderer und frühere Fixes | Eigene Karten-/Mess-/Originalfeldverträge und Exportausdehnung erhalten; keine pauschale Klassifizierung numerischer Originalextrema. |
| R6 Warnungen | Amtliche und eigene Produkte getrennt erhalten | Originalwarnungen nicht in Prognoseklassen umschreiben. |
| R7 Klima/46d/Saison | Eigene Produkte weiterhin getrennt | Klimatologische Mittel/Anomalien nicht als tägliche native Prognosespanne ausgeben. |
| R8 Berg/Wasser/Lüftung | Bestehende Module; Berg-Mengenanschluss in diesem Delta | Wasser-/Messwerte und Raten eigenständig; kein kompletter Premium-Neuaufbau. |
| R9 Reise/Event/Flug | Bestehende Planer, Zusatzverbraucher in diesem Delta | Native Prognose vs Klima/Trend sichtbar erhalten; keine volle R9-Parität behaupten. |
| R10 Prognosegüte/Quellen | Bestehende fachliche und technische Diagnostik | Keine neue Forecast-Skill- oder Live-APR-Qualifikation durch UI-Tests. |
| R11 Widgets/Export/Lifecycle | Web-Widget-Day-Werte über Leit-Consumer; übrige Bestandsfunktionen erhalten | Physisches WidgetKit/VoiceOver/iOS separat; Daten-/Maschinenexportpräzision unberührt. |

## Integration und Validierung

Gemeinsame Quelle mit dem Leitpaket ausschließlich selektiv zusammensetzen. Neue UI-Klassen sind keine unveränderte Pixelgeometrie; Breite, Reflow, Licht/Dunkel, Touch und 200%-Text risikogerecht prüfen. Die bestehende ursprüngliche Mountain-CSS-Eigentümerschaft bleibt einschließlich erstem CSS-Import bestehen. Neue Consumer-Tests führen die echten React-Ausgaben aus: Klassen, Null/Spur, Missing, falsche Typen, ungerundete Grenze, getrennte Phasen, verfügbare Schneemenge trotz fehlendem Gesamtwasser und unveränderte Mess-/Ratenformatter. Tests ersetzen keine realen Geräte oder empirische Vorhersagevalidierung.

Freigabe nur über den bestehenden Leit-Chat LC2.52 und Source→SHA-Bot-Merge→nativen Quelltransport→unabhängigen Signer/Consumer→Installer/Worker/Pages→Stable→Katalog. Nach Drift tatsächliche Stable erneut prüfen. Keine Donorschließung vor dokumentiertem Scope-Transfer. Dieses Dokument behauptet keine vollständige appweite Fertigstellung: insbesondere R2-Liveeinbindung sowie verbleibende App-eigene Tages-/Favoriten-/Detailverbraucher sind offengelegt.


### Explizite Testvertragsanpassung

Vier historische Quelltextprüfungen verlangten die alten Einzelwert-Helpernamen in Kurzfrist, Berg und Event. Die neue ausdrückliche Produktentscheidung ersetzt diese Namen gezielt durch den phasenerhaltenden Forecast-Consumer bzw. kanonischen Klassenformatter; alle anderen ursprünglichen Physik-/Phasen-/Schneedecken-/Update-Assertions bleiben erhalten. Tatsächliche React-Ausgaben werden zusätzlich im neuen Consumer-Unit-Test geprüft, insbesondere vorhandener Schnee bei fehlendem Wasserwert.

Der strenge historische Mountain-Vollquellvergleich erhält eine neue exakt gepinnte Delta-Sidecar mit acht inversen Hunken. Ausschließlich seine historische Vergleichskopie wird auf den unveränderten vollständigen .645-Blob zurückgeführt; das ursprüngliche Golden, bisherige SHA-Kette, CSS-/AST-Assertions und reale Kandidatenbrowser bleiben unverändert. Kein Austausch des historischen Goldens und kein Skip bei unbekanntem Quellstand. Das vollständige Kandidatenblob muss dem neuen festgehaltenen SHA entsprechen.

Die tatsächliche Mountain-Browserprüfung erwartet ebenfalls feste Mengenklassen statt alter Punktmengen: eine unabhängige Grenztabelle prüft die Anzeige getrennt von der unveränderten exakten Intervallsummenprüfung; zulässige Schnee-Labels werden als endliche explizite Klassenmenge geprüft. Keine beliebigen Einzelwerte werden mehr akzeptiert. Neue zugängliche Kennzeichnung „Mengenklasse, keine Unsicherheitsgrenzen; Modellwert“ ist Pflicht. Sämtliche zwölf ursprünglichen Viewport-/Theme-Fälle, Stations-, Schneedecken-, Wind-, Tages-/Nacht-, Touch- und Overflow-Assertions bleiben erhalten.


LC 2.52: Nach tatsächlicher Stable .646 df1b0e4c316c3c73bccc57324e655dbfe236dc28 / Tree ce2b6ae38730f10572c2148370bd6f125cb2577e werden die vier App-Anschlüsse und die Nachsicht 7890536248 einbezogen: Inline-1h/3h-Tagesdetails, primäre Radar-2h-/Teilsumme, kanonischer Kurzfrist-Cockpit-String/SVG und Wassersportmatrix. Rohe Summen/Intervallachsen, beobachtete Radarhistorie, unkalibrierte Szenario-Spanne, Marine-/Mess-/Ratenwerte bleiben separat. Die veraltete Inline-Hilfsfunktion mit Missing→0-/Spuren-Schwellen entfällt. R2-Graphintegration bleibt offen. Der frühere 465-Skript-PASS gehört ausschließlich zur geprüften Vorbereitung auf .645 plus .646-Source, nicht zum neuen gemeinsamen Head auf tatsächlicher .646; sämtliche neuen Gates stehen aus.
