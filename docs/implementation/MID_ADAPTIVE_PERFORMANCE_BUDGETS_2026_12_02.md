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
