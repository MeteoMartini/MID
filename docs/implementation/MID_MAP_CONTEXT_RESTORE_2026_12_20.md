# Gemeinsamen Kartenkern nach nativem Kontext-/Worker-Restore wiederherstellen

Ausgangsbasis: promovierte v0.9.85.642, Main=mid-stable
`a9335df0571db46671ca899e008b285722ca87bd`, Tree
`0fbdc72e526bbece01019ec036f2ccfa118a5f4a`, Installer50603012744/1 SUCCESS.
Bestehender Aufgabenanker #889. Der historische Gesamtbranch wird nicht importiert.

## Ursache und Änderung

Der bisherige Wrapper beobachtet den DOM-Kontextverlust, aber keinen Restore.
Nach echter Wiederherstellung bleiben Fehlerzustand und entfernte React-Ebenen
bestehen. MapLibre6.22 meldet zusätzlich echte Worker-Neustarts ausschließlich
über Map-Ereignisse. Sein Style-Snapshot entsteht vor der Verlustmeldung und
wird asynchron wiederhergestellt; React-Cleanup kann Kopien aus diesem
Snapshot nicht durch Entfernen aus dem bereits zerstörten Style beseitigen.

Der vorhandene Wrapper verwendet jetzt die öffentlichen Map-Ereignisse
`webglcontextlost`, `webglcontextrestored` und `style.load`. Erst nach Restore
und geladenem Style entfernt er die vor Verlust registrierten MID-Ebenen sowie
deren dann nicht mehr referenzierte Quellen. Fremde Ebenen/Quellen bleiben
erhalten. Danach werden bestehende Renderer-Effekte mit neuem Fragment-Key
aufgebaut, auch wenn React Verlust und Wiederkehr in einem Commit bündelt.
Gleiche per-Mount-IDs von ImageQuadLayer kollidieren dadurch nicht mit
Snapshotkopien; vorhandene Paint-/Frame-ACKs bleiben Voraussetzung der
meteorologischen Darstellung. Renderer-ready ist kein Wetterdaten-ready.

Mittelpunkt, Zoom, Bearing und Pitch werden mit demselben kleinen Helfer wie
beim manuellen Retry gesichert und nach den bestehenden Child-Effekten einmal
wiederhergestellt. MapFitBounds nutzt unverändert duration0; eine neue Ortswahl
während der Wiederherstellung verwirft den alten Ausschnitt. Aktiver Zustand,
Restore-Latch und gepaarte Listener-Cleanups sperren verspätete Ereignisse nach
Unmount/Retry. Wiederholte Verlustmeldungen ergänzen das bestehende Inventar,
statt bereits gemerkte IDs zu verlieren. Kein Timer, Polling, zweiter Observer,
Karten-Neustart, fremder Style-Reset oder zusätzlicher GPU-Owner für Recovery.
Manueller Retry bleibt bei fehlendem/fehlgeschlagenem Restore verfügbar.

## Reproduzierbare Abnahme

`scripts/qa/verify-map-context-restore-browser.mjs` verwendet echte React- und
MapLibre-Instanzen, Modulworker, Chromium141.0.7390.37/Playwright1.56.1 und
SwiftShader, synthetische Geometrie und echte WEBGL_lose_context-Verluste.
Fünf Größen320/390/844/834/1440, DPR1/2/3 und Light-/Dark-Browserpräferenzen:

- Stable reproduziert in fünf Fällen den anhaltenden Fehler nach Restore.
- Kandidat: echte Kontextwiederherstellung, tatsächlicher WorkerPool-Neustart,
  gebündelte/doppelte Map-Verlustmeldungen, Ortswechsel während tatsächlicher
  Wiederherstellung und Unmount vor Style-Abschluss mit späteren Ereignissen.
- Ein Canvas, ein Marker, ein DOM-Overlay, Featurewert0, genau ein ImageQuad,
  erneute Paint-ACKs und erhaltener Ausschnitt. Ein unregistrierter fremder
  Layer bleibt erhalten. Aus dem tatsächlichen WebGL-Puffer gelesener
  ImageQuad-Pixel unverändert `[32,64,192,255]`.
