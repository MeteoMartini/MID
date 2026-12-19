# Current UTCI: ursprüngliche Eingänge und UVI aus dem Current-Datensatz

Status: fachlicher Spezial-Intake für #1045, auf dem vorhandenen Meteorologie-1.15-Donor. Kein eigener Release-Train, keine Queue-/Ready-Autorität und kein Deployment.

## Ausgang und Priorität

Aktuelle Integrationsbasis von PR #1181: main = mid-stable v0.9.85.606,
Commit `a00739ef38c4b976a2eab23265c60161b4d2a430`, Tree
`329adafbc393a4126127f1234fb41ba133728b07`. Target .606 → .607; noch keine
Produktionsfreigabe des Nachfolgers.

Historische verifizierte Donorbasis war .605, Commit
`a5d9d4606a8ee954ce418fd4ba75f737d088ad2e`, Tree
`ee58f63b858e9fd5a203a0620a758b9170fdc698`. Vorheriger Current-Provenienz-Donor `ef3c2a8053a8bcc18cee248d5e36b15f02bd35d6`, Tree `0157faf9a267380e35d449e25d12be8a4c2eba6a`. Paket baut darauf auf; nicht als unabhängigen Ersatz für die zuvor getrennte Anbieteranzeige integrieren.

P0/P1-Datenintegrität: Der bisherige Current-Aufruf ersetzte fehlenden UVI durch 0, fehlenden Wind durch 0,5 m/s, fehlende Bewölkung konnte zuvor durch `Number(null)` zu 0 werden. Tagstatus und Höhe erhielten ebenfalls Defaults. Zugleich wurde UVI ausschließlich stündlich, nicht im verwendeten aktuellen Forecast-Objekt angefordert. Das kann plausibel aussehende, falsch klassifizierte thermische Werte erzeugen.

Historische Reproduktion des früheren Callers mit tatsächlichem unverändertem UTCI-Kern und dem damaligen gerundeten Windfaktor `kn / 1,94384`: 20 °C, 50 % RH, 5 kn, klarer Tag, Höhe 0 m ergibt mit dem alten UVI-Default 0 eine MRT von 12 °C und UTCI 14,50152473 °C; mit tatsächlich bekanntem UVI 5 eine MRT von 34 °C und UTCI 21,26146766 °C. Diese historischen Zahlen dokumentieren die Wirkung des erfundenen Eingangs. Sie sind weder eine aktuelle Zahlenabnahme der unten geänderten exakten SI-Umrechnung noch eine beobachtete Prognosefehlerstatistik.

## Änderung

- `currentUtci.ts` prüft die ausgewählten ursprünglichen Werte vor Wolkenrundung und Windumrechnung. Numerische Strings, Boolean, null, fehlende und nicht endliche Werte sind keine Mess-/Modellwerte.
- Echte 0 für Temperatur, RH, Wind, Wolken und UVI bleibt bekannt. Tagstatus ist ausdrücklich 0 oder 1. Stationswind braucht eine bekannte Einheit `kt` oder `kmh`; die Providerabfrage ist explizit `kn`.
- Wind wird genau einmal nach SI umgerechnet: kn × 1852/3600 bzw. km/h ÷ 3,6. Der bisherige gerundete Faktor 1,94384 wird nicht übernommen. Die UTCI-Untergrenze von 0,5 m/s greift ausschließlich bei tatsächlich bekanntem schwachem Wind und wird im UTCI-Tooltip offengelegt. Über 17 m/s wird nicht still gekappt.
- Die Zulassung prüft die veröffentlichte Temperatur-/Wind-/MRT-Differenz-/Dampfdruckdomäne um den unveränderten Kern. RH 0–100 %, endlicher UVI ≥ 0; keine zusätzliche willkürliche UVI-Obergrenze. Höhe −500…9000 m ist MID-Oberflächenwetterpolitik, keine UTCI-Norm.
- Current-UVI wird in beiden bereits vorhandenen Abrufwegen angefordert: kanonischer Client-Fragment und Worker-Fragment. `maintain:aggregates` erzeugt die drei Wetter-/Worker-Spiegel. Ein zusätzlicher skalarer Eingang, kein zusätzlicher Request, kein anderes Providerprodukt und keine neue Cacheidentität.
- Alte Cacheantworten ohne UVI bleiben lesbar. Ohne ausreichende Eingänge wird kein lokaler UTCI berechnet. Der bereits getrennte endliche Anbieterwert bleibt als `Gefühlt / Modellwert` verfügbar; ohne Anbieterwert erscheint Missing. Keine UTCI-Kategorie für Anbieterersatz.

## Zeit- und Quellenprüfung

