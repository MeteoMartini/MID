# Verständliche Punktprognose und Modellverteilung

> Für Niederschlagssummen ab drei Stunden abgelöst durch `MID_PRECIPITATION_RANGES_2026_12_23.md` (Nutzerentscheidung 23.12.2026). Für die übrigen Größen weiter gültig.

20.12.2026 · neue ausdrückliche Nutzerkorrektur zum Screenshot · M2612.3.
Verifizierte App-Stable .647: `374b09ba6018a889078fe0b6fa3d3ad801f24c1d`, Tree `9d609290401f06db376b9086494d7d2aba9b2102`. Bestehender R2-Draft #1284, geprüfte Entwicklungsbasis `cb6daa3fdf6edb481e7b709f5cf3994f4a8ed0a7`. MID-Data unverändert `b802f605d45a1bc8bc43e89c83025b433f999e41`.

## Problem und Entscheidung

Der Screenshot stellt eine Mengenklasse 10–20 mm neben einen Modellkern 0,2–5 mm. Unterschiedliche Auswertungen sind fachlich möglich, die zwei gleichartig geschriebenen Intervalle vermitteln jedoch widersprüchliche Grenzen. Ebenso können Tmin/Tmax oder Böen im Modellvergleich vom separaten Prognosewert abweichen.

Die Hauptanzeige zeigt deshalb den **vorhandenen Punktwert**, ausschließlich für die Anzeige nach dem bestehenden Präzisionsvertrag gerundet, beispielsweise **ca. 15 mm**. Das Wort ca. ist keine Unsicherheitsschätzung und kein Beleg für Kalibrierung. Null, positive Spur unter 0,1 und Missing bleiben getrennt. Bekannter Neuschnee wird unabhängig in cm ausgegeben, auch bei unbekanntem Gesamtwasser. Die gemeinsamen DOM-/String-/SVG-/Widget-/Tabellen-Verbraucher verwenden dieselbe Formatierung. Numerische Exporte, Modellwerte, Rangfolge und physikalische Rechenwege werden nicht verändert.

Der gesonderte **Modellvergleich** nennt Tageswerte und den Modellkern P25–P75 sichtbar. Hell bleibt P10–P90, der Strich bleibt der echte Ensemblemedian. Die Kurznotiz erklärt: „Modellstreuung · keine Grenzen der Punktprognose“. Die vorhandene bedienbare Legende erklärt die Abweichung ohne eine unbelegte Ursache zu behaupten. Insbesondere wird MID nicht pauschal als ein einzelner Modellmember beschrieben: Es gibt Fusion, nachbearbeitete Prognosen und ausdrücklich gekennzeichnete Ensemble-Ersatzwerte.

Keine Quelle wird still durch den Ensemblemedian ersetzt. Keine Quantile werden zum Einschließen der Punktprognose aufgeweitet, verschoben oder abgeschnitten. Eine echte separat qualifizierte APR-Modellspanne bleibt zusätzlich abrufbar; die bestehenden Ort-/Feld-/Einheiten-/Lauf-/Zeit-/Coverage-/Member-Gates bleiben unverändert. Historische aggregierte Vergleichsbänder werden nicht allein durch eine neue Überschrift zu APR-zugelassenen oder kalibrierten Unsicherheiten.

## Zusätzlich gefundene konkrete Verbesserungen

- Der mm-Modellvergleich heißt **Niederschlag**, weil das Feld Gesamtwasser einschließlich Wasseräquivalent fester Niederschläge meint; kein Addieren von cm und mm und keine feste Dichteumrechnung.
- Im bisherigen Guide wurden Quantilgrenzen mit dem Punktwertformatter nach innen gerundet: 0,26–5,26 erschien als 0,3–5 mm. Der vorhandene `aprRangeLabel` zeigt nach außen gerundet **0,2–6 mm**. Ein deterministischer Rot-/Grün-Test schützt dies. Originalquantile, Skalen und Bandgeometrie bleiben exakt .26/5.26 und 2,6%/50% im synthetischen Test.
- Prozentzahl und Prozentzeichen bleiben zusammen; `73 %` darf nicht in zwei Zeilen auseinanderfallen. Die Punktanzeige vermeidet überflüssige ,0-Endungen.
- Die nicht mehr benötigte Klassifikation in der Laufzeitformatierung entfällt; vorhandene primitive Klassentests bleiben als historische Fachmetadaten erhalten. Keine neue Bibliothek, Anfrage, Datenautorität oder CSS-Datei.

