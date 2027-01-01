# MID Partnerdaten: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Den bestätigten Partnerdatenstandard mit derselben horizontadaptiven Reise-/Eventlogik wie MID implementieren und über die bestehende Leitkoordination qualifiziert veröffentlichen und live abnehmen.

**Architecture:** Den vorhandenen eingefrorenen Beitrag #1506 selektiv erweitern. Der produktive Worker bindet die kanonischen MID-Kerne unmittelbar beim Build ein; öffentliche Partner erhalten versionierte Daten statt Algorithmuskopien. Browsertransport wird durch feste interne Funktionsadapter und zulässige öffentliche Upstreamabrufe ersetzt, nicht durch nachgebildete Prognoseberechnung.

**Tech Stack:** bestehende TypeScript-/JavaScript-Module, esbuild, vorhandener Cloudflare Worker und dessen Cache, HTTP/JSON, OpenAPI/JSON-Schema, vorhandene verpflichtende Testsuiten. Keine zusätzlichen Dependencies oder Workflows geplant.

**Spec:** `MID-Partnerdaten-Standard-Entwurf-2026-12-28.md`, Library `libfile_bb0e54d43e4c819188b8c57d59fa3da0`, SHA256 `d98183645fedd84c851de94d2800232e68d1c41d7ed721305912938cc0a0e5cb`. Vom Nutzer ausdrücklich bestätigt; Zusatzauftrag: alle zukünftigen Horizonte und Zeiträume mit MIDs adaptiver Reise-/Eventlogik. Inline-Umsetzung wird entsprechend der bestehenden Arbeitspräferenz verwendet; keine erneute Grundsatz-/Methodenfreigabe erforderlich.

## Global Constraints

- Ein Paket, ein Bearbeiter; zuerst aktuelle LC-Disposition und konkreten Pfadclaim unter #1505 dokumentieren. Solange #1488/#1503 die zwei aktiven Vorbereitungsschwerpunkte sind und kein Slot freigegeben ist, bleibt dieser Plan gesperrt. Er ist kein dritter aktiver Schwerpunkt.
- Basis bei Prüfung: Main=Stable `f9019ad3bf98915ca41552cd6953d05facd3468c`, Tree `8f8f86dae71e12a5a64c2d714a64ea1216dd4969`, 2026.12.27.7. Eingefrorener Donor #1506: `f6521818701b653686c4510c324b5976f4fb058c`, Tree `7e4c1cc4338004f5c29bf9f3befa6e738d2235b0`.
- Vor Implementierung tatsächliche neue Stable, Data, AGENTS/Verträge/Reviews prüfen. Nur eigener `codex/*`-/`chatgpt/*`-Branch, nie fremde Branches oder Main/Stable beschreiben. Alte Workeraggregate nicht über neue Workeränderungen kopieren.
- Pflichtfeldset, strenges Missing/0, belegte Zeit-/Einheiten-/Statistiksemantik, Datenschutz und Kostenvertrag bleiben verbindlich. Keine neuen Modellgewichte oder erfundenen Quellen.
- Neue v1-Abrufe: `api_version=1`, endliche `lat/lon`, inklusive gültige `start/end`, höchstens 31 Tage Spanne und Pflicht-IANA-`timezone`; optionale belegte Höhe. Der Vorlauf darf wesentlich größer als 31 Tage sein.
- Vorhandener `date`-Consumervertrag aus #1506 wird separat kompatibel gehalten. Keine stille Änderung seiner Einheiten oder Bedeutung. Nicht vorhandene `api_version` darf nur im ausdrücklich bezeichneten alten `date`-Profil zulässig bleiben.
- LC allein setzt Target, Queue und Ready und führt die vollständige bestehende Releasekette. Neue Version erst beim tatsächlichen Target, keine Reservierung. MID-Data-/Publisher-/Science-Pin unverändert.

## Review Focus

