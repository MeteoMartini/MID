# MID: vollständige Radar-Evidenz vor lokaler Trockenabsenkung

## Auftrag, Basis und Abgrenzung

Fachlicher P0-Donor zum bestehenden Intake **#1045**. Dieser Quellstand korrigiert nachgewiesene falsche Trockenabsenkungen durch fehlende oder widersprüchliche Radar-Evidenz. Er enthält keine neue Wahrscheinlichkeitskalibrierung, keinen Providerwechsel und keine Release-Aktivierung.

- Promovierte Entwicklungsbasis: **v0.9.85.603**, Stable `b8d6fc27364fdc86dbec6d560ab727e1ff4394f0`, Tree `5e2b53bba2c2704459ad1845df4a8a425718df9e`.
- Main beim Abschlussabgleich am 12.12.2026: `92304ec4639aeeb4c1ac5c98d786df2d330cc9de`, Tree `2a3ca42d99b42d69f0ffa5e6a524dd7db47e7cea`. Dies sind die beiden bekannten Release-/Recovery-Merges #1164 und #1165 über Stable; keiner ändert die hier bearbeiteten Pfade.
- #1165: ursprünglicher Head `92e1cc98c5dfb196cca4922f2cff455683b97010`, inzwischen gemergt. Die produktive native Release-Abnahme bleibt beim bestehenden Leit-Work/#526.
- Autorisierter Fachbranch: `chatgpt/v0.9.85.604-radar-evidence-qa`. Der Name reserviert keine Version. `package.json`, Versionsspiegel, Release-Target, Queue, Claims und Workflows bleiben unverändert.
- AGENTS, Baseline, Source of Truth, Vertragsregistry und einschlägige Meteorologie-/GitHub-/Releaseverträge sowie aktuelle Rechte und acht Rulesets wurden geprüft. Die bekannte laufende Release-Differenz wird von der autorisierten Vorbereitung auf der promovierten Basis getrennt; keine Integration auf Main/Stable und keine zweite Releasekette.

## Nachgewiesenes Problem

Ein als trocken etikettiertes Einzelframe oder ein trockenes Radaraggregat konnte bisher eine ganze Viertelstunde bzw. Stunde absenken, obwohl native Originalperioden fehlten. Explizite Nullwerte, nichtnumerische Raten, widersprüchliche Duplikate oder falsche Zeit-/Phasenzuordnungen wurden in weiteren Pfaden nicht zuverlässig ausgeschlossen. Der aktuelle Niederschlagskarten-Consumer konnte eine abgelehnte Trockenbewertung anschließend durch generische Radar-Gewichtung umgehen. Eine nachgelagerte stündliche Boden-/Persistenzverfeinerung konnte zudem die Wahrscheinlichkeit nach nur teilweise belegter Umfeldinformation erneut reduzieren.

Eine native Gegenprobe mit den beiden unveränderten Stable-Modulen und einer 47-Fälle-Teilmenge der erweiterten Tests reproduzierte **24 fachliche Assertion-Fehler bei 23 bestandenen Fällen**. Dies war kein Import- oder Teststartfehler. Der finale Kandidat besteht **56 von 56 Fällen**. Die Differenz belegt die konkrete Daten-/Intervallkorrektur, keine gemessene Verbesserung der realen Wetterprognosegüte.

## Umsetzung

