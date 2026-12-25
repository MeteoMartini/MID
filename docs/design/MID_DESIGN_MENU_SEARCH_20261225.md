# Menü „Mehr“, App-Installation, Ortssuche und „Meine Orte“

Stand 25.12.2026, Basis v0.9.85.677 (gestapelt auf #1380).

- `src/design-recoding/Overlays.module.css` besitzt Menü, Installationsfenster und Suchergebnisse. Die alten Familien entfallen aus den globalen Stylesheets.
- Menübeschreibungen: 12 statt 7,5 px. Eine Zeile besteht einheitlich aus Symbol, Titel und Hinweis.
- Suche: Kennzeichen (Standard, Ski, Wasser) stehen als Text im Fluss und werden nicht mehr abgeschnitten; der Fokusrahmen umschließt das ganze Feld; der Ort endet nicht mehr mit einem losen Trennpunkt.
- Das Installationsfenster nutzt das gemeinsame Vollbild-Portal: Es liegt über der Navigationsleiste und hält den Tastaturfokus.
- „Meine Orte“ hat nur noch einen Rahmen; Felder und Texte kleben nicht mehr am Kartenrand.
- Unverändert: Suchlogik, Ortsdaten, Modulreihenfolge, Navigationsziele.
