# Bewölkung aus Stationsmeldungen

Stand 24.12.2026, Issue #1045, aufbauend auf #1354.

## Befund
MID rechnete auch die Bewölkung als „Modell plus gewichtete Abweichung“ und übernahm davon nur einen kleinen Teil. Bewölkung ist aber meist ganz oder gar nicht vorhanden. Ein verschobener Modellwert passt dann schlechter als das Mittel naher Meldungen.

## Änderung
- `stationCloudField`: gewichtetes Mittel der Meldungen, das mit schwächerer Evidenz (Entfernung, Alter, Repräsentativität) stetig in den Modellwert übergeht. Skala 0,01: bei 10 km gilt fast die Meldung, bei 50 km fast das Modell.
- In der Stundenprognose ist nach einer Korrektur keine Wolkenschicht größer als die Gesamtbewölkung. Sonst bliebe das Wettersymbol trotz gemeldetem klaren Himmel bedeckt.
- CAVOK-Regeln und die Wirkdauer von 90 Minuten bleiben.

## Verifikation
Leave-one-out an 197 DWD-Stationen (stündliche Gesamtbewölkung, Abstand der Nachbarn bis 75 km), App-Code vor und nach der Änderung. Form und Skala nur an der ersten Hälfte von ICON-EU gewählt. Kriterium vorab: Fehler gesichert kleiner, in keiner Klasse gesichert mehr als 0,5 % schlechter.

| Mittlerer Fehler in Prozentpunkten | ICON-EU, 2. Hälfte (37.534) | ECMWF 0,25°, Jun 2025–Dez 2026 (37.568) |
|---|---|---|
| aktuell: Modell / bisher / neu | 19,95 / 19,56 / **15,68** (−20 %) | 18,41 / 18,04 / **14,27** (−21 %) |
| klar (bis 1/8) | 31,51 → 21,66 | 15,80 → 15,88 (n. s.) |
| 3–5/8 | 26,29 → 24,26 | 27,84 → 24,37 |
| bedeckt (ab 7/8) | 12,27 → 10,54 | 16,40 → 11,48 |
| nächste Station über 40 km | 20,08 → 18,55 | 18,98 → 17,48 |
| über 1000 m | 18,37 → 16,54 | 18,54 → 15,38 |
| Klasse gering/mittel/stark richtig | 69,4 → 76,4 % | 73,4 → 79,1 % |
| Prognose +1 h | 19,79 → 18,67 (−6 %) | 18,57 → 17,33 (−7 %) |

95-%-Bereich aktuell: −22,1 bis −17,7 % bzw. −23,6 bis −18,3 % (Tagesblock-Bootstrap).

## Grenzen
- **Kriterium in einer Klasse verfehlt:** klare Stunden bei +1 h mit ECMWF +2,5 % (+1,0 bis +4,0 %). Dieses Modell zeigt im Mittel 6 Punkte zu wenig Wolken und liegt deshalb bei klarem Himmel von selbst gut. Mit ICON-EU ist dieselbe Klasse 8 % besser.
- **Geprüft und verworfen:** Wirkdauer 180 statt 90 Minuten. Mit ECMWF wurden klare Stunden bei +1 und +2 h um 6 und 5 % schlechter.
- Sicht: nicht geprüft, weil kein freies Modellarchiv mit Sichtweite verfügbar war. Unverändert.
- Nicht geprüft: ICON-D2, METAR-Bewölkung und CAVOK, Ausland, Geländegewichtung, Live-Daten. Messalter einheitlich 30 Minuten.
- Automatische Stationen (Ceilometer) erkennen hohe, dünne Wolken schlecht; „klar“ kann Schleierwolken enthalten.

Datenbasis: Deutscher Wetterdienst, `climate/hourly/cloudiness/recent`; ICON-EU und ECMWF IFS ENS über dynamical.org (CC BY 4.0). Abruf 24.12.2026.
