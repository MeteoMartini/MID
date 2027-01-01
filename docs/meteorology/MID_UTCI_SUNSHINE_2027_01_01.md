# Sonnenstrahlung in der gefühlten Temperatur (UTCI), 01.01.2027

## Befund

UTCI braucht die mittlere Strahlungstemperatur (Tmrt): Wie warm wirken Sonne, Himmel und Boden auf einen stehenden Menschen? MID leitete sie aus dem UV-Index ab (2,8 K je Stufe). Unter UV 0,5 galt auch am Tag die nächtliche Abkühlung.

In Mitteleuropa liegt der UV-Index im Winter fast durchgehend unter oder nahe 0,5. Ein sonniger Januarmittag wurde deshalb wie eine klare Nacht gerechnet. Auch im Sommer war die Sonnenwirkung zu klein, weil UV stärker als die Gesamtstrahlung mit der Sonnenhöhe abnimmt.

## Lösung

`estimateTmrt()` in `src/utci.ts` rechnet aus Sonnenhöhe, Bewölkung, Temperatur und Feuchte:

| Größe | Formel |
|---|---|
| Sonnenstrahlung bei klarem Himmel | Haurwitz (1945) |
| Wirkung der Wolken, diffuser Anteil | Kasten und Czeplak (1980) |
| Gegenstrahlung des Himmels | Brutsaert (1975) mit Wolkenanteil, Emissionsgrad mindestens 0,6 |
| Strahlungsbilanz des stehenden Menschen | Di Napoli et al. (2020), Bodenreflexion 0,2 |

Nichts davon ist an die Prüfdaten angepasst. Die Sonnenhöhe kommt aus der vorhandenen Almanachformel. Stunden tragen sie als `solarSine`; `thermalUv` entfällt. UV-Index und Tag-Nacht-Kennung sind für UTCI nicht mehr nötig. Fehlt die Sonnenhöhe, gibt es weiterhin keinen UTCI.

## Prüfung

39 DWD-Stationen mit gemessener Global-, Diffus- und Himmelsstrahlung, 01.07.2025 bis 30.11.2026, 386.392 Stunden. Referenz ist UTCI mit Tmrt aus den gemessenen Strahlungswerten. Temperatur, Feuchte, Wind und Bewölkung sind gemessen.

| | Referenz minus Luft, Tmrt | UTCI-Fehler bisher | UTCI-Fehler neu | Belastungsstufe richtig, bisher → neu |
|---|---|---|---|---|
| Winter, klarer Tag | +23,9 K | 9,1 K | 1,6 K | 25 → 86 % |
| Übergang, klarer Tag | +24,5 K | 6,5 K | 0,9 K | 52 → 94 % |
| Sommer, klarer Tag | +22,4 K | 3,8 K | 1,0 K | 69 → 88 % |
| alle Tagesstunden | +15,5 K | 4,2 K | 1,5 K | 69 → 88 % |
| Nacht | −4,5 K | 0,8 K | 0,7 K | 93 → 94 % |

- Fehler sind mittlere absolute Fehler. Die Änderung am Tag liegt zwischen −2,8 und −2,6 K (95 %, 518 Tage neu gezogen).
- Bisher lag der Tageswert im Mittel 4,2 K zu niedrig, neu 0,3 K.
- Über 1.000 m: 6,0 → 2,2 K.

## Grenzen

- Der bisherige Weg ist mit einem UV-Index aus Sonnenhöhe und Bewölkung nachgerechnet, nicht mit archivierten GFS-Werten. Diese lagen bei tiefer Sonne etwa doppelt so hoch, der alte Fehler im Winter war daher etwas kleiner als hier.
- Die langwellige Ausstrahlung des Bodens ist auch in der Referenz nur mit der Lufttemperatur gerechnet. Warmer Asphalt und Schnee (höhere Reflexion) sind nicht erfasst; über Schnee ist der echte Wert höher.
- Der Wert gilt in der freien Sonne. Im Schatten ist es kühler.
- Dünne hohe Wolken zählen wie dichte. Bei bedecktem Himmel bleibt der Wert im Mittel rund 1 K zu niedrig.
- Geprüft ist die Strahlungsrechnung mit Messwerten, nicht die Vorhersage der App.
