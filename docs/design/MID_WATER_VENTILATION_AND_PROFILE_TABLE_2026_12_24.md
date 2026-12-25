# Wasser, Lüftung und Verlaufstabelle

Stand 24.12.2026, Basis v0.9.85.664. Folgepaket zu #1335, darauf gestapelt (Block R8). Fachlogik, Eignungspunkte, Schwellen, Gezeitenberechnung, Datenquellen, Workflows, Budgets und CI-Planer sind unverändert.

## Behobene Fehler

| Fehler | Lösung |
|---|---|
| Die aufgeklappte Verlaufstabelle beim Wasser hatte keine Tabellenregeln mehr (`mountain-matrix-row` ohne Stil, auch in v0.9.85.664); Werte und Uhrzeiten standen ungeordnet untereinander | Echte Tabelle mit Zeilen- und Spaltenköpfen |
| Eignung meldete „Keine konfigurierten Schwellen überschritten“, auch wenn Werte fehlten | Fehlende Größen werden als „Ohne Daten nicht geprüft“ genannt; die Punktzahl bleibt unverändert |
| Fehlende Lufttemperatur, UTCI oder Wahrscheinlichkeit konnten als „NaN“ erscheinen | „–“ |
| „Wassertemperatur“ am Tablet mitten im Wort umbrochen, Zusatztexte in schmalen Spalten | Gemeinsame Wertekarten mit Silbentrennung |

## Aufbau

- `ProfileTable` zeigt Werte über die Zeit. Zeilenköpfe bleiben beim Wischen stehen, der Bereich ist per Tastatur erreichbar. Gezeiten gelten für den ganzen Tag und stehen über alle Spalten.
- Wasser und Lüftung nutzen die Bausteine `Planner`, `Evidence` und `PlannerFields`. Eigene Stile bleiben nur für Strömungspfeil, Pegelkurve und Eignungsbalken (`Water.module.css`).
- Der Sicherheitshinweis „Nicht für Navigation, Rettungs- oder Sicherheitsentscheidungen“ bleibt immer sichtbar; Methodentext steht unter „Daten & Methode“.
- UV-Index und Niederschlagswahrscheinlichkeit stehen in getrennten Karten.

## Abbau

233 CSS-Regeln (26 KB) entfernt.

## Prüfung

Echte App mit Testdaten bei 320, 390 und 1024 px, hell und dunkel, mit aufgeklapptem Verlauf: kein seitlicher Überlauf, keine Schrift unter 11 px, keine Trefferfläche unter 44 px. Die Raumkarten der Lüftung wurden mit vorübergehend eingesetzten Beispieldaten betrachtet, nicht mit echten Sensoren. Echte Geräte, VoiceOver, WidgetKit und native Builds sind nicht geprüft.

Offen in R8: Bergwetter.
