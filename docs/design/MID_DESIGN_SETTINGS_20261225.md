# Einstellungen, Systemstatus und Impressum: ein Gestaltungs-Eigentümer

Stand 25.12.2026, Basis v0.9.85.677 (Kette #1325 bis #1347).

## Ausgangslage
Neun Bereiche nutzten je 4 bis 19 Kombinationen aus Schriftgröße und -stärke, mit Texten ab 8 px. Die Regeln lagen in 13 Stylesheets. Mehrere Knöpfe erschienen im Browserstandard, einzelne Texte klebten aneinander.

## Entscheidung
- `src/design-recoding/Settings.module.css` besitzt Fenster, Navigation, Abschnitte, Schalter, Auswahlkarten, Felder und Listen. Die alten Familien entfallen aus den globalen Stylesheets.
- Jedes Kontrollkästchen ist ein Schalter, jede Auswahl eine Karte. Schrift: .75/.875/1/1.25 rem, Stärken 400/600/650, Ziele mindestens 44 px.
- Die Auswahlliste „Bereich direkt wählen“ (DA19-15) entfällt: Sie wiederholte die neun Reiter. Die Reiterleiste bleibt bei 320 px per Wischen und Tastatur vollständig erreichbar.
- Das Änderungsradar ist ein direkter Schalter statt eines Aufklappers mit einem einzigen Schalter.

## Behobener Fehler
Ein Tipp auf den bereits aktiven Reiter leerte dessen Inhalt dauerhaft („Bereich wird vorbereitet …“).

## Unverändert
Einstellungsschlüssel, Speicherung, Grenzwerte, Push-Regeln, Datenwege und amtliche Warnungen.