- Die gebündelten Ereignisse und späten Map-Ereignisse sind explizite
  synthetische Race-Injektionen, keine zusätzlichen echten Kontextverluste.
  Nur die QA greift für den echten Worker-Neustart auf dessen interne
  Poolreferenz zu; Produktcode verwendet keine privaten MapLibre-APIs.
- Negative Mutation camera-dependency entfernt nur styleRevision aus dem
  Kamera-Effekt. Die unveränderte Prüfung weist den falschen Ausschnitt
  `[7.5,51.524698264767494]` statt `[11,47]` tatsächlich zurück.

Der bestehende Produkt-Browserrunner prüft außerdem im vorhandenen
844/dark/classic-Fall nach tatsächlichem RADOLAN-Aufbau echten Kontext-Restore
und Worker-Neustart, gleiche Quellen-/Terminanzeige und Kamera.
Keine neue Matrix, kein neuer Shard und keine gelockerten Assertions/Budgets.
Der bisher canvas-spezifische statische Cleanup-Guard verlangt nun alle drei
öffentlichen Map-Listener samt zugehörigem Cleanup; übrige Fachtests bleiben.

Zusätzlich: bestehende zehn manuelle Retry-A/B-Profile mit30 echten Verlusten,
65 Karten-Units, App-/Node-TypeScript, Vite-Produktionsbuild und unveränderte
Main-/Feature-/Distribution-/Startupbudgets. Exakte Ergebnisse und native
Source-/Installergates im PR/Übergabenachweis führen; lokale QA ist keine
Produktionsfreigabe. Buildidentität lokaler Dirty-Tree-Builds nicht mit einer
promovierten Quellidentität verwechseln.

## Unabhängiger externer Review

OpenRouter MID: prime-intellect/intellect-4:free, Revision20261218,
Provider primeintellect/mxfp8, Request
`mid-k263-auto-restore-lifecycle-review-20261220-01`, Generation
`gen-1797765427-DKKyEdcKzcMlh8heAR46`. Vollständige Originalantwort mit
END_REVIEW/finish stop und separat gelesenem USD0-Receipt.309 Eingabe-,5612
Ausgabetokens, davon4822 Reasoning. Keine zweite Inferenz.

Nützliche Snapshot-/Late-Completion-Testideen unabhängig geprüft. Kein
pauschales Review-PASS: hasLayer/hasSource sind nicht die hier verwendeten
MapLibre-APIs; die pauschale Behauptung garantierter React-Zwischencommits ist
unzulässig; ein angenommenes animiertes fitBounds beschreibt den vorhandenen
duration0-Pfad nicht. Bewertung0.6975, acceptedfalse. Statt vorgeschlagenem
globalen Idle-Warten bleiben der bestehende synchrone Zentrierungspfad und
ursprüngliche unabhängige Paint-ACKs erhalten.

Primärabgleich: tatsächlich installiertes MapLibre6.22 src/ui/map.ts
(_contextLost/_contextRestored/_handleWorkersRestarted/_restoreStyleSnapshot).
Context7 lieferte aktuelle Dokumentation ohne exakten6.22-Index; sie wurde
nicht als Versions- oder Produktionsnachweis behandelt.

## Grenzen und Integration

Keine Wetterfelder, NoData-/Null-/Extremwerte, Läufe, Originaltermine, Quellen,
Warnregeln, Datenautoritäten, Dependencies, Persistenz oder CSS verändert.
Browserpräferenzen sind keine vollständige MID-Theme-/physische Geräte- oder
VoiceOver-Abnahme. Kein GPU-Speicher-/FPS-/P95-Gewinn und kein vollständiger
automatischer Wiederanlauf nach jedem Plattformfehler behauptet. Umfangreiche
GPU-Owner-/Ressourcen-/Geräte-Reste aus #889 bleiben offen; #937 und #1043
bleiben getrennt. Rücknahme nur dieses kohärenten Deltas auf tatsächlicher
Stable über reguläre Recovery/Gegenrelease, kein Direktwrite nach Merge.

Genau eine bestehende Source→Bot→Signer/zehnConsumer→Regressionen→Worker/Pages
→Stable→Katalog-Kette. Capacitor ist zweiter disjunkter Vorbereitungsschwerpunkt;
kein paralleler Eingriff in Design1150, kein eigener Publisher/Scheduler.
