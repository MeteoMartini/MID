# MID Design Evolution 1.14 — Präzise Stundenauswahl

Stand: 13.12.2026. Bestehender Design-Owner #1150, Draft / QA ONLY / NO QUEUE.

## Problem und Entscheidung

Der an Design übergebene P1-Befund [#1150 / 7662251500](https://github.com/MeteoMartini/MID/pull/1150#issuecomment-7662251500) betrifft die unsichtbaren Stundenbuttons des 24-h-Wetterprofils. Die fachlich berechneten Zeitspalten sind korrekt. Die globale Touch-Mindestbreite von 44 CSS-Pixeln und das native horizontale Button-Padding verbreitern jedoch einzelne Trefferflächen über benachbarte Stunden. Ein normaler Klick kann dadurch abgefangen werden; ein Tipp auf die vergrößerte Buttonmitte kann eine spätere Stunde auswählen.

Die bestehende Regel `.cockpit-meteogram-pro__hitlayer button` erhält ausschließlich `min-inline-size:0;padding:0`. Der logische Größenwert neutralisiert das tatsächliche `min-inline-size` der Touchregel. Der engere Selektor gewinnt ohne `!important`. Der Reset gilt für alle Zeigegeräte: Browser-Padding kann auch bei feinem Zeiger einen Mindestboden erzeugen, und die globale Anwendung berücksichtigt zusätzlich `any-pointer:coarse`.

Die bestehende prozentuale Position/Breite, volle Spaltenhöhe (`top:0;bottom:0`), nativen Buttons, Fokus-, Klick- und Tastaturhandler bleiben erhalten. Die gewöhnlichen Touchregeln gelten weiterhin. Es entsteht keine neue JavaScript- oder Datenarbeit.

Priorität: **P1**, weil die direkte Auswahl einer Stunde falsch reagieren kann. Der Fix lässt sich in den vorhandenen Design-Owner integrieren und beansprucht keine Produkt-, Daten- oder Releasepfade des Leitkandidaten.

## Verifizierte Source-Basis

- Main = mid-stable = v0.9.85.606: `a00739ef38c4b976a2eab23265c60161b4d2a430`, Tree `329adafbc393a4126127f1234fb41ba133728b07`.
- Bisheriger Design-HEAD: `8323c47c5124e89b3aeb610c16db4bc44e0d984d`, Tree `1b181a904b11ca83fe265c45395785a8786d1dcb`.
- Isolierte lokale QA-Basis: `636aed37d33fd40edff0ca2a3811972aacf10cb7`, Tree `dc3562a7c665b0aebcf320830e6a11d5993500f9`, mit beiden vorgenannten Eltern. Alle 47 bisherigen Designpfade sind zunächst byteidentisch erhalten; außerhalb dieser Pfade gilt .606.
- Der gemeinsame .605-Vorgänger `a5d9d4606a8ee954ce418fd4ba75f737d088ad2e` wurde unabhängig per GitHub-Vergleich bestätigt. Wegen eines unvollständigen älteren lokalen Alternate-Objektpools wurde der Merge-Tree mit genau dieser verifizierten gemeinsamen Basis berechnet; keine Historie wurde erfunden oder ersetzt.
- AGENTS, Baseline, Source of Truth, Paket, Vertragsregister, Releasevorbereitung, einschlägige UI-/Forecast-/iOS-/GitHub-Verträge, acht aktive Rulesets sowie parallele PRs/Branches wurden vor der Änderung abgeglichen. Der klassische Branchschutz bleibt per Connector mit 403 unlesbar; Schutzregeln werden dadurch nicht aufgehoben.

Die veröffentlichte endgültige Source-/Tree-Identität und die tatsächlichen Hosted-Runs werden im bestehenden [kanonischen PR-Handoff](https://github.com/MeteoMartini/MID/pull/1150#issuecomment-7660060589) fortgeschrieben. Dieses Dokument reserviert keine Releaseversion.

## Begrenzte Produktänderung und historische CSS-Prüfung

| Pfad | Geprüfter Git-Blob |
| --- | --- |
| `src/styles-src/30-modern.css` | `0e58bb594685c0836e4784ca3c319da9e67de191` |
| `src/styles.css` | `1b2bfbde013a00582c26049dd8bdb6b17f6b5161` |
| `src/midPresentation.css` | `a44c7132ae5d4075b18288542f0ce6f7dfb80c41` |
| `scripts/test-module-css-consolidation-0985170.mjs` | `1fffd84fa7b4bfc4c96b3e138efb55b04b4aa2b9` |

Die Aggregate wurden mit `scripts/build-maintenance-aggregates.mjs` aus den kanonischen Quellen erzeugt. Jeder der drei CSS-Pfade wächst exakt um 28 Byte. Andere Produktquellen, Wetterlogik, Abhängigkeiten, Versionsspiegel und Budgets sind gegenüber der QA-Basis bytegleich.

Der CSS-Guard projiziert genau die zwei geprüften Deklarationen auf den vollständigen Vorgänger `db6521db2ab54005e264d14cac2423299e0acfb2` zurück. Das originale Golden bleibt unverändert. Acht neue Source-/AST-Gegenfälle schützen vor falscher Mindestbreite, fehlendem Padding, doppelter Regel und fremder Fokusänderung. Die bisherigen drei JSX- und sechs CSS-Widget-Gegenfälle, neun Ensemble-Gegenfälle, 117 historischen Deklarationen und 1.120 Kaskaden-/Duplikatbezüge bleiben unverändert aktiv.

Der erste Guardlauf erkannte korrekt noch nicht geschriebene Aggregate: `consolidate-css.mjs` ohne `--write` erzeugt nur eine Berechnung. Nach dem kanonischen Builder bestand genau eine begründete Wiederholung. Der Fehler wird in der Evidenz erhalten; kein Test wurde gelockert.

## Browsernachweis

<!-- BROWSER_RESULT_FINAL -->
Der echte Produktionsrenderer `ShortTermRibbon` und die vollständige produktive CSS-Kaskade bilden die Browserprobe. Die unveränderte Fixture-Uhr ist 17:50; sie enthält einen unter einem Pixel breiten Jetzt-Anker. Der erste reguläre Stundenpunkt 18:00 wird deshalb von diesem Subpixelanker getrennt beurteilt.

Vorher: 320/390 px × Next/Classic, jeweils 44px-Trefferfläche und je 6px horizontales Padding. Alle vier normalen Locator-Klicks wurden abgefangen. Ein tatsächlicher Tipp auf die Buttonmitte wählte 21:00 bei 320 beziehungsweise 20:00 bei 390; der Tipp auf die frisch gemessene gemalte 18:00-Spalte wählte korrekt 18:00. Die vier Profile hatten keine Runtimefehler oder externen Requests. Der Subpixelanker ist eine separat protokollierte Grenze und kein Beleg für falsche reguläre Stundendaten.

Der erste Nachherlauf bestand in 16 mobilen Kombinationen (320/390 × Light/Dark × Next/Classic × Maus/Touch) sowie 844×390 mit Touch. Der zusätzliche 1440-Classic-Fall stoppte an einem neuen Prüfervergleich: Das unveränderte SVG zentriert seine 883px-ViewBox in 883,328125px CSS-Breite. Diese 0,1640625px-Zentrierung führt beim partiellen 17:50-Anker zu 0,1467px gemaltem Überhang. Die reguläre 18:00-Spalte bleibt enthalten. Zwei aufeinanderfolgende Frames und die echte SVG-Transformationsmatrix bestätigen die Ursache; es handelt sich nicht um die ursprüngliche 44px-Ausdehnung.

Der neue Prüfer vergleicht deshalb jedes Band und seine deklarierte Spalte zusätzlich im gemeinsamen SVG/ViewBox-Koordinatenraum. Die harte Nichtüberlappung und Hitlayer-Grenzen gelten weiterhin für sämtliche Ziele. Für reguläre Stunden werden zusätzlich die physischen Ränder, Mitten und echte erste/letzte Stundenklicks geprüft. Die ursprüngliche 0,125px-Toleranz bleibt unverändert und wird lediglich in SVG-Einheiten umgerechnet. Der historische Fehlversuch bleibt erhalten.

Der anschließend unverändert vollständig ausgeführte Runner bestand mit Exit 0: **64 Bestandsprofile und acht zusätzliche Touchprofile**, 479,85 Sekunden lokale Wandzeit. Die acht Bestandsbreiten sind 320, 390, 412, 844, 1024, 1440, 1536 und 1920px; 844px wird mit 390px Höhe geprüft. Light/Dark, Classic/Next und beide Skybar-Modi bleiben vollständig erhalten. Die neuen präzisen Stundenprüfungen liefen in 32 Band-Profilen und acht echten Touchkontexten. Alle sechs gebundenen Produkt-/QA-Blobs waren vor/nach unverändert.

Finaler Helper: `f319d355d9445e18302fbc7ca7d90877f1069098`. Runner: `690aeeff966ee8c0bc3e00b20fec5d9d47bf1710`. Originaler vollständiger Log-SHA256: `339f1b2e4cecb4fc5b154f503d6ead3b3e41670df5489e39c7f8212bbc8895b3`. Normale Klicks ohne `force`, native Touchmitten, erste/letzte reguläre Stunde, Randeigentümer, echte Home/End-/Pfeilfolgen und alternative Vor-/Zurückbedienung sind darin belegt. Die bisherige Bestandsmatrix und ihre Assertions wurden nicht reduziert.

Die lokale Wandzeit ist kein Hosted-/Suite-/P95-Wert. Der bestehende Source-Core-Slot bleibt bei 13 Minuten; dessen vollständige gemeinsame Ausführung und Messung gehören zur späteren Leit-Integration. Kein Timeout, Planer oder Budget wurde dafür erweitert.
<!-- BROWSER_RESULT_FINAL_END -->

Zwei unabhängige Zusatzprofile bestanden: 320px Next Light mit emulierten Forced Colors/Reduced Motion sowie 390px Classic Dark mit Root-Schrift 32 statt 16px. Echte Tab-/Pfeil-/Enter-Ereignisse ohne injizierten Fokusaufruf erhalten Auswahl und sichtbaren 2px-Stundenfokus; alle Targets behalten volle Hitlayerhöhe (481 beziehungsweise 455px), Mindestbreite/Padding 0, die gewöhnlichen Toolbarziele mindestens 44×44px und die bestehenden Vor-/Zurückkontrollen 36×36px. Root/Body bleiben bei 320/390px und Scroll-x=0; keine Browserfehler oder externen Requests. Produktblobs vor/nach unverändert, Screenshots visuell geprüft.

Diese Zusatzprobe zeigt auch bestehende Grenzen: Der Jetzt-Anker bleibt unter einem Pixel breit, Parameterbeschriftungen werden nach Fokusnavigation teilweise im horizontalen Bereich abgeschnitten, und eine 200%-Rootgröße vergrößert feste px-Schriften nicht durchgehend. Das ist keine umfassende 200%-Reflow-, Browserzoom-, Dynamic-Type- oder WCAG-Abnahme.

### Tatsächliche CI-Anbindung

Der vorhandene Wrapper `test-compact-profile-location-0985235.mjs` importiert den Browser nur bei `GITHUB_ACTIONS==='true'`. Die vollständige Source-Core-Regression (`core-1/4`) erreicht damit den vorhandenen Browser mit seinem neuen Helper. Die bestehende Matrix umfasst **64 Profile** (acht Breiten × zwei Themes × zwei Designs × zwei Skybar-Modi); die zusätzlichen acht Touchprofile werden gesondert gezählt. Der Helper erweitert die 32 Band-Profile und die acht Touchprofile.

Der automatische Draft-Planer setzt `GITHUB_ACTIONS=false`, `CI=false` und `MID_BROWSER_QA=0`. Ein grüner Draft-Lauf beweist daher **nicht** die Ausführung dieser Browsermatrix. Die echte lokale Browsermatrix bleibt ein getrennter Beleg. Die bestehenden Compact-Profile-PNGs liegen in temporären Pfaden und werden von den bestehenden Workflows nicht hochgeladen. Die lokale vollständige JSON-/PNG-Evidenz wird separat übergeben. Workflow, Wrapper, Shard und Artefaktverträge bleiben im aktuellen Lead-Scope.

## Typen, Semantik und Build

App- und Node-TypeScript sowie die vorhandenen Checks für Aggregate, Thermal-Profile-Navigation, mobile Kompaktheit und stündliche Zeit-/Open-Meteo-Semantik bestanden. Ein frischer Vite-8.4.1-Produktionsbuild der drei oben genannten Produkt-Blobs bestand lokal (3.389 Module). Die tatsächliche lokale Laufzeit war Node 24.24.0; die Repository-/Hosted-Laufzeit Node 22.23.5 ist davon getrennt.

| Budgetgröße | Gemessen | Unveränderte Grenze |
| --- | ---: | ---: |
| Main-JS, Aggregat | 1.472.156 B | 1.500.000 B |
| Initiales CSS | 1.754.373 B | 1.760.000 B |
| Initiales HTML-JS-Aggregat | 2.365.041 B | 2.400.000 B |
| Initiales HTML-JS, gzip-9 | 715.794 B | 750.000 B |
| Initiales CSS, gzip-9 | 248.805 B | separat protokolliert |
| Initiales CSS, Brotli-6 | 212.148 B | separat protokolliert |

Distribution-/Startup-Budget, Main-Bundle-Budget und unabhängige CSS-Artefaktintegrität bestanden. Für 18 CSS-Dateien wurden echte SHA256-, gzip-9-, Brotli-6-Werte und die HTML-Einstiegsreferenz überprüft. CSS-Reserve: **5.627 Byte**. Die Werte sind Build-/Artefaktgrößen, keine mobile Ladezeit, keine P95 und keine native Geräteperformance.

## Externes Review und Barrierefreiheit

OpenRouter MID: Request `mid-de114-hitlayer-20261213-hour-target-review-01`, Modell `meta/muse-ember-1.1-20261208:free`, Provider Google (`google-vertex/global`), Generation `gen-1797145041-gIsu5c8mKogsLOvWs1aZ`. Vollständige Antwort mit `finishReason=stop` und Abschlussmarker; Kostenbeleg separat erneut gelesen: **VERIFIED, 0 USD**. Eine vorherige Argumentvalidierung mit unpassender `expectedRevision` scheiterte vor Inferenz; die korrigierte automatische Auswahl lieferte genau einen Inferenzversuch.

Die externe Antwort wurde unabhängig geprüft. Übernommen wurden die Forderungen nach tatsächlicher Kaskadenmessung, voller Höhe/Fokus, Schutz gewöhnlicher Touchziele und ehrlicher Target-Size-Abgrenzung. Das beispielhafte reine `pointer:coarse`/`min-width`-Snippet wurde bewusst nicht unverändert übernommen: Die reale Kaskade benötigt den logischen Wert und berücksichtigt Hybrid-/Paddingfälle. Kein formales GitHub-Approval wird daraus abgeleitet.

Die Stundenflächen eines dichten Diagramms erreichen nicht pauschal 24 oder 44 CSS-Pixel. Das W3C unterscheidet den AA-Mindestwert 24px, den erweiterten 44px-Wert und begründete Ausnahmen, einschließlich einer gleichwertigen Bedienmöglichkeit. Die vorhandenen Vor-/Zurück-Schritttasten und Home/End/Pfeile werden deshalb funktional geprüft. Daraus folgt keine allgemeine WCAG-Zertifizierung. Die beobachteten mobilen Schritttasten bleiben 36×36px; ihr teilweise gekürzter Nachbartext bei 320px ist vorbestehend und macht eine isolierte 44px-Verbreiterung ohne Reflowarbeit ungeeignet.

Referenzen: [W3C Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum), [Apple Weather: stündliche Übersicht und Detailauswahl](https://support.apple.com/guide/iphone/check-the-weather-iph1ac0b35f/26/ios/26). Das Vergleichsprinzip ist eine zuverlässig direkt auswählbare Stunde mit ergänzender Detailbedienung; MID behält seine eigenen Wetterdarstellungen und Datenverträge.

## Integration und Restaufgaben

Der aktuelle Lead #1181 @ `f2fe3550c2bc93141a7706ad2988b3cd16cc7dc3` berührt keinen der neuen CSS-/QA-Pfade. Der gesamte ältere #1150-Designumfang teilt jedoch `src/App.tsx` und `src/ForecastCockpit.tsx` mit dem Lead. Der Lead-ForecastCockpit ist der Meteo-Blob `20156e02c9f6293105dbb243a7b19d51dfd1e275`; der frühere kombinierte QA-Donor `b98feee0df9fdea68b37b29913140f79291d8095` enthält beide Entwicklungsstränge mit Blob `962520e916d38d127e94dc1f80baad28ce21a33d`. Dessen historische QA ersetzt keine Prüfung des aktuellen Leit-HEAD. Bei Übernahme des vollständigen Design-Drafts beide Funktionsstränge erhalten und neu qualifizieren.

APR #1148 @ `50dd20078c2f69535d2f4219bb491c9109455186` teilt weiterhin den historischen CSS-Guard. Seine unveränderten elf Guardzeilen und die neuen 29 Zeilen kommutieren exakt zu Blob `9a7b20edc9b6e01662410c740477c3c9951799d2`, SHA256 `877b3db6d2c5d350e2d3e9490ba2669ae0bd1828c397268052a903efc37511bd`. Der dazugehörige APR-Mountain-Delta bleibt erforderlich. Dieser Nachweis ist Text-/Hashkomposition, keine ausgeführte APR-Laufzeitintegration; niemals die ganze aktuelle Guarddatei durch den alten APR-Stand ersetzen.

Für die Leit-Integration: tatsächliche Main/Stable/Source-Pins neu lesen, notwendige App-/ForecastCockpit-Zusammenführung qualifizieren, vollständiges Source-Gate und autorisierte Veröffentlichungskette ausführen. Alte Donoren erst nach belegtem Stable-Transfer schließen. #1150 bleibt Draft / QA ONLY / NO QUEUE; #1180 bleibt unverändert fertig vorqualifiziert. Es gibt keinen neuen Train, Scheduler, Build-Reuse- oder Publisherpfad.

Weiterer Designbedarf nach der Integration: kompakte Stundennavigation mit langem Text/Schriftvergrößerung und ausreichend großen alternativen Zielen gemeinsam überarbeiten; bestehende globale Fokus-/Kontrastbefunde priorisiert abarbeiten. Native Builds, physische iPhone-/iPad-/Android-Geräte, WidgetKit und VoiceOver sind weiterhin getrennte Abnahmen.
