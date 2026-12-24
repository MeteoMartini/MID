# Sommer- und Winter-Wetterübersicht der ICON-Modelle (#724)

Vorbild sind „Overview“ und „Winter Overview“ von wxcharts.com. Übernommen ist der Inhalt, nicht die Gestaltung.

| Ebene | Sommer | Winter & Berge | DWD-Quelle |
|---|---|---|---|
| Boden | Temperatur 2 m | Schneehöhe, schneefrei grau | T_2M, H_SNOW |
| Wolken | ja | – | CLCT |
| Niederschlag nach Phase und Stärke | ja | ja | TOT_PREC, SNOW_GSP, SNOW_CON, bei D2 GRAU_GSP |
| Gefrierend, Gewitter | ja | ja | WW zum Termin |
| Isobaren, Hoch- und Tiefzentren | ja | ja | PMSL |
| Schichtdicke 500–1000 hPa, alle 6 dam | – | ja | FI 500 und FI 1000 |
| Böen-Linien ab 50 km/h | zuschaltbar | – | VMAX_10M |

- **Phase:** nicht aus der Temperatur geschätzt. Der gefrorene Anteil ist Schnee plus Graupel desselben Zeitraums, geteilt durch die Gesamtmenge. Unter 10 % gilt der Niederschlag als Regen, über 90 % als Schnee, dazwischen als Mischform (Darstellungsgrenze von MID). Teile, die größer sind als das Ganze, verwerfen den Termin.
- **Gefrierender Regen und Gewitter:** Wettercode des Modells zum Termin, die Menge gilt dagegen für den Zeitraum davor. Eiskörner gibt ICON nicht gesondert aus; sie fehlen im Unterschied zum Vorbild.
- **Zeitraum:** mittlere Rate der letzten Stunde, bei ICON-EU nach +78 h und ICON Global in den dreistündigen Terminen die der letzten drei Stunden. Die Legende nennt ihn.
- **Eine Datei je Termin:** alle Ebenen aus einem Lauf, Termin und Raster, `overviewFrames` im Synoptik-Index, Schema `mid.icon.overview.v1`. Bei Speichermangel entfallen ferne Termine zuerst. ICON-D2 nutzt wie das Wolken-/Wetterfeld jeden zweiten Rasterpunkt (4,4 km).
- **Bild und Wert:** Das Bild interpoliert zwischen Rasterpunkten nur zur Anzeige. In der Zellmitte steht der Originalwert, einzelne Höchstwerte bleiben also sichtbar. Antippen, Ortstabelle und Export nennen Originalwerte. Fehlende Punkte bleiben leer.
- **Ersetzt:** die Hilfsfelder 2-m-Temperatur (ICON-EU, Global) und Stundenniederschlag (ICON-EU) aus `surface`. Die ältere Feldpaar-Karte bleibt für ICON-D2-RUC und für ältere Kataloge.
- **Downloads:** Alle ICON-Karten nutzen je Thread eine offene Verbindung.

Keine Glätteprognose, keine Gewitterwahrscheinlichkeit, keine amtliche Warnung.