1. Ein Januar-/Februartermin jenseits der Tagesprognose muss beim Näherrücken automatisch die passende Modellstufe erhalten; ein Klima-only-Resultat darf fehlende Verknüpfungen nicht verdecken.
2. Ein Zeitraum über Tag 14/15 oder 46/47 enthält je Datum und Parameter verschiedene Herkunft; globale Quellenlabels allein reichen nicht.
3. Datumsgrenzen unterscheiden sich zwischen Server-UTC, Ziel-IANA-Zone und nativer EC46-UTC-Woche; kein globaler TZ-Wechsel.
4. Gleicher Ort mit anderer Höhe, Zeitzone, Spanne oder Fusionsrevision benötigt eine andere fachliche Cacheidentität; geänderte Antwortzeit erneuert keine Quelle.
5. Ein 30-Jahre-Klimadataset darf nicht für jeden Reisetag/Partner erneut geladen und aggregiert werden; kalter/warm laufender Worker und Quoten sind vor Aktivierung real zu messen.

---

### Task 0: Owner-/Slot- und Basisübernahme

**Files:** noch keine Produktdateien. Übernahme unter #1505/#1506.

- [ ] Aktuelle LC-Disposition lesen; Freigabe eines Vorbereitungsschwerpunkts und Bearbeiterhoheit prüfen. Nicht aus dem Titel eines kanonischen Drafts automatisch einen freien Slot ableiten.
- [ ] Exakten neuen Basis-/Donor-/Tree-/Pfadabgleich und relevante Kommentare sichern. Bei noch offenem Fremdclaim nur SHA-gebundenen Beitrag vorbereiten, nicht dessen Branch verändern.
- [ ] Eigenen Branch aus der tatsächlichen Stable erstellen. Donoränderungen selektiv übernehmen; Aggregate neu aus aktuellen Shards erzeugen. Plan und bestätigte Spezifikation unter `docs/superpowers/plans/` bzw. `docs/superpowers/specs/` einchecken.
- [ ] Den bestehenden Test `node scripts/test-travel-center-forecast-fusion-098429.mjs` als Ausgangspunkt ausführen; Ergebnisse an genau diesen Head binden.

### Task 1: Versionierter Anfragevertrag und Produktkatalog

**Files:** `src/partnerData/partnerContract.ts`, `worker-src/28-event-weather.js`, `worker-src/40-aviation-router.js`, bestehende `scripts/verify-event-weather-worker.mjs`.

**Interfaces:** `parsePartnerRequest(url: URL)` liefert validierte Standort-/Datums-/Zeitzonenwerte oder einen stabilen Fehlercode. `partnerCapabilities()` liefert `mid.partner.capabilities.v1`. Keine Upstreamanfrage zur Eingabeprüfung oder Katalogausgabe.

- [ ] Zuerst RED: `api_version=999` muss 400 statt bisher 200 liefern; gültiges `start/end/timezone` muss akzeptiert werden statt bisher 400; Katalog muss die eigene Schemaidentität tragen statt in die Standardroute zu fallen.
- [ ] Strenge Kalender-/Koordinaten-/Zeitzonen-/31-Tage-Validierung implementieren; ungültige Spanne, Leerwerte, Nichtzahlen und POST müssen ohne Upstreamaufruf scheitern.
- [ ] Altes `date`-Profil explizit halten und neue v1-Felder nicht als alten klimatischen Widgetwert tarnen. Tests für Legacy und neue Version nebeneinander ausführen.
- [ ] RED→GREEN und vollständige bestehende Worker-Verifikation protokollieren; eigener kohärenter Commit.

### Task 2: Tatsächliche horizontadaptive MID-Kerne serverfähig anbinden

**Files:** `src/eventWeatherProduct.ts`, `scripts/lib/buildEventWeatherProduct.mjs`, neue `src/partnerData/partnerRuntime.ts`, `worker-src/28-event-weather.js`, ggf. eng freigegeben `src/travelForecastFusion.ts`; bestehende Produktverifikation und passende Reise-Fusions-Tests.

