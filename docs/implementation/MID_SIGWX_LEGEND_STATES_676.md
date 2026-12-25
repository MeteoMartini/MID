# SigWx: Legende, Farben und Zustandstexte

Basis: App v0.9.85.676. Betrifft „Wolken und signifikantes Wetter“ (Karte, Punktwert, Ortswerte, SVG/PNG), die Umfeldkarte (gleicher Decoder) und die Kartenplakette.

## Maßgeblich

DWD-Datenbankreferenz ICON, Tabelle zu `WW`: „Significant weather of the last hour“. ICON gibt nur 0–3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95 und (nur 2-km-Modelle) 96 aus. 96 bedeutet „Gewitter mit Hagel **oder** starkes Gewitter“. MID ergänzt 68/69/83/84 (Schneeregen aus DWD-Mengen).

## Befund und Korrektur

| Befund | Korrektur |
| --- | --- |
| 28 Legendeneinträge, davon rund ein Dutzend, die ICON nie liefert (Tornado, Eisnadeln, Staub, Schneetreiben …) | Legende nennt nur mögliche Zustände; zuerst die im angezeigten Feld vorhandenen, dann die weiteren möglichen. Ein unerwarteter Code erscheint, sobald er im Feld steht |
| Mehrere Einträge mit derselben Farbe | Eine Farbe, ein Eintrag |
| 96 hieß „Gewitter mit Hagel“ | „Gewitter · stark oder mit Hagel“ |
| 86 (Schneeschauer mäßig bis stark) trug die Farbe von starkem Schneefall | Farbe von mäßigem Schnee. Gemessen am 24.12.2026 aus den DWD-Mengen: 86 ab 1 mm/h, Median 1,1–1,7; 73 von 1 bis 5; 75 ab 5 mm/h |
| Punktwert „Regen / Niesel“ für Niesel, Regen und Schauer, 77 als „Schnee leicht“ | Genauer Zustand je Code, 77 „Schneegriesel“ mit eigener Farbe |
| Kein Hinweis auf den Zeitbezug | „signifikantes Wetter der letzten Stunde“ in Legende, Export und Übersichtskarte |
| Legende erklärte Wetterzeichen, die keine Karte zeichnet | Zeichen aus Legende und Export entfernt; das danach ungenutzte `src/synopModelPlot.ts` samt Listeneintrag in `MID_BASELINE.json` entfällt (gesichertes Original unter `docs/handoffs/` bleibt) |
| Plakette „Beobachtung · Radar 1 km“, obwohl das Modellfeld mitgezeichnet wurde | „Beobachtung + Modell“; auf breiten Geräten mit Modellname |
| Auf Smartphones „MODELLPROGNOSE“ und „Legende“ abgeschnitten | Status und Beschriftung stehen vollständig; nur ein langer Produktname wird gekürzt |

Die Zuordnung Code → Farbe ist sonst unverändert; es gibt keine räumliche oder zeitliche Glättung. Fehlende Werte bleiben unbekannt und führen nicht zu „kein signifikantes Wetter“.

## Prüfung

`tests/unit/significant-weather-legend.test.ts` bindet DWD-Codeliste, Legende, gezeichnete Farbe und Punkttext aneinander.
