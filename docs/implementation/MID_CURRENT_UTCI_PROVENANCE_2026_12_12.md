# MID-Meteorologie 1.15 — Herkunft des Donors und Integration auf .606

## Aktuelle Integration im Nachfolger .607

Der kombinierte PR #1181 basiert auf der tatsächlich promovierten .606
`a00739ef38c4b976a2eab23265c60161b4d2a430`, Tree
`329adafbc393a4126127f1234fb41ba133728b07`. Das Target beschreibt .606 → .607;
der Draft ist keine Versionsreservierung oder Produktionsfreigabe.
Die folgende .605-Ausführung und die darunterliegende .604-Evidenz sind
historische Herkunftsnachweise des selektiv übernommenen Donors.

Der zusätzliche Current-Admission-Schritt fordert UVI ausdrücklich im vorhandenen
Current-Abruf von Client und Worker an. Er prüft Rohwerte, Originalzeit und
verfügbare Feldzeiten; fehlende UVI/Wind-/Wolkenwerte werden vor dem UTCI-Aufruf
abgewiesen. Die getrennte Anbieteranzeige bleibt erhalten. Der frühere
`c.uv_index ?? 0`-Befund beschreibt deshalb den alten Zustand, nicht den aktuellen
Consumer des Nachfolgers. Physikalische Kalibrierung des unveränderten Kerns,
Strahlungsproxy und vollständige Modelllauf-/Beitragsprovenienz bleiben #1045.

## Historische Fortsetzung vom 12.12.2026 auf .605

Zum damaligen Prüfzeitpunkt: Main = mid-stable = v0.9.85.605, Commit `a5d9d4606a8ee954ce418fd4ba75f737d088ad2e`, Tree `ee58f63b858e9fd5a203a0620a758b9170fdc698`. Die untenstehenden .604-Belege bleiben historische Originale; dieser Abschnitt beschreibt ausschließlich jene damalige Ausführung. Bestehender Fachowner bleibt #1045, selektiver gemeinsamer Intake mit Design #1150 und der bestehenden Leit-Integration. Kein eigener produktiver Train, kein Release-Target und keine Versionsreservierung.

