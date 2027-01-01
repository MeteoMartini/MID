# Native RUC-Phase in der Stundenprognose

Anlass: Niederkassel (50,82° N, 7,04° O, 59 m), 01.01.2027. MID zeigte Regen, ICON-D2-RUC rechnete mit Graupelanteil.

DWD-Originaldaten, Lauf 07 UTC, Zelle 330315, Stundensummen bis zur genannten Ortszeit:

| Zeit | Regen mm | Graupel mm | Schnee mm | 2 m °C | Regel |
|---|---|---|---|---|---|
| 14 | 0,93 | 0,21 | 0 | 4,0 | Regen |
| 15 | 1,42 | 0,22 | 0 | 3,2 | Regen |
| 16 | 0,83 | 0,13 | 0 | 2,2 | Schneeregen |
| 17 | 0,40 | 0,06 | 0 | 2,4 | Schneeregen |

Ursache: Der RUC-Punktdatensatz enthält stündlich nur die Gesamtmenge. Die Art kam deshalb aus Best Match.

Korrektur: Liegen für eine Stunde alle vier nativen Viertelstunden mit Regen, Schnee und Graupel vor, bestimmen sie die Art. Grenzen wie bei den Karten (`tools/ruc/precipitation_sleet.py`). Die fusionierte Menge bleibt. Fehlt ein Wert, bleibt die Stunde unverändert.

Grenzen: Wirkt bis +6 h ab Modelllauf. Zeigt der RUC weniger als 10 % gefrorenen Anteil, wird die bisherige Art nicht auf Regen geändert. Trefferquote gegen Beobachtungen: n/a. MID-Diagnose, keine amtliche Warnung.
