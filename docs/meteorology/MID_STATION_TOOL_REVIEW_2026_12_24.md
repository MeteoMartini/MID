# Prüfstand: Bausteine der Stationsanalyse

Stand 24.12.2026, Issue #1045, aufbauend auf #1348.

## Regel (vor der Messung festgelegt)
Ein Baustein entfällt, wenn der mittlere Fehler ohne ihn auf nicht zum Einstellen genutzten Daten höchstens 0,005 K steigt und in seinem eigenen Einsatzfall höchstens 0,02 K (jeweils obere 95-%-Grenze, Tagesblock-Bootstrap). Für Wind sinngemäß: Er bleibt nur, wenn er den Fehler senkt.

## Ergebnis
| Baustein | Wirkung auf den mittleren Fehler | Urteil |
|---|---|---|
| Nachtgewicht je Station samt Grenze 4,2 K | ohne ihn alle −0,0002 K; stabile Nacht −0,009 K [−0,020; +0,004], 8.263 Fälle | **entfernt** |
| Geländeähnlichkeit als Gewicht für Wind, Böen, Richtung | ohne sie Wind −0,009 kt, ab 12 kt −0,032 kt; Böen −0,003 kt (Stundenmaximum) bzw. −0,009 kt (10 Minuten); Richtung −0,05° | **entfernt** |
| Direkter Temperatur-Messkonsens | wo er greift, 0,05 K (ICON-EU) bis 0,13 K (ECMWF) besser | bleibt |
| Vorsichtige Skala in stabilen Nächten | 0,12 K (ICON-EU) bzw. 0,03 K (ECMWF, n. s.) besser | bleibt |
| Ausreißerfilter | 0,005 K (ICON-EU) bzw. 0,002 K (ECMWF) besser | bleibt |
| Flughafenabschlag 0,72 | insgesamt ohne Nutzen; in stabilen Nächten nahe Flughäfen kein sicherer Nachweis der Entbehrlichkeit | bleibt |
| Geländegewicht für Temperatur | gesamt 0,001 K schlechter; stabile Nacht 0,02 K und über 500 m 0,003 K besser | bleibt |
| Expositionsfaktor Wind | 0,024 kt, ab 12 kt 0,11 kt, über 1000 m 0,19 kt besser | bleibt |
| Expositionsfaktor Böen | gegen Stundenböen 0,013 kt, ab 20 kt 0,09 kt besser; gegen 10-Minuten-Böen 0,019 kt, über 500 m 0,14 kt schlechter | **offen**, bleibt vorerst |
| Stationskorrektur Wind, Richtung, Böen, Druck | gegenüber dem Modell −3 %, −2 %, −1,6 %, −10 %; stärkere Skalen schaden bei Schwachwind oder Sturmböen | bleibt unverändert |

## Methode
Leave-one-out an DWD-Stationen mit dem App-Code, Modellhintergrund ICON-EU (10.02.–03.12.2026, zweite Hälfte als Test) und für die Temperatur zusätzlich ECMWF 0,25° (22.06.2025–Dez. 2026). Temperatur 472 Stationen, 438.678 Testfälle; Wind rund 278 Stationen, 82.035 Testfälle. Geländeprofile aus Copernicus DEM GLO-90. 18 DWD-Stationen an Flughäfen wurden wie Flughafenmeldungen behandelt, ihre Temperatur auf ganze Grad gerundet. Böen als Stundenmaximum und als 10-Minuten-Spitze. Der geänderte Code stimmt mit der Prüfvariante exakt überein.

## Grenzen
- Über 500 m steigt der Temperaturfehler ohne Nachtgewicht um 0,001 K; Böen ab 35 kt: +0,027 kt, nicht gesichert.
- Nicht geprüft: Oberflächen- und Standortklassen aus GIS-Daten, private Stationen, ICON-D2, Ausland, Bewölkung und Sicht.
- Böenzeitraum ungeklärt: Der DWD-Dienst der App liefert 10-Minuten-Spitzen, ICON-Böen sind Maxima über die Ausgabestunde. Beide werden heute ohne Umrechnung verglichen. Vor einem Urteil über den Böenfaktor muss dieser Bezug geklärt werden.

Datenbasis: Deutscher Wetterdienst, `climate/10_minutes` (air_temperature, wind, extreme_wind; recent); ICON-EU und ECMWF IFS ENS über dynamical.org (CC BY 4.0); Copernicus DEM GLO-90. Abruf 23./24.12.2026.