1. `radarCoverage.ts` stellt die strenge numerische Zulassung gemeinsam bereit. Ein gültiger gemessener Wert `0` bleibt zulässig; `null`, nichtnumerische Werte, NaN, Unendlich und negative Werte sind keine Trockenmessung. Ein ausdrücklich ungültiger `amountMm` wird nicht durch eine Ratenschätzung ersetzt; das bisher erlaubte Weglassen dieses optionalen Feldes bleibt kompatibel.
2. `dwdRadarWindowEvidence` verlangt jede originale Fünf-Minuten-Periode, die das tatsächliche Zielintervall überlappt. Laufursprung, exakte Gitterposition, Intervallgrenzen und Beobachtungs-/Vorhersagephase müssen passen. Identische Duplikate zählen einmal; widersprüchliche Duplikate machen die betreffende Periode unbrauchbar. Auch teilweise überlappende Randperioden benötigen Evidenz. Vorliegende Beobachtungen dürfen den vergangenen Teil eines Stundenintervalls abdecken; Prognoseevidenz wird nicht über den hier verwendeten RV-Horizont von 120 Minuten hinaus extrapoliert. Die Prüfung verteilt keine Niederschlagsmengen um.
3. `forecastFusion.ts` lässt lokale Trockenabsenkungen nur mit vollständiger Evidenz für das angefragte Fenster zu. Bei unvollständiger DWD-Umfeldabdeckung bleibt die Modellmenge erhalten und die Wahrscheinlichkeit wird nicht abgesenkt; positive Umfeldinformation darf sie weiterhin stützen. Dieser Schutz überlebt die nachgelagerte Boden-/Persistenzverfeinerung. Ein trockenes/Umfeld-Label darf der eigenen Standortschwelle nicht widersprechen.
4. Der stündliche Aggregatpfad übergibt das tatsächliche rückwärts gerichtete Stundenfenster. Der aktuelle Niederschlagskarten-Consumer verwendet das bestehende kanonische `probabilityWindow`, erhält bei fehlender Evidenz Modellwert und Zeitraum und gibt einen neutralen Quellenhinweis aus. Erfolgreicher Radar-/Modellabgleich gibt dieses Zeitfenster jetzt ebenfalls weiter.
5. Bestehende isolierte Regressionen bündeln die echte gemeinsame Radarzulassung. Ihre Trockenfixtures enthalten vollständige Originalperioden; die fachlichen Erwartungswerte bleiben erhalten. Die Kartenregression extrahiert die tatsächlichen App-Funktionen über den TypeScript-AST und bündelt ihre realen wissenschaftlichen Abhängigkeiten.

Vollständig belegte Trockenfälle behalten die bisherigen Gewichte und Resultate, unter anderem `0.06425 mm / 5.14 %` im geprüften Viertelstundenfall. Andere Radarprovider erhalten die gemeinsame numerische Prüfung, aber nicht pauschal das DWD-Fünf-Minuten-Gitter. Es entstehen keine neuen API-Aufrufe, Abhängigkeiten, Timer oder Renderer. Die zusätzliche Arbeit ist durch die tatsächlich gelieferte Framezahl begrenzt; eine P50/P95-Laufzeitverbesserung wurde nicht gemessen.

## Wissenschaftliche Begründung und Benchmark

