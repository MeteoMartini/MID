# Niederschlagsart aus ICON-D2-RUC: Prüfung an Beobachtungen

**Ergebnis:** Der RUC-Graupelanteil allein darf die Niederschlagsart der Stundenprognose nicht bestimmen. Die mit 2027.1.1.7 eingeführte Regel ist zurückgenommen.

## Anlass
Niederkassel (50,82° N, 7,04° O, 59 m), 01.01.2027. MID zeigte Regen. Der RUC-Lauf 07 UTC rechnete für 16 und 17 Uhr mit 14 % Graupelanteil bei 2,2 bis 2,4 °C. Der DWD-Wettercode desselben Laufs war 61 (Regen), ebenso der von ICON-D2. Nach der Mischregel der Karten (fester Anteil 10 bis 90 %) wäre das Schneeregen.

## Messung
- Beobachtung: DWD-POI, aktuelles Wetter, 31.12.2026 bis 01.01.2027 08 UTC, Stationen 44,5 bis 57° N und 1° W bis 18° O.
- Modelle: DWD-Originalläufe im nächsten Gitterpunkt, Stundenmenge vor dem Termin ab 0,1 mm. RUC +2 bis +6 h, ICON-D2 +3 bis +12 h, jeweils kürzeste Vorhersagezeit.
- Gemeinsame Stichprobe: 775 Fälle an 221 Stationen (652 Regen, 121 Schnee, 2 Schneeregen).

| fester Anteil | RUC: Regen / Schnee beobachtet | ICON-D2: Regen / Schnee beobachtet |
|---|---|---|
| 10 bis 20 % | 69 / 2 | 8 / 5 |
| 20 bis 30 % | 26 / 3 | 3 / 4 |
| 30 bis 50 % | 12 / 12 | 4 / 6 |
| 50 bis 70 % | 8 / 10 | 1 / 7 |

| Verfahren | Art stimmt überein |
|---|---|
| RUC-Anteil 10 bis 90 % (2027.1.1.7) | 81,9 % |
| RUC, DWD-Wettercode | 92,5 % |
| ICON-D2, DWD-Wettercode | 93,7 % |

Die RUC-Regel meldete 121-mal Schneeregen: 78-mal war Regen, 43-mal Schnee, keinmal Schneeregen beobachtet.

## Gegenprobe ohne reine Automatenmeldungen
Die meisten Stationen melden automatisch. Automaten sind bei Mischniederschlag um 0 °C schwach ([KNMI 2010](https://old.wmo.int/extranet/pages/prog/www/IMOP/publications/IOM-104_TECO-2010/3_2_DeHaij_Netherlands.pdf)), ein Disdrometer stimmte bei der Phase zu rund 91 % mit dem Beobachter überein ([KNMI/DWD 2005](https://cdn.knmi.nl/system/data_center_publications/files/000/068/578/original/teco2005_paper_bloemink.pdf)). Deshalb zweiter Vergleich mit METAR (aviationweather.gov, letzte 26 h, 632 Flugplatzstunden, gleiche Modellwerte). Meldungen ohne `AUTO` gelten als beaufsichtigt (184 Stunden); das belegt keine Augenbeobachtung jeder einzelnen Meldung.

| Verfahren | alle Plätze | ohne AUTO | Schneeregen: Treffer / Fehlalarm / verpasst |
|---|---|---|---|
| RUC-Regel 2027.1.1.7 | 90,2 % | 89,1 % | 9 / 43 / 18 |
| RUC, DWD-Wettercode | 94,3 % | 94,6 % | 0 / 0 / 27 |
| ICON-D2, DWD-Wettercode | 94,5 % | 94,6 % | 0 / 0 / 27 |

Differenz RUC-Regel minus ICON-D2-Code: -4,3 Prozentpunkte (95 %-Bereich -6,6 bis -2,2, Bootstrap nach Plätzen).

Lage wie Niederkassel (RUC-Anteil 10 bis 30 %, 1,5 bis 3 °C): 29 Regen, 6 Schneeregen, 1 Schnee. Der RUC-Anteil zeigt also ein erhöhtes Schneeregenrisiko an, Regen bleibt aber am wahrscheinlichsten. Die Wettercodes beider Modelle erfassen Schneeregen gar nicht.

## Grenzen
Ein Tag, eine Wetterlage, zeitlich nicht unabhängig, nur 27 Schneeregenfälle, davon 6 ohne AUTO. Der bisherige Stand der Fusion (Best Match) wurde nicht selbst verglichen, weil das Abrufkontingent erschöpft war. Die Messung begründet die Rücknahme, aber keine neue Schwelle oder Gewichtung.

## Folge
Die Mischregel der RUC-Karten beruht auf demselben Anteil und dürfte Schneeregen dort zu häufig zeigen. Eine Änderung braucht mehrere Wetterlagen, mehrere Modelle und getrennte Auswertung beaufsichtigter Meldungen.
