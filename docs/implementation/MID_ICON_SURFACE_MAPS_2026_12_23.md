# ICON-EU und ICON Global: Wind, Böen, Bewölkung und Stundenniederschlag (#446)

> Die Zeilen „Winter & Berge“ und „Sommer & Gewitter“ sind durch [die Wetterübersicht](MID_ICON_OVERVIEW_MAPS_2026_12_24.md) abgelöst.

Der DWD bietet diese Karten für ICON-EU und ICON Global nicht als WMS an, die Größen liegen aber als GRIB vor. MID baut daraus eigene Karten.

| Karte | ICON-EU | ICON Global | Quelle |
|---|---|---|---|
| Wind 10 m | neu | WMS wie bisher | U_10M, V_10M |
| Böen 10 m | neu | neu | VMAX_10M, Zeitraum aus der Datei |
| Gesamtbewölkung | neu | neu | CLCT aus den bereits veröffentlichten Wolken-/Wetterfeldern |
| Niederschlag 1 h | WMS wie bisher | neu | Differenz von TOT_PREC zweier Folgestunden |
| Winter & Berge (#724) | neu | neu | Niederschlag 1 h und T_2M desselben Laufs |
| Sommer & Gewitter (#724) | neu | neu | Niederschlag 1 h und VMAX_10M desselben Laufs |

## Schneehöhe und Schneefallgrenze (#724)

| Karte | ICON-D2 | ICON-EU | ICON Global | Quelle |
|---|---|---|---|---|
| Schneehöhe (cm) | neu | neu | neu | H_SNOW |
| Schneefallgrenze (m über NN) | neu | neu | vom DWD nicht angeboten | SNOWLMT |

- **Schneehöhe:** Mittel der Gitterzelle, keine Messung. Unter 1 cm bleibt die Karte ohne Farbe, der Ortswert ist trotzdem ablesbar. Gletscherzellen stehen im Modell auf 40 m; der Wert bleibt erhalten, die Skala „Feldbereich“ richtet sich aber nur nach Werten bis 5 m.
- **Schneefallgrenze:** fehlt im Original in rund 3–7 % (D2) bzw. 33–34 % (EU) der Punkte, überwiegend bei Frost am Boden (Median der 2-m-Temperatur dort −2,5 bis +0,4 °C, Lauf 24.12.2026 00 UTC). Diese Punkte bleiben leer und werden nie zu 0 m. Ortswerte sind auf 10 m gerundet.
- **Nicht enthalten:** Neuschneesumme, Lawinenlage und amtliche Warnungen.

## Gemeinsame Regeln

- **Lauf und Termine:** derselbe Lauf wie die Synoptik des Modells, Termine wie bei „Wolken und signifikantes Wetter“ ab +1 h. Stundensummen gibt es nur, wo die Vorstunde vorliegt.
- **Saisonkarten:** Beide Felder stammen aus demselben Lauf, Termin und Gitter; fehlt ein Wert in einem Feld, bleibt der Punkt in beiden leer. 2-m-Temperatur und (bei ICON-EU) Stundenniederschlag dienen nur diesen Paaren, die Einzelkarten bleiben beim DWD-WMS. Keine Aussage zu Schneehöhe, Niederschlagsphase, Gewitterwahrscheinlichkeit oder amtlichen Warnungen.
- **Raster:** nächste Originalzelle auf 0,125° bzw. 0,25°, ohne Mittelung. Fehlende Zellen bleiben leer, unter 95 % Abdeckung wird der Termin verworfen (ICON-D2 70 %, weil sein Gebiet die Karte nicht ausfüllt; Schneefallgrenze 2 %).
- **Ablage:** `surface` je Modell im bestehenden Synoptik-Index. Ältere App-Versionen übergehen den Eintrag. Bei Speichermangel entfallen diese Karten zuerst, die fernsten Termine vor den nahen.
- **App:** `src/iconSurfaceFields.ts` prüft Index und Feld. Ein schadhafter Eintrag nimmt nur seinen Parameter aus der Auswahl. Der Export zeigt den Deutschlandausschnitt unverzerrt mit richtigem Modellnamen.
- **Ohne Isobaren:** Der Schalter „Zusätzliche Isobaren“ erscheint hier nicht, weil derselbe Katalog kein Druckfeld enthält.
- **Abnahme:** `mid-icon-map-originals-qa.yml` prüft zusätzlich Vollständigkeit, Plausibilität, die Summe der zwölf Stundenwerte gegen das kumulierte DWD-Feld und Mittelwind gegen Böe.
