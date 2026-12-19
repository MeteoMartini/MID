# Design Evolution: tatsächliche Übernahme und verbleibende APR-Datenadmission

## Verifizierte Ausgangslage am 19. Dezember 2026

Die pauschale vollständige Übernahme der alten Design-Entwürfe war nicht belegt. Der 54-Pfad-Donor #1150 auf `888aad245b63c30bc27ce1caa9f57ae48378626d` enthält erhebliche noch fehlende Produkt-/QA-Hunks. APR #1148 auf `50dd20078c2f69535d2f4219bb491c9109455186` wurde ebenfalls nur teilweise geliefert. Beide werden in diesem bestehenden Designfokus selektiv konsolidiert, ohne einen zusätzlichen produktiven Release-Train.

Aktuelle tatsächliche Stable ist .638, `349f64dd9493cbe29759deb57619cce8187ff715`, Tree `2220588a65b6cbe169153803e5cc41d428808324`. Release .638 ist seit 19.12.2026 22:47:24 UTC veröffentlicht; Originalinstaller `50548006550/1` SUCCESS. Die unabhängige Datenversorgung bleibt unverändert auf MID-Data Main `ddcd4633f2758b16d19647ee32e2f93b028d3c46`. Eine Main-Identität ist keine neue Datenpublisherautorität.

39 registrierte Verträge, acht aktive Rulesets, Connectorrechte und offene PRs geprüft. Die fünf geschützten Planner sowie sämtliche Security-, Workflow-, Dependency-, Target- und Versionsdateien bleiben gegenüber tatsächlicher Stable unverändert. Insbesondere wird der von #1266 bearbeitete `scripts/test-maplibre-precip-probability-09390.mjs` nicht aus dem alten APR-Donor zurückgesetzt. Der alte Branchname von #1150 reserviert keine neue Version.

## Konkrete Umsetzung

| Anforderung | Übernahme und tatsächlicher Umfang |
|---|---|
| Präzise Stundenauswahl | Fehlende Home/End-/Pfeilbedienung und DOM-Stundenidentitäten; tatsächliche 44-px-Stepper, keine unsichtbaren überlappenden Trefferflächen. |
| Kurven, Lücken und Quantile | Gemeinsame Stunden-/Rangegeometrie, unterbrochene Reihen bei fehlenden/mehrdeutigen Epochen, sichtbare Einzelstunden und kollabierte Quantile; echte Extrema und 23/25-h-Tage erhalten. |
| Einstellungen | Logische Fokus-Rückgabe auch bei ersetzten/entfernten Öffnern, sichtbarer Tastaturfokus in der Navigation, Reflow und Schließen-Ziele, erhaltene Auswahl/Persistenz. |
| Gemeinsame Dialoge | Anchor-Replacement/Layoutshift und Gesten-Sitzungen; bestehende .628-Escape-/Timer-/Unmount-Korrektur bleibt erhalten. |
| Ensemble-Details | Bestehende Detailinteraktion/-Reflow-/ARIA-Hunks und tatsächliche Browserprüfungen statt neuer paralleler Overlay-Engine. |
| Widget-Vorschau | Tastaturzugang, gemeinsame Kurven-/Lückengeometrie. Die neueren .635/.637-Kontrast- und lokalen Theme-Tokens bleiben erhalten; alte 42-%-Farbrezepte werden nicht zurückimportiert. |
| Mengenpräzision | Fehlende gemeinsame Formatterpfade für INCA, Berg-, Event- und Reiseansichten, Niederschlag/Neuschnee/Schneedecke getrennt. Keine Rundung von Rechenwerten/Schwellen/Maschinenexporten. |
| Niederschlagsintegrität | Vollständigkeitsgate vor täglichen Membermengen/-wahrscheinlichkeiten, fehlende Quantile nicht als Null; versionsgebundene Cache-Admission und sichere JSON-Wiederherstellung. |
| Adaptive Niederschlagsspannen | Strikter vorhandener APR-Selector/Source-Evidence-Validator plus gemeinsame Tagesdarstellung in 7-/14-Tage-Karten/-Tabellen und App-/Widget-Kurven/-Karten. Die optionale `EnsembleDay.precipitationRange` wird ausschließlich nach vollständiger Admission verwendet. |

Die Horizontauswahl verändert keine Verteilung: bis 24 h bleibt ein vorhandener Best-Match-Wert primär und eine qualifizierte Modellspanne zusätzlich zugänglich; anschließend bis sieben Tage P25–P75, danach bis 14 Tage P10–P90, soweit die strengere Admission besteht, sonst P25–P75. Jenseits 14 Tagen wird kein Tageskorridor erfunden. Datum, Standort, Zeitzone, vollständiges Fenster, Phase, Einheit, frische Laufprovenienz, unabhängige Gruppen, Memberabdeckung und effektive Stichprobe werden geprüft. Keine Vorlauf-Multiplikatoren und keine Summe täglicher Quantile. Native Phasen-/Wochen-/Saisonprodukte benötigen eigene fachliche Qualifikation.

