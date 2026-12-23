# UTCI: eine gemeinsame Zulassung (23.12.2026)

Owner: #1045, Befund 7339229883. Entwicklungsbasis: Merge von #1316, `91bb05271ea226bce25fc34d7fd4c2173c4211dc`.

## Befund
- „Aktuell“, 90 Minuten und Stundenaufbereitung prüften den Gültigkeitsbereich bereits selbst. Prognosefusion und Bergwetter nicht.
- Bergwetter: Fehlende Werte wurden zu 0. Bei −10 °C und 15 kt auf 2500 m ergab fehlender Wind −9,6 statt −35,0 °C.
- Fusion: Von der Stundenaufbereitung abgelehnte Sturmstunden erhielten wieder einen Wert mit Kennzeichen `utci`; nach einer Zustandsänderung blieb ein alter UTCI stehen.

## Regel
- `utciFromOutdoorState` lässt nur echte Zahlen im Gültigkeitsbereich zu: Temperatur ±50 °C, Wind bis 17 m/s, Strahlungs- minus Lufttemperatur −30 bis +70 K, Dampfdruck bis 5 kPa. Sonst gibt es keinen Wert.
- Fusion: Ein nicht mehr passender UTCI entfällt. Ein Anbieterwert bleibt als solcher gekennzeichnet. Lufttemperatur ersetzt keinen fehlenden gefühlten Wert.
- Bergwetter: Fehlende Eingaben ergeben „–“. Der anders definierte Anbieterwert erscheint nicht mehr in der Spalte „UTCI“. Nachts ist kein UV-Index nötig.

## Windgrenze
- Das ECMWF nennt 0,5 bis 17 m/s und empfiehlt, Werte außerhalb als fehlend zu behalten (<https://confluence.ecmwf.int/spaces/CKB/pages/650383669/UTCI+Timeseries+User+Guide>). Das Supplement der Originalarbeit nennt für das Polynom bis 30,3 m/s (Bröde u. a. 2012, ESM 3).
- MID bleibt bei 17 m/s: Darüber schwankt das Polynom unplausibel. Bei −10 °C und 80 % Feuchte ergibt es −54,0 °C für 17 m/s, −57,1 °C für 20 m/s und −48,6 °C für 25 m/s.
- Ausnahme Bergwetter: Stärkerer Wind wird wie bisher mit 17 m/s gerechnet. Ohne Wert würde eine einzige Sturmstunde die Höhenzonen-Bewertung des Tages ungültig machen. Die Anzeige weist diese Begrenzung noch nicht aus.

## Grenzen
- Koeffizienten, Strahlungsschätzung und Belastungsstufen sind unverändert. Kein Vergleich mit unabhängigen Messungen.
- Wie oft die Fälle live auftreten, ist nicht gemessen.
- Die eigenen Prüfungen der übrigen Verbraucher sind jetzt teilweise doppelt und können später entfallen.
