# Bergwetter: ein Gestaltungs-Eigentümer, lesbare Schneefallgrenze

Stand 25.12.2026, Basis v0.9.85.684 (#1386, `f37f50967624fb4bd5949f4c55a0ce9e5ea70d38`).

## Ausgangslage
Rund 580 Regeln in fünf globalen Stylesheets und einer nachgeladenen Datei. Auf dem Handy: leere Windkästen in jeder Tageszeile, bis zu drei Rahmen ineinander, ein ungestalteter Whiteout-Hinweis. Das Diagramm der Schneefallgrenze wurde aus 760 px verkleinert; Achsentexte waren bei 390 px Breite rund 3 px groß.

## Entscheidung
- `src/design-recoding/Mountain.module.css` besitzt das gesamte Modul und wird erst mit ihm geladen. `midC18MountainResponsiveFix.css` und alle `.mountain-*`-Regeln des Moduls in den globalen Stylesheets entfallen.
- Tageszeilen richten sich nach der Breite der Liste (Container-Abfrage), nicht nach dem Fenster.
- Wind-, Regen- und Schneeklassen färben nur den Wert. Schwellen bleiben in `mountainDisplay`.
- Die Schneefallgrenze wird in echten Pixeln gezeichnet (`useSignalChartWidth`), Texte sind 12 px. Zeitmarken stehen am Datumswechsel und überlappen nicht.
- Der lange Lesehinweis unter den sieben Tagen ist einklappbar, Wortlaut unverändert.
- Warnstufen nutzen dieselben Farben wie die gemeinsame Warnkarte. Amtliche Warnungen und MID-Hinweise bleiben getrennt.

## Unverändert
Berechnungen, Schwellen, Datenquellen, Einheiten, Zeitbezug, Kennzeichnung fehlender Werte. Der vollständige Quelltextabgleich steht in `scripts/fixtures/mountain-owner-reviewed-delta-20261225.json`.
