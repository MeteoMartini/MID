# Sichtweite der Vorhersage (01.01.2027)

## Befund

Die Sichtangaben der App kamen außerhalb von Messungen unverändert vom Anbieter.

- Open-Meteo liefert `visibility` für Deutschland nur aus dem GFS. Der DWD veröffentlicht für ICON-D2-RUC keinen Parameter VIS auf opendata, der dafür vorbereitete Pfad bleibt leer.
- Der GFS-Wert endet bei rund 24 km (82 % der geprüften Fälle). „24 km“ war deshalb keine Vorhersage, gemessen wurden im Median etwa 40 km.
- Meldet das GFS unter 1 km, lag die gemessene Sicht nur in 24 % der Fälle darunter und in 28 % über 10 km. Bei Schnee nannte das GFS im Median 200 m, gemessen wurden 2,2 km.
- Die Stationskorrektur rechnete mit Differenzen: Messung 4 km bei Modell 24 km machte aus späteren 10 km rechnerisch 50 m und damit Nebel, den niemand gemeldet hatte.
- Nach Fusion und Radarabgleich passte die Sicht nicht mehr zu Feuchte und Niederschlag derselben Stunde.

## Lösung

`forecastVisibility()` in `src/visibilityPhenomena.ts` bestimmt die Sicht aus der Feuchte und dem Niederschlag, die die App für die Stunde zeigt:

    log10 V[m] = 4,70 − 0,43·u⁶ − 1,53·u³⁰ − 1,01·√P·s
    V ≤ 11,6 km · R^−0,63

u = relative Feuchte/100, P = Niederschlag in mm/h, s = Schneeanteil (Neuschnee in cm / 0,7 / P), R = Regenanteil in mm/h. Die Regengrenze folgt Atlas (1953).

- Nebel des Anbieters (Sicht unter 1 km oder Code 45/48) gilt nur bei trockener Stunde und einer berechneten Sicht unter 4 km.
- Ab 900 m Ortshöhe gilt Nebel des Anbieters immer, auch bei Schnee.
- Fehlt Feuchte oder Menge, bleibt der Anbieterwert. Fehlt auch dieser, bleibt die Angabe leer.
- Eine Messung korrigiert im Verhältnis (logarithmisch) statt mit einer Differenz.
- Messwerte stehen weiter als Zahl. Vorhersagen stehen als Klasse: unter 1, 1–4, 4–10, 10–20, über 20 km.

## Prüfung

195 DWD-Stationen unter 900 m, 45 Tage zwischen 05.01. und 23.12.2026, GFS 00 UTC, Vorlauf 6 bis 21 h, 87.818 Paare. Zwei Hälften nach Tagen, angepasst jeweils auf der anderen Hälfte. Die veröffentlichten Beiwerte sind auf allen Tagen angepasst.

| | GFS-Sicht | neu, Modellfeuchte | neu, gemessene Feuchte |
|---|---|---|---|
| mittlerer Fehler, log10 | 0,387 | 0,262 | 0,178 |
| Klasse genau getroffen | 72,1 % | 71,1 % | 77,2 % |
| zwei oder mehr Klassen daneben | 13,1 % | 11,7 % | 6,5 % |
| CSI unter 1 km | 0,162 | 0,127 | 0,291 |
| Fehlalarme unter 1 km | 76 % | 71 % | 41 % |

- Änderung des Fehlers −0,157 bis −0,089 (95 %, Tage neu gezogen).
- Mit dem Anbieternebel in fast gesättigter Luft steigt der CSI unter 1 km auf 0,157. Der Fehler beträgt dann 0,263, 11,9 % liegen zwei oder mehr Klassen daneben.

## Bergorte

Sieben DWD-Stationen zwischen 900 und 1.500 m, 3.733 Paare, dieselben Tage. Hier liegt jeder fünfte bis siebte Termin unter 1 km, meist im Wolkennebel, und das GFS trifft Nebel deutlich besser als im Flachland (Fehlalarme 27 statt 76 %).

| | GFS-Sicht | Formel mit Nebelregel des Flachlands | Formel, Anbieternebel gilt immer |
|---|---|---|---|
| mittlerer Fehler, log10 | 0,534 | 0,464 | 0,450 |
| CSI unter 1 km | 0,345 | 0,217 | 0,346 |

Der Gewinn beim CSI liegt zwischen 0,075 und 0,179 (95 %, Tage neu gezogen). Die Grenze von 900 m entspricht dem oberen Ende der Anpassung. Zwischen 700 und 900 m sind 57 % der GFS-Nebelstunden Fehlalarme, dort bleibt die Flachlandregel.

Der Bergbereich behält deshalb die Anbietersicht samt eigener Wolkenprüfung; die Formel allein wäre dort bei Nebel schlechter.

## Grenzen

- **Nebel wird nicht besser vorhergesagt.** CSI 0,157 gegenüber 0,162 ist kein Gewinn. Besser werden Größenordnung, Schnee, Regen und klare Luft.
- Die genaue Klasse wird etwa gleich oft getroffen wie zuvor.
- Geprüft ist die Formel mit GFS-Eingaben. Die App rechnet mit eigener Feuchte und eigenem Niederschlag; deren Ergebnis ist nicht verifiziert. Die Grenzen dürften zwischen Spalte 2 und 3 liegen.
- Trockener Dunst, Staub und Rauch sind nicht enthalten. Orte über 1.500 m sind nicht geprüft.
- Der Schneebeiwert ist unsicher (545 Fälle; −0,63 und −1,07 in den Hälften eines früheren Laufs).
