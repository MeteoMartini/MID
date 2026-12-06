# MID – adaptive Performance-Budgets und Verschlankung, 02.12.2026

Nutzerentscheidung: historisch festgelegte Performance-Bytebudgets fachlich begründet adaptieren, sinnvolle Neuerungen nicht pauschal bremsen, Code und Assets nachhaltig verschlanken. Bindende Arbeitsregel in AGENTS.md. Keine Änderung von Sicherheit, Berechtigungen, Release-Gates oder meteorologischen Verträgen.

## Konkreter Fall: .555 Recharts 3.11.3

Stable .554 d4f3373becacf58f079559cdd839aecd15be19d8; alter Kandidat 02d5dad1fd1965a1a337f07a54e8dd8b2d926f3e, Source 46843420158, Core-3/4 Job 143329542064. Recharts 3.11.3/victory-vendor 38.1.1 bringen Resize-/Tooltip-/Koordinaten-/Touch-Korrekturen. Native Draft-Audit und Chromium 18/18 sowie Source-Kern, Heavy 6/6 und andere Core 3/3 waren erfolgreich. Ausschließlich das ChartsVendor-Rohbytebudget 460000 B wurde verletzt. Historischer Zurückstellungs-Draft a2701e576b69dd44d9396f6b22c872031973c979, Native Draft 46845195438 Job 143335581449 erfolgreich mit frischem Build auf Stable-Pins. Die Nutzerentscheidung ersetzt die frühere reine Zurückstellung.

| Metric | Stable-Pins QA-Draft | ursprünglicher Source-Kandidat | Differenz | bisheriger Grenzwert | neue Kalibrierung |
|---|---:|---:|---:|---:|---:|
| ChartsVendor raw B | 413104 | 471150 | +58046 | 460000 | 472000 |
| ChartsVendor gzip-9 B | 113972 | 128916 | +14944 | — | 130000 |
| ChartsVendor Brotli-11 B | 94991 | 107199 | +12208 | — | 108000 |

Dies sind konkrete native Buildmessungen, aber unterschiedliche Buildkontexte (Draft .554/Source .555, Env); keine kontrollierte Same-Tree-A/B-Laufzeitmessung. Die angepasste Rohgrenze liegt 12000 B (+2,61%) über dem historischen Limit und 850 B über dem beobachteten Kandidaten; gzip/Brotli werden zusätzlich erstmals aggregiert hart gedeckelt (1084 bzw. 801 B Reserve). Rundung auf kleine 1000-B-Stufen, kein pauschales Prozentwachstum. Neue aggregierte Chartgrenze umfasst alle ChartsVendor-Chunks, verhindert künstliches Aufsplitten; andere Einzelchunk-, gesamte Distribution und HTML-Startbudgets unverändert. Kein Claim über wirkliche Netzbytes, CPU/Heap oder Web Vitals. Der frühere Gate-Fail bleibt als historischer Befund erhalten. Native neue Draft-QA baut exakt den aktuellen HEAD, prüft Original-Budgets einschließlich globalem check-build-budget.mjs; vollständige Source- und Installer-/Stable-Gates erneut erforderlich. Bei abweichendem Messwert Ursache untersuchen, nicht automatisch weiter anheben.

## Nachhaltige Einsparung statt Budgetspirale

- Ziel: mindestens die zusätzliche beobachtete Chart-Last von 58046 Rohbytes bzw. 14944 gzip-Bytes im JS-/Start-/Lazy-Gesamtsystem mittelfristig netto kompensieren; keine behauptete bereits erreichte Einsparung. Bei nachgewiesener Chart-Einsparung Chartgrenze wieder enger kalibrieren. #985 bleibt offener Owner für Software-/Vendor-Optimierung; #474 ist geschlossen und ausschließlich historische Referenz. Prüfen: tatsächlich genutzte Recharts-Exporte und Modulgraph, doppelte D3-/Formatierungsbibliotheken, ungenutzte Renderpfade, sichere Tree-Shaking-/Lazy-Importmöglichkeiten. Keine bloße Verschiebung in andere Chunks, keine ungeprüfte Paket-/Bundlerkonfiguration.
- CSS-Startbudget ist mit 1754235/1760000 B bereits knapp (5765 B). Bestehender Design-Intake #1038 (CSS-Netto-Null) bleibt Owner; Kaskaden-/Theme-/Export-/Responsive-QA bei Deduplikation, keine parallele Codeänderung dort.
- Vergleiche reproduzierbare A/B-Builds auf gleichem Basiskontext, tatsächlichen Importgraph und Total-/Startup-Zahlen, Geräteprofile, kalte/warme Interaktionen, Heap/Long Tasks und verfügbare datenschutzgerechte Feldtelemetrie. Web-Vitals-Ziel p75 LCP <=2.5s, INP <=200ms, CLS <=0.1, keine derzeit gemessene reale Zielerreichung behauptet. Keine Daten-/Funktionseinschränkungen, keine neue Telemetrie-/Kostenfreigabe. Bei tatsächlicher Verschlechterung optimieren/neu qualifizieren; keine künstliche kalenderbasierte Freigabesperre.
- Referenzen https://web.dev/articles/performance-budgets-101 , https://web.dev/articles/vitals , https://web.dev/articles/optimizing-content-efficiency-javascript-startup-optimization .

## Isolierte React-Familie 19.3.1 (.579-Kandidat, 06.12.2026)