UVI und Tagstatus stammen ausschließlich aus `current` derselben Forecastantwort. Kein nächstliegender Stundenwert, keine Luftqualitätsabfrage, kein Tagesmaximum und keine eigene Interpolation ersetzen fehlenden Current-UVI. Stündliche MID-UVI sind bereits höhenkorrigiert und können außerdem aus einer anderen Gültigkeitsstunde stammen; sie sind kein gleichwertiger Ersatz.

Open-Meteo-Current ist modellbasiert. Die [Providerdokumentation](https://open-meteo.com/en/docs) definiert `uv_index` in der Stundenvariablenübersicht als Mittelwert über die vorangegangene Stunde. Die Current-Zeitprüfung bindet die gemeldeten Gültigkeitszeiten; ein gemeinsamer Datensatz und dessen Intervall belegen weder momentane Eingänge noch identische physikalische Mittelungsintervalle aller Felder. UVI bleibt hier ein Eingang einer Strahlungsnäherung, keine ungemittelte Strahlungsmessung. Aus der Zeitprüfung folgt deshalb keine Gleichwertigkeit mit zeitgleichen direkten MRT-/Strahlungsbeobachtungen.

Der ursprüngliche `current.time` wird vor der UTCI-Zulassung zusätzlich auf vollständige Provider-Zeitform, Kalenderdatum und Uhrzeit-/Offsetbereiche geprüft. Ein normalisierter Epochwert rettet weder den 30. Februar noch Stunde 99 oder einen angehängten Fremdtext. Der vorhandene Kalenderprüfer wird wiederverwendet; der gemeinsame Zeitparser und dessen Behandlung von festen Offsets, IANA-Zonen und ausdrücklich zonierten Zeitpunkten bleiben unverändert. Lokale Minuten-/Sekundenformen sowie explizites Z bzw. numerische Offsets bleiben zulässig. Ungültige Originalzeit bedeutet fehlende UTCI-Zeitevidenz und führt zur bestehenden neutralen Anbieter-/Missinganzeige. Die registrierte echte Caller-Regression prüft diese Gegenfälle und gültige Monats-/Schaltjahr-/Uhrzeit-/Offsetgrenzen.

`currentUtciFieldEpochs` erfasst für jedes tatsächlich verwendete Feld Temperatur/RH/Wind/Wolken alle vorhandenen Quellenzeitpunkte und zusätzlich eine explizite Feldzeit. Fehlt Feldquellenevidenz, dient die explizite Feldzeit bzw. der normale Stationszeitstempel als Rückfall. Bei vorhandenen Quellenzeilen ersetzt ein allgemeiner Stationszeitstempel keinen ungültigen Quellenzeitpunkt. Reihenfolge und auf 0 gerundete Gewichte dürfen keine alten Beiträge verstecken. Kalenderprüfung und absolute ISO-Zeitprüfung werden wiederverwendet; ein nicht endlicher Parserwert wird abgewiesen.

Zusammen mit der Current-Gültigkeitszeit darf die gesamte ausgewiesene Spanne höchstens 30 Minuten betragen. Dies ist eine ausdrücklich begrenzte MID-Zulassungspolitik entsprechend der vorhandenen Current-Feuchteprüfung, keine wissenschaftliche UTCI-Norm und kein Beleg synchroner Messung. Die bestehende Feuchteberechnung und ihre Quellenauswahl bleiben unverändert.

**Evidenzgrenze:** `fieldSources` ist eine auf drei/vier Einträge begrenzte Anzeigeprovenienz. Der neue Guard prüft alle verfügbaren Zeiten; vollständige Zeitkohärenz sämtlicher ursprünglicher Mischbeiträge kann daraus nicht bewiesen werden. Ein vollständiges Beitragsverzeichnis bzw. verifizierte Aggregatzeitgrenzen gehört in den bestehenden Daten-/Hyperlokal-Intake. Es werden keine Lauf-IDs erfunden. Alte vollständige, intern zeitkohärente Cache-Snapshots bleiben unter der vorhandenen Cache-/Stale-Anzeige verwendbar; neue Stationswerte dürfen keinen deutlich älteren Current-UVI aufwerten.

## Wissenschaftliche Primärquellen und direkte Providerprobe

- Open-Meteo Forecast API: https://open-meteo.com/en/docs — sämtliche stündlichen Variablen auch als Current-Variable; Current-Zeit als Gültigkeitszeit, Windabfrage in Knoten.
- Copernicus/ECMWF UTCI User Guide, Stand 04.12.2026: https://confluence.ecmwf.int/spaces/CKB/pages/340759409/UTCI%2B-%2BUser%2BGuide — Temperatur −50…50 °C, 10-m-Wind 0,5…17 m/s, MRT−T −30…70 K, Dampfdruck bis 50 hPa; außerhalb der Domäne Missing erhalten.

Eigene lesende Providerprüfungen am 12.12.2026 mit festen öffentlichen Referenzkoordinaten, jeweils HTTP 200 und `models=best_match`, `wind_speed_unit=kn`, `timezone=UTC`:

| Referenz | Original-Current-Zeit | Intervall | UVI | Tagstatus | Temp. / RH / Wind / Wolken |
| --- | --- | --- | --- | --- | --- |
| Berlin 52.52,13.41 | 2026-12-12T22:30 | 900 s | 0,0 | 0 | −0,5 °C / 82 % / 3,6 kn / 59 % |
| Sydney −33.8688,151.2093 | 2026-12-12T22:30 | 900 s | 5,55 | 1 | 27,7 °C / 67 % / 3,3 kn / 10 % |

Dies sind Modellantworten, keine Beobachtungen. Die Rohantworten und URL-/Zeitbelege werden im externen Handoff-Evidenzpaket erhalten.

## Grenzen und getrennte Folgeaufgaben

Der gemeinsame UTCI-Kern, die Tetens-Dampfdruckformel, alle Polynomkoeffizienten, Belastungsschwellen und die Strahlungsnäherung bleiben unverändert. Insbesondere der bekannte MRT-Sprung am UVI-Wert 0,5 und die Höhenannahme sind nicht behoben. Die lokale Anzeige benennt weiterhin geschätzte Strahlung. Kein Nachweis einer verbesserten tatsächlichen Prognosegüte, MRT-Beobachtungsvalidierung oder gesundheitlichen Warnleistung.

Der vollständige Kern-/Consumer-Intake bleibt #1045/7576261534: Hardy-Referenz, strikte gemeinsame Rohdatenzulassung, Mapping/Fusion/ShortTerm/Mountain, Kategorie-/Score-Provenienz, Cache und native Consumer gemeinsam qualifizieren. Keine isolierte Aktivierung des strengeren gemeinsamen Kerns.

## Integration und Gates

- Bestehender Meteorologie-Donor und Issue #1045; #1179 ist über die tatsächliche .606-Promotion abgeschlossen. Einziger kombinierter Nachfolger ist #1181. Keine Versionsreservierung und keine eigene Freigabe zur Produktion.
- #1150: App.tsx-Überschneidung; nur selektive Änderung übernehmen und Current-/Design-Kombination erneut prüfen.
- #1148: derselbe Wetter-Fragment und erzeugtes `weather.ts`, aber andere Codebereiche (Ensemblecache/Präzision). Fragmente zusammenführen, Aggregate neu erzeugen; keine vollständige erzeugte Datei überschreiben.
- Der Data-Donor #1180 bleibt produktseitig pfaddisjunkt. Neue Current-Prüffälle werden in den vorhandenen Pflichtwrappern ergänzt; beide vollständigen .606-Baseline-Inventare und alle fünf promovierten Planermodule bleiben bytegleich. Alle Releasefelder bleiben erhalten.
- Das neue UTCI-Unitpaket wird über normale Vitest-Discovery gefunden. `verify-current-utci-caller-admission.mjs` und `verify-current-utci-query-contract.mjs` werden statisch durch die bestehenden Pflichtwrapper `test-current-shortterm-temperature-consistency-095340.mjs` (Core 1) und `test-openmeteo-update-audit-09540.mjs` (Core 3) vollständig ausgeführt. Alle alten Wrapperassertions und sämtliche neuen Fälle bleiben erhalten. Die 1102 registrierten Hauptprogramme und ihre Zuordnungen bleiben identisch zur promovierten .606; kein Fall entfällt durch die Verlagerung, kein zweiter Vitest-Wrapper und keine Gate-/Versionsänderung.
- Der Worker-Feldsatz ist eine semantische Workeränderung: bestehende geschützte Staging-, Health-, Promotion-, Same-Origin- und Pages-/Stable-Gates gelten vollständig. Lokale Syntax-/Quelltests ersetzen keine Worker-Produktionsabnahme.
- OpenRouter MID: Argumentprüfung erfolgreich; angeforderter kostenloser Review `mid-meteo115-current-input-20261212-01` wurde vor Inferenz mit `NO_ELIGIBLE_FREE_ROUTE` / `CANDIDATE_ENDPOINT_NOT_ELIGIBLE` abgelehnt, `externalCallsMade=0`. Kein neuer externer Reviewnachweis; lokale unabhängige Reviews und native Tests separat dokumentiert.

Konkrete geprüfte Commit-/Tree-Identitäten, Testläufe, Kombinationsnachweise und verbleibende Gatezustände stehen in der abschließenden SHA-gebundenen Übergabe zu #1045.
