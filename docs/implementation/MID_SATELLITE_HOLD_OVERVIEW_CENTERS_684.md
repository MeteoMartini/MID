# Satellit neben Radar, Winter-/Sommerübersicht, Druckzentren

## Satellitenbild
**Befund (live, 25.12.2026, .683):** Das neueste EUMETSAT-Bild (`mtg_fd:rgb_geocolour`) war 31 Minuten alt, das Radar 1 Minute. Die Umfeldkarte ließ nur 7,5 Minuten Abstand zu, die große Karte 6. „Jetzt“ hatte deshalb kein Satellitenbild. Ab +15 min zeigte die Umfeldkarte das PseudoSat-Bild des Modells, bei geschlossener Bewölkung eine einheitlich helle Fläche.

**Regel (`satelliteFramesAt`, `heldSatelliteFrame` in `src/CompositeTimeline.ts`):** Es gilt das jüngste Bild bis zum gewählten Termin, höchstens 60 Minuten alt. Unter einem Radar-Nowcast bleibt die letzte Beobachtung stehen, mit eigener Uhrzeit und dem Hinweis „letztes verfügbares Bild“. Modelltermine zeigen nie ein Satellitenbild. PseudoSat erscheint im Nowcast der Umfeldkarte nur noch, wenn kein Satellitenbild vorliegt.

Das ändert den bisherigen Zeitvertrag „künftige Termine ohne Satellit“ für Nowcast-Termine. Der Zweck bleibt: Es wird kein künftiges Satellitenbild behauptet.

## Winter- und Sommerübersicht
War ICON-D2-RUC gewählt, erschien ohne Hinweis das ältere Feldpaar (Niederschlag mit Isothermen oder Böen). Sobald ein Modell die vollständige Übersicht liefert (D2, EU, Global), wird nur sie angeboten; eine gespeicherte RUC-Auswahl wechselt zu ICON-D2. Niederschlag, Temperatur und Böen des RUC bleiben als einzelne Karten. Vom Vorbild „Winter Overview“ fehlen nur Eiskörner, die ICON nicht ausgibt.

## Druckzentren
Hoch- (H) und Tiefzentren (T) gehören zu den Isobaren und erscheinen mit ihnen: Bodendruck, Wolken + SigWx, Synoptik-Komposit und jede Karte mit zugeschalteten Isobaren, dazu SVG/PNG. Quelle sind die vorhandenen `centers` der geprüften Druckfelder; Modell, Lauf und Termin müssen übereinstimmen. Es sind MID-Modellzentren, keine amtliche Analyse. Ein Zentrum hat Vorrang vor Ortsnamen, ein stärkeres vor einem schwächeren. Reine WMS-Bilder (Ensemble-Bodendruck) enthalten keine Zentren.
