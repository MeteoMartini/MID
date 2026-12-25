# Streckenbriefing und Meteogramm

Stand 24.12.2026. Folgepaket zu #1340, darauf gestapelt. Keine Schwellen, Diagnoseformeln, Datenautoritäten, Worker, Workflows, Budgets oder CI-Planer geändert.

## Behobene Fehler (auch in v0.9.85.665)

| Fehler | Ursache | Lösung |
|---|---|---|
| „Keine markanten amtlichen Signale“ trotz ausgefallener Quellen | Der Quellenstatus aus dem Worker wurde nicht ausgewertet | `officialCoverage`: Entwarnung nur, wenn alle eingerichteten Quellen an allen Streckenpunkten geantwortet haben. Sonst „keine Entwarnung“ mit den fehlenden Quellen. Fehlender oder unbekannter Status gilt als nicht geprüft |
| Unvollständiges Profil nur erkennbar, wenn keine Gefahr gefunden wurde | Statusanzeige nannte nur die Treffer | Eigener Hinweis auch neben gefundenen Gefahren |
| Meteogramm auf dem Handy unlesbar, darunter Leerfläche | 1120 px breite Diagramme auf rund 260 px verkleinert, Schrift etwa 3 px | Natürliche Breite, waagerecht verschiebbar, Titel und Werteachse bleiben stehen |
| Diagramme mit verschobener Zeitachse | Je Diagramm eigene Ränder | Gemeinsame Ränder und ein gemeinsamer Verschiebebereich |
| Fehlender Niederschlag als Balken mit 0 mm | `value??0` | Kein Balken; der Wert erscheint als „–“ |
| Tropopause im dunklen Design unsichtbar | Feste dunkle Farbe | Textfarbe des Designs |
| „11:00 LT–11:03 LT Uhr“, „0.8 mm/h“ | Doppelte Zeitangabe, englisches Dezimalzeichen | „11:00–11:03 LT“, „0,8 mm/h“ |

## Aufbau

- Streckenbriefing und Meteogramm nutzen `PlannerFields`, `Planner` und `Evidence`. Eigene Regeln stehen nur in `Aviation.module.css`.
- Modell, Streckendichte und Korridor liegen in einem Aufklappbereich, der die aktuelle Auswahl nennt.
- Eine Liste (`Findings`) statt dreier Kopien für Modellgefahren, Vertikalprofil und amtliche Signale.
- Ein Rahmen (`ChartBlock`) für alle Meteogramm-Diagramme. SVG-Farben stehen inline, weil der PNG-Export Klassenstile im SVG nicht übernimmt.

## Prüfung

Typprüfung, Vitest, Regressionen, Build und Build-Budget siehe PR. Darstellung mit simulierten Daten in 390 und 1024 px, hell und dunkel, mit erreichbaren und ausgefallenen amtlichen Quellen; PNG-Export erzeugt und gesichtet. Nicht geprüft: echte Geräte, VoiceOver, native Builds, Streckenabfrage gegen den produktiven Worker.
