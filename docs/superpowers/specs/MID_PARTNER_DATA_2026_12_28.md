# MID-Daten für Partner-Apps: Standard und Integrationsentwurf

Stand: 28.12.2026, Europe/Berlin. **ENTWURF zur fachlichen Entscheidung und Leit-Integration; keine implementierte oder veröffentlichte API.** Eigentümer des bestehenden Umsetzungspakets: [MID #1505](https://github.com/MeteoMartini/MID/issues/1505). Diese Unterlage erweitert dessen Anschluss auf Zoch-Hub, SSB-Hub und weitere Verbraucher. Sie übernimmt keinen fremden Implementierungsclaim und reserviert keinen Vorbereitungsschwerpunkt.

## 1. Ziel und konkrete Nutzerwirkung

Eine Partner-App übergibt Standort und Zeitraum an MID und erhält ein dokumentiertes Wetterprodukt. MID berechnet Fusion, Klimareferenz, Witterungstrend, Quellenstatus und fachliche Zeitaggregation zentral. Die App rendert die gelieferten Daten und übernimmt neue, qualifiziert veröffentlichte MID-Fusionsverbesserungen beim nächsten zulässigen Abruf. Eigene Modellgewichte und Kopien der MID-Wissenschaftslogik entfallen nach erfolgreicher Migration.

Die erste Ausbaustufe liefert öffentliche Wetterdaten über die vorhandene Infrastruktur, innerhalb ihrer verifizierten Rechte, Nutzungsbedingungen und Kontingente. Keine neuen Kosten, Zugangsdaten, Publisher oder Scheduler. Private Wetterzwillingdaten, persönliche Stationen, Konten, Reise- und Teilnehmerdaten gehören nicht in dieses Produkt.

## 2. Live geprüfte Ausgangsbasis

| Gegenstand | Verifizierter Stand |
|---|---|
| MID Main und mid-stable | `f9019ad3bf98915ca41552cd6953d05facd3468c` |
| MID Tree | `8f8f86dae71e12a5a64c2d714a64ea1216dd4969` |
| package.json, Baseline, Vertragsregistry | `2026.12.27.7` |
| Veröffentlichter Katalog | [v2026.12.27.7](https://github.com/MeteoMartini/MID/releases/tag/v2026.12.27.7), ID `500112627`, veröffentlicht 27.12.2026 23:16:22 UTC |
| MID-Data Main / Tree | `511508ab45f71b8f2a400ff753170bdb38a05808` / `94858e46260ae173925f06979b9f386aee8acef8` |
| MID-Data Wissenschafts-Pin | MID `5a3325b650a976b4b28e74a76196dca6ea522a0a`, Tree `2a1d25816d46f1013c6dbca0b4ed4388d49d53c6` |
| Parallel vorbereitete Produktpakete | Alpenfusion [#1488](https://github.com/MeteoMartini/MID/pull/1488), Widget-Wind [#1503](https://github.com/MeteoMartini/MID/pull/1503), dessen QA-only-PR #1504 |

Repository-Metadaten belegen vorhandene Lese-/Schreibrechte; aktive Rulesets wurden abgefragt. Es wurde kein Schutz umgangen. Diese Prüfung ist eine Source-/Katalogprüfung, keine frische Produktions-, Wetterdaten- oder Geräteabnahme. Daten-Main und Wissenschafts-Pin ersetzen insbesondere keinen Nachweis eines tatsächlich verwendeten Datensatzes oder aktuell zugelassenen Publishers.

Gelesen wurden AGENTS.md, MID_SOURCE_OF_TRUTH.md, MID_BASELINE.json, package.json, contracts/index.json, die Release-Vorbereitungsregel sowie die Verträge zu Prognosekonsistenz, Modellquellen, Reise-Fusion, Niederschlagsintervallen, unabhängigem Datenbetrieb und Kosten. Alle nachfolgenden Source-Verweise beziehen sich auf die oben genannte Stable.

## 3. Was heute vorhanden ist

| Baustein | Nachweis im Repository | Bedeutung für Partner |
|---|---|---|
| Worker-Gateway | [src/workerClient.ts](https://github.com/MeteoMartini/MID/blob/f9019ad3bf98915ca41552cd6953d05facd3468c/src/workerClient.ts) | Die Web-App nutzt auf www.midwx.app den Pfad `/api/mid-worker`; Verbraucher sollen eine konfigurierbare Basis-URL nutzen. Öffentliche Erreichbarkeit wurde hier nicht neu gemessen. |
| `forecast-core` | [Worker-Router](https://github.com/MeteoMartini/MID/blob/f9019ad3bf98915ca41552cd6953d05facd3468c/worker-src/40-aviation-router.js) | Vorhandener Prognosepfad; allein sein Abruf ist kein Nachweis vollständiger MID-Fusion. |
| `forecast-fusion` | [Worker-Kern](https://github.com/MeteoMartini/MID/blob/f9019ad3bf98915ca41552cd6953d05facd3468c/worker-src/00-core-observations.js) | Liefert `mid.forecast-fusion.v1`, derzeit Fusionsversion 9, Quellen und kanonische Modellstunden. Nicht mit der gesamten personalisierten finalen App-Prognose gleichsetzen. |
| `native-widget-feed` | derselbe Worker-Kern | Bestehendes `mid.native.widget.v1`: 12 Stunden und 5 Tage; ein Widgetformat ist kein allgemeines 14-/46-Tage-Partnerprodukt. Numerische Legacy-Platzhalter erfordern Verfügbarkeitsmasken. Wind-Null-/Böenersatzproblem ist Gegenstand von #1503. |
| Reise-Klimatologie und -Fusion | [travelPlanner.ts](https://github.com/MeteoMartini/MID/blob/f9019ad3bf98915ca41552cd6953d05facd3468c/src/travelPlanner.ts), [travelForecastFusion.ts](https://github.com/MeteoMartini/MID/blob/f9019ad3bf98915ca41552cd6953d05facd3468c/src/travelForecastFusion.ts) | Zentrale vorhandene Logik, aber kein entsprechender `event-weather`-Worker-Endpunkt. Browser-/Speicher-/Transportabhängigkeiten müssen isoliert werden. |
| RUC-Datenversorgung | MID-Data und `MID_INDEPENDENT_DATA_PLANE_CONTRACT.md` | Bereits unabhängig vom App-Release. Kein Anlass, eine zweite Versorgung oder einen neuen Wissenschafts-Pin einzuführen. |

Im vollständig abgefragten Stable-Dateibaum wurde kein Partner-/event-weather-/OpenAPI-Dateipfad gefunden. Der Router enthält keinen entsprechenden Produktmodus. Das ist eine konkret begrenzte Bestandsaufnahme, keine Aussage über unerreichbare oder unveröffentlichte Arbeiten.

## 4. Architekturvorschlag und Alternativen

**Empfehlung:** den vorhandenen Gateway um einen kleinen Produktkatalog und ein versioniertes `event-weather`-Produkt ergänzen. Das setzt den in #1505 bereits vorgesehenen zentralen Ansatz fort. Wiederverwendbare Wissenschaft bleibt unmittelbar aus den kanonischen MID-Modulen eingebunden; ausschließlich Transport, Laufzeitkontext und Serialisierung werden angepasst.

| Ansatz | Vorteil | Nachteil / Entscheidung |
|---|---|---|
| Bestehender Gateway + zentrale Produkte | Partner brauchen nur HTTP/JSON; qualifizierte Fusionsverbesserungen kommen nach Veröffentlichung und Cacheablauf ohne Consumer-Build an | Serverfähigkeit und Gleichwertigkeit des vorhandenen Kerns müssen geprüft werden; empfohlen |
| Nur ein gemeinsames Quellcodepaket | Gemeinsame Algorithmen möglich | Jede App müsste neue Versionen selbst bauen und betreiben; erfüllt die direkte automatische Datenübernahme schlechter |
| Neuer eigenständiger API-Dienst | Freie neue Struktur | Zusätzlicher Betrieb, Rechte, Budgets und Ausfallpfade; derzeit kein belegter Bedarf |

Die im Dokument vorgeschlagenen Namen und Felder sind technische Entwurfsentscheidungen. Die fachliche Freigabe und Implementierungspriorität bleiben offen. Bestehende APIs und Decoder bleiben kompatibel.

## 5. Kleine erste Schnittstelle

**Alle folgenden Abrufe sind vorgeschlagen und noch nicht verfügbar.** Sie sind keine Testlinks zur produktiven API.

```text
GET {MID_BASE_URL}?mode=partner-capabilities&api_version=1
GET {MID_BASE_URL}?mode=event-weather&api_version=1&lat=50.77&lon=7.07&start=2027-02-08&end=2027-02-08&timezone=Europe%2FBerlin
```

Die Beispielkoordinaten sind illustrative Eingabedaten und kein geprüfter Zugwegpunkt. `MID_BASE_URL` bezeichnet den bei Aktivierung tatsächlich live geprüften Gateway. Keine neue Subdomain erforderlich.

| Eingabe | Regel |
|---|---|
| `api_version` | Pflicht; erste Hauptversion `1`; unbekannte Hauptversion ausdrücklich ablehnen |
| `lat`, `lon` | Pflicht; streng numerisch und endlich, gültige geografische Grenzen; fehlend oder leer ist kein Nullgrad-Standort |
| `start`, `end` | Gültige ISO-Kalenderdaten; inklusive Datumsspanne, Ende nicht vor Beginn; erste Stufe höchstens 31 Tage pro Anfrage |
| `timezone` | Pflicht: gültige IANA-Zeitzone des Zielorts; unbekannte Zone ablehnen, kein stilles Server-UTC-Fallback |
| `elevation` | Optional, Meter; zulässigen Bereich aus bestehendem MID-Standortvertrag übernehmen; keine neue Höhenkorrektur im Consumer |

31 Tage begrenzen die angefragte Zeitraumlänge, nicht den möglichen Vorlauf. Rosenmontag kann damit außerhalb der Mittelfrist liegen. Der Katalog nennt tatsächlich unterstützte Horizonte und Felder; eine Nichtabdeckung wird als solche geliefert.

Der Katalog enthält Schema-/API-Version, unterstützte Produkte und Parameter, tatsächlich verfügbare Horizonte, Einheiten, Zeitkonventionen, Requestgrenzen, Doku-/Schema-Verweise und Deprecationhinweise. Er ist beschreibend und verleiht keine Publisher- oder Datenautorität.

## 6. Antwortvertrag

Das erste Wetterprodukt erhält die Schemaidentität `mid.event-weather.v1`. Keine vollständige Generalisierung sämtlicher MID-Rohprodukte vor dem ersten brauchbaren Consumer.

| Bereich | Erforderliche Angaben |
|---|---|
| Identität | `schema`, `apiVersion`, `product`, `generatedAt`; Implementierungs-/Fusionsrevision aus dem gebauten Quellstand, getrennt von App-Version und Datensatzidentität |
| Standort | angefragte und tatsächlich verwendete Koordinaten, Zielzeitzone, angefragte/verwendete Höhe soweit belegt; räumlicher Ersatz ausdrücklich kennzeichnen |
| Zeitraum | angefragte lokale Datumsgrenzen sowie für jede Reihe explizite UTC-Intervallgrenzen und Aggregationskonvention |
| Ergebnis | Tages-/Zeitraumwerte, native Wochen-/Monatssignale getrennt; je Feld `value`, `unit`, `status`, `basis` und Quellen-/Intervallbezug |
| Datenalter | `receivedAt` bzw. `retrievedAt`, Originalmodelllauf soweit belegt, Quellgültigkeit und `expiresAt`; `generatedAt` erneuert niemals das Modellalter |
| Herkunft | tatsächlich verwendete Quellen, Rolle, Unabhängigkeitsgruppe, Nutzungsumfang und Attribution; fehlende Originalmetadaten bleiben ausdrücklich unbekannt |
| Abdeckung | erwartete/vorhandene Intervalle und Referenzjahre parameterbezogen; keine Vollständigkeit aus anderen Feldern ableiten |
| Zustand | `ok`, `partial` oder `unavailable`, ergänzend `stale` als Freshness-Merkmal; stabile Fehler-/Hinweiscodes |

`status` eines Feldes unterscheidet `available`, `missing` und `not-applicable`. Fehlende Zahlen sind JSON `null`; echte 0 bleibt 0. `basis` unterscheidet zumindest `forecast`, `climatology` und `climate-scenario`. Eine gültige Klimatologie wird bei Ausfall eines Modells nicht als aktuelle Prognose ausgegeben. Ein unbekannter oder ungültiger Wert wird nie durch einen Widget-Nullplatzhalter übernommen.

Unsicherheitsbereiche sind nur mit belegter Bedeutung zulässig: Statistik/Quantile, Referenzbasis, Horizont und ggf. empirische Kalibrierung benennen. Klimatische P25/P75 sind keine kalibrierten Vorhersageintervalle. Gibt es keine fachlich belegte Bandbreite, bleibt sie unbekannt; der Wrapper erzeugt keine Scheingenauigkeit.

Amtliche Warnungen sind im ersten Produkt kein eigener neuer Abruf. Falls sie später ergänzt werden, bleiben amtlicher Herausgeber, Gültigkeit und Warnidentität von MID-Einschätzungen getrennt. Persönliche/on-device Korrekturen gehören nicht in eine anonyme Antwort. Die Antwort nennt den tatsächlich ausgeführten Fusionsumfang; sie behauptet keine Gleichheit mit nicht ausgeführten App-Stufen.

### Verbindlicher Mindestumfang des vorgeschlagenen v1-Produkts

Für Zoch-Einzeltermin und SSB-Reisewoche wird dieselbe Tagesliste plus Zeitraumzusammenfassung geliefert. Die folgenden Felder sind Bestandteil des Schemas; fehlende belastbare Werte bleiben mit eigenem Status `null`. Ein obligatorischer Feldname ist keine Zusage vollständiger Quelldaten.

| Tagesfeld | Einheit | Fachliche Bedeutung |
|---|---|---|
| `temperatureMin`, `temperatureMax`, `temperatureMean` | °C | Minimum, Maximum und natives Mittel des angegebenen Tages/Bezugsprodukts; Mittel niemals aus Min/Max schätzen |
| `precipitationAmount` | mm | Gesamtwasseräquivalent im expliziten Intervall; Regen und Schnee in cm nicht addieren |
| `precipitationProbability` | % | Nur mit nachgewiesener Ereignisschwelle und gleichem Bezugsintervall; keine Ersatzableitung aus Klimaregentagen |
| `wetDayFrequency` | % | Klimatische Häufigkeit für ≥1 mm im lokalen Referenztag, samt Referenzjahren; getrennt von Prognose-PoP |
| `sunshineDuration` | s | Sonnenscheindauer; bestehende Klima-Stunden ausschließlich als Einheitenumrechnung ×3600 übernehmen |
| `windSpeedMean`, `windSpeedMax`, `windGustMax` | kt | Mittel, Windmaximum und Böenspitze strikt getrennt, nie gegenseitig ersetzen |
| `snowfallAmount`, `snowDepth` | cm | Neuschneehöhe im Bezugsintervall bzw. eindeutig bezeichnete Schneehöhenstatistik; keine unverifizierten Boden-/Bergkorrekturen |
| `snowCoverFrequency` | % | Klimatische Schneebedeckung mit belegtem Schwellen-/Statistikbezug; keine erfundene Schneefallwahrscheinlichkeit |
| `cloudCoverMean` | % | Zeitlich belegtes Bewölkungsmittel; Witterungs-/Klimaszenario als solches erkennbar |

Jedes Feld trägt zusätzlich `statistic`. Insbesondere ist der bestehende Klimawert `windMaxMean` ein **Mittel täglicher Maxima** und kein prognostiziertes Tagesmaximum; `snowDepthEvidence` bezeichnet stündlich beprobte Tagesmaxima, nicht eine Schneehöhe zu einem bestimmten Zeitpunkt. Solche Werte dürfen nur mit ihrer tatsächlichen Statistik übergeben werden. Quellnative Wochen-/Monatsanomalien stehen zusätzlich in eigenen Signalreihen, nicht als scheinbare tägliche Modellmessung.

Die Zeitraumzusammenfassung enthält `meanDailyTemperatureMin`, `meanDailyTemperatureMax`, `meanDailyTemperatureMean`, `precipitationTotal`, `sunshineTotal`, `snowfallTotal`, `meanSnowDepth` und `expectedWetDays`. Sie übernimmt die entsprechenden geprüften bestehenden MID-Zeitraumkennwerte samt Feldabdeckung; der Wrapper implementiert keine zweite Aggregationsformel. Summen erfordern die bestehende vollständige gültige Intervallabdeckung, sonst `null` mit Grund. `expectedWetDays` bleibt eine klimatische Erwartung und keine Anzahl prognostizierter Regentage. Eine Zeitraum-PoP wird nicht durch Addition von Tageswahrscheinlichkeiten erzeugt.

Das erste Produkt ersetzt in beiden Apps die Wetter-/Klima-/Witterungsbewertung des gewählten Zeitraums. Bestehende Schneestationsberichte und SSB-Höhentabellen bleiben eigenständige Verbraucher ihrer verifizierten Quellen. Deren automatische MID-Anbindung wird im Katalog nur ausgewiesen, wenn sie separat verfügbar und geprüft ist; v1 behauptet nicht, bereits sämtliche Bergwetterprodukte abzudecken. Eine vollständige Ablösung dieser Partner-Funktionen ist damit nicht vorweggenommen.

## 7. Verbindliche meteorologische Anschlussregeln

- Bis zum tatsächlich verfügbaren operationellen Horizont zentrale MID-Prognose-/Ensembleprodukte verwenden, mit vorhandener Modellfamilienbehandlung. Eine ausbleibende Quelle ist keine weitere unabhängige Stimme.
- EC46 im vorhandenen subseasonalen Bereich als **native Wochenanomalie** übernehmen. Wochenmittel sind keine tagesgenauen Ereignisse; 6h-Extreme sind keine täglichen Tmax/Tmin. Vollständige UTC-Wochen und vergleichbare native Referenzmittel bleiben Voraussetzung für GEFS-Bestätigung.
- Saisonale Signale bleiben Monats-/Saisontrends. Tagesregen, Sonnenschein, Neuschnee und Schneehöhe werden durch fehlende passende Signale nicht neu erfunden. Nur Klima bleibt als solches erkennbar.
- Regentagshäufigkeit des Klimas mit ≥1 mm pro Tag nicht mit generischer Stunden-/Tages-PoP gleichsetzen. Menge, Wahrscheinlichkeit, Phase und Schwellenbezug getrennt erhalten.
- Niederschlag und PoP erhalten dieselben expliziten Start-/Endintervalle. Zeitpunktgrößen behalten ihre Zeitpunkte. Lokale 23-/25-Stunden-Tage und fehlende Anschlussstunden nach bestehendem Vertrag prüfen.
- Keine Extremsättigung, ungeprüfte Glättung, neue Gewichte oder Höhenheuristik durch den API-Wrapper. Kanonische Zahlen bleiben ungerundet; Anzeigepräzision ist eine nachgelagerte Darstellung.

## 8. Automatische Übernahme, Cache und Ausfall

Partner folgen der API-Hauptversion, nicht einem eingefrorenen MID-Quellcodebundle. Kompatible qualifiziert veröffentlichte Korrekturen kommen beim nächsten gültigen Abruf automatisch an. Neue Pflichtfelder, geänderte Einheiten oder Zeitsemantik benötigen eine neue Hauptversion bzw. einen ausdrücklich kompatiblen Übergang. Unbekannte additive optionale Felder dürfen ignoriert werden.

Ein kleiner gemeinsamer Fetch-Client ist optional und enthält nur URL-Bau, Abbruch/Timeout, Schema-/Statusprüfung und Cachebehandlung. Keine Wissenschaftslogik und keine Pflicht zur Installation eines SDK.

Cache-Schlüssel berücksichtigen Produkt-/Schema-/Fusionsrevision, Koordinaten, Höhenkonfiguration, Zeitraum, Zeitzone und sämtliche fachlich wirksamen Optionen. Keine Partnerkennzeichen oder privaten Ortsnamen im öffentlichen Schlüssel. Erneuerte Responsezeit ersetzt keinen Quellzeitnachweis. Ein Default-TTL darf nie eine engere Quellgültigkeit verlängern. Klimareferenz und raschere Prognosesignale werden getrennt wiederverwendet.

Anfangs am vorhandenen Reise-Refresh orientieren: bis Tag 14 höchstens 6 h zwischen fachlichen Neuauswertungen, bis Tag 46 höchstens 24 h, danach höchstens 7 Tage, jeweils durch tatsächliches Quellalter und Gültigkeit enger begrenzt. Das sind Entwurfsobergrenzen, keine zugesagten Betriebs-SLOs. Der Server liefert einen tatsächlich zulässigen nächsten Abrufzeitpunkt; Clients rufen nicht pro Rendering erneut ab. Identische laufende Requests zusammenführen und Quelle nicht je Partner duplizieren.

Ungültige Eingaben/Version: 400 mit stabilem Code und ohne Modellrequest; nicht unterstützte Methode: 405; bekanntes Kontingentlimit: 429 mit belegtem Retry-After; keine nutzbare Quelle: 503. Verwertbare Teilprodukte: 200 mit `partial` und Feldzuständen. Keine Login-/HTML-Fehler als Wetter-JSON behandeln. Stale-Antworten nur innerhalb einer expliziten, quellspezifisch zulässigen Grenze und immer sichtbar gekennzeichnet. Bei unbekannter Schema-/Provenienzlage keine blinden Fallbacks auf beliebige Hosts.

Nur öffentliche GET-Antworten im bestehenden berechtigten Zugriffsumfang. Keine Cookies/Authorization an Wetterquellen weiterreichen, keine beliebigen Upstream-URLs aus Eingaben. CORS ausdrücklich am neuen Produkt prüfen; bestehendes `*` im Worker ist kein Nachweis neuer Datenrechte. Kein Token in Browsercode und keine neue Anmeldung als Vorbedingung für diese erste Stufe. Betreiberbedingungen, Attribution und Kontingente müssen vor Liveaktivierung für die vorgesehene Nutzung konkret bestätigt werden.

## 9. Implementierungsanschluss und Migration

Vorgeschlagene Dateien, noch nicht angelegt: Produktadapter unter `src/partnerData/`, isolierte Server-Transportadapter, ein Worker-Produktfragment, OpenAPI-/JSON-Schema-Datei und Integrationsanleitung unter `docs/api/` bzw. `public/api/`, fokussierte Vertragstests. Routeranschluss in `worker-src/40-aviation-router.js`, kontrollierte Generierung über `scripts/build-maintenance-aggregates.mjs` und die zwei erzeugten Workeraggregate. Konkrete Pfade müssen vor Bearbeitung unter #1505 mit dem früheren Bearbeiter und LC abgeglichen werden.

Unmittelbare Wiederverwendung von `travelPlanner.ts`, `travelForecastFusion.ts` und ihren Evidenzhelfern; keine manuell kopierten Konstanten/Gewichte. Deren Imports benutzen Browsertransport/Speicher und den aktuellen Umgebungstag. Ein Serveradapter muss nachweisbar ohne `window`/`localStorage` und ohne rekursive Worker-HTTP-Aufrufe funktionieren. Zielortdatum und Analyseuhr müssen pro Anfrage explizit sein; globale Zeitzonenmutation ist ungeeignet für parallele Anfragen. Ist eine Änderung einer Kernsignatur nötig, ist sie vor Beginn gesondert in den vereinbarten Pfadumfang aufzunehmen und gegen Web-Verbraucher zu testen.

Reihenfolge: (1) LC priorisiert #1505 bei freiem Fokus; (2) Entwurf bestätigen und enges Paket planen; (3) zentralen Adapter, Vertrag und Doku bauen; (4) Zoch-Hub und SSB-Hub mit identischen Fixtures in isolierten Consumer-Tests anschließen; (5) vollständige MID-Pflichtgates und Releasekette; (6) echte Live-Abrufe über aktivierte URL; (7) jede Partner-App nach eigener Abnahme umschalten; (8) erst dann deren überflüssige lokale Wetterlogik und Requests entfernen.

Ein MID-Data-Publisherwechsel ist nicht Teil dieses Pakets. Neue Datenläufe lösen keine App-Releases aus. Eine wissenschaftliche Änderung an `tools/ruc` würde den eigenständigen qualifizierten Science-Pin-Pfad benötigen und wird hier nicht vorgenommen.

## 10. Abnahme und offene Nachweise

| Prüfung | Konkreter Erfolgsnachweis | Heute |
|---|---|---|
| Quellstand / vorhandene Produkte | genaue Stable-/Main-/Data-Identitäten, Router und Kern gelesen | Source-Prüfung erfolgt |
| Datentreue | Adapter gegen dieselben kanonischen Kernaufrufe und Originalantworten, nicht eine kopierte Formel; numerische/zeitliche Gleichheit für gleiche Eingaben | offen |
| Missing / echte Null | Null/fehlend/ungültig getrennt, Legacy-Wind ohne Beleg unbekannt, unabhängige Böen/Mittelwind | offen; #1503 berücksichtigen |
| Kalender / Horizonte | Berlin-DST 23/25 h, UTC-Wochen, Standortzeitzone bei anderem Serverdatum, Wechsel Tag 14/15 und 46/47, lokale Tagesgrenzen | offen |
| Serialisierung / Vertrag | JSON-Rundlauf, Einheit und Intervall jedes Feldes, unbekannte API-Hauptversion, additive Felder, Quell-/Fusionsidentität | offen |
| Cache / Ausfall | alte Quelle mit frischer Antwort, Fehler/Timeout/429, falsche Herkunft, Teilausfall, Cachetrennung für Zeit-/Höhen-/Ortsänderungen | offen |
| Ressourcen / Rechte | reale Upstreamzahl, CPU/Walltime/Antwortgröße und Quoten; Attribution und zulässige Nutzung; keine neue Kostenfreigabe voraussetzen | offen, keine Messwerte erfunden |
| Consumer | Zoch-Einzeltermin und SSB-Reisewoche gegen dasselbe Produkt; neuer kompatibler Serverstand ohne Consumer-Neubau sichtbar | offen |
| Release / Live | exakte Head-/Tree-/Run-/Attempt-/Artefaktbelege, alle Pflicht-Browserprüfungen, Worker/Pages/Daten, Stable und Katalog; danach reale HTTP-/CORS-Readbacks | offen |

Tests der tatsächlichen Übergänge in bestehende passende Suiten einbauen. Keine redundanten Spiegeltests, neuen Pflicht-Workflows oder Budgetlockerungen. Unveränderte Kernalgorithmen werden nicht als neue Prognosegüteverbesserung ausgegeben. Native Geräte-/WidgetKit-/VoiceOver-QA ist von HTTP-/Browser-QA getrennt.

## 11. Handoff und Status

Dieser Entwurf ist ein dokumentierter Anschluss an #1505. Es existiert **kein neuer Code-Head/Tree, Draft-PR, Target, Queue-, Ready-, Merge- oder Deploymentvorgang** aus diesem Arbeitsstand. Keine Tests einer neuen API wurden ausgeführt, weil sie noch nicht implementiert ist. Die vorhandenen beiden Vorbereitungsschwerpunkte werden eingehalten.

Nächster zulässiger Schritt ist die fachliche Bestätigung dieses Entwurfs und die Aufnahme durch die bestehende Leitkoordination bei freiem Fokus. Vor der Implementierung Stable/Main/Data und konkurrierende Claims erneut lesen. Fertige Beiträge bleiben beim Spezialchat Draft bis zur dokumentierten LC-Übernahme. Eine Veröffentlichung darf erst nach der vollständigen bestehenden Gatekette behauptet werden.

Entwurfsgegenprüfung: Ein separater, ausschließlich lesender Review benannte das zunächst unbestimmte Pflichtfeldset als Planungsfrage. Dieses ist oben nun ausdrücklich als technischer Vorschlag für die erste Stufe festgelegt; vorhandene Funktionen, Statistikbedeutung und Missing-Regeln werden erhalten. Die Festlegung ist eine Empfehlung des Bearbeiters und keine bereits erteilte Nutzerfreigabe. Weitere Prüfgrenzen bleiben in der Abnahmematrix offen.

Genutzt: GitHub für Source-/Katalog-/Issueprüfung, Superpowers für Entwurfs- und Verifikationsprozess, OpenAI Library für diese Unterlage. Einschränkungen: lokale Git-Abfrage scheiterte an der TLS-Vertrauenskette; keine TLS-Abschwächung oder Zugangserweiterung. Source-Inhalte wurden über den GitHub-Connector gelesen. Keine neue Live-API-, Prognosegüte-, native Geräte- oder Kostenroutenabnahme.
