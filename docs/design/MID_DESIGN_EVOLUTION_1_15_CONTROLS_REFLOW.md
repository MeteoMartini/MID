# MID Design Evolution 1.15 — zugängliche Steuerung und lesbare Stundendaten

Stand: 13.12.2026. **P1 · bestehender Design-Owner #1150 · QA ONLY / NO QUEUE.**

## Problem und Produktentscheidung

Der Standortfavorit-Schalter hatte in der echten App einen leeren Accessibility-Namen. Seine sichtbare Beschriftung reagierte weder auf Klick noch auf Touch. Die Stunden-Schritttasten des 24-h-Profils waren mobil tatsächlich 36 × 36 CSS px groß. Im kompakten Datenfeld überlappten lange Parameterbezeichnungen schon bei normaler Schrift; eine echte Verdoppelung der berechneten Schriftgrößen machte weitere Werte und die Stundensteuerungsüberschrift unlesbar.

Die Umsetzung bleibt bei den vorhandenen Komponenten und CSS-Ownern. Sie folgt der im promovierten Atmospheric-Precision-Blueprint belegten Produktrichtung: unmittelbarer Wetterüberblick, direkt erreichbare fachliche Details und eine gemeinsame Oberfläche. Die sechs Kennwerte der ausgewählten Stunde bleiben beieinander; zusätzliche Navigation oder eine zweite Datenansicht ist nicht nötig.

- **Standortfavorit:** Das sichtbare Label ist nativ über `htmlFor` an die vorhandene Checkbox gebunden. Der bestehende Hinweis ist ihre separate zugängliche Beschreibung. Zustand, Handler und Speicherung `mid:locationTrackingFirst` bleiben erhalten.
- **Stundenauswahl:** Beide Grid-Spuren sowie die tatsächlichen Vor-/Zurückflächen messen mindestens 44 × 44 CSS px. Der benachbarte Info-Button erhält mobil dieselbe Größe. Der Titel darf umbrechen. Die präzisen Stunden-Hitflächen aus DE1.14 bleiben unverändert.
- **Kompakte Kennwerte:** Bis 620 px stehen zwei statt drei Spalten bereit. Lange Bezeichnungen dürfen umbrechen, ohne kleinere Schrift oder Textauslassung. Wetterwerte, Einheiten, Missing-Semantik und zeitliche Zuordnung sind unverändert.

36 × 36 px ist allein kein Verstoß gegen WCAG 2.2 AA: SC 2.5.8 nennt 24 × 24 CSS px mit Ausnahmen. Das gewählte 44-px-Ziel ist das weitergehende ergonomische MID-Ziel und entspricht SC 2.5.5 (AAA). Daraus folgt keine pauschale WCAG-Zertifizierung der App.

## Source- und Integrationsbindung

| Rolle | Identität |
|---|---|
| Promovierte Basis | v0.9.85.606 |
| Main = mid-stable vor der Arbeit | `a00739ef38c4b976a2eab23265c60161b4d2a430` |
| Stable-Tree | `329adafbc393a4126127f1234fb41ba133728b07` |
| Bisheriger Remote-Design-HEAD #1150 | `ac1abf1f17f923fed81ad062b21685dbe3496e70` |
| Vollständiger Design-Ausgangstree | `706e6614c913bf4cfec0f8944b7a60c93a880792` |
| Lokaler QA-Ausgangssnapshot | `cfcb6f2b31cf3b852e5c96cd263ccfa90d7a6afe` |
| Bestehender Remote-Branch | `chatgpt/v0.9.85.600-design-integrated` |
| Abgeglichener Lead #1181 | `95ecb0688cd8cc86c6818d2c58c5b11f28283abb` |

Der lokale Snapshot hat denselben vollständigen Tree wie der Remote-Design-HEAD, jedoch keine identische Commit-Identität oder Remote-Ancestry. Ein Remote-Folgecommit verwendet deshalb den tatsächlichen Remote-HEAD als Parent. Der finale Commit/Tree und die zugehörigen CI-Runs werden im kanonischen PR-Handoff festgehalten; dieser Text behauptet keine eigene Commit-Selbstreferenz.

Die Änderung ist ein Folgebaustein des bestehenden konsolidierten Design-Drafts, kein weiterer Vorbereitungsschwerpunkt. Data/Meteorologie und Design bleiben die zwei bestätigten Schwerpunkte. Keine Versionsreservierung, kein Queue-/Claim-/Release-Write und kein neuer Publisher.

## Prüfung

