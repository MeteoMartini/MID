# RADOLAN am Standort: Lage, Stundensumme, RS (01.01.2027)

## Ursache
DWD legt die Ortsangaben (`where`) der RADOLAN-HDF5-Dateien als dichte Attribute ab. `jsfive` 0.4.2 liest diese Ablage nicht und liefert ein leeres Verzeichnis. Die App nahm dann still das frühere Kugelraster an. Das heutige Raster DE1200 nutzt WGS84. Folge: Messpunkt 14 Zeilen (14 km) zu weit nördlich. Bei RS waren die Angaben lesbar, aber die Abplattung wurde ignoriert; jeder Ort galt als nicht abgedeckt.

## Lösung
Projektion aus der Datei, notfalls aus dem unkomprimierten Text `+proj=…`. Ursprung aus Eckkoordinaten, sonst nur für das exakt erkannte Raster DE1200 (erste Zellmitte bei 0/0). Alles andere wird abgelehnt. Gerechnet wird mit dem gemeinsamen `radarProjection.ts`.

## Unabhängige Prüfung an DWD-Regenmessern (10-Minuten-Werte)
| Produkt | Stationen | Lage | r | mittlerer Betragsfehler |
|---|---|---|---|---|
| RW, 1 h bis 01.01.2027 00:40 UTC | 1263 | alt | 0,566 | 0,10 mm |
| | | neu | 0,936 | 0,04 mm |
| SF, 24 h bis 31.12.2026 23:50 UTC | 1257 | alt | 0,731 | 2,22 mm |
| | | neu | 0,917 | 1,25 mm |

Grenzen: je ein Zeitpunkt, Winterlage. RADOLAN ist an einem Teil dieser Stationen geeicht, die Güte „neu“ ist daher keine unabhängige Produktgüte. Der Vergleich belegt die Lage.

## Stundensumme
Ohne frisches RW addierte die App 13 statt 12 Fünfminutenwerte von RY. Jetzt zählen genau zwölf, bei Lücken gibt es keine Menge.

## RS entfernt
RS ist die Stundensumme der RV-Felder: Quotient Median, P5 und P95 = 1,0 (Lauf 01.01.2027 00:30 UTC, +60 und +120 min, je rund 152.000 Zellen). Es ist also kein unabhängiger Anker. Die App hätte mit RS die Mengenspanne auf ±8 % verengt. Gegen RADOLAN YW lagen nur 9 % (erste Stunde) und 5 % (zweite Stunde) der Zellen mit mindestens 0,3 mm in dieser Spanne (11 Läufe, 30.–31.12.2026, 2,6 Mio. Werte, räumlich stark abhängig). Der Zweig wirkte nie; seine beiden Rasterabrufe je Ort entfallen. Die Worker-Routen `rs-meta` und `rs-file` bleiben vorerst bestehen.

## Offen
Auch ±16 % sind zu eng: 19 % beziehungsweise 11 % der Fälle. P25/P50/P75 von Beobachtung zu Vorhersage: 0,56/0,98/1,51 in der ersten, 0,12/0,62/1,35 in der zweiten Stunde. Eine neue Spanne braucht weitere Lagen, besonders Sommerkonvektion.
