# Stationsniederschlag: eine Zeitbasis, keine Modellmenge (23.12.2026)

Owner: #1045. Basis: v0.9.85.660, `ea935bea9c58f38ef71cbfcea525c4e9d21614a8`.

## Befund
- Die Hyperlokalanalyse zog `current.precipitation` von Stationswerten ab, die auf 60 Minuten normiert sind. Open-Meteo weist für `current` `interval: 900` aus: Die Menge ist die Summe der letzten 15 Minuten (<https://open-meteo.com/en/docs>, Live-Antwort ICON-D2 vom 23.12.2026, 13:15 UTC).
- Dadurch blieb ein Teil des Ergebnisses auf einem viermal zu kleinen Modellwert stehen. Bei gleichmäßigem Regen, über den sich Station und Modell einig sind, gab eine amtliche Station in rund 4 km Entfernung nur etwa 56 % der Menge weiter (4 mm/h → 2,23 mm).
- Umgekehrt gelangte Modellregen als lokale Messung in den Prognoseanker: Station 0 mm, Modell nur am Ziel nass → 1,25 mm.
- Das Stationsmittel verrechnete 10-Minuten- und Stundensummen ohne Umrechnung: 1 mm/10 min und 6 mm/h ergaben 3,5 statt 6 mm/h.

## Regel
- Der Niederschlag der Hyperlokalanalyse stammt nur aus Messungen amtlicher und professioneller Stationen. Gewichtung, Ausreißerschranke und Grenzen sind unverändert; fehlt eine solche Messung, gilt wie bisher das Stationsmittel.
- Jede Menge wird vor dem Mitteln mit ihrem eigenen Messintervall auf 60 Minuten umgerechnet. Das Ergebnis ist ein Stundenäquivalent, keine gemessene Stundensumme.
- Der Modellhintergrund fragt keine Menge mehr ab. Zwischengespeicherte Hintergründe mit Menge werden verworfen und einmal neu geladen.
- Gemessene 0 bleibt 0, ein fehlender Wert bleibt fehlend. Radar behält im Nowcast den Vorrang.

## Grenzen
- Dies korrigiert Einheiten und Herkunft. Eine Verbesserung der Prognosegüte ist nicht nachgewiesen; ein Vergleich mit unabhängigen Stationen steht aus.
- 10-Minuten-Werte werden weiterhin auf eine Stunde hochgerechnet. Bei kurzen Schauern überschätzt das die spätere Stundensumme.
- Die Schranke von 60 mm/h ist geprüft und ersetzt, siehe „Starkregen“.

## Starkregen (Nachtrag auf Stable .662)
**Befund.** Die Schranke galt für den hochgerechneten Stundenwert. Sie verwarf damit schon 10,4 mm in 10 Minuten. Diese Menge fällt am Beispielort (KOSTRA-DWD-2010R, Rasterfeld 61/84) statistisch alle zwei Jahre; 100-jährlich sind 23,7 mm/10 min (142 mm/h). Maß die nähere von zwei Stationen 23,7 mm/10 min und die fernere 0, lautete das Ergebnis 0,0 mm/h. Umgekehrt ließ der Rückfallweg einen Fehlwert von 990 mm als 5940 mm/h durch.

**Regel.** Eine gemeinsame Grobfehlergrenze von 400 mm/h, wie beim Radar, gilt für jede Umrechnung von Stationsmengen. Darüber gilt der Wert als fehlend; er wird nicht gekappt. WMO-Nr. 8 nennt für Messgeräte einen Bereich bis 2000 mm/h, die Grenze ist also eine Plausibilitätsregel von MID und kein Messlimit.

**Beleg für die Grenze.** DWD-10-Minuten-Werte aller 1.385 Stationen, 21.06.2025–22.12.2026 (rund 108 Mio. Werte): 1.330 gültige Messungen ab 10 mm/10 min an 787 Stationen, Höchstwert 29,48 mm. Darüber gibt es nur drei Werte, alle 99,90 mm und damit Fehlwerte. Die Grenze (66,7 mm/10 min) trennt beide Gruppen.

## Nächste Station wird nicht überstimmt
**Regel.** Die Station mit dem höchsten Gewicht bleibt immer im Mittel, wenn sie höchstens 5 km entfernt ist, ob nass oder trocken. Bisher konnten zwei fernere trockene Stationen einen gemessenen Schauer auf 0 setzen. Alle anderen Stationen durchlaufen weiter den Medianfilter.

**Verifikation.** Jede Station wurde weggelassen und aus bis zu zehn Nachbarn geschätzt, mit den Gewichten des App-Codes (Alter 10 min; 3.000 Vergleichsfälle, Abweichung unter 0,0001 mm/h). Gezählt sind Zeitpunkte, an denen Ziel oder Nachbar Regen maß. Vorab festgelegt: CSI bei 0,6, 6 und 30 mm/h nicht schlechter, MAE höchstens +1 %. Der Abstand wurde nur am Sommer 2025 aus 3/5/8/12/16 km gewählt (8 km: MAE +1,01 %, abgelehnt).

| Unabhängiger Test, alle Stationen | Fälle | MAE mm/h | CSI 0,6 | CSI 6 | CSI 30 | CSI 60 |
|---|---|---|---|---|---|---|
| Mai–Sep 2026, nur Grenze | 3.569.818 | 0,5649 | 0,424 | 0,108 | 0,016 | 0,002 |
| Mai–Sep 2026, mit 5-km-Regel | 3.569.818 | 0,5643 | 0,428 | 0,125 | 0,034 | 0,012 |
| Nov 2025–Apr 2026, nur Grenze | 6.000.402 | 0,2456 | 0,481 | 0,100 | – | – |
| Nov 2025–Apr 2026, mit 5-km-Regel | 6.000.402 | 0,2455 | 0,481 | 0,109 | – | – |

Tagesblock-Bootstrap Sommer 2026 (153 Tage, 95 %): CSI 6 mm/h +0,014 bis +0,019; CSI 30 mm/h +0,013 bis +0,023; MAE −0,22 bis +0,00 %. Im Winter gab es nur 45 Fälle ab 30 mm/h, dort ist keine Aussage möglich.

**Grenzen.** Geprüft ist die räumliche Schätzung der aktuellen Regenrate in Deutschland, nicht die Vorhersage. Kurze Schauer bleiben schwer erfassbar: Ab 30 mm/h am Ziel zeigt die Schätzung in 44 % der Fälle weiter praktisch keinen Regen (vorher 47 %). Radar behält Vorrang. Die Werte 2026 haben die abschließende DWD-Prüfung noch nicht durchlaufen.

Datenbasis: Deutscher Wetterdienst, `climate/10_minutes/precipitation/recent`, Abruf 23.12.2026.
