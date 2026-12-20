# MID Meteorologie 1.15 — Originalwerte im Stundenmapping

## Basis, Owner und Umfang

Verifizierte promovierte Basis am 13.12.2026: Main = mid-stable
`a00739ef38c4b976a2eab23265c60161b4d2a430`, v0.9.85.606,
Tree `329adafbc393a4126127f1234fb41ba133728b07`.
Der Beitrag gehört zum bestehenden #1045-/Leit-Intake, abgegrenzt in
[PR #1181, Kommentar 7667876322](https://github.com/MeteoMartini/MID/pull/1181#issuecomment-7667876322).
Er ist kein zusätzlicher unabhängiger Vorbereitungsschwerpunkt oder Releasekandidat.

Produktänderungen betreffen ausschließlich `mapHours` und seine privaten Helfer
im kanonischen `src/weather-src/20-mapping-day-character.tsfrag` sowie das daraus
erzeugte `src/weather.ts`. Globale `n`-/`validateWindPair`-Funktionen, UTCI-Kernel,
Tages- und Viertelstundenmapper, Finalizer, ShortTerm, Cockpit, Cache, Baseline,
Shards und Workflows werden durch diesen Donor nicht verändert.

## Fehler und neue Zulassung

Der bisherige Mapper ersetzte fehlenden Wind und fehlende Gesamtbewölkung durch
0. Andere ungültige Rohdatentypen konnten durch `Number(...)` Zahlen werden.
Der nachfolgende UTCI-Wrapper konnte auch ein später übergebenes NaN für Wind
oder Bewölkung erneut als 0 behandeln. Ein ausschließlich endlicher UVI-Wert
war deshalb kein hinreichender Zulassungsnachweis.

Der Mapper verlangt jetzt primitive endliche Zahlen für Temperatur, Taupunkt
und Anbieter-Gefühlstemperatur. RH und alle vier Wolkenfelder müssen im
MID-Zulassungsbereich 0 bis 100 Prozent liegen; Wind und Böen müssen
nichtnegative endliche Zahlen sein. Ungültige Eingänge bleiben NaN. Eine
ungültige Temperatur unterliegt weiterhin der bestehenden Zeilenfilterung.
Es gibt keinen neuen oberen Grenzwert für originale Temperatur- oder Windfelder.

Mittelwind und Böen werden unabhängig erhalten, wenn einer der beiden Werte
fehlt. Bei zwei tatsächlich vorhandenen Zahlen bleibt die bisherige
MID-Normalisierung bestehen: Eine kleinere Böe wird auf den Mittelwind
angehoben und durch `gustAdjusted` gekennzeichnet. Beispielsweise wird eine
vorhandene Böe 0 bei bekanntem Wind 5 weiterhin auf 5 korrigiert; eine allein
vorhandene Böe 0 bleibt 0. Das ist eine bestehende abgeleitete MID-Politik und
keine Behauptung über einen originalen Provider-Maximalwert.

Eine fehlende Böe, ein fehlender Taupunkt oder eine fehlende zusätzliche
Wolkenschicht sperrt die ansonsten vollständige UTCI-Ableitung nicht. Sie sind
keine zusätzlichen Eingänge des verwendeten thermischen Modells.

## UTCI-Domain und unveränderte Physik

Die lokale Zulassung verlangt Temperatur -50 bis 50 Grad Celsius, bekannten
Wind von 0 bis zum exakten 17-m/s-Äquivalent in Knoten, gültige RH und
Gesamtbewölkung, tatsächliche UVI sowie eine numerische Höhe. Der bestehende
Referenzboden von 0,5 m/s bei bekanntem sehr schwachem Wind bleibt erhalten.
Fehlender Wind erhält diesen Referenzboden nicht.

Der vorhandene Strahlungsproxy wird nur mit Höhe -500 bis 9000 m zugelassen.
Das ist eine MID-Policy und keine zusätzliche allgemeine Höhenbedingung des
UTCI-Polynoms. Originalhöhen und Originalextreme werden nicht zurechtgeschnitten.

Der Dampfdruck muss höchstens 5 kPa betragen. Seine lokale Zulassungsrechnung
entspricht derzeit exakt der Tetens-Relation in `vaporPressureKpa`; die
RH-Randbegrenzung des Kerns ist nach der vorgeschalteten RH-Zulassung wirkungslos.
Diese bewusst gekoppelte Prüfformel muss bei einer späteren gemeinsamen
Hardy-/Kernmigration mitgeprüft werden. Die Unit-Grenzprobe leitet den Grenzwert
aus dem tatsächlichen zentralen `vaporPressureKpa` ab.

Der Index selbst wird weiterhin ausschließlich durch `utciFromOutdoorState`
berechnet. Das Ergebnis muss endlich sein; die tatsächliche Tmrt-Differenz
muss zwischen -30 und 70 K liegen. Bei abgelehnter Berechnung bleibt nur eine
wirklich vorhandene endliche Anbieter-Gefühlstemperatur als `provider-fallback`.
Fehlt auch sie, bleiben Wert und Herkunft unbekannt. Es wird keine UTCI-Kategorie
aus einem Anbieterwert abgeleitet.

## Wissenschaftliche Quellenprüfung

Die folgenden offiziellen Quellen wurden am 13.12.2026 direkt gelesen und
gegen die Implementierung geprüft. Quellenprüfung, externe KI-Antwort und
unabhängige Inhaltsannahme sind verschiedene Nachweise.

- [ECMWF/Copernicus UTCI User Guide](https://confluence.ecmwf.int/spaces/CKB/pages/340759409/UTCI%2B-%2BUser%2BGuide), Aktualisierung 04.12.2026: Eingänge sind Lufttemperatur, Feuchte, 10-m-Wind und Strahlung beziehungsweise Tmrt. Der Abschnitt Missing values nennt die oben aufgeführten Temperatur-, Wind-, Tmrt- und Dampfdruckbereiche sowie Missing außerhalb der Approximation.
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs), Tabellen Hourly Weather Variables: Windgeschwindigkeit, Feuchte und Bewölkung sind Momentwerte; Böen sind ein Maximum, UVI ein Mittel der vorangehenden Stunde. Der unveränderte Stundenstempel bezeichnet deshalb verschiedene zeitliche Statistiken. Ein positiver UVI-Mittelwert wird bei einem Endstempel nach Sonnenuntergang nicht künstlich auf 0 gesetzt.

Ein begrenzter Gegenreview über OpenRouter MID (`mid-meteo115-hourly-admission-20261213-01`)
lieferte eine vollständige Antwort von `meta/muse-ember-1.1-20261208:free`, Provider
Meta, mit verifiziertem 0-USD-Beleg. Die Aussage, eine Böe sei UTCI-Pflichteingang,
ist falsch und wurde verworfen. Die Gesamtantwort wurde deshalb nicht als
inhaltlich akzeptierter Review bewertet. Der echte Produktionstest mit
bekanntem Wind und fehlender Böe ist eine positive Gegenprobe. Es gab keine
weitere Inferenz und keine neue kostenpflichtige Route.

## Verhaltenstests und Integration

Die bestehende `tests/unit/mid-audit14-uv-interval-provenance.test.ts` wurde
erweitert. Die 43 Fälle verwenden die öffentliche `mapHours`-Funktion und
tatsächliche UTCI-Funktionen. Vor der Produktänderung ergaben sie auf a007
18 FAIL / 25 PASS; nach der Korrektur 43 PASS. Enthalten sind echte Nullwerte,
ungültige Typen, Feldunabhängigkeit, Prozent- und UTCI-Grenzen, Höhenpolitik,
echte Extreme, Providerfallback und unveränderte gültige Berechnungen.

Der bestehende Mountain-Wind-Regressionsvertrag schützt die unveränderte
globale Normalisierung und ihre übrigen Aufrufer weiterhin. Nur seine veraltete
Annahme eines direkten Stundenaufrufs mit künstlichen Nullwerten wurde an den
neuen lokalen Caller-Guard gebunden. Die bestehenden Wolkenschicht-,
Niederschlagsphasen- und Zeitachsenprüfungen binden ihre bisherigen
Stundenmapping-Assertions ebenfalls an die streng typisierte Zulassung;
ihre übrigen Anforderungen und Verhaltenstests bleiben erhalten.
Es wird kein neuer Testname registriert.
Weitere genaue QA-/Build-Identitäten gehören in den SHA-gebundenen GitHub-Handoff.

Zwei Verbrauchergrenzen sind mit echten f2fe-Produktionsfunktionen reproduziert
und dem bestehenden Owner übergeben:
[PR #1181, Kommentar 7667903755](https://github.com/MeteoMartini/MID/pull/1181#issuecomment-7667903755).
Bekannte Böen dürfen bei fehlendem Mittelwind nicht über eine NaN-Aggregation
verloren gehen; unbekannte Gesamtbewölkung darf im Stunden-Tooltip nicht als
0/8 erscheinen. Dieser Mapperdonor allein ist daher keine appweite Missing-
oder Geräteabnahme. Die separaten LC-Consumer-Korrekturen müssen für einen
gemeinsamen produktiven Intake exakt integriert und erneut geprüft werden.

Der generierte `weather.ts`-Pfad überlappt #1181 und APR #1148. Bei Übernahme
zuerst das geprüfte Delta in das kanonische Fragment übernehmen, dann mit
`scripts/build-maintenance-aggregates.mjs` aus allen aktuellen Fragmenten
generieren und die gesamte Kombination prüfen. Keine alte generierte Datei
über parallele Änderungen kopieren. Data #1180 bleibt ein eigener unveränderter
Analysecache-Donor. Kein Ready, Claim, Merge, Dispatch oder Release folgt aus
dieser Vorqualifikation; native Pflichtgates bleiben erforderlich.

## Nutzerhinweis

Im Stundenmapping bleiben unbekannte Wind-, Feuchte- und Wolkenwerte als
unbekannt erhalten. Die thermische Bewertung verwendet nur dafür zugelassene
Eingänge; vorhandene Wetterextreme bleiben sichtbar. Ein Anbieterwert behält
seine eigene Methodenkennung. Statistische Prognosegüte, native Geräte-QA und
P50/P95-Verbesserungen wurden durch dieses Paket nicht nachgewiesen.
