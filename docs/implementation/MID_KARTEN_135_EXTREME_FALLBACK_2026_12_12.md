# MID-Karten 1.35: lokale Wahrscheinlichkeit und Renderer-Recovery

## Zweck und bestehender Owner

P1-Korrekturpaket zum bestehenden Issue [#422](https://github.com/MeteoMartini/MID/issues/422), auf promovierter Stable v0.9.85.603, Commit `b8d6fc27364fdc86dbec6d560ab727e1ff4394f0`. Es setzt die zusammengehörigen Handoffs [7637183079](https://github.com/MeteoMartini/MID/issues/422#issuecomment-7637183079) und [7645937854](https://github.com/MeteoMartini/MID/issues/422#issuecomment-7645937854) um. Kein neuer meteorologischer Datensatz, Renderer, Warnschwellenwert, Scheduler oder Releasepfad.

Der bisherige Overview-/Schnee-Draft #1043 bleibt getrennt. #889/#937/#868 verändern den gemeinsamen MapLibre-Core; dieses Paket verändert ihn nicht. Die P0-Recovery #1170/#1172 bleibt beim bestehenden Leit-Work. Neuer Draft und lokale Vorqualifikation sind keine Queue-/Ready-/Merge-/Produktionsfreigabe.

## Reproduzierte Fehler auf unveränderter Stable

Ein 3×3-Original-Testfeld mit 55 % außen und 80 % im Kern erzeugt durch den vorhandenen Konturbuilder eine Hauptfläche mit Maximum 80 % und eine lokale Schraffurfläche unter 60 % mit ausgespartem Kern. Native verwendet diese beiden getrennten Geometrien. Canvas erhielt nur die Hauptkontur und entschied anhand ihres Maximums: dadurch blieb die 55%-Teilfläche ungeschraffiert.

Der bisherige Fehlerzustand war global, sein Reload-Nachweis an die Hauptquelle gebunden. Ein Reload der Hauptquelle konnte einen Fehler der Schraffurquelle löschen; eine tatsächliche Erholung der Schraffurquelle löschte ihn nicht. Ein Fehler einer bei diesem Datensatz unbenutzten Schraffurquelle schaltete unnötig auf Ersatzdarstellung.

Die gemeinsame Korrektur musste außerdem drei konkrete Zustandsfälle berücksichtigen: abgebrochene Source-Ladung, gleichzeitige native/Canvas-Zeichnung und Periodenwechsel während aktiver Ersatzdarstellung.

## Verhalten nach der Änderung

### Gemeinsame lokale Schraffurgeometrie

`drawExtremeOutlookContours` verlangt beide bereits berechneten Kontursätze ausdrücklich. Alle Hauptfüllungen werden gezeichnet, danach die lokalen Schraffuren mit `evenodd`-Clipping, anschließend die beiden bestehenden Randlagen. Das Kernloch bleibt erhalten. Der Zeichner leitet die Schraffur weder aus einem Gebietsmaximum ab noch filtert er die übergebene Geometrie erneut.

Der direkte `drawExtremeOutlookAreas`-Wrapper berechnet beide Geometrien mit denselben Originaloptionen. Der obere Schraffurwert ist `Math.min(60, finite(options.maximumProbability,101))`. Engere Grenzen bleiben erhalten; NaN und ±Infinity folgen der vorhandenen Normalisierung. Der Overlay-Pfad verwendet weiterhin seine zwischengespeicherten Kontursätze und führt keine zusätzliche Konturberechnung pro Render aus.

### Fehlerzustände je benötigter Quelle

Benötigt werden die Hauptquelle und, nur bei echten Schraffurkonturen, die Schraffurquelle. Jeder Fehler hält einen eigenen Reload-Marker. Nur eine beobachtete neue Ladung beziehungsweise Entladung derselben Quelle mit anschließendem geladenem Zustand kann ihren Fehler löschen. Ein erneuter Fehler oder `sourcedataabort` verwirft den Marker. Idle, fremde Reloads und alte `loaded`-/Visibility-Ereignisse reichen nicht aus.

Ein ausdrücklich einer fremden Quelle zugeordneter Fehler wird nicht übernommen. Ein nicht zugeordneter GeoJSON-Workerfehler betrifft konservativ alle tatsächlich benötigten Quellen. Mehrere gleichzeitig fehlerhafte Quellen müssen unabhängig voneinander wiederhergestellt werden.

### Vollständige Schraffurprüfung

Der native Zustand umfasst zusätzlich Schraffurgeometrie, Layer, sichtbaren Stil, korrektes Pattern samt Bild, Quelle und Ladezustand. Die Prüfung erwartet keine Schraffur-Features an einem Hauptgebietslabel: Dieses Label kann in einem ungeschraffierten Kern oder außerhalb der lokalen Teilfläche liegen. Statische Geometriezahlen werden einmal je Effekt ermittelt, nicht bei jedem Idle erneut.

### Exklusive Zeichnung ohne Recovery-Blockade

Während Canvas zeichnet, stehen die Deckkräfte der vier eigenen nativen Layer auf null. Die native Ebene bleibt für Feature-Abfragen verfügbar. Ihre beabsichtigte Deckkraft wird nur dann aus einem gespeicherten Wert gelesen, wenn dasselbe Layerobjekt noch existiert und die aktuelle Nullsetzung weiterhin unsere eigene ist. Eine bereits vorher echte Null bleibt ein Defekt. Neue Paintwerte oder ersetzte Layer werden nicht mit alten Werten überschrieben.

Die vier eigenen Deckkraft-Transitionen haben `duration:0, delay:0`. Dadurch entsteht beim Wechsel keine zusätzliche Überlagerung während der sonst üblichen Paint-Transition. Ein stabiler React-Ref erhält den Fallback-Zustand bei Perioden-/Datenwechsel; neue Layer werden sofort mit ihren eigenen neuen Werten unterdrückt und bei Recovery mit diesen Werten wiederhergestellt.

Die Annahmen wurden an der installierten MapLibre-Version 6.20.0 geprüft: `getLayer` liefert das stabile interne Layerobjekt; `queryRenderedFeatures` umfasst Opacity null, schließt aber `visibility:none` aus; Source-Ladungen können mit Abort enden. Siehe die offiziellen [Map-API-Dokumentation](https://maplibre.org/maplibre-gl-js/docs/API/classes/Map/) und [Source-Ereignisse](https://maplibre.org/maplibre-gl-js/docs/API/classes/MapSourceDataEvent/). Query-Ergebnisse belegen weiterhin keine tatsächlichen GPU-Pixel.

## Gezielte Abnahme

Zum Zeitpunkt der Source-Vorbereitung sind bestanden:

- TypeScript-App- und Node-Prüfung.
- 19 Render-Health-Unitfälle, einschließlich elf zusätzlicher Schraffurprüfungen.
- 14 Canvas-Unitfälle: echter 55/80-Mischfall, ausgesparter Kern, explizite Geometrie, leere Schraffur, Löcher/Ringe, unveränderte Stile/Zeichenfolge, Projektion ohne Datenmutation, engerer Grenzwert, NaN/±Infinity und DPR 1–2.
- Ausführbarer Komponenten-Effekt-Test für Source-Fehler, eigenen/fremden Reload, Abort, simultane Fehler, Nullsetzung/Wiederherstellung, Layerersetzung, Periodenwechsel und verspätete Callbacks nach Cleanup.
- Bestehende Smooth-Contour-, Field-Contour- und Area-Rendering-Regressionen. Die zwei direkten Testaufrufer wurden auf die ausdrückliche zweite Geometrie umgestellt; ihre bisherigen Assertions bleiben erhalten.
- Tatsächliche CPU-Canvas-Pixelprüfung: vier Light-/Dark-/DPR-Profile, zwölf PNG-Roundtrips, 38/38 Prüfungen. Stable und Kandidat ohne zusätzliche Schraffur sind vollständig RGBA-bytegleich. Mit Schraffur ändern sich die lokalen Innenflächen, während Kernloch und sicher abgegrenzte Außen-/Randbereiche unverändert bleiben. Dies ist kein Browser-/GPU-Beleg.

Reproduktion im exakten Kandidaten-Checkout:

```sh
npm run verify:types
node scripts/test-extreme-outlook-render-fallback-0985309.mjs
node scripts/test-extreme-outlook-smooth-contours-09663.mjs
node scripts/test-extreme-outlook-field-contours-09666.mjs
node scripts/test-extreme-outlook-area-rendering-09662.mjs
```

Die gezielten Vitest-Dateien sind `tests/unit/extreme-outlook-render-health.test.ts` und `tests/unit/extreme-outlook-canvas-hatch.test.ts`. Abhängigkeiten und Lockfile bleiben unverändert. Tatsächliche Build-/Budget-/CI-Ergebnisse, Head-/Tree-Identitäten und CPU-Pixelbelege werden im zugehörigen PR und im SHA-gebundenen Handoff geführt. Ein späterer Kommentar darf die hier beschriebenen Abnahmegrenzen nicht stillschweigend erweitern.

**Offen bleiben insbesondere Browser-/MapLibre-GPU- und physische Gerätebelege für den neuen Zustandswechsel.** Komponenten-Mocks, CPU-Canvas-Pixel und positive Feature-Abfragen ersetzen diese nicht. P50/P95-Laufzeit- und Feldmessungen liegen für dieses Paket nicht vor; kein behaupteter Performancegewinn. Die Konturwerte, meteorologischen Schwellen, Geometrieerzeugung, Farben, Quellen und Abgrenzung von amtlichen Warnungen wurden nicht geändert.

## Nutzwert und weitere Priorisierung

Vorgeschlagener Nutzer-Changelog: „Der Extremwetterausblick erhält lokale Wahrscheinlichkeitsschraffuren auch in der Ersatzdarstellung. Kartenfehler werden je Datenquelle erkannt und nach einer tatsächlich erfolgreichen Neuladung aufgehoben. Beim Darstellungswechsel werden Gefahrenflächen nicht doppelt gezeichnet.“

| Priorität | Bereich | Nächster begrenzter Schritt |
|---|---|---|
| P1, dieses Paket | Extremwetterausblick | Gemeinsame Schraffur-/Recovery-Korrektur qualifizieren; über #422 an den bestehenden Leit-Work übergeben. |
| P1 | Native Karten und #1043 | Belegten Unterschied zwischen PNG-Zellgrenzen und nächstem Originalgitterpunkt gemeinsam auf beiden Achsen lösen. Kein bloßer round/floor-Tausch und keine unbelegte Halbzellen-Erweiterung. |
| P1 | Fluggebietskarten #446/#541 | Vorhandene Lifecycle-/Klassifikationspakete konsolidieren; aktuelle Originaldaten- und Gebietsfreigaben erhalten. Keine zweite Implementierung. |
| P2 | Kartenbereich/Umfeld #937/#889/#795 | Vorhandene Viewport-, WMS-, Cache-Miss- und GPU-Hunks klein kombinieren; vor Integration gemeinsame MapLibre-Core-Abhängigkeit prüfen. |
| P2 | Appweite Bedienung/Design #1150 | Mit dem vorhandenen Designowner konsistente Quellen-/Zeitangaben, Fokus, Touchziele und Reflow übernehmen; keine parallele CSS-/Popover-/Kurvenarbeit. |

Als externe Vergleichspunkte wurden offizielle Produktinformationen gelesen: [Ventusky FAQ](https://www.ventusky.com/faq) macht Modell, Aktualisierung und Zeitzonen auffindbar; [Windy Version 48](https://www.windy.com/-holiday-update-new-tools-for-winter-weather-and-ocean-forecasts-meet-version-48/articles/42873) beschreibt mobilen Modellwechsel und flüssigere Radar-/Satellitenbedienung. Daraus folgt für MID die Priorität eindeutiger Datenbedeutung und stabiler Bedienung. Fremde Geschwindigkeitsangaben sind kein MID-Benchmark und begründen keine neue Abhängigkeit.