Die lokalen Prüfungen laufen unter Node 24.24.0 und Chromium 158.0.8127.0. Das ist keine Behauptung über die Node-22-Laufzeit der Release-Pipeline.

- **Vorher:** tatsächlicher Chromium-AX-Baum der App; fehlender Checkbox-Name und wirkungslose Label-Eingaben. Zusätzlich zwölf Vorher-Profile 320/390 px × Light/Dark × normale/150-/200-%-Schrift mit Screenshots und Textgeometrie.
- **Checkbox:** Accessibility-Name, Beschreibung und checked-Zustand; sichtbares Label, native Leertaste, Tab-Erreichbarkeit, sichtbarer und unverdeckter Fokus, jeweils genau ein vertrauenswürdiges change-Ereignis, Reload-Persistenz. Bestehende Maus-/Hoverprofile bleiben erhalten; native Touch-Eingaben werden gesondert nachgewiesen.
- **Profil:** Die bestehende Matrix mit 64 Ansichtsprofilen und acht Touchprofilen bleibt erhalten. Alle 40 Interaktionsprofile messen die tatsächlichen 44-px-Ziele, den Besitz von Mitte und Rändern, Nichtüberlappung, Disabled-Grenzen sowie die bisherigen echten Eingaben inklusive Home/End/Pfeilen. Die zusätzlich eingeführten ausführlichen Rand-, Enter-/Space- und Endsequenzen laufen in sechs expliziten Fällen: Next-Touch bei 320/390 px sowie Next-Maus bei 1440 px, jeweils Light/Dark. Er verwendet keine erzwungenen Klicks und keine direkten Handleraufrufe.
- **Text:** Normaler Reflow wird in den bestehenden schmalen Bandprofilen gemessen; acht zusätzliche Textzustände decken 320/390 px, Light/Dark und 150/200 % ab. Die Schrift jedes tatsächlichen Textnachfahren wird berechnet und auf die erwartete Größe geprüft. Text-Ranges, lokale Clip-Container, Überlappungen von Begriff/Wert, unveränderter Textinhalt und Seitenoverflow werden geprüft. Die inline Teststile werden abschließend wiederhergestellt.
- **Statische/Build-Gates:** beide TypeScript-Projekte, vorhandene Profil-/Favoriten-/Auswahl-/Aggregatprüfungen, vollständiger historischer CSS-Guard und Produktionsbuild mit bestehenden Budgets.

Die finale, tatsächlich beendete Anzahl der Browserfälle und die SHA-gebundenen Hosted-Runs sind im PR-Handoff maßgeblich. Eine laufende Prüfung gilt nicht als bestanden.

### Unveränderte historische CSS-Grenzen

Nur die zwei konkret veränderten Blöcke in `src/styles-src/30-modern.css` werden für den historischen Vergleich auf ihren exakten Vorgänger zurückprojiziert. Vollständiger aktueller Blob, Source-/AST-Gleichheit, eindeutige Anker und vollständiger Vorgängerblob werden geprüft. Vier neue Source-/AST-Negativkontrollen ergänzen die unveränderten DE1.14-, Widget- und Ensemble-Gegenfälle. Bestehende Goldens, Toleranzen, historische Reihenfolge und der frische Vergleich der tatsächlichen Produktionskaskade bleiben erhalten.

`midDesignWeToday.css` ist ein Komponentenimport außerhalb der historischen globalen Kaskade. Seine tatsächliche Wirkung wird im Browser geprüft; dafür wird keine künstliche globale Projektion eingeführt.

### Performance

Der lokale Produktionsbuild erfüllt die bestehenden Budgetgrenzen. Initiales CSS: **1.754.431 / 1.760.000 Byte**, also **58 Byte** mehr als beim zuletzt geprüften Design-Ausgang und **5.569 Byte Reserve**. Keine neue Abhängigkeit, kein Font-Download, keine Datenabfrage und kein zusätzlicher Produkt-Handler. Ein erster vollständiger Browserlauf mit allen zusätzlichen Eingabesequenzen in jedem Profil bestand in 770,39 s; allein damit wäre der 780-s-Source-Core-Slot fast ausgeschöpft. Die Begrenzung nur der neuen ausführlichen Sequenzen auf sechs Fälle reduziert deren zusätzliche Aktivierungen von 560 auf 84. Alle bisherigen Profile und Prüfungen bleiben erhalten. Die finale Browserdauer wird separat gemessen, ohne ein Budget zu erhöhen. Gemessene lokale Laufzeiten sind Einzelbeobachtungen; P50/P95 und native Ressourcenmessungen bleiben n/a.

