# Darstellung von Regen-, Schnee- und Windwerten (24.12.2026)

Refs #1045. Reine Anzeigeänderung; keine Aussage über bessere Prognosegüte.

## Prüfkriterien

1. Kein `ca.` vor Regen-, Schnee- und Windwerten; Null, Spur und fehlend bleiben unterscheidbar.
2. Neuschnee nirgends mit Nachkommastelle.
3. Derselbe kommende Tag zeigt in 7-, 14-Tage-Ansicht und Widget denselben Wind.
4. Rohwerte, Schwellen und Warnstufen unverändert.

## Tageswind: Prüfung an Messwerten

Vergleich täglicher Höchstwerte von ECMWF-IFS-ENS (51 Mitglieder) und NOAA-GEFS (31), Familien gleich gewichtet, mit stündlichen DWD-Messungen: 88 Läufe (00 UTC, jeder sechste Tag vom 01.07.2025 bis 05.12.2026), Stationen unter 800 m, je Vorhersagetag rund 22.100 Fälle. Werte in Knoten, P10–P90 ungerundet.

| Tag | Mittelwind: P10–P90 trifft | Böen: P10–P90 trifft | Böen: mittlerer Fehler (Median) | Böen: Fehler nach 5-kt-Rundung |
|---|---|---|---|---|
| 1 | 52 % | 60 % | 3,33 | 3,57 |
| 3 | 62 % | 69 % | 3,60 | 3,81 |
| 5 | 72 % | 79 % | 3,78 | 3,98 |
| 7 | 75 % | 81 % | 4,49 | 4,62 |
| 10 | 78 % | 84 % | 4,95 | 5,13 |
| 14 | 79 % | 84 % | 5,47 | 5,61 |

Folgerungen:

- Eine Spanne als Hauptwert wäre an den Tagen 1–3 irreführend eng. Nach außen auf 5 kt gerundet träfe sie bei Böen 83–92 %, wäre aber im Mittel 12 bis 24 kt breit.
- Der typische Fehler einzelner Tagesböen liegt bei 3 bis 5 kt. Eine Angabe auf 1 kt täuscht Genauigkeit vor; die Rundung auf 5 kt kostet 0,1 bis 0,2 kt, beim Mittelwind rund 0,3 kt.

Grenzen: nächster Gitterpunkt ohne Höhenkorrektur, Modellschritte von 3 bis 6 Stunden gegen stündliche Messung, zwei der in MID genutzten Modellfamilien, nicht die MID-Punktprognose selbst. Einzelne Fälle desselben Laufs sind räumlich abhängig.
