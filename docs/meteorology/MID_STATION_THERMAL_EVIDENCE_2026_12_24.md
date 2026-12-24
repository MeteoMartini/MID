# Stationswerte wirken nach ihrer Evidenz (Temperatur, Feuchte, Taupunkt)

Stand 24.12.2026, Issue #1045, Basis Stable v0.9.85.665.

## Befund
Die Restfeldanalyse übernahm im Median nur 5 % der gemessenen Modellabweichung (10–90 %: 1–21 %). Ursache: Die Evidenzskala (0,78 bzw. 0,88) passt nicht zu den Stationsgewichten, die meist nur wenige Hundertstel betragen. Zusätzlich verglich der direkte Messkonsens Werte verschiedener Höhen ohne Umrechnung.

## Änderung
- Skala 0,03 für Temperatur, Feuchte und Taupunkt. Kein Mindestanteil: Die Wirkung geht mit Alter, Entfernung und fehlender Vergleichbarkeit weiter gegen null (Vertrag Abschnitt 3).
- Stabile Nacht: bisherige Skala 0,78 für die Temperatur.
- Mehr als 400 m Höhenunterschied: keine Übertragung von Temperatur und Feuchte. Der Taupunkt bleibt ausgenommen, weil er dort an der Einstellhälfte ohne Ausschluss besser war.
- Direkter Messkonsens auf Zielhöhe umgerechnet (6,5 K/km).

## Verifikation
Leave-one-out an 472 DWD-Stationen mit dem App-Code: Jede Station wird weggelassen und aus bis zu zehn Nachbarn unter 60 km geschätzt (Messalter 10 min). Hintergrund 1: ICON-EU, 10.02.–03.12.2026, 367.313 Fälle; Skala und Höhenregel nur an der ersten Hälfte gewählt. Hintergrund 2: ECMWF-Kontrolllauf 0,25°, 22.06.2025–Dez. 2026, 255.061 Fälle, nicht zum Einstellen genutzt. Kriterium vorab: Fehler gesichert niedriger, in keiner Klasse gesichert höher.

| MAE | ICON-EU 2. Hälfte: Modell / bisher / neu | ECMWF: Modell / bisher / neu |
|---|---|---|
| Temperatur K, alle | 1,042 / 0,979 / **0,887** (−9 %) | 1,154 / 1,039 / **0,899** (−13 %) |
| Tag | 0,941 / 0,881 / 0,756 | 1,042 / 0,938 / 0,758 |
| Nacht | 1,149 / 1,081 / 1,025 | 1,274 / 1,148 / 1,051 |
| stabile Nacht | 1,410 / 1,372 / 1,390 (n. s.) | 1,517 / 1,421 / 1,397 |
| Frost | 1,135 / 1,045 / 0,884 | 1,288 / 1,126 / 0,916 |
| Hitze ab 30 °C | 0,866 / 0,834 / 0,712 | 1,398 / 1,209 / 0,940 |
| Ziel über 1000 m | 1,655 / 1,676 / 1,250 | 2,428 / 2,043 / 1,618 |
| Gipfel ohne vergleichbare Station | 1,584 / 2,128 / 1,584 | 2,057 / 2,227 / 2,057 |
| Taupunkt K | 0,875 / 0,783 / **0,659** (−16 %) | 0,976 / 0,859 / **0,665** (−23 %) |
| Feuchte % | 5,705 / 5,272 / **4,540** (−14 %) | 6,542 / 5,927 / **4,696** (−21 %) |

Tagesblock-Bootstrap, 95 %, Temperatur alle: −0,104 bis −0,078 K (ICON-EU), −0,150 bis −0,132 K (ECMWF).

**Nächste Stunden** (ICON-EU-Vorhersage, unveränderte App-Rückführung `hyperlocalTemperatureTrendValues`, zweite Hälfte, 91.572 Verläufe): Fehleränderung +1 h −0,063 K, +2 h −0,035 K, +3 h −0,020 K, +4 h −0,010 K (alle gesichert), ab +5 h neutral. In stabilen Nächten ist bis +5 h kein gesicherter Unterschied messbar, bei +6 h +0,005 K.

## Grenzen
- Kriterium nicht ganz erfüllt: Feuchte an Gipfeln ohne vergleichbare Station (4 Stationen) ist mit ECMWF 0,2 Prozentpunkte schlechter (10,50 → 10,70), mit ICON-EU nicht gesichert. Nicht nachgestellt.
- Der Anteil großer Temperaturfehler über 5 K steigt nachts leicht (ICON-EU 0,85 → 1,03 %, ECMWF 1,03 → 1,20 %); tagsüber und bei Frost sinkt er.
- Eine feste Mindeststärke von 60/70 % wäre im Mittel besser gewesen (Temperatur −13 % statt −9 %), widerspricht aber Vertrag Abschnitt 3 und wurde verworfen.
- Die zweite Hälfte und ECMWF waren beim Vergleich mit dieser verworfenen Fassung schon einmal ausgewertet; an ihnen wurde nichts eingestellt.
- Der Betrieb nutzt bevorzugt ICON-D2 als Hintergrund; damit, mit privaten Stationen, außerhalb Deutschlands und mit älteren Messungen ist der Gewinn nicht gemessen.
- Die DWD-Werte sind teils noch nicht abschließend geprüft.

Datenbasis: Deutscher Wetterdienst, `climate/10_minutes/air_temperature/recent`; ICON-EU und ECMWF IFS ENS über dynamical.org (CC BY 4.0). Abruf 23./24.12.2026.
