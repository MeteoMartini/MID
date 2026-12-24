# Abklingen der Stationskorrektur in der Prognose

Stand 24.12.2026, Issue #1045, aufbauend auf #1350.

## Befund
Eine Messung korrigiert auch die nächsten Prognosestunden. Bisher endete diese Wirkung für Taupunkt und Feuchte nach 120, für Wind, Böen und Richtung nach 90 und für Druck nach 180 Minuten, jeweils linear. An DWD-Messungen hält der lokale Modellfehler aber viel länger: Beim Taupunkt sind nach zwei Stunden noch 64 % und nach sechs Stunden 37 % der Korrektur angebracht.

## Änderung
- Eine gemeinsame Abklingfunktion für diese sechs Größen: `exp(−t/240 min)`, stetig auf null nach zwölf Stunden. Sie ersetzt drei Horizonte.
- Der korrigierte Taupunkt liegt nie über der Temperatur (bisher in 0,9 % bzw. 0,5 % der Stunden).
- Unverändert: Temperatur, Bewölkung, Sicht, Niederschlag, Wettercode.

## Verifikation
App-Funktion `applyHyperlocalForecastHours` vor und nach der Änderung, Startkorrektur aus der Leave-one-out-Analyse, Vergleich mit den Messungen der folgenden zwölf Stunden. Die Zeitkonstante wurde nur an der ersten Hälfte der ICON-EU-Daten gewählt. ICON-EU: 10.02.–03.12.2026, zweite Hälfte. ECMWF 0,25°: 22.06.2025–Dez. 2026, dreistündlich, linear auf Stunden interpoliert, nur Temperatur und Feuchtegrößen. Kriterium vorab: mittlerer Fehler über +1 bis +12 h gesichert kleiner, in keiner Klasse oder Stunde gesichert mehr als 0,5 % schlechter.

| Größe | Verläufe | Mittel +1 bis +12 h | Änderung (95 %) | bei +2 h |
|---|---|---|---|---|
| Taupunkt, ICON-EU | 91.199 | 0,899 → 0,867 K | −3,5 % (−3,9; −3,2) | −13 % |
| Taupunkt, ECMWF | 126.992 | 0,993 → 0,956 K | −3,8 % (−4,3; −3,3) | −14 % |
| Feuchte, ICON-EU | 91.267 | 5,81 → 5,66 % | −2,6 % (−3,0; −2,2) | −10 % |
| Feuchte, ECMWF | 127.093 | 6,49 → 6,24 % | −3,8 % (−4,3; −3,4) | −15 % |
| Wind, ICON-EU | 40.911 | 2,230 → 2,217 kt | −0,6 % (−0,7; −0,6) | −1,7 % |
| Böen (10 min), ICON-EU | 40.718 | 3,308 → 3,300 kt | −0,3 % (−0,3; −0,2) | −0,8 % |
| Richtung ab 5 kt, ICON-EU | 22.249 | 22,50 → 22,47° | −0,1 % (−0,2; −0,1) | −0,6 % |
| Druck, ICON-EU | 30.930 | 0,533 → 0,529 hPa | −0,6 % (−0,9; −0,3) | −0,2 % (n. s.) |

Klassen: Start Tag/Nacht, über 500 m, stabile Nacht, Frost, Hitze, starker Wind. Druck bei +1 h: +0,3 %, innerhalb der Grenze.

## Temperatur: geprüft und nicht geändert
Dieselbe Funktion senkt den Temperaturfehler mit ICON-EU um 0,6 % und die künstlichen Trendumkehrungen von 2,5 auf 0,6 %. Mit ECMWF steigt der Fehler bei Hitze aber gesichert um 0,9 %. Das Kriterium ist damit verfehlt; Vertrag Abschnitt 13 bleibt unverändert.

## Grenzen
Stationen in Deutschland; nicht geprüft sind ICON-D2, private Stationen, Ausland, ältere Messungen und die Kombination mit der MID-Modellmischung. Böen: Die Messung ist eine 10-Minuten-Spitze, das Modell liefert Stundenmaxima. Wind, Böen, Richtung und Druck sind nur mit ICON-EU geprüft.

Datenbasis: Deutscher Wetterdienst, `climate/10_minutes`; ICON-EU und ECMWF IFS ENS über dynamical.org (CC BY 4.0). Abruf 23./24.12.2026.
