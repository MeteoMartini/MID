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

## 07.12.2026 – standardisierte Kalibrierungsdiagnostik für alle bestehenden Web-Buildbudgets

Nutzerauftrag: fachlich nützliche Updates adaptiv ermöglichen, statt an veralteten Byte-Grenzen festzuhalten. Prospektiver Draft auf .582 `22a9bc8b3d767736a9627283a562d64383859e3a`, MapLibre #1110 als erster realer Anwendungsfall; .583 läuft separat. Keine Änderung der numerischen Grenzwerte ohne aktuelle Messung. `scripts/lib/performanceBudgetAdvice.mjs` meldet gemessenen Wert, bestehendes Limit, Mehrbedarf, Mindestwert und rein illustrativen Rechenwert (0,25% bzw. ein Asset Reserve). Kein Feld autorisiert eine Limitänderung oder Veröffentlichung. Fehlende/ungültige Werte bleiben EVIDENCE_INVALID. Alle drei bestehenden Draft-Budgetprüfungen laufen am selben verifizierten Build, auch wenn eine andere fehlschlägt; jeder Fehler bleibt blockierend bis zur begründeten Neukalibrierung/Fehlerkorrektur. Die benannten Feature-Familien erhalten zusätzlich Roh-/gzip-9-/Brotli-11-Aggregate, damit bloßes Aufsplitten nicht als Einsparung erscheint. Globales JSON-Berichtsformat bleibt schema 2 mit zusätzlicher rein beratender Information. Keine Änderung der Brotli-6-Messdefinition im globalen CSS-Startbudget.

Verfahren: (1) Nutzen/Sicherheitsrelevanz und Scope dokumentieren; (2) tatsächliche Stable-/Kandidaten-Bytes unter vergleichbaren Bedingungen, aggregierten Modulgraph, Initial-/Lazy-Pfade, Gesamt-/Startlast und Browser-/Interaktionsmessungen erheben; (3) kleinste begründete Grenzanpassung auf den betroffenen Metriken vornehmen und ggf. Kompression/aggregierte Grenzen gegen Split-Umgehung ergänzen; (4) echten neuen SHA vollständig durch Draft-/Source-/Installer-Gates prüfen; (5) reale Felddaten soweit vorhanden nach Promotion abgleichen und Kompensationsziel in #1065 verfolgen. Bei tatsächlicher Verschlechterung Ursache optimieren; keine pauschalen prozentualen Erhöhungen oder finanzielle Mehrkosten. Kein Claim über tatsächlichen Transfer, Heap, p75 oder physische iOS-Abnahme aus Buildbytes.

MapLibre 6.20.0: aktuelle Core-/Worker-/CSS-Rohgrenzen 1.050.000/520.000/100.000 B unverändert; früheres 6.15.0-Ergebnis ist historisch, keine aktuelle Zielmessung. Vor finaler Übernahme Registry-/Audit-/Peer-Evidenz, native Map-Browserfälle und echte Build-/Budgetwerte erforderlich. Nach .583-Promotion selektiv auf frisch verifizierter Stable integrieren, keine Versionsreservierung im Diagnose-Draft.

### Erster realer Anwendungsfall: MapLibre 6.20.0 (#1114), 07.12.2026

Native Draft #1114 HEAD `b32f4babdf4d7055b9de3cbc58e26d6b93f9abdd`, Targeted47773397637/job146474870179: Vite8.4.1, Build-Identity Source exakt HEAD, 150 Assets vor Identity-Datei; Vitest/Coverage erfolgreich. Alle drei Budgetchecks desselben Builds ausgeführt. Nur MapLibreCore und Worker überschritten die historischen Rohgrenzen. Native Vergleichs-Draft #1109 HEAD `9c76e86ea3e436523b1fb34bd362c35792c714f1`, Targeted47712860265/job146282353055 mit Vite8.4.1: exakte Roh-/gzip-9-/Brotli-11-Messungen. Dieselben drei gehashten MapLibre-Dateinamen und gerundeten Vite-Größen auch in .582-Installer47763443145/2/job146449850155 und .583-Installer47772597929/1/job146472431364. Das unterstützt die Vergleichbarkeit der Map-Familie, ist jedoch kein unabhängiger vollständiger Byte-Digest-Vergleich dieser Builds. Unterschiedliche Source-/Versions- und Installationskontexte, keine kontrollierte Same-Tree-Runtime-A/B.

