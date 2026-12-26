# Fluggebietskarten (24.12.2026)

## Warum sie bisher fehlten
Der Auftrag vom 10.12.2026 (#446) lag nur als Referenzcode auf `chatgpt/v0.9.85.601-aviation-area-reference-qa`
(67 Dateien): nicht eingebunden, ohne Datenlieferung, ohne PR. Er setzte das DWD-Feld VIS (Sichtweite) voraus, das der
DWD seit 30.11.2026 nicht mehr offen bereitstellt. Diese Umsetzung ersetzt ihn mit einem Produzenten, einem
Datenmodul und einer Ansicht.

## Inhalt
„Flugmeteorologie → Fluggebietskarten“, gesamtes ICON-D2-Gebiet, „nächste 9 h“ und „9 bis 18 h“ ab der laufenden Stunde,
ungünstigster Wert oder einzelne Stunde, Verlauf am gewählten oder angetippten Punkt.

| Karte | Quelle (DWD ICON-D2) | Stufen |
|---|---|---|
| Untergrenze | CEILING − HSURF, über Grund, abgerundet | Colour State: 200/300/700/1500/2500 ft (RED, AMB, YLO, GRN, WHT, BLU) |
| Nebel | WW 45/48 | laut Definition Sicht unter 1 km; gewertet als RED, schraffiert |
| Gewitter, gefrierender Regen | WW 17, 95–99; 56, 57, 66, 67 | ja/nein |
| Vereisung | QC auf 45 Modellflächen bis 24.500 ft, T aus Druckflächen, HHL | unterkühltes Wasser ab 0,05/0,2/0,5 g/m³ mit Unter- und Obergrenze |
| Böen | VMAX_10M, Höchstwert der Stunde davor | 28/34/48/56 kt (Bft 7, 8, 10, 11) |

`CEILING` = Geländehöhe + 16.000 m bedeutet „keine“. Fehlende Zellen bleiben `null` und werden schraffiert, nie als „frei“ gezeigt.

## Warum keine Feuchteregel für Vereisung
Vergleich mit dem Wolkenwasser des Modells (Lauf 24.12.2026 12 UTC, +6 h, unter Null, ab 0,05 g/m³):
„RH ≥ 80 %“ markiert 55 % zu viel, „RH ≥ 90 %“ 39 %. Das gespeicherte Feld stimmt an 98,8 % von 1.500 Zufallspunkten
mit der Rechnung aus exakter Temperatur und exaktem Druck überein; Untergrenze, Wetter und Böen an 100 %.
Die Stufen beschreiben Wassergehalt, keine amtliche Vereisungsstärke.

## Nicht enthalten
Allgemeine Sichtweite, Turbulenz in der Höhe, Gebirgswellen, Jetstream, Wolkenobergrenze der Gewitter: dafür liegt keine
belegte Ableitung vor. Keine amtliche Flugwetterberatung, kein GAFOR, kein SIGMET.

## Betrieb
`flightFrames` (27 Termine stündlich) und `flightIcingFrames` (9 Termine, alle 3 h) im Synoptik-Index, rund 7,6 MB je Lauf.
Bauzeit 81 bis 119 s mit offenen Verbindungen (vorher 214 s), höchstens 300 s. Optional: Ein fehlendes Feld lässt nur diese Karte
aus; bei knappem Speicherbudget entfallen die fernsten Termine zuerst.

## Farben nach Colour State (26.12.2026)
- Auftrag des Projekteigentümers. Die GAFOR-Höhenstufen (500/1000/2000/5000 ft) entfallen als Farbstufen; die Untergrenze steht weiter in Fuß in der Tabelle.
- Grenzen und Bezug auf die Hauptwolkenuntergrenze (ab 5/8) wie beim GeoInfoDienst der Bundeswehr, DWD-Broschüre METAR/TREND/TAF. Der britische Colour State zählt schon ab 3/8 und teilt YLO; das Modellfeld passt zur deutschen Fassung.
- Der vollständige Colour State braucht die Sichtweite. VIS fehlt im DWD-Angebot für ICON-D2, ICON-D2-RUC und ICON-EU (geprüft 26.12.2026). Die Karte nennt deshalb die Einschränkung: Der echte Zustand kann schlechter sein, nie besser.
- Nebel unter 1 km kann AMB oder RED sein. Gewertet wird die ungünstigere Stufe. BLU+ (ab 20.000 ft) ist nicht ableitbar, das Feld endet bei 10.000 ft.
- Farbtöne rechnerisch auf Abstand bei Rot-, Grün- und Blauschwäche gewählt: kleinster Farbabstand ΔE76 24. Böen nutzen dieselbe Skala (YLO, AMB, RED, dunkelrot) an den unveränderten DWD-Stufen.
