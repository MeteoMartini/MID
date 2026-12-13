# MID-Karten 1.36 — Konturintegrität auf Stable .606

## Basis und Koordination

- Verifizierte promovierte Basis: `a00739ef38c4b976a2eab23265c60161b4d2a430`, Tree `329adafbc393a4126127f1234fb41ba133728b07`, Version `0.9.85.606`.
- #1173 wurde nach Transfer seines ursprünglichen Donors geschlossen. Der getrennte Folgecommit `237699297a6a2fa92d09e7d2f06a59154973891e` war nicht vollständig übertragen.
- Dieser Umfang übernimmt ausschließlich noch fehlende Rasterkorrekturen und führt sie mit den neueren .606-Reviewkorrekturen zusammen. Kein vollständiger Import alter Quellcodedateien für Signal- oder Metadatenlogik.
- #1181 bleibt der kanonische Leit-Kandidat; #1180 bleibt dessen koordinierter nächster Vorbereitungsschwerpunkt. Dieser Kartenumfang ist ein geparkter, vorqualifizierter Donor für #422, kein zusätzlicher priorisierter Releasefokus, Claim oder reserviertes Releaseziel.
- Die 36 offenen PRs wurden mit allen 1.049 geänderten Pfaden und erneut gelesenen Head-/Base-SHAs geprüft; die ursprünglichen 14 Folgepfade überschneiden sich mit keinem dieser PRs. Vor Integration erneut abgleichen.

## Fachliche Änderungen

1. **Fehlende Feldwerte bleiben unbekannt.** Vier eigene, primitive, endliche und nicht steigende I1–I4-Wahrscheinlichkeiten von 0 bis 100 sind erforderlich. Der gemeinsame reine Validator ersetzt den gleichwertigen bisherigen .606-Validator, ohne dessen Export zu ändern. Eine tatsächliche Null bleibt gültig.
2. **Keine Interpolation über fehlende innere Stützen.** Koordinaten fehlender Zellen bleiben erhalten. Ein unbekannter in-domain-Punkt mit positivem bilinearem Gewicht sperrt die Probe. Fehlende Werte werden weder mit Null ersetzt noch aus den Gewichten herausnormalisiert. Die bisherige äußere Rasterrandbehandlung bleibt erhalten und ist kein neuer Nachweis eines DWD-Originalfußabdrucks.
3. **NoData-Grenzen werden nicht zugeglättet.** Ringe unmittelbar an unbekannter Stützung behalten ihre nachgezeichnete Grenze. Vollständig bekannte und entfernte Ringe behalten die bisherige Glättung.
4. **Exakte Schwellen.** Gewichtete Abstände zur inklusiven Mindest- und exklusiven Höchstschwelle verhindern künstliche Schraffurinseln bei exakt 60 Prozent. Unmittelbar benachbarte darstellbare Zahlen bleiben unterscheidbar; keine pauschale Epsilon-Toleranz und keine neue fachliche Schwelle.
5. **Gesamt-Schraffur nur bei vollständiger örtlicher Evidenz.** Verfügbare Gefahrenfelder liefern weiterhin eine Untergrenze des Gesamtmaximums. Unter 60 Prozent darf die Gesamtkarte nur schraffieren, wenn die fünf Kurzfrist- beziehungsweise drei erweiterten Felder lokal vollständig sind. Unbekannte, doppelte, ungültige oder bereichsübergreifende Perioden sperren nur diese Schraffur.
6. **Beschriftungsanker innerhalb der Fläche.** Liegt der Schwerpunkt außerhalb einer konkaven Fläche, wird ausschließlich der grafische Anker auf einen tatsächlich enthaltenen Stützpunkt verschoben. Datenzelle, Werte, Akkumulationsfenster und Identität bleiben gebunden.

## Erhaltene neuere .606-Korrekturen

`extremeSignalForCell`, `extremeProbabilityLevelsForCell` und `representativeCell` sind gegenüber der promovierten Basis unverändert. Damit bleiben vollständige Nullfelder gegenüber widersprüchlichen alten Zusammenfassungen maßgeblich; Intensität und Metadaten erklären denselben dargestellten Feldmaximalwert. Schwächere benachbarte Metadaten dürfen einen stärkeren unbeschrifteten Kern nicht erklären. Komponenten ohne enthaltene passende Quelldatenzelle bleiben unbeschriftet.

Der frühere geometrische Ersatzanker ohne enthaltene Quelle aus dem älteren Folgeumfang wird deshalb nicht übernommen. Die jüngere Renderer-Recovery aus .606 bleibt ebenfalls unverändert: `ExtremeOutlookAreaOverlay.tsx`, `extremeOutlookRenderHealth.ts` und deren bestehende Tests werden nicht ersetzt.

## Reproduzierter Stabilitätsfehler und begrenzte Optimierung