| Komponente | Vergleich raw / gzip / Brotli (B) | Kandidat raw / gzip / Brotli (B) |
|---|---:|---:|
| Core | 1005241 / 262596 / 215888 | 1115714 / 304443 / 249992 |
| Worker | 486360 / 135499 / 111338 | 556716 / 160137 / 132098 |
| CSS | 84773 / 10711 / 8790 | 73243 / 10408 / 8508 |
| Summe | 1576374 / 408806 / 336016 | 1745673 / 474988 / 390598 |

Netto-Mehrlast dieser drei lazy Map-Assets: +169299 raw, +66182 gzip, +54582 Brotli. HTML-Start-JS raw 2345960→2345960, gzip 709346→709331 (separater Buildkontext); Main-JS 1453075→1453075, Start-CSS raw 1753581→1753581, gzip 248647→248647, Brotli-6 212071→212071. Alle 13 globalen bestehenden Grenzen bestanden, Code/Text gzip 2043224/5200000, JS gzip 1655754/4200000, Total raw 13611207/18000000, Start-JS raw 2345960/2400000, gzip 709331/750000. Kein bloßer Chunk-Split, keine Umgehung durch erzwungenen Vendor-Chunk, keine neue initiale Importänderung. HTML-Inventar ist kein vollständiger Importgraph oder gemessener Netztransfer; Laufzeit/Heap/physische iOS-/VoiceOver-Abnahme ausstehend. PostHog MID: Web-Vitals-Eigenschaften nicht in Taxonomie vorhanden, keine belastbare p75-Feldevidenz. Keine Änderung der Telemetrie/Einwilligung.

**Begründete prospektive Kalibrierung:** MapLibreCore 1050000→1119000 B (+6,57% gegenüber Altgrenze, 3286 B Reserve zum gemessenen Kandidaten), Worker 520000→559000 B (+7,50%, 2284 B Reserve), CSS-Rohgrenze unverändert 100000 B. Vorschlag der Rechenhilfe auf kleine 1000-B-Stufen gerundet. Neu harte aggregierte Raw-Grenze je Core/Worker/CSS-Familie (gleicher Wert wie jeweilige Einzelgrenze) und gemeinsame MapLibre-Gesamtgrenzen raw 1751000 B, gzip-9 477000 B, Brotli-11 392000 B (Reserve 5327/2012/1402 B). Neue Gegenproben gegen Aufsplitten, ungültige Messwerte und Grenzüberschreitung. Kein anderes Feature-, Main-, Start- oder Gesamtlimit angehoben. Der bereits fehlgeschlagene Original-Run bleibt als Nachweis erhalten. Der native SHA-Intake stoppte separat mit MID_CLEANER_STABLE_DRIFT wegen des erwarteten .583-Installers, nicht wegen der Assetgröße; nach Promotion frische Stable-Ancestry und QA nötig.

Nutzen: qualifiziertes Upstream-Wartungsupdate mit Korrekturen an iOS-Click, Attribution/TileJSON und Shader-Lookups; nicht als belegter MID-Exploit- oder Runtime-Gewinn darstellen. Erhalt der MapLibre-Worker-/Vite- und Lazy-Architektur; kein erzwungenes Vendor-Splitting. Kompensationsziel #1065/#1110: netto mindestens zusätzliche 169299 raw/66182 gzip/54582 Brotli aus Map-/JS-Lazy-System soweit fachlich sinnvoll wieder einsparen, u.a. Modulgraph/duplizierte Hilfsbibliotheken, CSS-/Medien- und Worker-Last prüfen, keine Funktions-/Datenreduktion. Bei echter Browser-/Touch-/WebGL-/Heap-Regressionsbeobachtung Ursache beheben, nicht nochmals automatisch anheben. Alle neuen Grenzen zunächst nur Diagnose-Draft; erneute reale native Install-/Audit-/Type-/Map-/Source-/Installer- und Deployment-Abnahme am finalen HEAD obligatorisch.

