# Bergwetter: gemessene Schneehöhen und ihre Entwicklung (#510)

Stand 25.12.2026, Basis v0.9.85.692.

## Inhalt

Im Winterprofil steht zuerst die Schneelage je Höhenstufe (Berg, Mitte, Tal): vor 7 Tagen, aktuell, in 1, 3 und 7 Tagen, dazu Verlauf, Tagesneuschnee und weitere Stationen im Umkreis. Jede Messung nennt Station, Höhe und Messzeit. Ohne passende Station steht dort ein als solcher bezeichneter Modellwert.

## Quellen

| Kennung | Quelle | Lizenz | Bezugszeit | Verlauf |
|---|---|---|---|---|
| T | Lawinenwarndienst und Hydrographischer Dienst Tirol (lawinen.report) | CC BY 4.0 | 10 Minuten | Archivdateien vor 7, 3 und 1 Tag |
| G | GeoSphere Austria, klima-v2-1d (`sh_manu`, sonst `sh`) | CC BY 4.0 | täglich 06 UTC | täglich |
| I | SLF, IMIS-Stationen | CC BY 4.0 | 30 Minuten | täglich |
| P | SLF, Messfelder | CC BY 4.0 | täglich 06 UTC | täglich |
| B | Wetterdienst Südtirol über Open Data Hub | CC0 | 10 Minuten | keiner |
| O | Skigebietsmeldungen Südtirol (LTS) über Open Data Hub | CC0 | täglich | keiner |
| K, R | DWD CDC, `kl` und `more_precip`, recent | CC BY 4.0 | täglich 06 UTC, bis zum Vortag | täglich |

- Der SLF-Tageswert eines Datums gilt für rund 18 UTC des Vortags. Bestimmt an zehn Stationen gegen die 30-Minuten-Reihe (mittlere Abweichung dort 0,5 cm, um 06 UTC des Datums 4,0 cm).
- Werte von bergfex, Snow-Forecast oder Skigebiets-Webseiten werden nicht übernommen. bergfex untersagt die Weiterverwendung ohne Rücksprache (#510); für die übrigen liegt keine Freigabe vor.
- Das Stationsverzeichnis `worker-src/26-mountain-snow-stations.generated.js` enthält Stationen mit Schneehöhenwerten im Dezember 2026: DWD und GeoSphere ab 500 m (DWD zusätzlich mindestens 60 Werte seit Januar 2026), IMIS-Flachfelder und alle SLF-Messfelder. Vor jedem Winter neu erzeugen.

## Zuordnung

Höchstens 15 km und 350 m Höhenunterschied; Rang nach Entfernung plus 4,5 km je 100 m Höhenunterschied. Skigebietsmeldungen erhalten 8 km Aufschlag. Eine Station gilt nur für eine Höhenstufe. Höchstalter: 6 h für Tirol und Südtirol, 36 h für GeoSphere und SLF, 60 h für den DWD, 72 h für Skigebietsmeldungen. Fehlende Werte bleiben fehlend.

## Prognose der Schneehöhe

Ausgangspunkt ist der letzte Messwert, gerechnet wird stündlich ab dem Messzeitpunkt:

Schneehöhe = Schneehöhe · (1 − 1,2 % je Tag) + 0,77 · Modellneuschnee − 0,68 cm je Grad und Tag über 0 °C

Die Modelltemperatur wird mit 0,65 K je 100 m auf die Stationshöhe umgerechnet.

- Ableitung: 120 Starttage der Winter 2020/21 bis 2022/23, 44.249 Fälle.
- Prüfung: 120 andere Starttage der Winter 2023/24 bis 2025/26, 42.010 Fälle, SLF- und GeoSphere-Stationen von rund 600 bis 3.000 m, Vorhersage GEFS-Ensemblemittel, Start 00 UTC.

| Vorlauf | mittlerer Fehler Verfahren | Schneehöhe unverändert | Neuschnee aufsummiert | Verfahren − unverändert (95 %) |
|---|---|---|---|---|
| +1 Tag | 2,7 cm | 3,5 cm | 3,2 cm | −1,07 bis −0,54 cm |
| +3 Tage | 5,4 cm | 7,5 cm | 7,3 cm | −2,65 bis −1,54 cm |
| +7 Tage | 9,2 cm | 12,4 cm | 15,0 cm | −4,16 bis −2,29 cm |

Der Vorteil gilt in allen drei Höhenbändern und Messnetzen. Die angezeigte Spanne (80 %) traf in der Prüfung in 82 % der Fälle zu.

Grenzen: geprüft mit GEFS, nicht mit dem in der App verwendeten Best-Match-Modell; Güte dort n/a. Keine Deutschland- und Südtirol-Stationen in der Prüfung. Windverfrachtung, Regen auf Schnee, Beschneiung und Präparierung fehlen.

## Jetzt am Berg (Nachtrag 26.12.2026, Basis v0.9.85.698)

Temperatur, Feuchte, Wind und Böen je Höhenstufe aus denselben Diensten: lawinen.report (Tirol), SLF-IMIS und Wetterdienst Südtirol.

- Temperatur und Wind kommen von der jeweils passendsten Station (15 km, 350 m, höchstens 3 h alt), weil viele Schneestationen keinen Wind messen. Je Größe gilt eine Station nur für eine Höhenstufe.
- Einheiten: Tirol und SLF liefern m/s, Südtirol km/h. Die Böe ist das Maximum des Stationsintervalls und nicht einheitlich lang.
- Mittelwind und Maximum exakt 0 bei höchstens 2 °C gelten als vereister Sensor und damit als unbekannt. Anlass: Schwarze Schneid (3.370 m) am 26.12. mit 0,0 m/s bei −9 °C, während benachbarte Gipfel Böen bis 64 km/h meldeten. Schon die ältere Originalprobe im Test enthält dort 0/0. Auch die bestehende Stationsanzeige nutzt diese Regel.
- Fehlt eine Messung, steht dort der gedämpft gesetzte Modellwert der laufenden Stunde mit Hinweis.
- Deutschland hat hier noch keine Messwerte: Die verwendeten DWD-Tagesdaten enthalten keine aktuellen Werte.

## Meldung des Skigebiets: Sölden als Muster (26.12.2026)

Auf Wunsch des Projekteigentümers zeigt MID für Sölden offene Lifte, offene Pistenkilometer und die gemeldete Schneehöhe aus der öffentlichen Kurzmeldung von soelden.com, höchstens alle 30 Minuten abgerufen.

- Betreiberangaben stehen getrennt von den Messungen, mit Link und Abrufzeit. Die Quelle nennt keinen eigenen Zeitstempel. Sie fließen weder in die Schneelage noch in die Prognose ein.
- Unlesbare oder unplausible Angaben entfallen einzeln.
- **Rechte:** Impressum und englische Geschäftsbedingungen von Ötztal Tourismus enthalten bei der Durchsicht am 26.12.2026 weder eine Freigabe noch ein ausdrückliches Verbot der Datenübernahme (keine Rechtsprüfung). Vor der Veröffentlichung ist die Zustimmung von Ötztal Tourismus / Bergbahnen Sölden zu klären.

## Weitere Änderungen

- Der Kernabruf enthält 72 statt 24 vergangene Stunden, damit auch ältere Messungen lückenlos fortgeschrieben werden.
- Die frühere einzeilige Schneezusammenfassung über der Stundentabelle entfällt; der Datenstatus steht am Ende des Bereichs.