Der vollständige Originalpatch aus [#1045/7658795687](https://github.com/MeteoMartini/MID/issues/1045#issuecomment-7658795687) wurde aus dem Originalkommentar rekonstruiert und sein SHA256 `4d250767f3f0f8bf8054b7a142b3b9e30c4e128a0fdeb12b7ba1c3a4a574ab5f` bestätigt. Selektive Anwendung auf .605 ohne Konflikt; alle vier Code-/Testblobs entsprechen exakt der Tabelle unten. Einzige Ergänzung gegenüber dem Originalpatch ist diese neue Dokumentation. Keine erneute Implementierung.

### Tatsächliche neue Prüfungen

- Saubere Installation des unveränderten Lockfiles mit `npm ci --ignore-scripts --no-audit --no-fund`: 199 Pakete, Exit 0. Installations-Lifecycle-Skripte und ein neuer Security-Audit wurden dabei ausdrücklich nicht ausgeführt. Package-/Lock-/Baselinebytes unverändert; Lock-Blob `ff797886036076199a8d35ac19a4dc57c58bebc1`.
- Die unten benannten acht gezielten Regressionen: 8/8 PASS. Native TypeScript 7.0.2, App- und Node-Projekt jeweils mit `--noEmit`: PASS. Node 24.24.0, npm 11.21.3.
- Bestehende echte Vitest-UTCI-Suite: 5/5 PASS mit Vitest 5.0.2. Kein Ersatz der fünf bestehenden Tests durch eine Nachbildung.
- Sechs unabhängige Vergleiche mit echtem React/ReactDOM 19.3.1 SSR: 6/6 PASS. Original `null` wird als UTCI 0 klassifiziert, Kandidat bleibt fehlend; Anbieter 18 wird korrekt als Gefühlt/Modellwert bezeichnet; echte Anbieter- und UTCI-Null bleiben erhalten.
- Aktueller Design-HEAD `b53a5c13a45272dd52678ef9203642154d3be400`: vollständige 45-Datei-Differenz selektiv auf .605 übertragen. Alle 126 .604→.605-Pfade disjunkt zu diesen Designpfaden. Kombinierter Tree mit ursprünglichem Dokument `ca6ccb76f87c7202d49fa6af74e93b6beeadcfdc`, App-Blob `8df4a971a79bde5a1ae7f6fa688bf1203dae3b28`, 49 Delta-Pfade einschließlich beider Dokumentationen. Kein anderer Designpfad verdrängt.
- Auf genau dieser Kombination beide TypeScript-Projekte sowie die Current-Regression erneut PASS. Echte Chromium-Komponentenmatrix 24/24 Profile, 72/72 thermische Übergänge und 72/72 Prüfungen mit tatsächlich verdoppelter berechneter Schriftgröße PASS; kein geprüfter Overflow oder Laufzeitfehler. Breiten 320/390/412/844/1024/1440, Light/Dark, next/classic; Chromium 141.0.7390.37 mit Playwright 1.56.1. Dies ist Komponenten-QA mit kontrollierten Datenadaptern.
- Unabhängiger isolierter Git-Index: zuerst Meteorologie, dann Design ergibt denselben kombinierten Tree. Rückwärtsanwendung ausschließlich des Meteorologiepatches stellt exakt Design-auf-.605-Tree `975d78b437f9065eadfaa5882632f854539689f9` wieder her. Dieser stimmt außerdem mit dem dokumentierten GitHub-Testmerge-Tree von Design #1150 überein; dessen CI wird hier nicht als eigener Lauf ausgegeben.
- `git diff --check` PASS. Produktblobs vor/nach den Prüfungen unverändert. Kein neuer Produktionsbuild, vollständiger Source-/CI-/A/B-Lauf, Geräte-, Safari-, VoiceOver- oder WidgetKit-Nachweis in dieser Fortsetzung.

### Fachlicher Review, Koordination und Restgrenzen

OpenRouter MID wurde mit aktuellem Status und dem ursprünglichen Request `mid-meteo114-current-utci-provenance-20261212-01` lesend genutzt: vollständiges Original mit `REVIEW_COMPLETE`, stop, exakter Revision/Provider, verifiziertem Receipt und USD 0. Keine neue Inferenz und kein Replay. Seine Hinweise sind durch Originalquellen, Quellprüfung und die oben ausgeführten Fälle unabhängig bestätigt. Ein weiterer unabhängiger Quellreview fand keinen Blocker dieses engen Pakets. Das ist keine neue Zulassung der unveränderten UTCI-Physik.

Parallelpfade zum damaligen Prüfzeitpunkt: #1150 App.tsx (bytegleiche Kombination oben), #1148 APR/Ensemble, #1173 Extremwetter, #1043 Raster/Schnee und #1178 native Governance. Ältere App-Donoren #745/#868/#889 bleiben eigene, nicht zu importierende Gesamtbäume. Neue Korrektur nur als selektiver Donor im bestehenden #1045/#1150-Intake, keine dritte produktive oder eigenständige aktivierte Vorbereitungslane. Vor kombinierter Ready-/Queue-Aufnahme erneut tatsächliche Stable-/Head-/Review- und native Draft-Gates prüfen. #1045 erst nach belegtem Stable-Transfer des jeweiligen Teils disponieren, nicht pauschal schließen.

Damals offener Befund im getrennten Kern-/Consumer-Auftrag #1045/7576261534: `Current` fordert UVI nur stündlich, verwendet jedoch `c.uv_index ?? 0`; fehlender Wind kann vor dem UTCI-Aufruf ersetzt werden; der Strahlungsproxy und Domain-/Zeit-/Quellzulassung sind noch nicht vollständig qualifiziert. Dieser Befund wird nicht durch neutrale Anbieteranzeige oder Kategorieparität gelöst. Radar-/Restfeld-/Niederschlagsdonoren bleiben erhalten. Es gibt keine neue Behauptung über empirische Prognosegüte, P50/P95 oder amtliche Warnungen.

---

# Historische Evidenz: MID-Meteorologie 1.14 — Current-UTCI-Provenienz auf .604

Stand: 12.12.2026. Bestehender Fachowner: Issue #1045. Fortsetzung des Referenzkandidaten [7657991802](https://github.com/MeteoMartini/MID/issues/1045#issuecomment-7657991802), keine zweite Implementierung und keine eigene Release-Lane.

## Ergebnis und Priorität

P0 Daten-/Darstellungsintegrität: Die aktuelle Wetterkarte trennt einen berechneten UTCI vom anderen thermischen Index des Wetterdienstes. Bei fehlendem UTCI darf eine vorhandene Anbieter-Gefühlstemperatur angezeigt werden, erhält aber das sichtbare Label „Gefühlt“, den Zusatz „Modellwert“ und neutrale Darstellung. Ohne beide Werte bleibt ein Gedankenstrich mit „nicht verfügbar“. Echte numerische Null bleibt gültig. Nichtnumerische, fehlende oder unendliche Anbieterwerte werden vor der Darstellung verworfen.

Der Nutzen ist die Beseitigung einer nachgewiesenen falschen Datenherkunft und thermischen Klassifizierung. Die Änderung belegt keine höhere empirische Prognosegüte und qualifiziert nicht die vollständige UTCI-Physik.

## Basis und Koordination

- Main = mid-stable = v0.9.85.604: `ebbfab5b0250b9fb517bc51dd83ca962036c5d12`.
- Stable-Tree: `8109041b2834c339ee7123261918d5185345c156`.
- Package/Baseline/Vertragsregistry .604; Source of Truth beginnt mit .604.
- Original-Installer 49013593931/1 SUCCESS, Release 479760856 zeigt exakt diese Stable.
- AGENTS, Baseline, Source of Truth, Package/Lock, Registry, GitHub-/Release-, Forecast-Consistency-, Cross-Platform-, Hyperlokal- und einschlägige Darstellungsverträge geprüft. Acht aktive Rulesets einzeln gelesen; verbundene Repositoryrechte vorhanden.
- LW 1.19 koordiniert; LW 1.16 bleibt nach [#526/7658575060](https://github.com/MeteoMartini/MID/issues/526#issuecomment-7658575060) alleiniger produktiver Schreibowner. Der P0-.605-Nachfolger hat Vorrang. Dieser Kandidat bleibt lokale Backlog-Qualifikation, ohne Branch-/PR-/Ready-/Claim-/Queue-/Releaseaktion.
- Alle 36 offenen PR-Dateiinventare zum Prüfzeitpunkt vollständig gelesen. App-Überschneidungen: #1150, #745, #868, #889. Keine davon berührte die Current-Komponente, den UTCI-Kern oder beide hier geänderten Testskripte. Spätere Änderungen müssen erneut abgeglichen werden.
- Alle 15 Dateien des vorherigen Radar-Kandidaten Tree `097e9c9c290d131c911ce81c55f110f0739c2d4f` vor der Arbeit SHA-verifiziert unverändert. Ein separater detached Checkout auf .604 verhindert Überschreiben des Radarstands.

## Wissenschaftliche Begründung

Open-Meteo beschreibt apparent_temperature als aus Wind, Feuchte und Solarstrahlung abgeleitete Gefühlstemperatur. ECMWF führt Apparent Temperature und UTCI ausdrücklich getrennt; die UTCI-Kategorien gehören zum UTCI-Verfahren. Deshalb begründet ein endlicher Anbieterwert allein weder UTCI-Herkunft noch eine UTCI-Belastungsklasse.

Der am 04.12.2026 aktualisierte Copernicus/ECMWF-UTCI-Leitfaden erläutert außerdem, dass ein UTCI auch bei vorhandenen meteorologischen Daten wegen Verletzung seines Gültigkeitsbereichs fehlen kann. Solche Werte bleiben fehlend. Die hier zulässige Anbieteranzeige bleibt sichtbar ein anderes Produkt.

Quellen, am 12.12.2026 direkt gelesen:

- [Open-Meteo Forecast API, Hourly Parameter Definition](https://open-meteo.com/en/docs)
- [ECMWF: Heat and cold indices](https://confluence.ecmwf.int/spaces/FCST/pages/462912535/New%2Bparameters%2Bheat%2Band%2Bcold%2Bindices%2Bmean%2Bradiant%2Btemperature%2Band%2Bglobe%2Btemperature)
- [Copernicus/ECMWF: UTCI User Guide](https://confluence.ecmwf.int/spaces/CKB/pages/340759409/UTCI%2B-%2BUser%2BGuide)

Modellierte MRT ist grundsätzlich möglich; UTCI verlangt keine zwingend gemessene MRT. MID verwendet bislang jedoch einen UV-/Wolken-/Höhenproxy. Die Detailbeschreibung benennt deshalb „geschätzte Strahlung“. Dieser Text ersetzt keine Qualifikation des Proxys oder seiner zeitlich/räumlich kohärenten Eingänge.

## Änderung und bestehender Funktionsumfang

1. App akzeptiert apparent_temperature ausschließlich als endliche primitive Zahl. Insbesondere null, Boolean, leere oder numerische Zeichenketten werden nicht mit Number(...) in einen scheinbar gültigen Wert umgewandelt.
2. App reicht UTCI und Anbieterwert getrennt an CurrentUtciHighlight. Eine gültige UTCI-Zahl hat Vorrang.
3. CurrentUtciHighlight ruft utciCategory nur bei endlichem UTCI auf. Anbieter- und Fehlwertzustände verwenden var(--muted), keine UTCI-Stresskategorie. Sichtbare Labels tragen die Unterscheidung auch ohne Tooltip.
4. Die Detailtexte unterscheiden geschätzte Strahlung und die vom Wetterdienst berechnete Gefühlstemperatur.
5. Die vorhandene Current-/Cache-Regression wird um ausführbare Zulassungs-/Darstellungstests ergänzt. Die bisherigen Textanker, die genau die falsche Gleichsetzung erzwangen, werden durch den beabsichtigten getrennten Vertrag ersetzt. Alle anderen Temperatur-/Cache-/Kanonenprüfungen bleiben erhalten.
6. Das vorhandene Horizon-Browserskript prüft zusätzlich dieselbe reale Current-Karte beim Wechsel zu Anbieterwert, Missing und zurück zu echtem UTCI 0. Es prüft nach allen Übergängen auf Laufzeitfehler und simuliert 200 % Textgröße durch tatsächlich verdoppelte berechnete Fontgrößen.

Kein CSS-, Anbieterabfrage-, Cacheformat-, Formel-, Koeffizienten-, Kategoriegrenzwert-, Warnungs-, Worker-, Dependency- oder Versionswechsel. Der UTCI-Kernblob bleibt `2fccedd6b0a3720c052d54c9bec817866ef24eea`.

## Exakte geprüfte Quellblobs

| Datei | Vorher | Qualifiziert |
| --- | --- | --- |
| src/App.tsx | ffa044acc27ab41aabc224217d53e9abe7634495 | b566d8c7f172dd158a3c776eee049e0bffd75e75 |
| src/CurrentUtciHighlight.tsx | f6525a5b8a16bfa76148c74d1a477919e8c528eb | 1c5f9fd75760993f061e6d0d77ba248b2dc57557 |
| scripts/test-current-temperature-cache-transition-095339.mjs | 773bb9e09cc141e0b76bba0dd6b446d5e7631e7c | 38778eb79b46285f79ad50ce445fd6c7d4695df0 |
| scripts/verify-forecast-horizon-browser-0985189.mjs | 79c9fb070ea6381ac3b80caaca417819af4c0d37 | 825a3c183f23cf0f40b13e07e654ea15340cfbe2 |

Vier-Datei-Code-/Test-Tree auf .604: `66520a6f83f41fecbedf38520a9a1a936ed0e9b2`.
Codepatch SHA-256: `5e83484b1f5ff0e41e43a5978f1476685dd5c743918f4443c3d3930f22162795`.
Diese Dokumentation wurde nach den ausführbaren Prüfungen ergänzt; sie ändert keinen geprüften Codeblob.

## Tatsächlich ausgeführte Qualifikation

Runtime: Node 24.24.0, npm 11.21.3, TypeScript 7.0.2 für beide primären Projekte, TypeScript-Strada 6.0.3 für die TSX-Regressionsauswertung, React/ReactDOM 19.3.1, Vite 8.4.1, Vitest 5.0.2. Das Abhängigkeitsinventar entspricht dem unveränderten .604-Lockfile; bestehende identische installierte Pakete wurden wiederverwendet. Keine neue saubere npm-ci-/Security-Audit-Ausführung behauptet.

- Acht gezielte vorhandene Regressionen PASS: Current/Cache095339, Radar/UTCI0985138, Forecast-Consistency095326, Current/Shortterm095340, Smooth-Bridge097719, Current-Moisture0985462, Mobile-Current098448, Current-Source-Type09471.
- Beide TypeScript-Projekte tsconfig.app.json und tsconfig.node.json PASS.
- Bestehende native UTCI-Suite: 5/5 PASS; dies ist keine vollständige neue Domain-/Referenzstudie.
- Die ergänzte Current-Regression führt tatsächlichen TSX und unveränderte vollständige Klassifikation mit einem einfachen JSX-Knotenadapter aus: 75 Komponentenauswertungen, Fehltypen, echte Null, Priorität und Kategorieparität an/um bestehende Grenzen.
- Unabhängige Reproduktion mit realem React-SSR: sechs Original-/Kandidatfälle PASS. Original null ergibt UTCI0/leicht kalt; Original Anbieter18 ergibt UTCI18/behaglich. Kandidat zeigt Missing bzw. Gefühlt18/Modellwert; echte UTCI0 bleibt erhalten.
- Reale Chromium-Komponentenmatrix: 24/24 Profile PASS. Breiten320/390/412/844/1024/1440, Light/Dark, next/classic; 844 mit Höhe390. 72/72 zusätzliche Zustandswechsel und 72/72 Prüfungen mit 200 % tatsächlicher Textgröße PASS; kein horizontaler Overflow/abgeschnittener geprüfter Text und keine Runtimefehler. Produktionskomponenten/CSS mit kontrollierten Datenadaptern, kein vollständiger Live-App-Weg.
- Playwright1.56.1, dazugehöriger Chromium Headless Shell141.0.7390.37/build1194. Der zuerst erkannte System-Chromium war ein unvollständiges Startskript; dieser fehlgeschlagene Versuch ist gesondert erhalten. Die erfolgreiche Prüfung benutzt das vollständig vorhandene explizite Binary.
- Lokaler Webbuild im Produktionsmodus PASS. Der erste Versuch scheiterte an im Sparse-Checkout fehlenden nativen Iconreferenzen. Exakte unveränderte .604-Originalblobs wurden materialisiert; der nachfolgende neue Buildordner wurde erfolgreich erzeugt. Kein Produktfehler unterdrückt und kein Iconprüfer geändert.
- Unverändertes vorhandenes Bundlebudget-Skript auf genau diesem Build PASS: Main-JS1465326/1500000Byte, Main-CSS1753581/1760000Byte. Die Vite-Hinweise über große Einzelchunks bleiben sichtbar; kein Budget wurde erweitert. Dies ist eine Größenprüfung, kein P50/P95-/Laufzeitnachweis.
- git diff --check PASS.

## Designintegration #1150

Die endgültigen vier Code-/Testblobs wurden tatsächlich mit Design-HEAD `682b5db1c1a084c1a014f3a3de7e4110eec9f726`, Tree `3dab025957a6e5e5115218a27c296a2b24374cfe`, in einem separaten lokalen Worktree kombiniert.

Kombinierter Tree `76362fe976674ff14d5a0f63289f6873083034c5`; App-Blob `8df4a971a79bde5a1ae7f6fa688bf1203dae3b28`. Alle 30 übrigen Design-Delta-Dateien unverändert; Rückwärtsanwenden des exakten Patches stellt den ursprünglichen Design-Tree wieder her. Vier Dateien zusätzlich/angepasst, insgesamt 34 Delta-Pfade gegenüber .604.

Beide TypeScript-Projekte (hier Strada6.0.3), die Current-Regression und dieselben 24 Browserprofile einschließlich 72 Übergängen/72 tatsächlichen 200%-Textprüfungen PASS auf diesem kombinierten Stand. Kein vollständiger Design-PR-Gate-Nachweis.

Beim Abschluss war #1150 auf `34224767bf3d302642a2868b06a76bc4cc77fc2e` fortgeschritten. Der vollständige Compare zeigt genau einen Commit mit zwei anderen Testskripten: test-adaptive-native-maps-0985141.mjs und test-weather-profile-skybar-pills-097723.mjs. Produkt-, Dependency-, TypeScript-, UTCI-Test- und Horizon-Browserbytes sind unverändert. Die ausgeführten Prüfungen bleiben an 682b5db1 gebunden; keine Umetikettierung zum Lauf auf34224767. Die spätere Leit-Integration muss den tatsächlichen aktuellen HEAD und dessen vollständige Gates neu prüfen.

Zusätzlich wurde der Codepatch tatsächlich im isolierten Index auf den neuen Design-Tree `4bdcd6395b1a5408656afb4b6891c2a533e016cf` angewendet: neuer kombinierter Code-/Test-Tree `d7afc68aea027ea669caca99720ab0a62062b043`, unveränderter kombinierter App-Blob `8df4a971a79bde5a1ae7f6fa688bf1203dae3b28`. Rückwärtsanwendung stellt den neuen Design-Tree exakt wieder her. Vollständiger Baumvergleich zum getesteten Kombinationsbaum zeigt ausschließlich die beiden genannten anderen Tests; 36 Delta-Pfade gegenüber .604. Das ist ein Rekonstruktions-/Eingangsgleichheitsnachweis, keine neu ausgeführte QA oder Ready-Freigabe.

## OpenRouter MID und unabhängige Prüfung

Der vorhandene Originalreview wurde ohne erneute Inferenz über den aktuellen Connector zurückgelesen:
request mid-meteo114-current-utci-provenance-20261212-01; Modell meta/muse-ember-1.1:free, Revision meta/muse-ember-1.1-20261208:free; Provider Google/google-vertex/global; Generation gen-1797101680-3BVABtKaMRzmcgxdCGev. Vollständige Antwort, finish stop, Receipt VERIFIED, Identität verifiziert, 0 USD. Die Hinweise zu strikten Typen, echter Null, sichtbaren Labels, neutraler Kategorie und verbleibender Domainprüfung wurden anhand Originalcode, Primärquellen und ausgeführten Tests unabhängig geprüft.

Aktuelle lesende Statusprüfung: Backend0.1.0.22/r22, authentifizierte Bindung, beide USD-Limits0 und positive freie Quote. Keine neue Inferenz und kein Replay. Keine Aussage über neue Copilot-Kredite oder einen neuen Copilot-Auftrag.

## Restgates und nächste fachliche Priorität

Der vorhandene größere Kern-/Fusion-/Consumer-Intake [#1045/7576261534](https://github.com/MeteoMartini/MID/issues/1045#issuecomment-7576261534) bleibt eigenständig offen: rohe Missing-/Typzulassung, kohärente Zeit-/Orts-/Laufzuordnung, 10-m-Wind, Feuchte-/Dampfdruckreferenz, physikalische Grenzen, Schätzung der Strahlung und alle Verbraucher gemeinsam qualifizieren. Kein isolierter Polynom- oder Schwellenwechsel in diesem Darstellungsfix.

Konkrete bestätigte Abhängigkeit: forecastQuery fordert uv_index im hourly-Feldsatz, nicht im current-Feldsatz an; Current verwendet dennoch c.uv_index??0 für seine UTCI-Schätzung. Das belegt einen zu prüfenden Missing-/Strahlungsweg, nicht dessen Häufigkeit in Live-Providerantworten. Keine zusätzliche Quelle oder beliebige Interpolation ohne zeitliche/physikalische Qualifikation. Die früher dokumentierte UV-Proxy-Diskontinuität bleibt offen.

Nicht ausgeführt: vollständige Source-/CI-/A/B-/Installer-/Releasegates, physische iOS-/Android-/WidgetKit-/VoiceOver-QA, komplette Appreise, Live-Feldvalidierung, unabhängige Prognosegütestudie oder P50/P95-Messung. Kein amtlicher Warnstatus geändert.

Vor produktivem Intake nach P0-Abschluss: frische Stable/Main-/Owner-/PR-Prüfung; diese kleinen Deltas selektiv in den bestehenden Lead-/Designkontext übernehmen; vollständige kombinierte Pflichtgates am tatsächlichen HEAD; allein etablierte Source→Bot→nativeInstaller→Stable→Katalog-Kette. Donor-Issue/PRs bis belegtem Stable-Transfer erhalten. Vor Merge HOLD bei unbekannter Provenienz; nach Merge ausschließlich vertragliche Recovery oder Gegenrelease. Kein Direktwrite, keine Umgehung, keine zusätzliche Queue.