Basis .578 `503d283588176dc1ca0d6dcd83793f01795cee88`; Kandidat `70804782f1e2016f6101403894eb557697883a3e`. Teilaufnahme des bereits beauftragten aktuellen React-Unterbaus aus #1080, gekoppelte DOM/is/Typen/Scheduler statt partieller Pins. Keine neue React-API und kein als MID-Client-Sicherheitsbeleg ausgegebener RSC-Fix. Aktuelle gemeinsam qualifizierte Wartung ist das Ziel, kein behaupteter Laufzeitgewinn. Normative Nutzerentscheidung zu adaptiven Budgets gilt unabhängig vom historischen roten Einzelchunk-Test.

Native Originalmessungen: vorher Draft47668237330/job146141147407 am .578-Quell-HEAD89d8ac9; nachher Targeted47682523630/job146186641613 und unabhängiger Diagnosebuild47682941242/job146187937326 auf exakt7080478. Node22.23.5/npm10.9.9/Ubuntu24.04, Vite8.4.0, gleiche Minifizierung und Vite-Konfiguration; unterschiedliche Source-SHAs, Buildzeiten und Vorbereitungsprofile ausdrücklich keine kontrollierte Same-Tree-A/B-Laufzeitmessung. Diagnoseartefakt16001576667, Identity-Fingerprint7616fed2698f641c11445c7932b31fb7dc8b74fd964101b8eea4f51d44fe2c40; Index/Startup-Metriken versions- und SHA-gebunden gelesen.

| Metrik | vorher | Kandidat | altes Limit | neues Limit |
|---|---:|---:|---:|---:|
| React raw B |377433|421292|410000|423000|
| React gzip-9 B |114969|127865|—|129000|
| React Brotli-11 B |78641|88005|—|90000|
| HTML-Start-JS raw B |2297802|2341661|2400000|unverändert|
| HTML-Start-JS gzip-9 B |695017|707907|750000|unverändert|
| Code/Text gzip-9 B |1961793|1974680|5200000|unverändert|
| Start-CSS raw B |1753581|1753581|1760000|unverändert|

Konkrete Begrenzung: React raw +13000B gegenüber historischer Grenze (+3,17%), Reserve1708B zum gemessenen Kandidaten. gzip-Reserve1135B, Brotli-Reserve1995B. Neu alle passenden ReactVendor-Chunks aggregiert über drei Metriken; fehlende/ungültige Messung, Split-Umgehung und Überschreitung blockieren. Bestehende Chart-/Map-/Feature-, Gesamt-/Start-/CSS-Grenzen bleiben exakt unverändert. Diagnosebuild hat alle globalen Budgets bestanden:151Assets,13434646B total,7013577B total-gzip,1974680B Code/Text-gzip,4593259B statische Medien,1586904B JS-gzip,289895B CSS-gzip,450491B größtes JS-gzip; keine stille Verlagerung in CSS/Medien. HTML-Startprofil bleibt exakt5JS-Dateien (kleiner Moduleinstieg, Rolldown-Runtime, ReactVendor, ChartsVendor, App-Kern), React ist modulepreload und Teil der Offline-Shell. Das ist kein vollständiger transitiver Importgraph, kein Netz-, Parse-, Heap- oder Web-Vitals-Messwert. Charts470814/128690/106879 innerhalb472000/130000/108000, CSS unverändert.

Verschlankungsprüfung: Lock enthält genau eine ausgerichtete React/DOM/is/Scheduler-Familie; keine zweite React-Installation aus dem Upgrade. Bestehende gemeinsame Vendorgruppe bleibt erhalten, kein künstliches Chunksplitting, kein Lazy-Verschieben, keine minifier-/CSS-/Medienänderung. Direktes Herausschneiden von internem React-DOM-Code oder Umschreiben der Library wäre keine kompatible Einsparung. Ein breiter Frameworkwechsel oder gebündeltes MapLibre/Lucide-Upgrade erhöht das Risiko und ist zurückgestellt. Keine behauptete vollständige module-level Dead-Code-Analyse; tatsächliche weitere Deduplikation/Tree-Shaking-Potenziale bleiben im vorhandenen #1065/#1080, statt ungeprüfte Einsparungen zu behaupten.

Kompensationsziel im bestehenden Updateumfang:43859raw/12896gzip/9364Brotli-Bytes Mehrlast des React-Bausteins netto im JS-/Start-/Lazy-System nachweisbar ausgleichen und Grenze bei realer Einsparung wieder enger setzen. Keine Mindestwartezeit oder behauptete bereits erreichte Einsparung. Native Vitest/Coverage am ursprünglichen HEAD erfolgreich; kalte/warme Mobilinteraktionen, Long Tasks, Heap, p75-Felddaten und physisches iOS/VoiceOver sind nicht gemessen. Die neue Kalibrierung ist vor Release erneut am finalen kombinierten HEAD zu prüfen, einschließlich TypeScript, Audit, echtem Build, unveränderten Browser-/Responsive-/Widget-/Map-Source-Regressionen, unabhängigen Installer- und Deployment-/Stable-Gates. Bei echter Verhaltens-/Laufzeitregression oder unerwartetem Gesamtwachstum reparieren/halten; keine weitere automatische Grenzerhöhung. Rollback vor Merge: Draft halten; nach Promotion qualifizierter Gegenrelease. Historischer Gate-Fail bleibt erhalten; Diagnosedaten sind keine Releaseautorität.