- **DWD, RADOLAN/RADVOR-Kompositformat 2.6 (14.01.2025)**: RV verwendet ein Fünf-Minuten-Intervall; VV kennzeichnet den zeitlichen Bezug zum Laufursprung, INT die Periodenlänge. Die Formate unterscheiden fehlende Werte von gemessenem Nullniederschlag. [Primärdokument](https://opendata.dwd.de/climate_environment/CDC/help/RADOLAN/Unterstuetzungsdokumente/RADOLAN-RADVOR-Kompositformat_2.6.pdf).
- **MET Norway Nowcast**: Der Dienst dokumentiert Radar-Nowcasting, zeitlich zugeordnete Niederschlagsmenge und -rate sowie das Weglassen einer Variablen bei unzureichender Qualitätsabdeckung. Dies dient als funktionaler Benchmark für ehrliche Verfügbarkeit und konsistente Zeitsemantik. [Datenmodell](https://docs.api.met.no/doc/nowcast/datamodel.html).
- **HESS 28, Artikel ab S. 649 (2024)**: Radar und Punktmessung repräsentieren unterschiedliche räumliche Skalen; gerade untertägige Differenzen sind nicht allein Sensorfehler. Daraus folgt keine pauschale Vorrangregel Radar vor Station oder umgekehrt. [Primärstudie](https://hess.copernicus.org/articles/28/649/2024/hess-28-649-2024.html).
- **GMD 18, Artikel ab S. 1851 (2025)**: Zellbezogene Nowcast-Prüfung ergänzt Pixelmetriken; Glättung und fehlendes Wachstum/Zerfall können Struktur und Intensität verfälschen. Dies begründet den Verzicht auf neue Glättung oder ungeprüfte Schwellenanpassungen in diesem Integritätspaket. [Primärstudie](https://gmd.copernicus.org/articles/18/1851/2025/index.html).

Die Vollständigkeitsregel vor einer lokalen Trockenabsenkung ist eine begründete MID-Entwurfsentscheidung. Sie ist keine behauptete WMO-Vorgabe für diese konkrete Fusionsformel und keine empirische PoP-Kalibrierung. Amtliche Warnungen und ihre Darstellung werden nicht geändert.

## Ausgeführte Qualifikation

Lokale native Ausführung auf der oben gebundenen Stable-Basis mit Node `24.24.0`, npm `11.21.3`, exakt installiertem Repository-Lockfile (`npm ci --ignore-scripts --no-audit --no-fund`). Die Unit-Umgebung verwendet isoliert Vitest `5.0.2` und Vite `8.4.1`; Repository-Abhängigkeiten und Lockfile bleiben unverändert.

| Prüfung | Ergebnis | Aussage |
| --- | --- | --- |
| `tsc --noEmit -p tsconfig.app.json` | PASS | Tatsächlicher App-Typecheck |
| `mid-audit12-radar-coverage-nullability.test.ts` | 56/56 PASS | 18 bestehende und 38 ergänzte Fälle; echter Modulgraph |
| Unveränderte .603-Gegenprobe, frühe 47-Fälle-Teilmenge | 24 FAIL / 23 PASS | Ursprüngliche fachliche Fehler reproduziert |
| 15 einschlägige Bestandsregressionen | PASS | Siehe vollständige Liste unten |
| `git diff --check` | PASS | Keine Whitespace-/Patchfehler |
| Unabhängige lesende Quell-/Testprüfung | Kein offener Blocker im Paket | Exakte App-/Fusions-/Coverage-/Regression-Blobs geprüft; keine externe Releasefreigabe |

Die 15 ausgeführten Bestandsregressionen sind:

```text
scripts/test-radar-interval-seamless-blend-09120.mjs
scripts/test-uvi-nowcast-probability-08335.mjs
scripts/test-nowcast-daily-consistency-08333.mjs
scripts/test-radar-model-map-contract-0985137.mjs
scripts/test-radar-nowcast-calibration-09370.mjs
scripts/test-precipitation-trailing-interval-nowcast-097810.mjs
scripts/test-precipitation-radar-pollen-navigation-0985133.mjs
scripts/test-forecast-consistency-contract-095326.mjs
scripts/test-ios-scroll-paint-current-extremes-083316.mjs
scripts/test-coherent-weather-bundles-08340.mjs
scripts/test-best-match-sunshine-suffix-strategy-08350.mjs
scripts/test-daily-hourly-precip-allocation-083313.mjs
scripts/test-daily-hourly-precip-display-consistency-08336.mjs
scripts/test-precipitation-forward-slot-presentation-097846.mjs
scripts/test-radar-utci-consistency-0985138.mjs
```

Die Suite deckt insbesondere native Zeitgitter und Phasen, Duplikat-Reihenfolge, Randabdeckung, fehlende/ungültige Werte, valide Nullwerte, den echten Viertelstunden-Finalizer, den Stunden-Consumer, unvollständige Umfeldabdeckung bei verschiedenen Boden-/Persistenzbedingungen und die tatsächliche Kartenfunktion ab. Die bestehende Workerregression prüft synthetische RV-Daten mit 37 Originalframes. Einzelne Bestandschecks sind strukturell; die PASS-Liste ist keine pauschale Ende-zu-Ende- oder Geräteabnahme.

Nicht ausgeführt bzw. nicht belegt: Produktionsbuild, vollständige Source-/Installer-/Worker-/Pages-Gates, Browser-/Simulator-/physische Geräte-/WidgetKit-/VoiceOver-QA, Live-Providervergleich, empirischer Prognoseskill, P50/P95-Benchmark. Layout, CSS und Touch-Interaktion wurden nicht verändert. Diese Abgrenzung gilt auch für das Skript mit `ios` im Namen.

OpenRouter MID wurde über Status und ursprüngliche Quittung geprüft: Status `READY_FOR_AUTHORIZED_CALL`, Backend `0.1.0.21`, effektive Kostengrenze `0 USD`. Die bestehende Anfrage `mid-meteo113-radar-admission-20261212-01` bleibt nach HTTP-200/Body-Timeout `OUTCOME_UNKNOWN` ohne verwertbare Originalantwort oder verifizierten Kostenbeleg. Keine Wiederholung unter neuer ID und kein externer Review-PASS. Die fachliche Abnahme stützt sich auf eigene Quellenprüfung, native Tests und unabhängige lokale Quellprüfung.

## Parallelentwicklung und Integrationshinweise

Frisch geprüfte relevante Drafts:

| PR | Head | Verhältnis zum Paket |
| --- | --- | --- |
| #1150 | `8d60c777a57e8aaa8a589893ce667d8c10420031` | Keine Überschneidung der acht geänderten Source-/Testpfade |
| #937 | `d287f36a938227f743ed53db4f543baccb6624ee` | Keine Überschneidung dieser Pfade |
| #868 | `dd9a9cc6eaca641785b095bf79862a4b1ba051cd` | `App.tsx` gemeinsam; dortige Originalfunktion `combineRadarAndModel` bytegleich zur Stable-Ausgangsfunktion |
| #745 | `c89f1b9b8829959c5e8884fe5eac0719d9931db9` | `App.tsx` und `forecastFusion.ts` gemeinsam, andere fachliche Hunks; Kartenfunktion unverändert. Importkontext kann manuelle Zusammenführung benötigen |

Keine Behauptung vollständiger Pfaddisjunktheit zu #868/#745. Selektive Integration und kombinierte native QA auf tatsächlich promovierter Stable sind erforderlich. Ältere #1045-Donors, insbesondere kumulativer Commit `a90fb3cde595d3a0149efd4d47fe447c8c34fca4` und vorbereiteter Tree `227955cdeb66a88f9a586a8540591fc475eb13d4`, bleiben erhalten. Deren gesamte Station-/Kurzfristkette wurde nicht mit diesem schmalen Stable-Delta vermischt und wird nicht als integriert oder geschlossen ausgewiesen. Frühere isolierte JavaScript-Fallzahlen sind kein Bestandteil der hier gemeldeten 56 nativen Tests.

### Übergabe an Leit-Chat/-Work

1. Nach tatsächlicher Promotion Stable/Main, Verträge und parallele Heads erneut prüfen. Den exakten Fachcommit/Tree aus dem #1045-Readback verwenden; keine historische Arbeitskopie als Source of Truth behandeln.
2. Diesen kohärenten Delta selektiv in den vorhandenen priorisierten Nachfolger aufnehmen; gemeinsame App-/Fusionshunks mit #745/#868 bzw. inzwischen integrierten Nachfolgern auflösen. Keine neue parallele Releasekette.
3. Die benannten nativen Tests und betroffenen Regressionen auf dem integrierten Stand ausführen, anschließend alle regulären Source-/Release-Gates. Nutzer-Notes und tatsächliche Version erst im autorisierten Releaseprozess fortschreiben.
4. #1045/Donors erst nach belegtem Stable-Transfer entsprechend konsolidieren. Fachliche Rücknahme wäre ein Gegenrelease mit Rücknahme dieses exakten Deltas, keine direkte Stable-Manipulation.

Vorschlag für Nutzer-Changelog: **„Unvollständige oder widersprüchliche Radarserien werden bei der Niederschlagsprognose nicht mehr als belegte Trockenphase gewertet. Zeitfenster und Quellenhinweise bleiben beim Radar-/Modellabgleich erhalten.“**

## Priorisierte Folgeschritte im bestehenden Intake

1. **P1, hohe fachliche Wirkung:** verbleibende Mehrfachgewichtung bereits kanonisch fusionierter Werte und Eigentümerschaft von Stations-/Radar-Korrekturen anhand realer Aufrufpfade prüfen. Die Hauptverwendung von `ShortTermPrecipitation` übergibt derzeit kein Radarobjekt; eine doppelte Radarblendung dort darf nicht pauschal behauptet werden.
2. **P1, zunächst reproduzieren:** vorgelagerte Nullersetzungen, direkte nasse Radarintervalle/duplizierte Wet-Frames und zeitlich zu breite Standort-/Umfeldsignale in getrennten Gegenproben qualifizieren. Dieses Paket belegt keine vollständige Bereinigung aller positiven Radar-/Providerpfade.
3. **P1/P2, Datenabhängigkeit:** archivierte, nach Vorlauf, Niederschlagsregime, Region und Jahreszeit getrennte Verifikation mit unabhängigen Beobachtungen aufbauen; probabilistische Kalibrierung und räumliche/zellbezogene Güte gemeinsam prüfen. Neue Gewichte erst aus belastbarer Vergleichsevidenz ableiten.
4. **P2, nach Messung:** wiederholte Frameindizierung innerhalb eines Fusionslaufs und gemeinsame Darstellung der Verfügbarkeit prüfen. Optimierung erst nach Profiling; keine erfundene Performanceeinsparung und keine neue ungeprüfte Unsicherheitszahl.