Die bisherige Begrenzungsberechnung expandierte sämtliche Feinrasterpunkte einer zusammenhängenden Fläche in vier `Math.min/max`-Aufrufe. Gültige konstante 35×35- und 41×41-Ausgangsraster führten im normalen geprüften Runtime zu `RangeError: Maximum call stack size exceeded`; 25×25 blieb erfolgreich. Dies ist ein reproduzierter Implementierungsfehler, keine Behauptung über eine aktuell produktiv ausgelieferte Rastergröße.

Der Fehler wurde zusätzlich unmittelbar mit dem unveränderten Canvas-Quelltext der promovierten .606-Basis und einem gültigen 35×35-Feld auf Node v24.24.0 reproduziert. Das allgemeine Risiko großer Spread-Argumentlisten ist auch in der [MDN-Dokumentation zu Math.max](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/max) beschrieben; die konkrete Auslöseschwelle bleibt runtimeabhängig.

Ein einziger Schleifendurchlauf ermittelt jetzt dieselben vier Ganzzahlgrenzen. Padding, Reihenfolge, Masken, Geometrie, Schwellen, Farben und Wahrscheinlichkeiten bleiben erhalten. Drei permanente große Normal-/Schraffur-/NoData-Fälle scheiterten zunächst am alten Fehler und bestehen mit dem Kandidaten ohne Stack-Override.

138 vollständige Ausgaben und zusätzlich drei große Referenzausgaben sind bytegleich zum bisherigen wissenschaftlich vorqualifizierten Folgekernel. Nur der einmalige Referenzprozess des alten fehlerhaften Kernels erhielt einen größeren Stack, um seine unveränderte Geometrie als Vergleich liefern zu können. Kandidat, permanente Tests und Projektkonfiguration verwenden keinen solchen Override.

## Performancebeleg und Aussagegrenze

Begrenzte lokale Messung mit drei Warmläufen und sieben abwechselnden Messpaaren. Referenz ist der frühere Folgekernel `237699…`, nicht die promovierte .606-Anwendung. Je Paar wurden gleiche Ausgabehashes geprüft.

| Szenario | Bisheriger Median | Neuer Median | Änderung |
| --- | ---: | ---: | ---: |
| Vollständig, normale Konturen | 163,82 ms | 122,04 ms | −25,5 % |
| Vollständig, Schraffur | 112,35 ms | 86,23 ms | −23,3 % |
| Datenlücken, normale Konturen | 141,15 ms | 119,43 ms | −15,4 % |
| Datenlücken, Schraffur | 101,70 ms | 80,80 ms | −20,6 % |

Hoststreuung bleibt sichtbar. Keine Hochrechnung auf appweite P50/P95, physische Endgeräte oder Releasezeiten; diese Werte sind n/a. Kein Performancebudget, Qualitätsgate oder Testanspruch wurde gelockert.

## Abnahme und Übergabe

- 31 bestehende gezielte Regressionen einschließlich sämtlicher neuerer .606-Karten-Reviewfälle bestanden.
- 54 fokussierte Unit-Tests bestanden: 12 Feldgültigkeitsfälle, 14 Canvas-Schraffurfälle, 19 bestehende Renderer-Recoveryfälle, drei neue große Komponenten und sechs gezielte .606-Integrationsfälle.
- App- und Node-TypeScript sowie Diffprüfung bestanden; 17 vorhandene Preflight-Vertragstests bestanden.
- 50.639 unabhängige direkte Vergleiche des bisherigen .606-Validators mit dem gemeinsamen Validator ergaben identische Resultate für die geprüften primitiven Wetterdatenfälle.
- Die bestehenden ausführbaren Regressionen laden den tatsächlichen importierten Validator. Die frühere sparse Glättungsfixture wurde zu einem vollständig bekannten Raster erweitert; ein widersprüchliches I4-Testfeld wurde monoton korrigiert. Behauptungen zur Feldgültigkeit und deren Gegenbeispiele bleiben erhalten; keine Streichung gültiger fachlicher Assertions.
- Tatsächliche abschließende Browser-/Renderer-Nachweise, unveränderliche Sourcebindungen, Commit/Tree, Remote-Readback und Einschränkungen stehen in der zugehörigen SHA-Übergabe in #422. Lokale Vorqualifikation ersetzt keine geschützte Source-/Produktionsabnahme.

Keine Änderungen an Provider/Worker, Versionen, Dependencies, nativen Artefakten, Release-Workflows oder aktiven Watches. Originaldatenmasken, WMO-/DWD-Provenienz und upstream bereits fälschlich als Null kodierte Werte sind gesonderte Daten-/Consumer-Abnahmen. Geräte-, WebKit-, WidgetKit-, VoiceOver- und Dynamic-Type-Abnahmen bleiben getrennt auszuweisen.
