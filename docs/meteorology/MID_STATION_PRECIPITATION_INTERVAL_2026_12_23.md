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
- Umgerechnete Mengen über 60 mm/h nimmt die Analyse weiterhin nicht an. Ob diese Schranke echte Starkregenspitzen ausschließt, ist gesondert zu prüfen.
