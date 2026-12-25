# Warnkarten und Hinweise: Mengen richtig wiedergeben

Stand: 25.12.2026, Basis Stable v0.9.85.687 (`a336f234b8c41c9e19ba62fd8c5c0388a5e5ce92`).

| Stelle | bisher | jetzt |
|---|---|---|
| Amtliche Regenwarnung | keine Menge, weil der DWD „l/m²“ schreibt | „40–60 mm · örtlich bis 80 mm“ |
| Amtliche Schneewarnung | Fläche und Staulage vermischt („1–10 cm“) | „1–5 cm · örtlich bis 10 cm“ |
| Spanne „5 bis 10 cm“ | untere Grenze fehlte („10 cm“) | „5–10 cm“ |
| Obergrenze „bis 50 l/m²“ | keine Angabe | „bis 50 mm“ |
| Amtliche Windwarnung „zwischen 38 kn und 47 kn“ | „bis 38 kt · Spitzen 47 kt“ | „38–47 kt“, örtliche Werte als „örtlich bis …“ |
| Örtlich „über 20 cm“ | als Obergrenze gelesen | „örtlich über 20 cm“ |
| Nebel „unter 150 Metern“ | keine Angabe | „Sicht ≤ 150 m“ |
| Bereits gefallene Mengen | würden mitgezählt | ausgenommen |
| MID-Hinweis Nebel | „unter 200 m“ | „unter 150 m“, wie das auslösende DWD-Kriterium |
| MID-Hinweis Hitze/Frost | auf 2 K nach außen gerundet | nächste ganze Einheit |
| Seegang ab 6 m | „sehr grob“ | hoch, sehr hoch, außergewöhnlich schwer (WMO-Tabelle 3700) |

1 l/m² entspricht 1 mm. Der amtliche Warntext bleibt unverändert und vollständig sichtbar; die
Kurzangabe ist nur ein Auszug. Findet sich keine Menge, erscheint keine Zahl.
Grundlage der Tests sind echte DWD-Warntexte vom 25.12.2026 und nachgebildete Formulierungen.

Entfernt wurde ein Regenzweig mit Zuschlag in `hazardAmountBand`, dessen Ergebnis nie angezeigt
wurde. Warnschwellen und Zeitfenster sind unverändert.

Offen: Vereisung wird in Meteogramm, Event- und Flugroutenansicht mit verschiedenen Regeln
abgeleitet. Eine Vereinheitlichung würde Hinweise an einer sicherheitsrelevanten Stelle
verringern und braucht vorher eine unabhängige Verifikation.