**Interfaces:** `partnerWeatherProduct(location, start, end, signal, context)` ruft die bestehenden `fetchTravelClimatology` und `loadTravelForecastFusion` auf. `context` enthält den ausdrücklich geprüften Analysetag in Zielzeitzone sowie tatsächlich erfasste Quellenbelege. Bestehende Browseraufrufe müssen kompatibel bleiben.

- [ ] RED: mit synthetischen vollständigen Providerdaten müssen Vorlauf 10 Tage, EC46 und Vorlauf ab 46 Tagen die jeweils vorhandenen kanonischen Stufen aufrufen und deren Resultate weitergeben. Heute geben die Medium-/Saisonstubs stattdessen nur Klima zurück.
- [ ] Buildstubs für `weather` und `seasonalForecast` durch direkte Einbindung der tatsächlich benötigten kanonischen Exporte ersetzen. Auch `mapDays`, Ensembleaggregation und saisonale Quellen-/Familienbehandlung nicht nachbilden.
- [ ] Interne `workerClient`-Aufrufe auf eine feste Dispatchliste zu vorhandenen Workerfunktionen abbilden: `openMeteoCoreForecast`, `openMeteoEnsembleProxy`, `cfsv2SeasonalPoint`, `c3sSeasonalPoint`, `dwdGcfsEpisodesPoint` und nur weitere tatsächlich im notwendigen Aufrufgraphen belegte öffentliche Lesefunktionen. Keine allgemeine Routerrekursion oder interne HTTP-Schleife.
- [ ] Den bestehenden `openMeteoGuard` einschließlich Rate-/Cooldown-/Abbruchsemantik weiterverwenden, soweit serverfähig; erforderliche Transportgrenzen dürfen seine Schutzwirkung nicht still ersetzen. Esbuild-Laufzeit ohne Browserprivatdaten prüfen.
- [ ] Analysetag pro Anfrage explizit übergeben. Falls `loadTravelForecastFusion` dafür einen optionalen Kontext benötigt, genau diesen Signaturzusatz vor Bearbeitung unter #1505 beanspruchen; gleiche Gewichte und bisherige Browserdefaults erhalten. Keine globale Uhr-/Intl-/TZ-Manipulation.
- [ ] Prüfen: ein Zeitraum über D+13/D+14 und D+45/D+46 führt die passenden Stufen innerhalb desselben Kernaufrufs aus; Zukunft jenseits verfügbarer Modelle bleibt offen ausgewiesene Klimatologie. Vollständige UTC-Wochenregel nicht lockern.
- [ ] Gleichwertigkeit gegen direkte kanonische Funktionsaufrufe für identische Fixtures nachweisen, nicht gegen eine im Test kopierte Fusionsformel. RED→GREEN und Reise-Fusionssuite; eigener Commit.

### Task 3: Feldtreue Tages-/Zeitraumantwort mit belegter Herkunft

**Files:** `src/partnerData/partnerProjection.ts`, `src/eventWeatherProduct.ts`, bestehende Produktverifikation; bestehende `travelSummary`, `travelPeriod` und Evidenzhelfer verwenden.

**Interfaces:** Projektion auf `mid.event-weather.v1` mit `apiVersion=1`, Tagesliste, vorhandenen kanonischen Zeitraumkennwerten, Quellenstatus und Feldwerten mit `value/unit/status/basis/statistic`. Serien-/Quellintervalle und Statistik bleiben explizit.

