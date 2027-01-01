# Auflösung von Wind und Böen je Prognosetag

Stand: 25.12.2026, Basis v0.9.85.685. Reine Anzeigeänderung; Rohwerte, Warnstufen, Sortierung und Prognose bleiben unverändert.

## Anlass
Nutzerentscheidung: Wind auf 5 kt „genau“ wirkt zu ungenau, weil er gut vorhersagbar ist; bei langem Vorlauf vertretbar. MID rundete bisher ab morgen auf 5 kt.

## Korrektur der früheren Begründung
`MID_VALUE_DISPLAY_2026_12_24.md` schloss aus einem typischen Fehler von 3 bis 5 kt, dass ganze Knoten Genauigkeit vortäuschen. Das vermischt Trefferfehler und Auflösung. Maßgeblich ist, ob Unterschiede unter 5 kt noch etwas über den gemessenen Wind aussagen. Dieser Test fehlte.

## Prüfkriterium
Ganze Einheiten gelten für einen Prognosetag, wenn bei Mittelwind und Böen die Steigung Messung gegen Prognose **innerhalb** einer 5-kt-Stufe mit 95 % Sicherheit über 0,5 liegt (0 = Unterschiede bedeutungslos, 1 = voll wirksam). Zur Einordnung dient, wie oft Prognoseänderungen von 2 bis 5 kt zum Vortag desselben Laufs die richtige Richtung haben. Die Grenze 0,5 wurde nach Sichtung der Daten festgelegt, sie ist eine begründete Setzung, kein Standard.

## Daten
Tageshöchstwerte: Median aus ECMWF-IFS-ENS und NOAA-GEFS gegen stündliche DWD-Messungen, 88 Läufe vom 01.07.2025 bis 05.12.2026, Stationen unter 800 m, je Tag rund 22.100 Fälle. Fehler nach Abzug des Stationsfehlers aus der jeweils anderen Hälfte der Läufe. Unsicherheit durch Ziehen ganzer Läufe.

| Tag | Mittelwind: Fehler (kt) | durch 5-kt-Rundung | Steigung (95 %) | Böen: Fehler (kt) | durch 5-kt-Rundung | Steigung (95 %) |
|---|---|---|---|---|---|---|
| 1 | 1,64 | +24 % | 0,89 (0,87–0,93) | 2,86 | +8,4 % | 0,85 (0,81–0,90) |
| 3 | 1,83 | +20 % | 0,92 (0,88–0,95) | 3,23 | +7,9 % | 0,90 (0,83–0,97) |
| 5 | 2,00 | +17 % | 0,94 (0,89–0,99) | 3,55 | +5,8 % | 0,93 (0,86–1,00) |
| 7 | 2,40 | +13 % | 0,96 (0,87–1,06) | 4,24 | +4,0 % | 0,89 (0,78–1,00) |
| 10 | 2,67 | +10 % | 0,96 (0,84–1,07) | 4,73 | +3,5 % | 0,89 (0,74–1,03) |
| 11 | 3,02 | +8 % | 0,86 (0,72–0,99) | 5,56 | +2,2 % | 0,67 (0,41–0,86) |
| 12 | 3,09 | +7 % | 0,77 (0,62–0,92) | 5,74 | +2,0 % | 0,52 (0,24–0,79) |
| 14 | 2,97 | +9 % | 0,83 (0,71–0,95) | 5,40 | +2,6 % | 0,64 (0,44–0,85) |

- Innerhalb von 5 kt liegen beim Mittelwind 97 % (Tag 1), 90 % (Tag 7) und 87 % (Tag 10), bei Böen 85, 68 und 62 %, ab Tag 11 nur noch 53 bis 56 %.
- Richtung einer Änderung von 2 bis 5 kt: Böen 80 % (Tag 1 auf 2), 71 % (7 auf 8), 68 % (8 auf 9), 63 % (9 auf 10), 58 % (10 auf 11), 50 % (13 auf 14); Mittelwind 90, 72, 73, 64, 60 und 54 %. Rund ein Drittel dieser Änderungen verschwand in der ersten Woche durch die 5-kt-Rundung.
- 1-kt-Rundung kostet höchstens 0,02 kt.
- In den ersten sieben Tagen lag der auf 5 kt gerundete Wert beim Mittelwind in 29 % und bei Böen in 23 % der Fälle in einer anderen Beaufortstufe, bei 10-km/h-Schritten in 50 und 43 %.
- Gegenprobe ohne Stationskorrektur: Steigung bis Tag 10 je 0,73 bis 0,93, Untergrenze mindestens 0,57. Böen ab 25 kt: bis Tag 10 Steigung 0,96 bis 1,78, Untergrenze mindestens 0,53.

Das Kriterium ist bis Tag 10 erfüllt; an Tag 11 fällt die Untergrenze bei Böen auf 0,41. Tag 10 ist ein Grenzfall: Die Richtung stützt die feine Angabe klar nur bis Tag 9.

## Umsetzung
- Bis Tag 10 ganze Einheiten, ab Tag 11 und bei unbekanntem Vorlauf 5 kt, 10 km/h, 2 m/s, 5 mph. Eine Regel für alle Tagesansichten, Spannen und Widget (`WHOLE_WIND_UNIT_DAYS`).
- Windhinweise im Modellvergleich rundeten bisher auf 5 kt auf: 31 kt erschienen als „bis zu 35 kt“, also über der Schwelle für Sturmböen (34 kt). Sie zeigen bis Tag 10 jetzt dieselbe Zahl wie die übrigen Ansichten.

## Grenzen
- Ganze Einheiten sind eine Auflösung, keine Trefferzusage. Einzelne Böen weichen auch morgen im Mittel rund 3 kt ab.
- Geprüft an zwei der in MID genutzten Modellfamilien, am nächsten Gitterpunkt, nicht an der fertigen MID-Prognose. Schauer- und Gewitterböen nicht gesondert. Stationen über 800 m nicht enthalten.
- Fälle eines Laufs sind räumlich abhängig; berücksichtigt durch Ziehen ganzer Läufe.

## Prüfung
`tests/unit/mid-value-display.test.ts`, `scripts/test-ensemble-wind-unit-0951.mjs`, `scripts/qa/forecast-horizon-readability.mjs`
