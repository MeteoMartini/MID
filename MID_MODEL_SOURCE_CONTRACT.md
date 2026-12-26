# MID – Modellquellen- und Ensemble-Fallback-Vertrag

## Verbindlich ab v0.9.53.36 · erweitert v0.9.77.14

Dieser Vertrag gilt app-weit für deterministische und Ensemble-Modellquellen, Modellstandanzeigen, Events, Langfrist-/Kurzfristpfade und alle daraus abgeleiteten Prognosen.

1. **Erfolgreiche numerische Nutzung ist maßgeblich.** Ein Modell gilt nur dann als aktiv, wenn seine numerischen Daten im aktuellen Lauf erfolgreich eingelesen und in die kanonische Prognose übernommen wurden. Laufmetadaten sind Diagnoseinformation und dürfen ein aktives Modell niemals aus der UI verschwinden lassen.
2. **Success-driven statt slot-driven.** Das Abrufbudget definiert die Zielzahl erfolgreich nutzbarer Modellquellen. Ein fehlgeschlagener Abruf oder ein nicht konfigurierter optionaler Adapter verbraucht keinen Erfolgsplatz; MID rückt mit der nächsten fachlich geeigneten Quelle nach.
3. **Varianten-Fallback innerhalb derselben Modellfamilie.** Bevorzugte native/regionale Varianten werden zuerst versucht. Schlägt eine solche Variante fehl, wird im selben Lauf die definierte globale Schwester versucht (insbesondere ECMWF IFS ENS Europa → IFS ENS global und ECMWF AIFS ENS Europa → AIFS ENS global). Erfolgreiche Schwester-Varianten derselben Variantengruppe werden nicht doppelt gewichtet.
4. **Unabhängigkeitsgruppen bleiben erhalten.** Varianten oder eng verwandte Systeme derselben Institution/Familie dürfen einen modellübergreifenden Konsens nicht künstlich vervielfachen. Die vorhandenen `independenceGroup`-Gewichte bleiben verbindlich.
5. **Optionale Regionaladapter sind optional.** KNMI HARMONIE-AROME EPS und ECCC REPS dürfen ohne konfigurierte Punktadapter die übrige Ensembleauswahl weder blockieren noch verkleinern. Der Zustand muss als `Adapter fehlt` diagnostizierbar sein.
6. **Offizielle Mean/Spread-Reserve.** Wenn vollständige Mitglieder nicht ausreichend verfügbar sind, darf MID offizielle Ensemble-Mittel-/Spread-Produkte verwenden. Die Reserve umfasst – soweit am Ort/Horizont verfügbar – DWD ICON EPS, NOAA GEFS/HGEFS/AIGEFS, ECMWF IFS/AIFS, UKMO, GEM, MeteoSwiss ICON, BOM ACCESS und WeatherNext 2. Mean/Spread ist als Reservepfad zu kennzeichnen und ersetzt nicht stillschweigend echte Mitglieder, wenn diese ausreichend verfügbar sind.
7. **Quellenstatus ist transparent.** Modellstandanzeigen unterscheiden mindestens `Aktiv`, `Fallback`, `Nicht verfügbar`, `Adapter fehlt` und `Reserve`. Fehlende Modelllaufmetadaten werden als solche ausgewiesen; das numerisch aktive Modell bleibt sichtbar.
8. **Kein ungeprüftes „mehr ist besser“.** Neue Modelle werden nur aufgenommen, wenn sie für Region, Horizont, Parameter oder Resilienz zusätzlichen Informationswert liefern. Neue Varianten derselben Modellfamilie werden nicht als unabhängige Stimme behandelt.
9. **Katalogpflege.** Änderungen externer Modellkataloge (insbesondere Open-Meteo) werden gegen diesen Vertrag geprüft. Modell-IDs dürfen nicht still veralten; neue sinnvolle Mean/Spread- oder Modellvarianten werden bewusst bewertet und regressionsgeschützt integriert.
10. **Kanonische Endstufe bleibt unverändert.** Zusätzliche Modellquellen dürfen `MID_FORECAST_CONSISTENCY_CONTRACT.md` nicht umgehen. Sichtbare Prognosen werden weiterhin erst nach der zentralen Fusion/Finalisierung ausgegeben.
11. **Reales Modellgebiet vor Ländergrenze.** Nach Ausschluss offiziell eingestellter Quellen entscheidet eine bekannte Modell-BBox über die fachliche Anwendbarkeit. Länderkennzeichen dienen nur der Priorisierung innerhalb der Abdeckung und dürfen ein Modell nicht außerhalb seines Gebiets aktivieren. Umgekehrt darf ein aktives Regionalmodell innerhalb seiner realen Abdeckung grenzüberschreitend genutzt werden (z. B. MeteoSwiss ICON-CH). Verwandte Systeme bleiben dabei in ihren bestehenden Unabhängigkeitsgruppen, insbesondere MeteoSwiss ICON-CH1/CH2 sowie KNMI/DMI UWC-West HARMONIE. Historische Gebietskennungen eingestellter Quellen sind keine Erlaubnis neuer Forecastabrufe.