## Parallelentwicklung und spätere Komposition

Der gesamte Design-Draft überschneidet sich mit Lead #1181 in `src/App.tsx` und `src/ForecastCockpit.tsx`. Der neue App-Hunk betrifft allein die Favoritenbeschriftung. Die folgenden schon vorhandenen Konfliktstellen sind bei der späteren Integration semantisch zusammenzuführen:

1. Im Canvas/SVG sowohl die Design-Bedienung (Home/End, `aria-keyshortcuts`, `handleProfileKeyDown`) als auch Leads fachlich korrekte Beschriftung über `profileApparentLabel` bewahren.
2. Im Stundenbutton sowohl `data-mid-profile-hour` als auch Leads `formatWeatherValue(...,'temperature','overview')` bewahren. Keine Rückkehr zu `Math.round` für Missing-Werte.

Die App-Hunks für UTCI-Eingangsprüfung/Provenienz und die Design-/Fokus-/Checkbox-Hunks betreffen unterschiedliche Aufgaben; keine vollständige Datei aus einem älteren Stand übernehmen. Nach tatsächlicher Stable-Promotion erneut integrieren und gemeinsam qualifizieren. Die mechanischen Konflikthinweise sind kein Nachweis einer ausgeführten kombinierten Laufzeitabnahme.

APR #1148 berührt denselben historischen CSS-Prüfer. Die neue exakte Projektion und alle bestehenden Guards erhalten; den aktuellen APR-Delta gezielt komponieren. Alte kombinierte Guard-Hashes gelten nicht für diesen neuen Stand. Der neue Kartenkontext-Donor `1a64ab49e3364b1ccc9a65693d43a9a29abe88b0` ist pfaddisjunkt zu dieser Designarbeit und bleibt bei seinem vorhandenen Owner geparkt.

Donor-PRs bleiben bis zum belegten Stable-Transfer offen. #1150 bleibt Draft / NO QUEUE; Source-Gates, Bot-Merge, Release und Promotion liegen bei der bestehenden Leit-Integration.

## Unabhängige Prüfung und Grenzen

Ein unabhängiger statischer Review prüfte Produktdelta, konkrete CSS-Kaskade, Label-Eindeutigkeit und vollständige Golden-Projektionskette ohne blockierenden Befund. OpenRouter MID wurde mit einem bereinigten öffentlichen Reviewauftrag verwendet: `mid-de115-controls-reflow-review-20261213-01`. Nach HTTP 200 endete die Antwortübertragung in `BODY_TIMEOUT / OUTCOME_UNKNOWN`. Kein vollständiger externer Review und kein verifizierter Kostenbeleg liegen dafür vor; der Auftrag wurde nicht erneut inferiert. Das geprüfte serverseitige Kostenlimit beträgt 0 USD.

Die Browsernachweise betreffen echte Produktionskomponenten mit deterministischen Daten-Fixtures in Chromium. Sie ersetzen weder physische iPhone/iPad-/Android-Prüfungen noch Safari/WebKit-, VoiceOver-, Dynamic-Type-, native Build- oder WidgetKit-QA. Das vollständige DE1.0-Transkript konnte nicht wiederhergestellt werden; die erhaltenen Produktentscheidungen sind durch den promovierten Blueprint und die bestehenden Issues #1003/#523 belegt.

## Primärquellen

