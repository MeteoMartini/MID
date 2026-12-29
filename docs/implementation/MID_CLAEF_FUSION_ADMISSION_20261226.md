# C-LAEF AlpeAdria: Aufnahme in die regionale Fusion (26.12.2026)

Bezug: Issue #509. Quelle: GeoSphere Austria, CC BY 4.0, Kontrolllauf `nwp-v2-1h-1km`; MID ruft ihn über Open-Meteo (`geosphere_claef_austria`) ab.

## Vergleich mit unabhängigen Messungen

Referenz: 285 TAWES-Stationen in Österreich, 25.12. 19 UTC bis 26.12. 15 UTC. Läufe 25.12. 18 UTC, 26.12. 00 und 06 UTC. Alle Modelle aus den Originalquellen (GeoSphere-API, DWD Open Data, MeteoSchweiz OGD), nächster Gitterpunkt, stündlich, dieselben Stunden und Stationen, ohne Höhenkorrektur. Zahlen: mittlerer absoluter Fehler.

| Größe | Fälle | C-LAEF | ICON-CH1 | ICON-D2 | Konsens ohne C-LAEF | Konsens mit C-LAEF |
|---|---|---|---|---|---|---|
| Temperatur, alle | 12.444 | 1,64 K | 1,36 K | 1,32 K | 1,27 K | 1,28 K |
| Temperatur, Stationen über 1500 m | 1.071 | 1,62 K | 1,22 K | 1,85 K | 1,72 K | 1,43 K |
| Böen, alle | 12.116 | 1,73 m/s | 1,65 m/s | 1,63 m/s | 1,56 m/s | 1,44 m/s |
| Böen, Stationen über 1500 m | 1.079 | 3,50 m/s | 2,87 m/s | 2,98 m/s | 2,80 m/s | 2,71 m/s |
| Stundenniederschlag | 11.833 | 0,09 mm | 0,07 mm | 0,07 mm | – | – |

Konsens: MID-Formel (68 % gewichteter Median, 32 % gewichtetes Mittel) mit den Gewichten ICON-D2 1,77, ICON-CH1 1,62, C-LAEF 1,34; nur diese drei Quellen. Korrelation der Temperaturfehler C-LAEF/ICON-CH1 0,68 und C-LAEF/ICON-D2 0,60, der Böenfehler 0,58 und 0,49 (ICON-CH1/ICON-D2: 0,69 und 0,64).

## Folgerung

C-LAEF ist allein nicht besser als die ICON-Modelle, ergänzt den Konsens aber als weitgehend eigenständige Stimme. Deshalb Aufnahme mit gedämpftem Gewicht (Stufe 2). An Bergstationen unterschätzt C-LAEF Böen im Mittel um 2,7 m/s; es ersetzt dort keine andere Quelle.

## Geklärt

- `tp`, `sf`, `rain`, `sund` und `10fg` gelten laut Anbieter jeweils für das letzte Vorhersageintervall (1 h), keine Differenzbildung.
- Bereitstellung bei Open-Meteo: Lauf 26.12. 09 UTC war um 13:34 UTC verfügbar (rund 4,6 h, Einzelwert).

## Offen

- Nur eine Wetterlage (rund 21 h, Winter, wenig Niederschlag). Verifikation über mehrere Wetterlagen, besonders Konvektion, Föhn und Starkniederschlag, steht aus; ebenso Tag 2.
- Die Referenz liegt nur in Österreich. Güte in Südtirol, der Schweiz, Bayern und Slowenien: n/a.
- Die Werte stammen aus der GeoSphere-API; die Open-Meteo-Aufbereitung (Höhenkorrektur, Tageswerte) wurde wegen erschöpftem Tageskontingent nicht gegengeprüft.
- Bergwetter, Niederschlagsart, Schneefallgrenze und Quantile (P10/P50/P90) nutzen C-LAEF weiterhin nicht.