## Einbettung in die MID Adaptive Release Pipeline (08.12.2026)
`docs/releases/MID_RELEASE_TRAIN_PREPARATION.md` ist die zentrale Arbeitsregel. Neben Nutzerlast, komprimierter/unkomprimierter Start-/Lazy-/Gesamtlast und realer Interaktionsqualität auch kritischen Releasepfad, tatsächlich gemessene Runnerarbeit, Retry-/Wartezeit und verfügbare Kontingente nach Netto-Nutzen beurteilen. Technische Grenzen begründet in beide Richtungen versioniert kalibrieren, keine Budgetanhebung aus bloßem Gate-FAIL. Bestehende Berichte und Nachweise nutzen; kein neuer Workflow, Statistikrelease, Geldlimit-Override oder Gate-Bypass. Unbekannte Werte bleiben n/a; echte Geräte-/Felddaten nicht durch Laborwerte ersetzen.


## Dependency #1266: MapLibre 6.22 / Vite 8.4.2 / Lucide-Lock 1.89, 19.12.2026

Tatsächliche veröffentlichte Vergleichsbasis .637 `1aa1172609f2f64f288621a5d0d795c48b3a195b` / Tree `c478873d40c7f89353cc9d06d5598642433c7502`; Zielgraph aus #1266 `1607255be5f7d38d9493e2fc3cae3b93de6315eb` / Tree `db3c1d0afb17ff0c59792a09ad85645ad829402c`, ergänzt um gemeinsam fortgeschriebene strenge Guards/Policy. Vergleichsbuilds am selben Host mit Node24.24.0, identischen Buildbefehlen und Umgebungswerten, reproduzierbar installiertem jeweiligem Lock. Source-Tree/Lock/Dependencies sind die absichtliche Differenz. Native Node22-/Runner- und vollständige Source-/A-B-Abnahme stehen separat aus; lokale Buildidentität nennt den jeweiligen ausgecheckten Ausgangscommit, Arbeitsdeltas sind explizit dokumentiert.

| Familie | Stable raw / gzip-9 / Brotli-11 B | Kandidat raw / gzip-9 / Brotli-11 B |
| --- | --- | --- |
| MapLibre Core | 1116279 / 304596 / 250135 | 1125842 / 307729 / 252648 |
| MapLibre Worker | 556716 / 160137 / 132098 | 524789 / 151783 / 125076 |
| MapLibre CSS | 73243 / 10408 / 8508 | 73446 / 10425 / 8494 |
| Vollständige Familie | 1746238 / 475141 / 390741 | 1724077 / 469937 / 386218 |

Die ursprüngliche vollständige Featureprüfung bleibt als FAIL erhalten: Core1125842 überschreitet1119000 um6842B. Zugleich sinkt die vollständige Familie um22161B roh,5204B gzip und4523B Brotli. Keine Einsparung durch Verschieben in Worker/CSS: beide sind im unveränderten vollständigen Familieninventar enthalten. Identische Konfiguration, keine neuen Import-/Lazy-/Requestpfade, kein Minifiertrick oder Entfernen einer Funktion. MapLibre ist weiterhin genau einmal eingebunden. Herausschneiden von internem Librarycode wäre kein nachgewiesen kompatibler Ersatz. Anbieterbelegter Nutzen sind GPU-/Apple-/Terrain-Korrekturen und Bundlerkorrekturen; daraus folgt keine gemessene Geräte-/Interaktionsbeschleunigung. Eigentümer weiterer Verschlankung bleibt #1065/#1183/#1266.

Explizite kleine Neukalibrierung: Core raw1119000→1129000 (3158B Reserve,0,281%); Worker559000→527000 (2211B,0,421%); Familienaggregate1751000→1729000 raw (4923B,0,286%),477000→472000 gzip (2063B,0,439%) und392000→388000 Brotli (1782B,0,462%). Reserve jeweils gerundete kleine technische Marge über gemessener Last, keine automatische Ableitung aus rotem Gate. Der Core-Mehrbedarf wird durch engere Worker- und alle drei Familiengrenzen mehr als ausgeglichen. Die engere Gesamtgrenze verhindert Aufsplitten/Lastverschiebung. Alle Main-/Startup-/anderen Feature-/Security-/Kosten-/Fach-/Releasegrenzen unverändert. Bestehende Missing/Invalid/Split-/Grenze+1-Negativprüfungen bleiben verpflichtend und folgen den exakten neuen Sollgrenzen.