## Vergleich mit etablierten Anwendungen

| Referenz | Belegter Ansatz | Schlussfolgerung für MID |
| --- | --- | --- |
| Apple Wetter | Stunden-/Tagesübersicht mit abrufbaren Parameterdetails und einstellbaren Einheiten | Klare Hauptanzeige, vertiefende Interpretation auf Nachfrage; keine Behauptung, Apple verwende dieselben Quantile |
| Yr | Erklärt Vorhersageunsicherheit und Mengenintervalle ausdrücklich | Nur tatsächlich vorhandene Modellbereiche als Bereiche bezeichnen; keine Anzeige-Mengenklasse als Unsicherheit ausgeben |
| meteoblue | Trennt Menge und Wahrscheinlichkeit und erklärt mögliche Unterschiede der Berechnungsbasis | Abweichungen beschriften statt Mengen, Wahrscheinlichkeit und Verteilung künstlich gleichzuschalten |

Die Wahl ist eine fachlich begründete Übertragung auf MID, kein nachgewiesener Sieg in einem Nutzertest. Keine aktuelle Benutzeroberfläche eines anderen Anbieters wird aus älteren Hilfetexten rekonstruiert.

## Primärquellen und fachliche Grenzen

- [Apple, Wetter prüfen](https://support.apple.com/guide/iphone/check-the-weather-iph1ac0b35f/26/ios/26): Parameterdetails und Einheiten; kein Beleg für eine spezielle MID-Intervallmethode.
- [meteoblue, Niederschlag](https://content.meteoblue.com/de/forschung-bildung/spezifikationen/wetter-variablen/niederschlag): Menge und Wahrscheinlichkeit beantworten unterschiedliche Fragen. Die dort beschriebenen eigenen historischen Modellauflösungen werden nicht als aktueller MID-Datenstand übernommen.
- [DWD, Niederschlagswahrscheinlichkeit, Mai 2020](https://www.dwd.de/DE/fachnutzer/landwirtschaft/dokumentationen/isabel/niederschlagswahrscheinlichkeiten_dokumentation.pdf?__blob=publicationFile&v=4): Wahrscheinlichkeit bezeichnet weder Menge noch Zeitanteil oder Phase; Schwelle und Zeitraum sind produktbezogen. ISABEL-Schwellen werden nicht auf MID übertragen.
- [ECMWF, ENS mean and spread](https://confluence.ecmwf.int/spaces/FUG/pages/673551056/Section+8.1.2+ENS+Mean+and+spread), geprüft 20.12.2026: Median und Mittel sind verschiedene Größen, besonders für schiefe Niederschlagsverteilungen; eigenständige Kontrollprognosen können außerhalb einer Ensemblehülle liegen. Dies belegt die mögliche Unterscheidung, nicht die Ursache oder Güte des konkreten MID-Beispiels.
- [ECMWF, Ensemble rationale](https://confluence.ecmwf.int/spaces/FUG/pages/673550730/Section+5+Forecast+Ensemble+ENS+-+Rationale+and+Construction): Modell-/Anfangs-/Randbedingungen und Ensembles als Unsicherheitskontext; keine allgemeine fehlerfreie Einzelprognose.
- [Yr, Forecasts and uncertainty](https://hjelp.yr.no/hc/en-us/articles/4402772811026-Weather-forecasts-and-uncertainty): Mengenintervalle und Wahrscheinlichkeit sind unterschiedliche Darstellungen. Fremde Intervallprodukte werden nicht als Freigabe für MID-eigene Klassen oder unqualifizierte Memberdaten übernommen.

Die Entscheidung verbessert die Bedeutung der Anzeige. Eine gemessene Steigerung der Prognosegüte oder empirisch nachgewiesene Nutzerverständlichkeit wird nicht behauptet. Dafür wären getrennte Verifikation bzw. Nutzertests erforderlich.

OpenRouter: begrenzte öffentliche synthetische Fachgegenprüfung, Generation `gen-1797795045-5wMntzygZLyDs8c1i03N`, `z-ai/glm-5.3-20260816:free` / Decart, vollständiges Ende stop und verifizierter Beleg 0 USD. Unabhängig geprüft: Grundtrennung und Tests plausibel, 0,89 bewertet. Die vorgeschlagene pauschale Ein-Modell-Erklärung wird nicht übernommen; die wissenschaftlich abgesicherte eigene Formulierung steht oben. Kein externer Releaseentscheid.

## Koordination und Abnahme

Kleiner Baustein im bestehenden R2-/Design-Schwerpunkt #1284. Kein weiterer PR, Release-Train, Publisher, Ready, Queue oder Claim. Der normative Präzisionsvertrag wird konsistent nachgeführt. Die unveränderten .648-Releasehinweise bleiben beim bereits aktivierten Leit-Kandidaten; die Leit-Integration ergänzt die Hinweise des tatsächlich folgenden Releasepakets nach dessen Requalifikation. Die ursprüngliche Klassenentscheidung ist ausdrücklich als historisch abgelöst markiert. Bestehende fachliche Prüfungen bleiben; ausschließlich die vom Nutzer ersetzte sichtbare Klassenanforderung wird in ihren Tests nachgeführt. Neue native Draft-/Source-/A/B-/Signer-/Consumer-/Produktionsgates des kombinierten Heads bleiben erforderlich. Browseremulation und SSR sind keine physische iOS-/Android-/WidgetKit-/VoiceOver-Abnahme.

Lokale Vorqualifikation auf der genannten Entwicklungsbasis: beide TypeScript-Projekte PASS; vollständige Unitprüfung 1640 PASS und 5 unveränderte Umgebungsskips; Vite-Produktionsbuild und alle 13 ursprünglichen Größenbudgets PASS. Die bestehenden Regressionen für Wochenunsicherheit, A3-Niederschlagsintegrität (23/24/25-Stunden-Tage, 3-Stunden-Intervalle, Missing/PoP), Windlayout und Schneeeinheiten bestehen. Der echte ForecastCockpit besteht 42 Browserzustände mit produktivem CSS; zusätzlich bestehen 24 synthetische Zustände der echten gemeinsamen Mengen-/Modellvergleichskomponenten (320/390/430/768/1024/1440 px, beide Themes, tatsächliche Textverdopplung). Diese zusätzlichen Fälle prüfen Punktwert außerhalb des Modellkerns, unabhängigen Neuschnee, Null/Spur/Missing, Prozentbindung, unveränderte Bandgeometrie und Reflow ohne Label-/Band-/Grenzwertüberlagerung. Keine dieser lokalen Prüfungen ersetzt die neuen vollständigen nativen Gates des integrierten Heads.

Gemäß der exklusiven LC2.52-Leitintegration wird der Baustein als SHA-gebundener codex/-Donor gesichert und in #1284 zur Übernahme gemeldet; kein paralleles Überschreiben des laufenden Kandidaten. Der Donor beansprucht keine Ready-, Queue-, Produktions- oder Datenautorität.

Ergänzende Harness-Abnahme: Die drei bestehenden Browserprüfungen für Tagesmengen, Providerzeit und Bergwetter erhalten die neue sichtbare Punktanforderung, ohne ihre Akkumulations-, Einheiten-, Missing-, Geometrie- und Interaktionsprüfungen zu entfernen. Im Tagesmengen-Harness wurde zusätzlich ein realer CSS-Module-Bündelungsfehler reproduziert und behoben: ein deklarierter Ausgabeort ermöglicht den bestehenden esbuild-Modul-CSS-Transport; ausschließlich die JavaScript-Datei wird ausgeführt und erzeugtes CSS mit eingebunden. CSS wird weder als JavaScript interpretiert noch durch Mockklassen ersetzt. Der ursprüngliche lokale Abbruch bleibt als Harness-FAILURE dokumentiert, nicht als Produktfehler oder Gate-PASS.

Späterer Koordinations-Readback: #1284 ist inzwischen am unveränderten cb6-Head nativ Ready, Source50671487489/1 läuft, sämtliche .648-Aktivierungsaktionen sind verbraucht. Dieser Fachbaustein überschreibt den laufenden Source-Kandidaten daher nicht und wird als nächstes kleines serielles Paket über LC2.52 übernommen. Die .648-Releasehinweise werden auf ihren tatsächlichen cb6-Stand zurückgeführt; kein ungeprüfter Rückeintrag des Donors in den laufenden Release. Keine weitere Versionsnummer reserviert. Providerzeit-Browser-Harness greift auf die echten neuen Tageszeilen und Tagesdetails zu; alle 30 ursprünglichen 23-/25h-/Einzigartigkeits-/Epoch-/Summen-/Geometrieprüfungen bleiben und bestehen. Tagesmengenbrowser vollständig 80/80; Berg-/Wintersportabnahme vollständige 6 Viewports × 2 Themes inklusive allgemeiner Forecast-Navigation und Touch-Ziele bestanden.
