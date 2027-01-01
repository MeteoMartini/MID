# Niederschlagsstufen und Farben im Radar-Nowcast

## Farben
Die Balken zeigen die Farbe des Radarbilds derselben Quelle:
- **DWD:** Originalstil `radar_rv_product_1x1km_ger` des DWD-Kartendienstes, 15 Klassen von 0,1 bis 150 mm/h (gelesen am 01.01.2027).
- **OPERA:** MID-Skala des OPERA-Bilds. **RainViewer:** dBZ-Farben der Kartenlegende, umgerechnet mit Z = 200·R^1,6.

Die Kartenlegende zeigte beim DWD-Bild bisher die MID-Skala statt der DWD-Farben. Sie ist berichtigt.
Unsicherheit steht nur noch in der Schraffur. Eine blassere Farbe hätte eine andere Klasse vorgetäuscht.

## Stufen je Niederschlagsart
Quelle: DWD-Wetterlexikon, Niederschlagsintensität (gelesen 01.01.2027). Die Tabelle steht einmal im Code: `precipitationLevels` in `src/precipitation.ts`, der Worker nutzt dieselben Zahlen.

| Art | mäßig ab | stark ab | sehr stark ab | bisher in MID |
|---|---|---|---|---|
| Sprühregen, gefrierender Sprühregen (mm/h) | 0,1 | 0,5 | – | gleich |
| Schneegriesel (mm/h) | 0,1 | 0,5 | – | wie Schnee |
| Regen, gefrierender Regen (mm/h) | 2,5 | 10 | 50 | 0,5 / 4 / – |
| Schnee, Schneeregen, Eiskörner (mm/h Wasser) | 1 | 5 | – | Schnee 0,5 / 4 cm/h, Schneeregen 0,5 / 4, Eiskörner keine |
| Regen-, Graupel-, Hagelschauer (mm je 10 min) | 0,5 | 1,7 | 8,3 | Regen 0,7 / 2 / 8, Graupel und Hagel nur nach Code |
| Schnee-, Schneeregenschauer (mm je 10 min) | 0,2 | 0,9 | – | wie Schnee bzw. Regen |

- Fehlt bei Schnee die Wassermenge oder ist sie kleiner als der Schneeanteil, gilt der Neuschnee mit 0,7 cm je mm.
- Meldet ein Wettercode eine Stufe, bleibt sie Mindeststufe. Aus dem Code allein folgt bei Graupel und Hagel nie „stark".
- Eisnadeln und Schneesterne haben beim DWD keine Stufen und erhalten keine.
- Die früheren Regengrenzen stammen aus einer älteren DWD-Vorschrift (VuB 3, zitiert in DWD-Leitfaden 6). Mit ihnen hieß Regen von 1 mm/h „mäßig", ein gleich starker Schauer „leicht".

### Im Radar-Nowcast
Das Radar unterscheidet Regen, Schneeregen, Schnee, gefrierenden Regen und Graupel/Hagel. Daraus folgen zwei Gruppen:
- **Regen** (2,5 / 10 / 50): auch gefrierender Regen und Graupel/Hagel. Deren 10-Minuten-Grenzen entsprechen 3 / 10 / 50 mm/h.
- **Schnee** (1 / 5): auch Schneeregen und ein möglicher Wechsel von oder zu Schnee.

Die Stufenlinien gelten abschnittsweise und springen beim Wechsel der Art. Die Legende zeigt je vorhandener Gruppe eine Skala. Sprühregen erkennt das Radar nicht, seine Grenzen gelten nur in der Vorhersage.

Eine Anlehnung an andere Wetter-Apps war nicht nötig: Der DWD gibt für jede Art Grenzen an.

Die Grenzen 2,5 und 50 mm/h liegen innerhalb einer DWD-Farbklasse (2–3 und 45–75 mm/h). Die Skala zeigt sie dort und verschiebt sie nicht auf die Farbgrenze. Die Stufen sind keine amtlichen Warnstufen und ändern keine Mengen.

## Grenzen
- Die DWD-Farben sind fest eingetragen. Ändert der DWD seinen Stil, müssen sie nachgezogen werden.
- Die Lexikongrenzen gelten für 60 Minuten; im Nowcast werden sie auf die Rate des 5-Minuten-Werts angewandt.
- Der Radartext des Workers kennt die Art nicht und nutzt die Regengrenzen.

## Darstellung im Radar-Nowcast (Nachtrag 01.01.2027)

- Achse, Balkenhöhe und Einzelwert stehen in mm/h. Eine Umrechnung in mm je 5 Minuten wird nicht mehr gezeigt, die Rate eines 5-Minuten-Werts bleibt fachlich dieselbe.
- Die Spanne P25–P75 steht ebenfalls in mm/h und nur, wenn beide Werte verschieden sind.
- Das Band der Niederschlagsart nutzt die appweiten Farben für Regen, Schnee, Mischphase, gefrierenden Niederschlag und Gewitter. Die Farbe der Balken bleibt die Farbtabelle des Radarbilds.
