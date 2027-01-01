# Niederschlagsstufen und Farben im Radar-Nowcast

## Farben
Die Balken zeigen die Farbe des Radarbilds derselben Quelle:
- **DWD:** Originalstil `radar_rv_product_1x1km_ger` des DWD-Kartendienstes, 15 Klassen von 0,1 bis 150 mm/h (gelesen am 01.01.2027).
- **OPERA:** MID-Skala des OPERA-Bilds. **RainViewer:** dBZ-Farben der Kartenlegende, umgerechnet mit Z = 200·R^1,6.

Die Kartenlegende zeigte beim DWD-Bild bisher die MID-Skala statt der DWD-Farben. Sie ist berichtigt.
Unsicherheit steht nur noch in der Schraffur. Eine blassere Farbe hätte eine andere Klasse vorgetäuscht.

## Stufen
Quelle: DWD-Wetterlexikon, Niederschlagsintensität.

| Art | mäßig | stark | sehr stark | bisher in MID |
|---|---|---|---|---|
| Regen, gefrierender Regen (mm/h) | 2,5 | 10 | 50 | 0,5 / 4 / – |
| Regenschauer (mm je 10 min) | 0,5 | 1,7 | 8,3 | 0,7 / 2 / 8 |
| Schneeregen (mm/h) | 1 | 5 | – | 0,5 / 4 |
| Schneeregenschauer (mm je 10 min) | 0,2 | 0,9 | – | wie Regen |

Die bisherigen Regengrenzen stammen aus einer älteren DWD-Beobachtungsvorschrift (VuB 3, zitiert in DWD-Leitfaden 6).
Mit ihnen hieß Regen von 1 mm/h „mäßig“, ein gleich starker Schauer aber „leicht“. Der Radartext des Workers nutzte
eine dritte Einteilung (2,5 / 8 / 20 / 50). Die Stufen gelten jetzt appweit für Text, Symbol, Skybar und Nowcast.
Schneefall bleibt bei 0,5 und 4 cm/h; das entspricht mit 0,7 cm je mm fast den DWD-Grenzen von 1 und 5 mm/h.

Die Grenzen 2,5 und 50 mm/h liegen innerhalb einer DWD-Farbklasse (2–3 und 45–75 mm/h). Die Skala zeigt sie dort
und verschiebt sie nicht auf die Farbgrenze. Die Stufen sind keine amtlichen Warnstufen und ändern keine Mengen.

## Grenzen
- Die DWD-Farben sind fest eingetragen. Ändert der DWD seinen Stil, müssen sie nachgezogen werden.
- Die Lexikongrenzen gelten für 60 Minuten; im Nowcast werden sie auf die Rate des 5-Minuten-Werts angewandt.
- Der Radartext des Workers folgt mit einem eigenen Paket.

## Darstellung im Radar-Nowcast (Nachtrag 01.01.2027)

- Achse, Balkenhöhe und Einzelwert stehen in mm/h. Eine Umrechnung in mm je 5 Minuten wird nicht mehr gezeigt, die Rate eines 5-Minuten-Werts bleibt fachlich dieselbe.
- Die Spanne P25–P75 steht ebenfalls in mm/h und nur, wenn beide Werte verschieden sind.
- Das Band der Niederschlagsart nutzt die appweiten Farben für Regen, Schnee, Mischphase, gefrierenden Niederschlag und Gewitter. Die Farbe der Balken bleibt die Farbtabelle des Radarbilds.