- [ ] RED-Fälle: Null vs echte 0; native Mittel fehlen; Mittel täglicher Maxima ist kein Tagesmaximum; klimatische Regentagshäufigkeit ist keine PoP; nicht vergleichbare Referenz-/Modellintervalle dürfen nicht als gleiche Evidenz gelten.
- [ ] Bestätigtes Feldset projizieren. `temperatureMean` nur dann als natives Mittel ausgeben, wenn es nativ belegt ist. Der bestehende Mediumkern berechnet `meanMean` aus Max/Min: diesen abgeleiteten Wert nicht still als natives Temperaturmittel deklarieren und den Kern hier nicht fachfremd umgewichten.
- [ ] Parameterweise Quellenbasis und Abdeckung aus nachweislich verwendeten Daten ableiten. Unveränderte Klimafelder in EC46-/Saisonresultaten bleiben `climatology`. Unsicherheitsquantile samt Referenzbedeutung erhalten.
- [ ] Zielzeitzonen-/Intervalltests einschließlich Berlin-DST und Monats-/Jahresgrenzen durchführen. Globale `timeBasis='UTC'` aus dem Donor nicht auf lokale Klimatage verallgemeinern.
- [ ] Summen/Erwartungswerte aus bestehenden geprüften Zusammenfassungen; fehlende vollständige Abdeckung verhindert Vollsummen. Keine neue Zeitraum-PoP-Formel. RED→GREEN, JSON-Rundlauf und fokussierte Suiten; Commit.

### Task 4: Wiederverwendung, begrenzter Betrieb und Ausfall

**Files:** `worker-src/28-event-weather.js`, ggf. isolierter Cachehelfer unter `src/partnerData/`, bestehende Worker-Verifikation.

**Interfaces:** Getrennte gebundene Wiederverwendung der langfristigen Klimareferenz und des zeitabhängigen Produktresultats. Keine neue Speicherbindung, kein Scheduler. Quellenalter und Responseabrufzeit bleiben unterschiedliche Identitäten.

- [ ] RED: zwei Termine desselben Orts dürfen nicht zwei kalte 30-Jahre-Aggregationen auslösen; parallele gleiche Requests teilen Arbeit; Änderung von Höhe/Zone/Version/Spanne isoliert Cacheeinträge.
- [ ] Runtime-/Referenzwiederverwendung aus dem vorhandenen kanonischen Cache nutzen, ohne anfragebezogene `evidence` oder private Zustände zwischen Verbrauchern zu mischen. Die bisherige neue Factory pro Cachemiss darf nicht Referenzcaches wirkungslos machen.
- [ ] Explizite Freshness-/Expiry-/Stale-Regeln anhand Quelle und Horizont implementieren. 6h/24h/7d sind höchstens die vorhandenen Reise-Refreshobergrenzen, keine pauschalen neuen Datenlaufzeiten. Fehlercodes/429/Retry-After/Abbruch müssen aus echten Zuständen folgen.
- [ ] Native Worker-CPU, Walltime, Unteranfragen, Antwortgröße und kalte/warme Abläufe im autorisierten Qualifikationsweg messen. Lokale Diagnostik vom 28.12. liegt bei zwei kalten synthetischen Abrufen bei rund 116/181 ms Walltime und 165/241 ms Prozess-CPU; das sind **keine Cloudflare-Messungen** und kein Beleg eines bestimmten Tarifverstoßes.
- [ ] Ohne belegte Einhaltung aktueller erlaubter Kontingente und Nutzungsrechte bleibt Aktivierung HOLD. Keine zusätzlichen Kosten oder Test-/Budgetlockerung als Lösung. Gegebenenfalls nach Messung kleinere Wiederverwendung mit belegter Datentreue wählen.

### Task 5: Schema, Handbuch und beide Consumer

**Files:** `public/api/mid-partner-v1.openapi.json`, `docs/api/MID_PARTNER_DATA.md`, ggf. aus derselben Quelle ausgeliefertes Schema-/Katalogmaterial; bestehende Consumer-Fiksturen im Produkt-/Worker-Test.

