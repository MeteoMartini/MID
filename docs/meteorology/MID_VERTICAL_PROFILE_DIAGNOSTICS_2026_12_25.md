# Vertikalprofil: gemeinsame Diagnosen für Meteogramm und Eventplaner

Stand: 25.12.2026, Basis Stable v0.9.85.690 (`5cd9eadf2fd430540338b88e164ebdad06fba83c`).

| Diagnose | bisher | jetzt |
|---|---|---|
| Richardson-Zahl | Stabilität durch die Temperatur geteilt; in 300 hPa rund 40 % zu groß, Turbulenz dadurch unterschätzt | Teilung durch die potentielle Temperatur |
| Druckflächen unter dem Gelände (Eventplaner) | mitgerechnet, etwa 1000 und 925 hPa an einem Bergort | ausgenommen, wie schon in Meteogramm und Flugroute |
| Gefrierender Regen (Meteogramm) | bei Luft bis +0,5 °C und warmer Schicht, auch wenn das Modell Schnee nennt | nur flüssiger Niederschlag bei höchstens 0 °C; eine feste Phase des Modells bleibt |
| Tropopause (Meteogramm) | erste Schicht ab 300 hPa mit höchstens 2 K/km, sonst kälteste Fläche | WMO-Definition mit 2-km-Kriterium, Suche ab 500 hPa, sonst keine Angabe |

Beide Ansichten nutzen dieselbe Funktion in `src/verticalProfileDiagnostics.ts`. Schwellen der
Turbulenzstufen sind unverändert.

**Grenzen:** MID-Diagnose, kein amtliches Flugwetterprodukt. Trefferquote gegen Pilotenmeldungen
n/a. In den Tropen kann die Tropopause oberhalb der höchsten Fläche (100 hPa) liegen und entfällt
dann.

**Offen:** Labile Schichten zählen unabhängig von der Scherung als starke Turbulenz. Für die
unterste Schicht fehlt der Bodendruck (gerechnet wird mit 1000 hPa). Beides zusammen zu ändern
braucht eine Verifikation. Dasselbe gilt für die drei Vereisungsregeln.
