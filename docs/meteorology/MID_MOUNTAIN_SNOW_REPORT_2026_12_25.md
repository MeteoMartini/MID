# Bergwetter: gemessene Schneehöhen und ihre Entwicklung (#510)

Stand 25.12.2026, Basis v0.9.85.692.

## Inhalt

Im Winterprofil steht zuerst die Schneelage je Höhenstufe (Berg, Mitte, Tal): vor 7 Tagen, aktuell, in 1, 3 und 7 Tagen, dazu Verlauf, Tagesneuschnee und weitere Stationen im Umkreis. Jede Messung nennt Station, Höhe und Messzeit. Ohne passende Station steht dort ein als solcher bezeichneter Modellwert.

## Quellen

| Kennung | Quelle | Lizenz | Bezugszeit | Verlauf |
|---|---|---|---|---|
| T | Land Tirol: Lawinenwarndienst und Hydrographischer Dienst, Abruf über lawinen.report | CC BY 4.0 | 10 Minuten | Archivdateien vor 7, 3 und 1 Tag |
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

## Weitere Änderungen

- Der Kernabruf enthält 72 statt 24 vergangene Stunden, damit auch ältere Messungen lückenlos fortgeschrieben werden.
- Die frühere einzeilige Schneezusammenfassung über der Stundentabelle entfällt; der Datenstatus steht am Ende des Bereichs.

## Offizielle Seiten der Skigebiete (26.12.2026)

Für Sölden und Gurgl verweist MID auf Liftstatus, Schneebericht und Webcams des Betreibers. MID liest dort keine Betriebsdaten aus, weil keine Zustimmung vorliegt. Zugeordnet wird das nächste Skigebiet im Umkreis von 8 km um den Talort.

## Lizenz der Tiroler Stationsdaten (geprüft 26.12.2026)

- lawinen.report gibt nur die Stationen der Lawinenwarndienste frei (CC BY 4.0). Stationen anderer Betreiber sind ausgenommen, also auch die des Hydrographischen Dienstes.
- Das Land Tirol veröffentlicht die Messwerte beider Dienste selbst unter CC BY 4.0 (data.gv.at, „Wetterstationsdaten Tirol“, bb43170b-30fb-48aa-893f-51c60d27056f). Alle 78 Stationen des Hydrographischen Dienstes und alle 140 des Lawinenwarndienstes aus dem Abruf stehen auch dort.
- Vorgeschriebene Nennung: „Datenquelle: Land Tirol - data.tirol.gv.at“. Zusätzlich gilt für lawinen.report: eindeutige Kennung bei Abrufen, keine Massenabrufe zu Hauptzeiten.
- Weitere Betreiber im selben Abruf (TIWAG, Verbund, Universität Innsbruck, BFW und andere) bleiben ausgeschlossen, solange keine Lizenz belegt ist.

## Bergstation aus dem Skigebiet am Ort (Nachtrag 26.12.2026)

Anlass: Für Sölden stand als „Berg“ der Pitztaler Gletscher (GeoSphere, 2.864 m, 241 cm vom Vortag) statt des Rettenbachferners (LWD Tirol, 2.970 m, 160 cm, 10-Minuten-Wert). Die Stationsauswahl war richtig, der Bezugspunkt falsch: Die automatische Profilwahl nahm die höchste Bergstation im Verbund, und das war die Pitztaler Wildspitzbahn.

- Ursache: Lifte galten bis 2,6 km Abstand als ein Skigebiet. Innerhalb Söldens ist die größte Lücke 0,7 km, zum Pitztaler Gletscher sind es 2,2 km ohne Verbindung.
- Regel jetzt: höchstens 2,0 km zwischen Liften; ein Gebiet mit Talstation bis 3 km vom Ort geht einem höheren, entfernteren vor.
- Vergleich mit OpenStreetMap-Liften und Copernicus-Höhen an 13 Orten: Sölden (Tiefenbachbahn statt Wildspitzbahn), Mandarfen (eigenes Gebiet statt Söldner Talstation), Neustift und Obergurgl ändern sich, neun bleiben gleich (Ischgl, Kitzbühel, Lech, Mayrhofen, Oberstdorf, Saalbach, Serfaus, St. Anton, Zermatt).
- Gespeicherte automatische Profile älterer Fassungen werden einmal neu bestimmt (`profileRevision`). Von Hand gesetzte Profile bleiben unverändert.
- Folge: Auch Temperatur, Wind und Neuschnee der Bergstufe beziehen sich auf das eigene Skigebiet.
