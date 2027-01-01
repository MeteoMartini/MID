# Eigene Netatmo-Station: Messzeit je Modul und saubere Mischung

Basis: Stable 2027.1.1.8. Codeprüfung und Tests, nicht an einer echten Station geprüft.

## Befunde
- Der Zeitstempel war der jüngste aller Module. Eine Stunden alte Außentemperatur galt dadurch als aktuell, sobald die Basis meldete.
- Ohne Außenmodul konnte ein Innenraummodul als Außenwert gelesen werden.
- `Rain` (letzte Einzelmessung) wurde wie eine Stundenmenge gewertet; die Regenrate war dadurch zu klein.
- Beim Überlagern der amtlichen Analyse erbten eigene Werte deren Feldzeiten, Quellen und Intervalle; `windUnit: kt` wurde amtlichem Wind in anderer Einheit übergestülpt.

## Regeln
- Ein Modul zählt nur, wenn es erreichbar ist und seine Messung höchstens 45 Minuten alt ist (Grenze wie in der App-Prüfung). Ohne frisches Feld keine Beobachtung, keine erfundene Zeit.
- Außenwerte nur aus Außenmodulen.
- Niederschlag = `sum_rain_1` mit 60 Minuten; fehlt sie, fehlt der Niederschlag.
- Jedes Feld trägt seine Messzeit. Taupunkt und Windgruppe werden nicht aus zwei Geräten gemischt; ein MSL-bezogener amtlicher Druck wird nicht durch einen ohne Bezug ersetzt.

Quelle: https://dev.netatmo.com/apidocumentation/weather (Cloud-Daten im 10-Minuten-Takt, Wind in km/h).