Lokale npm-ci-/Typ-/Vite-Abnahme, Audit0Funde, Vitest1379PASS/5SKIP und 14 bestehende Dependency-/Policyprüfungen sind separate Vorqualifikation. 22 echte Positiv-/Mutationsläufe der kopierten Originalprüfer bestehen, u.a. falsche Version/SRI für Core/Style-Spec/Workerbinding/Rolldown/Oxc/Vite/Lucide sowie unqualifizierter Manifestbereich/Peer. Die aktuellen Browserbelege werden getrennt ergänzt; keine Feld-CWV-, Netztransfer-, Heap-Leak-, physische iOS-/VoiceOver- oder Produktionsfreigabe behauptet. Vor Merge HOLD bei widersprüchlicher Kombination, nach Promotion ausschließlich qualifizierter Gegenrelease. Nach tatsächlicher .638-Promotion Zielgraph erneut auf actual Stable requalifizieren; kein zweiter Train.

## Main-JS: 1.500.000 → 1.504.000 B, 01.01.2027

Anlass: Nutzervorgabe vom 01.01.2027, Budgets bei Dringlichkeit adaptiv anzupassen. Dringlichkeit: Stable 2027.1.1.10 `612f318b05d7796f43649b6e6c9af581f942c355` hat noch 1.077 B Reserve. Mit den zwei fertigen Fachkorrekturen #1656 (eigene Netatmo-Station) und Nebelrisiko (Branch `claude/v2027.1.1.10-fog-overcast`) bleiben 55 B. Beide bestehen die alte Grenze; ab dann würde aber jede weitere kleine Fehlerkorrektur im Hauptbündel blockiert.

| Main-JS (index-*.js, gleicher Host, Node 22.24.0) | raw | gzip-9 | Brotli-11 |
|---|---:|---:|---:|
| Stable 2027.1.1.10 | 1498923 | 480003 | 375857 |
| mit #1656 und Nebelrisiko | 1499945 | 480316 | 376138 |
| Differenz | +1022 | +313 | +281 |

- **Neue Grenze:** 1.504.000 B (+0,27 %), 4.055 B Reserve zum gemessenen Stand. Keine weitere Grenze geändert: Initiales HTML-JS bleibt bei 2.400.000 B roh (Stable 2.379.462 B) und begrenzt das Wachstum zusätzlich.
- **Alternativen:** Die Mischfunktion in #1656 wurde bereits gekürzt. Der Compiler meldet keine ungenutzten lokalen Werte, die Suche nach doppelten Zeichenketten ergab keine nennenswerte Einsparung. Kein Auslagern in andere Chunks.
- **Kompensationsziel:** mindestens 4.000 B im Main-JS einsparen und die Grenze danach wieder senken. Größte Anteile (Sourcemap): App.tsx 324 kB, weather.ts 205 kB, ForecastCockpit.tsx 122 kB, forecastVerification.ts 63 kB, astronomy-engine 60 kB. Owner der Verschlankung: #1065.
- **Messlücken:** keine Browser-, Geräte- oder Felddaten zur Ladezeit (n/a).
- Die Gegenproben prüfen die neue Grenze genau und ein Byte darüber.

**Nachtrag 01.01.2027, 14:30 Uhr:** Der Projekteigentümer hat die adaptive Anpassung bei Dringlichkeit im Chat MID-Meteorologie 3.0 zweimal bestätigt (13:19 und 13:52 Uhr: Budgets „können und dürfen“ verändert werden). Die Lage hat sich gegenüber dem HOLD in #1659 geändert: Stable 2027.1.1.13 misst 1.499.900 B (gzip 480.327, Brotli 376.296), also 100 B Reserve. Das Nowcast-Diagramm mit Niederschlagsart misst 1.500.680 B (480.650 / 376.386), +780 B roh, +323 B gzip. Karte, Band, Datenabruf und Auswertung werden erst bei Bedarf geladen; im Main-JS liegen nur Einbindung und Detailzeile. Reserve zur neuen Grenze: 3.320 B.