- [ ] OpenAPI beschreibt denselben tatsächlich implementierten Eingabe-/Antwortvertrag, Fehler, UTC-/Lokalintervalle, Statistik-/Missingsemantik, Einheiten, Quellen-/APIversionen und Grenzen. Schema mit echten Fixtureantworten prüfen; doppelte manuell driftende Schemaregister vermeiden.
- [ ] Kurze Fetch-/curl-Beispiele für Zoch-Einzeltermin und SSB-Reisewoche; URL erst nach wirklicher Aktivierung als live kennzeichnen. Klare automatische Aktualisierung nach veröffentlichtem Serverstand und Cacheablauf.
- [ ] Beide Consumer gegen dieselbe Serverantwort prüfen, inklusive geänderter Fusionsrevision ohne Consumer-Neubau, Schemafehler, unvollständiger Zielwoche und Saison-/Klimafallback. Keine Teilnehmer-/Reisedaten versenden.
- [ ] Reale Partnerumschaltung erst nach MID-Promotion. Anschließend lokale Parallelgewichte/Requests nach eigener Consumer-Abnahme entfernen; eigenständige Höhen-/Stationsprodukte nicht vorzeitig ablösen.

### Task 6: Qualifikation, Leitübergabe und tatsächlicher Abschluss

- [ ] Aggregate aus aktuellen Shards generieren; beide Worker bytegleich, Typecheck, Build, Dependency-/Sicherheits- und alle vorgeschriebenen Tests ohne Lockerung. Alle Pflicht-Browserzustände ausführen, nicht nur eine Auswahl. Native Geräte/VoiceOver separat kennzeichnen.
- [ ] Ein frischer Abschlussreview des kombinierten Heads; fachliche wichtige Befunde mit reproduzierendem RED→GREEN korrigieren. Fehlende externe Quotenreviews nicht als PASS werten.
- [ ] Fachhandoff direkt an #1505/#1506 mit Basis/Main/Data, Head/Tree, Pfaden, Originalruns/Attempts, Entscheidungen, Messungen, ungeprüften Punkten und freier LC-Übernahme dokumentieren. Keine Target-/Queue-/Ready-/Mergeaktion durch Spezialrolle.
- [ ] LC übernimmt im bestehenden Train, vergibt korrektes tatsächliches Kalendertarget und führt Source→Bot→nativen Transport→Signer/Consumer→Regressions-/Worker-/Pages-/Daten-Gates→Stable→Katalog aus. Nur Originalbelege zählen.
- [ ] Danach öffentliche Liveabrufe des versionierten Katalogs und Produkts: Zoch-Einzeltermin, SSB-Zeitraum, naher Termin, EC46-Woche, Saisonhorizont, außerhalb der Modellabdeckung, CORS und reale Cacheinvalidierung. Daten-/Fusionsidentität und tatsächlich wirksame Phase prüfen.
- [ ] Erst nach Consumerumschaltung und eigener Live-/UI-/PWA-Abnahme den Umfang als veröffentlicht schließen. Donor erst nach SHA-verifiziertem Stable-Transfer schließen. Restscopes bleiben offen.

## Aktueller Ausführungsstand

Task 0 wartet auf ausdrückliche LC-Slot-/Owner-Disposition; Task 1–6 sind nicht begonnen. Es wurde kein Produktcode geändert. Die isolierte lokale Kopie von #1506 bleibt am unveränderten Head `f652181…`.

Eigenständig erneut ausgeführt: `node scripts/test-travel-center-forecast-fusion-098429.mjs` PASS, einschließlich 22 Produkt- und 25 Full-Worker-Assertions. Zusätzliche echte Full-Worker-Aufrufe mit ausschließlich synthetischen Providern reproduzieren die Umfangslücken: Vorlauf 10 Tage und Saisonfall rufen nur Archiv ab; neue Zeitraumform 400; unbekannte API-Hauptversion 999 wird ignoriert und liefert 200; `partner-capabilities` fällt in eine andere 200-Standardantwort. Das sind keine neuen Produktgates, sondern ein belegter Prüfauftrag für die Erweiterung.

Der Nutzer muss die Freigabe nicht erneut erteilen und keinen Handoff weiterleiten. Die Koordination erfolgt direkt an den bestehenden Issues/PRs. Dieser Plan setzt weder die zwei-Fokus-Grenze außer Kraft noch die Veröffentlichung vorweg.
