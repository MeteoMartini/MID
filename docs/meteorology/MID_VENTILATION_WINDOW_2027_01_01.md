# Lüftungsfenster: Stundenintervall und Feuchte (01.01.2027)

## Befund
1. Stundenwerte für Niederschlag, Wahrscheinlichkeit und Böen gelten für die Stunde **vor** dem Zeitstempel. Das Lüftungsfenster prüfte die Zeile des Fensterbeginns und damit die bereits vergangene Stunde. Laufender Regen blieb unbeachtet, auch in der Push-Meldung.
2. „Jetzt lüften“ zeigte als Beginn die letzte volle Stunde, das Ende konnte in der Vergangenheit liegen.
3. Kühlen wurde auch empfohlen, wenn die Außenluft den Raum feuchter gemacht hätte (25 °C/50 % innen, 23 °C/85 % außen ergibt rechnerisch 76 % im Raum).

## Regel
- Ein Fenster im Abschnitt [T, T+1 h] braucht die Zeile T+1 h (Regen < 0,4 mm, Wahrscheinlichkeit ≤ 55 %, Böen ≤ 45 km/h, kein Gewitter). Reicht es in die nächste Stunde, gilt dasselbe für diese. Fehlt die Zeile: keine Empfehlung.
- Laufendes Fenster beginnt „jetzt“; ein künftiges heißt „später“, am Folgetag mit „morgen“.
- Feuchte: Außenluft auf Raumtemperatur umgerechnet. Läge die relative Feuchte über max(60 %, Istwert), zählt Kühlen nicht. Bei CO₂ ≥ 900 ppm bleibt die Empfehlung, mit Hinweis „Außenluft feuchter, nur kurz lüften“.

Die Schwellen sind Bestand bzw. die vorhandene Entfeuchtungsschwelle (60 %). Eine Wirkung auf das Raumklima wurde nicht gemessen; geprüft ist die Logik (`tests/unit/ventilation-window-intervals.test.ts`).
