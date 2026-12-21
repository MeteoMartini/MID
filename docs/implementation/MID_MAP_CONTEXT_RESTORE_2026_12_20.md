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


## Requalifikation auf Stable .651 (PromptK2612.4, 21.12.2026)

Tatsächliche Basis `704d89653027f310997ba3dd3137317fc16e6792`, Tree
`901275723780d591be855af97a51bf769c707b07`, v0.9.85.651;
Installer50755896795/1 und Release490886708 erfolgreich. Alle drei zuvor
bestehenden Deltapfade sind zwischen .642 und .651 bytegleich; ihre drei
Kandidatenblobs werden exakt aus cbe11d380af23d159ba6a2ea75a5bf4cc4e3cbbd
übernommen. Kein alter Vollbaum. Das fokussierte Browserprogramm vergleicht
nun ausdrücklich gegen .651; dieser eine Basispin ist keine Produktionsänderung.

Neue lokale Ausführung mit Node24.24.0, vorhandenem Lockfile/Dependencies,
MapLibre6.22 und Chromium141.0.7390.37/Playwright1.56.1:

- Alle fünf .651-Baselineprofile reproduzieren den Fehler; alle fünf neuen
  Kandidatenprofile bestehen Kontext-/Worker-Restore, gebündelte Ereignisse,
  Originalpixel [32,64,192,255], echte Null, Kamera, neuen Ort und Unmount.
- Zwei vollständige tatsächliche Produktprofile (390/light/next und
  844/dark/classic) PASS, einschließlich tatsächlichem RADOLAN-Aufbau,
  Kontext-/Worker-Restore mit unverändertem Quellen-/Terminstatus und Kamera.
  Synthetischer Worker/Originalbildfixture, keine aktuelle Providerabnahme.
- Negative Kamera-Effektmutation wird am falschen Ausschnitt
  [7.5,51.524698264767494] statt [11,47] tatsächlich abgewiesen.
- 1644 Unit PASS /5 bedingte SKIP; beide TypeScriptprojekte, bestehende
  DA19- und23 Kartenkomponententests und Produktionsbuild PASS.
- Main-/Feature-/Lazy-/alle13 Distribution-/Startupbudgets PASS. Initiales
  CSS1756090B/249128B gzip/212448B Brotli, initiales JS719633B gzip,
  Code/Text2054880B gzip,151 Assets. Keine Budgetänderung und keine
  vergleichbare Netz-/Render-/FPS-/P50-/P95-Messung, daher Wirkung dort n/a.

OpenRouter r34, genau ein öffentlicher fokussierter Reviewauftrag
`mid-k26124-651-restore-snapshot-review-20261221-01`: erste Route
prime-intellect/intellect-4:free/primeintellect-mxfp8 vor Generation
serverseitig bewiesen mit429 abgewiesen; zweite servereigene Route
recursive/flint-v1.1:free/recursive-bf16 hatte Generation
`gen-1797841477-VWzR3zAJsSP2f51gv6tm`, BODY_TIMEOUT, leere Antwort,
streamComplete=false, Kostenbeleg nicht verifiziert. Keine externe
Inhaltsabnahme, kein Replay und kein Ersatzauftrag. Ein lokal vor Dispatch
abgewiesenes zu langes Promptfeld wurde bei gleicher Request-ID korrigiert.

Die zweite pfaddisjunkte Vorbereitung gehört weiter zu #889. #1296 ist
der bestehende exklusive .652-Leitnachfolger; seine20 Dateipfade überschneiden
sich nicht mit diesen fünf. Kein Target, keine Versionsreservierung, kein
Queue-/Ready-/Claim-/Releasewrite dieses Kartenpakets. Beide Inventare, fünf
promovierte Planner, Workflows, Dependencies, Budgets und Datenautoritäten
bleiben unverändert. MID-Data Main96b8deccbf0093089a2a080b928ee7920bb3d514/
Tree399f6177d6f1a99470d010bac99ee84fc21454db wurde separat gelesen;
Full50755886400/1, Fast50755837801/1 und Watchdog50755894566/1 SUCCESS,
keine neue eigene Datenautoritätsabnahme oder Mutation.

Native Draft-/Source-/vollständige Produkt-/Installer-/Deploymentgates und
Requalifikation auf dann tatsächlicher Stable sind vor Integration erforderlich.
Keine physische iOS-/Android-/VoiceOver-/WebKitabnahme. #889 bleibt für seine
breiteren Restscopes offen; #937/#1043 werden nicht durch diesen Teilfix erledigt.

Zusätzliche manuelle Retry-Gegenprobe auf dem neuen Kandidaten: fünf Größen,
insgesamt15 echte Kontextverluste und drei Neustarts je Größe PASS. Der alte
historische Baseline-Commit des vorhandenen Retryprogramms war im lokalen
Klon nicht vorhanden (originaler Start Exit1 vor Browserfällen). Ein temporärer
Kandidat-only-Runner verwendete unverändert sämtliche Kandidatenassertions;
keine alten Baseline-Ergebnisse übertragen. Seine alte konstante Konsolen-
Summary nennt irrtümlich10/30; maßgeblich sind fünf tatsächliche Reportzeilen
mit je drei Verlusten. Keine neue10-Profil-Abnahme daraus.

## Letzte risikogerechte Testzuordnung auf .651

Die aktuelle .651-Verteilung legt844/dark/classic in Gruppe2 (Source651:
733,1s), während Gruppe3 rund590,4s benötigte. Daher übernimmt844/light/classic
in derselben unveränderten Matrix den vollständigen zusätzlichen Restoreblock.
Kein Fall, keine Assertion, kein Shard und kein Zeitbudget werden entfernt oder
vergrößert; die fünf geschützten Planner und map-browser-shards bleiben
unverändert. Die17 zusätzlichen Produkt-Prüfzeilen sind bis auf diesen einen
Light/Dark-Fallwähler exakt gleich dem ursprünglichen geprüften Donor.

Frische tatsächliche Produktprüfung am endgültigen Prüfprogramm:
390/light/next49,4s und844/light/classic60,0s PASS, einschließlich echter
RADOLAN-/Quellen-/Termin-/Kamera-Wiederkehr nach Kontextverlust und echtem
Worker-Neustart. Die ältere844/dark/classic-Abnahme bleibt historische
zusätzliche Probe. Fallzeiten sind lokale Laufzeiten, keine vergleichbaren
Vorher/Nachher-Nettomessungen oder P95. Fünf automatische gepaarteProfile,
fünf manuelleProfile/15Verluste, Units/Types und Budgets betreffen denselben
unveränderten endgültigen Produktcode.

Erster nativer Kandidat68233a75f879a4852141d9267b0b833795a97445:
SHA/Blob50760551731/1SUCCESS und Unit-Coverage-Job156638653698 in
50760551762/1SUCCESS; dessen gezielte Regression war vor dem Fast-forward
noch nicht terminal. Neue Headgebundene native Abnahme ist erforderlich;
keine grünen Vorgängerbelege als endgültigen Source-/Produktionsbeleg ausgeben.