- [MID Atmospheric Precision — promovierter Blueprint](https://github.com/MeteoMartini/MID/blob/a00739ef38c4b976a2eab23265c60161b4d2a430/docs/design/MID_ATMOSPHERIC_PRECISION_APPWIDE_BLUEPRINT_2026_11_23.md)
- [W3C: Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)
- [W3C: Target Size Enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced)
- [W3C: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow)
- [W3C: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text)
- [W3C: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value)
- [Apple: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- [Apple Wetter: Stundenansicht und erreichbare Details](https://support.apple.com/en-euro/guide/iphone/iph1ac0b35f/ios)

Nutzer-Changelog für die spätere Sammelveröffentlichung: **„Die Stundendaten bleiben auch auf schmalen Displays und mit großer Schrift lesbar. Größere Vor-/Zurücktasten erleichtern die Stundenauswahl. Der Standortfavorit lässt sich über seine Beschriftung sowie mit Tastatur und assistiven Funktionen eindeutig bedienen.“**

## PromptDE2612.1 — nachgelagerte CSS-Bereinigung

13.12.2026, **P2 / QA ONLY / NO QUEUE**, Ausgangs-HEAD #1150 `7925dbd9a9fc866ba0783ce7bfd094226e71f190`, Tree `02fb4fdce776479b04c530fe0ae7ae0efe7758cb`. Die vorgenannten P1-Änderungen bleiben erhalten. Die einzige Produktänderung entfernt drei Zeilen aus `src/midDesignWeToday.css`: die Zweispaltenregel für `.mid-we-selected-metrics` im ≤350-px-Block. Dieselbe Regel steht bereits unmittelbar davor im ≤620-px-Block. Selector, Wert, Priorität, Origin und Layer sind gleich; der engere Bereich ist vollständig enthalten. Die benachbarte Schriftregel und Reduced Motion bleiben bytegleich. Im Produktquelltext wurden keine Verbraucher von CSSOM-Regellisten oder Regelindizes gefunden.

### Abnahme dieses Deltas

- Acht vorhandene Today-Unitfälle einschließlich des aufgerufenen Pflicht-Runners und der vollständige historische CSS-Guard bestehen. Keine neuen Tests, angepassten Goldens oder gelockerten Budgets.
- Tatsächliche Komponenten im bestehenden deterministischen CompactProfile-Fixture: je 14 Vorher-/Nachher-Zustände in Chromium 158.0.8127.0. 320/350/351/620/621/960 px × Light/Dark sowie 320 px × Light/Dark mit gemessener 200-%-Schrift. Vollständiges Kennwert-DOM, berechnete Stile, Text-/Box-/Clipping-Geometrie und benachbarte Now90-Stile sind identisch; alle 14 Bildpaare haben null abweichende Pixel. Bei 320/350 px sinkt ausschließlich die Zahl der passenden Zweispaltenregeln von zwei auf eins.
- Eine zusätzliche erste Diagnoseannahme über zwei tatsächlich dargestellte Spalten bei 960 px traf schon auf die unveränderte Basis nicht zu. Die übrigen zwölf Basiszustände blieben erhalten; die beiden 960-px-Fälle wurden gezielt mit beobachteter Geometrie aufgenommen. Der Vergleich prüft exakte Vorher-/Nachher-Parität; der ursprüngliche Diagnoseabbruch bleibt in der Evidenz.
- Beide echten Produktionsbuilds samt Budgets bestehen. Die Komponenten-CSS sinkt von 18.976 auf 18.860 Byte (−116), Gzip von 2.571 auf 2.568 und Brotli von 2.429 auf 2.426 Byte. Quelltext: 18.734 → 18.608 Byte (−126). Initiales CSS bleibt 1.754.431 Byte. Alle 18 physischen CSS-Artefakte wurden einschließlich Hashes, Kompression und HTML-Referenzen geprüft. Vergleichsbasis ist der vorige Design-HEAD, nicht die promovierte Stable. Dies belegt eine kleine Wartungsreduktion, keine gemessene Laufzeitverbesserung.
- OpenRouter MID: separater öffentlicher, anonymisierter Kaskadenreview `mid-de26121-css-subset-review-20261213-01`, tatsächliches Modell `nvidia/nemotron-3.5-super-vl-20261015:free`, Nvidia, vollständig, `stop`, verifizierte Identität und Kosten **0 USD**. Unabhängig geprüfter Inhaltswert 0,9025; keine Modellfreigabe für unbekannten Appcode. Der ältere unvollständige DE1.15-Auftrag oben bleibt ein eigener Vorgang.

Der Leit-Handoff v26 stellt **Design im Intake hinter Data/Meteorologie zurück**, bis Data-Transfer und gemeinsame geprüfte Basis vorliegen. Zusätzlich zu den oben genannten Kompositionsstellen überschneidet sich #1150 mit Data in `scripts/verify-favorites-app-browser-0985242.mjs`. Dieser Folgebaustein berührt ausschließlich das vorhandene Komponenten-CSS und diese Dokumentation. Owner, Watches und Draft bleiben bestehen. Keine neue Versionsreservierung, kein eigener Train; aktuelle Commit-/CI-Identitäten gehören in den PR-Handoff. Browserparität ersetzt keine Geräte-, VoiceOver- oder native Abnahme.

Fachliche Grundlage: [W3C Media Queries — min/max](https://www.w3.org/TR/mediaqueries-4/#mq-min-max), [W3C Cascade Sorting Order](https://www.w3.org/TR/css-cascade-5/#cascade-sorting). Eine gesonderte Nutzer-Changelog-Zeile ist für diese unsichtbare Bereinigung nicht erforderlich.
