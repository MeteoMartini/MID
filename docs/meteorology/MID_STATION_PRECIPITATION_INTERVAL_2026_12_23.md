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

**Simulation, kein Prognosenachweis.** Künstliche Regenzellen, 3–5 Stationen in 2–20 km, 1 % Gerätefehler:

| Zellradius | Fälle | MAE alt → neu (mm/h) | Bias bei ≥30 mm/h alt → neu |
|---|---|---|---|
| 3 km | 12.000 | 2,95 → 3,04 | −50,1 → −49,2 |
| 6 km | 12.000 | 8,82 → 8,88 | −39,9 → −33,7 |
| 25 km | 6.000 | 21,07 → 11,84 | −21,3 → −7,4 |

Bei 25 km Radius lieferte die alte Fassung in 3.110 Fällen gar keinen Wert; ihr MAE bezieht sich nur auf die übrigen.

**Bewusst nicht geändert.** Bei drei und mehr Stationen kann der Medianfilter die nächste Station weiter überstimmen (5 mm/10 min nah, zweimal 0 fern → 0). Sie immer zu behalten, senkte in der Simulation den verpassten Regen (3 km: 61,9 → 44,9 %), erhöhte aber Fehlalarme (10,1 → 15,8 %) und MAE. Das braucht echte 10-Minuten-Messungen.