**Wichtige offene Abhängigkeit:** Ein validierter Transporttyp ist kein Quelladapter. Der bestehende operationelle Abruf erzeugt weiterhin keine unabhängig qualifizierte `precipitationRange`. Separat geladene Update-Metadaten und gezählte Antwortmember beweisen weder die tatsächliche Antwort-Laufidentität noch einen extern verifizierten Sollroster. Ohne diese Belege bleibt der bisherige bekannte Wert sichtbar; eine fehlende Spanne wird nicht als Trockenheit, Klassenintervall oder Scheinkorridor ausgegeben. Die sichtbare Live-Aktivierung und APR3–5 bleiben deshalb in #1147 offen. Diese Dokumentation behauptet keine vollständige produktive APR-Verfügbarkeit.

Offizielle Quellen am 19.12.2026 erneut geprüft:
- https://open-meteo.com/en/docs/ensemble-api — Einzelmember und stündliche Interpolation, teils gröbere native Zeitauflösung.
- https://open-meteo.com/en/docs/model-updates — separate Update-Metadaten und eventual consistency, keine automatische Bindung an eine konkrete Antwort.
- https://open-meteo.com/en/docs/single-runs-api — laufselektierter Forecast-Endpunkt; kein hier nachgewiesener nativer Ensemble-Einzelmembervertrag.

## Tatsächliche Prüfungen und erhaltene Fehlhistorie

- Kombinierter .637-Zwischenstand: 1.416 Unit-PASS/5 bedingte SKIP, beide Types und Produktionsbuild bestanden. 38 gezielte Regressionen zunächst 32 PASS; vier direkte lokale Aufrufe scheiterten wegen fehlendem `node_modules/.bin` im PATH und zwei Donortests verlangten das überholte Farbrezept. Gleiche Prüfungen mit dem regulären Tool-PATH beziehungsweise erhaltener neuerer Palettensemantik anschließend bestanden.
- Neuer .638-Stand: 1.433 Unit-PASS/5 bedingte SKIP, 124 Testdateien PASS/3 SKIP. Der vorherige gleichzeitige Unit-/Browserlauf hatte sechs unveränderte 5-s-Timeouts, keinen Assertion-PASS; diese FAILURE bleibt erhalten. Der frische .638-Lauf wurde ohne gleichzeitige Browserlast ausgeführt; keine Assertion oder Testfrist geändert.
- Unveränderte historische CSS-Abnahme: 117 freigegebene extrahierte Deklarationen, 1.120 Duplikate und reihenfolgeabhängige .169-Kaskadengleichheit bestanden. Eine eng begrenzte Vorprojektion bindet die vollständigen Kandidaten-/Stable-CSS-Blobs und exakt eindeutige Invershunks. Produktionskaskade, Original-Golden und sämtliche bisherigen Prüfungen bleiben erhalten. Unreviewte Zusatzbytes müssen scheitern.
- Ein alter Trefferflächen-Test verwendete thermische Gültigkeitsintervalle als Auswahlzellen. Der Originalfehler bleibt belegt; nun werden die tatsächlich gemeinsamen Impact-/Stundenzellen bei unveränderter Geometrie-/Pixel-/Rand-/Center-Toleranz geprüft. Die neuere thermische Intervallgeometrie wird nicht verkürzt oder umetikettiert. 320-px-Matrix mit Light/Dark, Classic/Next, Band/Squares und zusätzlichen Touch-/Textzuständen bestand. Vollständige frische Matrix ist separat zu dokumentieren.
- Lokale Ensemble-Browserprüfung: vollständiger Originallauf erfolgreich. Dialog-/Settings-Matrix hat zahlreiche Originalprofile bestanden, danach CDP-Timeout; dies ist kein Gesamt-PASS. Frische Gesamtqualifikation bleibt nötig. Der defekte `/usr/bin/chromium`-Starter und der separate volle Chrome-Socketfehler sind historische lokale Fehlstarts. Die vorhandene Chromium-Headless-Shell führt den unveränderten Browserprüfer aus; keine Sandbox-/Berechtigungsänderung.
- OpenRouter MID: Nullkostengates und exakter freier Prime-Intellect-Endpunkt geprüft. Auftrag `mid-de-20261219-apr-horizon-independent-review-01` meldet HTTP429/OUTCOME_UNKNOWN; Receipt gelesen, keine brauchbare Antwort, kein wiederholter Inferenzaufruf oder Paid-Fallback, kein Review-/Istkosten-PASS.

Browseremulation und synthetische, als solche bezeichnete APR-Evidenz sind keine physischen iOS-/Android-/WKWebView-/VoiceOver-/WidgetKit-Belege oder wissenschaftliche Live-Kalibrierung. Keine vollständige WCAG-Zertifizierung, kein gemessener App-P95-Vorteil. Volle native kombinierte Draft-, Source-, Review-, erforderliche A/B-, Signer-, Consumer-, Worker-/Pages-/Daten-, Stable- und Kataloggates bleiben erforderlich. Kein Ready-/Queue-/Claim-/Releasewrite durch dieses Paket; bestehende Leitkoordination entscheidet nach tatsächlicher Basisrequalifikation. #1150/#1148/#1147 bleiben bis zum jeweils belegten Restabschluss offen.
