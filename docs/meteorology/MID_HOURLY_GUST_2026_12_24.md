# DWD-Böen als Stundenmaximum

Stand 24.12.2026, Issue #1045, Basis Stable v0.9.85.665.

## Befund
MID vergleicht gemessene Böen mit Modellböen. Die Modellböe ist das Maximum der vorangegangenen Stunde, ebenso die Böe aus den DWD-SYNOP/POI-Daten. Aus den DWD-10-Minuten-Daten übernahm der Worker dagegen nur die letzte 10-Minuten-Spitze. Eine starke Böe früher in der Stunde fehlte dadurch in Anzeige und Korrektur: In Stunden mit Böen ab 35 kt lag die letzte Spitze in 44 % der Fälle unter 35 kt, im Mittel 5,0 kt unter dem Stundenmaximum.

## Änderung
Der Worker nimmt die höchste Böe der 60 Minuten bis zur neuesten gültigen Meldung. Die Werte stehen in derselben, bereits geladenen Datei; es entsteht kein zusätzlicher Abruf. Der Fehlwert −999 bleibt fehlend, gemessene Windstille bleibt 0. Fehlen einzelne Meldungen, ist der Wert eine Untergrenze (wie bisher).

## Verifikation
Leave-one-out an rund 278 DWD-Stationen, Hintergrund ICON-EU, zweite Datenhälfte (Juli–Dezember 2026), Ziel: gemessenes Stundenmaximum. Nichts eingestellt.

| Fehler der Böe | 10-Minuten-Spitze | Stundenmaximum | Unterschied (95 %) |
|---|---|---|---|
| aktuell, alle (40.736) | 2,698 kt | 2,693 kt | −0,007 bis −0,001 kt |
| +1 h, alle (40.729) | 2,730 kt | 2,729 kt | nicht gesichert |
| +1 h, ab 20 kt (4.907) | 4,240 kt | 4,193 kt (−1,1 %) | −0,060 bis −0,034 kt |
| +1 h, ab 35 kt (321) | 8,386 kt | 8,243 kt (−1,7 %) | −0,231 bis −0,071 kt |

Die erste Hälfte zeigt dasselbe (ab 20 kt −1,0 %, ab 35 kt −2,0 %). Die Prognosewerte setzen die Abklingregel aus #1354 voraus.

## Folge für den Expositionsfaktor der Böen
Seine Bewertung in `MID_STATION_TOOL_REVIEW_2026_12_24.md` (#1350) war wegen des ungeklärten Zeitraums offen. Mit Stundenmaxima gilt der dort dokumentierte Nutzen (ab 20 kt 0,09 kt besser); er bleibt.

## Grenzen
Böen anderer Dienste (z. B. METAR, KNMI, MeteoSchweiz, GeoSphere) sind nicht umgerechnet. Welchen Zeitraum die Open-Meteo-Werte in `current` abdecken, ist dort nicht eindeutig dokumentiert. In der ersten Stunde nach 00 UTC enthält die DWD-Datei noch keine volle Stunde.

Datenbasis: Deutscher Wetterdienst, `climate/10_minutes/extreme_wind`; ICON-EU über dynamical.org (CC BY 4.0).