Required Regression: `scripts/test-model-source-capability-contract-095336.mjs`, `scripts/test-regional-model-domain-fusion-097714.mjs`.


## Open-Meteo / GeoSphere Austria: Ablauf und Original-Laufprüfung (02.11.2026)

Die am 01.11. gemergte upstream-Implementierung C-LAEF (open-meteo/open-meteo#2258) begründet noch keine verfügbare öffentliche MID-Quelle: `geosphere_claef_austria` lieferte am 02.11. in Wien und Innsbruck HTTP 400. Niemals in einer produktiven gemeinsamen Open-Meteo-Forecast-Anfrage verwenden, bis diese Modellkennung und reale Zeitleisten/Feld-/Bitmap-/NoData-Semantik nachgewiesen sind. Keine automatische doppelte unabhängige Gewichtung von GeoSphere Seamless und ECMWF.

Das offiziell für 04.11.2026 angekündigte Ende der AROME-Quelldaten erfordert eine vom HTTP-200-Status **getrennte** Laufprüfung. MID nutzt AROME nur mit belegter UTC-`last_run_initialisation_time` aus den Original-Metadaten, höchstens 12 h alt (3 h Modellkadenz, rund 4 h 35 min Ingestionsverzug plus Sicherheitsreserve) und nicht mehr als 30 min zukünftiger Zeit. Ungültige/fehlende/alte Metadaten sperren die AROME-Konsensstimme und ihren Modell-Beitrag, ohne Ersatzmodelle, andere Forecastquellen oder Warnungen zu unterdrücken. Dieser maximal zulässige Laufaltervertrag ist ein konservatives MID-QA-Gate, **keine** amtliche Vorhersage-/Warnschwelle.

`snowfall_height` aus AROME und Seamless kann laut upstream-PR #2282 fehlerhaft sein; bis zum Nachweis keine eigene Höhenumrechnung oder ungeprüfte Extremwertglättung. Änderungen an Taupunkt bei RH=0 % (PR #2289) dürfen keine Missing→0-Interpretation auslösen. Quellstatus, gültige Forecastzeiten und Einheiten bleiben getrennt. Provenienz und QA: MID-Issue #405 und #509; Open-Meteo-Originaldokumentation; SHA-genaue Tests in `scripts/test-openmeteo-geosphere-arome-retirement-0985410.mjs`.

## Verifizierter Sunset und gewichtete Quoten – 05.11.2026 / v0.9.85.431

Die vorstehenden Angaben vom02.11. sind historische Evidenz. Die öffentliche GeoSphere-Dokumentation bestätigt inzwischen das Ende von AROME am04.11.2026 und C-LAEF als Nachfolger. Tatsächliche kleine Forecast-Canaries am05.11. liefern für C-LAEF und RRFS HTTP200; dies ersetzt weder drei unabhängige Läufe noch Zeit-/Feld-/Höhen-/Gebiets-/Missing-/Unabhängigkeitsprüfung. C-LAEF/RRFS werden dadurch nicht automatisch aktiviert. Der geprüfte C-LAEF00Z-Lauf war04:55:16Z verfügbar:295m16s sind eine Einzelmessung, keine4h35-SLA. Native `snowlmt`-Höhen nicht zusätzlich um Gelände verschieben. Primärquellen und unveränderte Originalbytes: Issue#405, #509 und Draft#658 Head `c8f9ff6029082403f775a5294f0c4450bc44a66b`.

GeoSphere AROME bleibt als historische Identität erhalten, ist aber vor aktiver Modellstand-, hyperlokaler Hintergrund-, Bergwetter-, Fusions- und Phasenrasterauswahl gesperrt. Auch ein frischer historischer HTTP200-Payload oder ein alter Cacheeintrag hebt den offiziellen Sunset nicht auf. Andere aktive Regional-/Globalquellen und die kohärente Best-Match-Prognose bleiben erhalten; Missing bleibt Missing. Der12h-Initialisierungstest bleibt für historische Diagnose geschützt und ist keine produktive Wiederzulassung.

Die Free-API-Header `X-RateLimit-Limit/Remaining/Window/Reset` sind ein gewichteter Quoten-Snapshot, keine Reservierung oder Parallelitätsangabe. Bei validem `Remaining=0` gilt der absolute Unix-Sekunden-Reset ausschließlich im plausiblen60-/3600-/86400-Sekunden-Fenster. Optionaler `Cost` ist eine nichtnegative gewichtete Zahl; fehlender Cost bei429 ist zulässig. Fehlende, ungültige, negative oder unplausible Header erzeugen keinen künstlichen Langzeitstopp. Positive Restquote wird nicht als ausreichende Reservierung für einen künftigen unbekannt teuren Request interpretiert. Monatsquoten ohne Free-API-Window werden nicht mit Minutenquoten verwechselt.

Erfolgreiche bereits gelieferte Bodies bleiben nutzbar. Quotenbeobachtung erfolgt vor Freigabe eines Transportslots; lange gültige Sperren lassen wartende Clientabrufe mit dem vorhandenen RateLimitError auf Cache/Fallback ausweichen und lösen Abort-Listener. `Retry-After` bei429 und jede längere bereits gültige Sperre bleiben erhalten. Im Worker gilt die Sperre nur für `/v1/` derselben bekannten Open-Meteo-API-Origin; andere Anbieter und reine Metadatenabrufe bleiben unabhängig. Es werden weder Quoten erhöht noch Parallelität, Budgets oder neue kostenpflichtige Ressourcen aktiviert.

## GeoSphere C-LAEF AlpeAdria als Alpenquelle – 26.12.2026

Der C-LAEF-Kontrolllauf (`geosphere_claef_austria`, 1 km, +60 h, alle 3 h) ist als Nachfolger von AROME für die regionale Vorhersagefusion zugelassen; die obigen Angaben „nicht automatisch aktiviert“ vom 02. und 05.11. sind damit historisch. Nachweis und Grenzen: `docs/implementation/MID_CLAEF_FUSION_ADMISSION_20261226.md`.

- Gebiet 6–18° O, 43,5–50° N, innerhalb des nativen Modellrands; Wirkung nur bis Prognosetag 2.
- Eigener optionaler Abruf, nie im gemeinsamen Mehrmodellabruf. Der Lauf zählt nur mit belegter Original-Initialisierung, höchstens 12 h alt; sonst entfällt der Beitrag vollständig.
- Stufe 2 und damit geringeres Gewicht als ICON-D2/ICON-CH1. Eine Anhebung braucht eine Verifikation über mehrere Wetterlagen.
- Eigene Unabhängigkeitsgruppe `geosphere-claef`. Kein Ensemblemitglied, keine Quantile, keine Niederschlagswahrscheinlichkeit und deshalb keine Reparaturquelle für Wetterbündel.
- C-LAEF belegt keinen Platz der sieben Regionalmodelle; ICON-D2 bleibt in seinem Gebiet immer in der Auswahl.

Required Regression: `scripts/test-openmeteo-geosphere-arome-retirement-0985410.mjs`, `scripts/test-regional-model-domain-fusion-097714.mjs`, `scripts/test-openmeteo-weighted-quota-0985431.mjs`, `scripts/test-open-meteo-multicaller-0985245.mjs`.
