# Radar-Nowcast und Kurzfristvorhersage

Auftrag des Projekteigentümers vom 02.01.2027: prüfen, was aus dem Radar-Nowcast in die Vorhersage einfließen kann, ohne unruhige Anzeigen, Widersprüche oder mehr Komplexität. Basis: Stable 2027.1.2.3.

## Stand vorher
Menge und Wahrscheinlichkeit aus dem DWD-Radar stecken bereits in Viertelstunden- und Stundenwerten (`finalizeForecastMinute15`, `applyOperationalNowcastHours`): bis 2 h direkt, danach auslaufend. Die Niederschlagsart kam allein aus dem Modell.

## Gemessene Niederschlagsart in der Vorhersage: verworfen
Vergleich mit den Wettermeldungen der DWD-Stationen (POI), 01.01. 11 UTC bis 02.01. 08 UTC, 22 Stunden, Lage mit Regen und Schnee nebeneinander. Modell: ICON-D2, 2–4 h alt, mit der Art-Logik der App. Radar: HymecNG mit dem App-Modul. Gleiche Fälle.

| Vorlauf | Fälle | Modell richtig | Radar richtig | Regen/Schnee vertauscht: Modell / Radar |
|---|---|---|---|---|
| 0 h | 2167 | 77,5 % | 74,5 % | 5,8 / 9,6 % |
| 1 h | 2175 | 77,3 % | 73,0 % | 5,8 / 12,1 % |
| 2 h | 2116 | 77,3 % | 70,9 % | 5,6 / 14,9 % |

Vorteil des Modells nach Stundenblöcken (Bootstrap, 95 %): 0 h +0,9 bis +5,0, 1 h +2,3 bis +6,1, 2 h +3,9 bis +8,7 Prozentpunkte. Über 600 m war das Radar leicht besser (72,5 gegen 70,1 %, n = 334), zu wenig für eine Sonderregel. Die Radarart würde die Vorhersage also verschlechtern und einen weiteren Datenstrom nachladen.

## Änderungen
1. **Nowcast-Diagramm, Band „Art“:** bis zur letzten Messung das Radar, danach die Art der Vorhersage. Bisher wurde die Messung zwei Stunden fortgeschrieben und konnte den Vorhersagekarten widersprechen. Die Messung gilt nur weiter, wo die Vorhersage keine Art kennt. Die Sonderform „Wechsel möglich (Modell)“ entfällt.
2. **Kurzfassung „Kurzfrist“ im Vorhersagebereich:** verrechnete das Radar ein zweites Mal, obwohl die übergebenen Werte es schon enthalten. Sie rechnet jetzt wie das Diagramm darunter.

Die Vorhersage erhält keinen neuen Abruf; der Takt bleibt der DWD-Takt von 5 min.

## Geprüft und verworfen
Regen oder Schnee nach Feuchttemperatur (≤ 0,75 °C) statt Lufttemperatur (≤ 1 °C), wenn nur das Radar Niederschlag liefert: mit gemessenen Werten besser (93,2 gegen 92,3 %, n = 3252), mit Modellwerten wie in der App nicht (84,9 gegen 88,8 %, n = 2382; nur radargestützte Fälle 83,8 gegen 84,2 %, n = 222).

## Grenzen
Eine Wetterlage, ein Tag, nur Deutschland. Gefrierender Regen zu selten für eine Aussage. Automatische Stationen unterscheiden Regen und Schnee nahe 0 °C selbst nicht fehlerfrei. Die DWD-Karte zeigt bis +120 min weiter die fortgeschriebene Messung.
