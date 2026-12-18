# Gemeinsame Karten: native Größenüberwachung

## Zweck und Herkunft

Vorbereitungsbasis ist die promovierte v0.9.85.620:
`ef126cd8537c26038de66a855513f91cbd3dce01`, Tree
`b65f492289d22711623a634392f0573a415125a8`.
Der zusätzliche `ResizeObserver` in `MidMapLibre` wird entfernt. Der bereits
vorhandene MapLibre-Observer übernimmt Größenänderungen des Containers.
Dadurch entfallen doppelte Resize-/Move-Ereignisse und nachgelagerte Arbeit.
Keine neue Dependency, kein zusätzlicher Scheduler und kein Datenabruf.

Dies isoliert den schon in #889 vorgeschlagenen Resize-Teil auf tatsächlicher
Stable. Donor #889 bleibt auf HEAD
`36bc0ff0c79cab79fe754f94ba71d661808587aa`; sein alter Gesamtbaum und die noch
ungeprüfte GPU-Recovery werden nicht übernommen. Die .620-Änderungen an
Raster-`readinessKey`/Acknowledgement bleiben bytegenau erhalten.

Die lockfilegebundene MapLibre-Version 6.20.0 hat `trackResize: true`,
`_setupResizeObserver()` mit 50-ms-Throttle, initialer Größenbehandlung und
Disconnect in `remove()`. Primärbeleg: installierte `src/ui/map.ts`, SHA256
`7c5d1ce3179bf2fe022262d5e96310f1dfb2cdc54001b4e535a6b6e817db9458`.
Context7 liefert für 6.20.0 nur aktuelle Dokumentation; diese wurde ausdrücklich
nicht als versionsgenauer Beleg behandelt. Die exakte installierte Quelle und
reale Browserprobe entscheiden.

## Tatsächliche Abnahme

`scripts/qa/verify-map-native-resize-browser.mjs` bündelt den echten
React-Wrapper und den echten MapLibre-Modulworker. Optionales A/B liest den
vollständigen alten Wrapper direkt aus dem angegebenen unveränderlichen Git-SHA.
Es rekonstruiert keine Ersatzimplementierung. Instrumentierung zählt echte
Observer und `Map.resize()`-Aufrufe; DOM, Worker und WebGL werden nicht gemockt.
Ein synthetischer GeoJSON-Punkt liefert eine echte Null, einen DOM-Marker und
eine separate Canvas-Overlay-Probe, ohne externe Wetter-/Kachelrequests.

```bash
MID_MAP_RESIZE_BASE_REF=ef126cd8537c26038de66a855513f91cbd3dce01 \
  node scripts/qa/verify-map-native-resize-browser.mjs
```

Bestehendes Playwright 1.56.1, Chromium 141.0.7390.37, ANGLE/SwiftShader;
Node 24.24.0, npm 11.21.3, React 19.3.1 und MapLibre 6.20.0.
Ein optionales `CHROMIUM_PATH` muss auf eine tatsächlich vorhandene ausführbare
Browserdatei zeigen. Der lokale `/usr/bin/chromium`-Starter war unvollständig;
die unveränderte Playwright-Version lieferte den verwendeten Browser.

28 Szenarien bestanden: jeweils alter/neuer Wrapper, sieben Ausgangsgrößen
(320×568, 390×844, 430×932, 844×390, 834×1112, 1024×768, 1440×900), jeweils
helle/dunkle Browserpräferenz und DPR 1/2/3. Pro Fall: drei reine CSS-Änderungen,
drei vollständige Hide/Show-Zyklen mit unveränderter Rückkehrgröße,
Viewport-Achsentausch, explizite Pixelratio-Übersteuerung und Rücksetzung,
geografische Projektion, echtes WebGL-Pixel und Feature, Overlay-Pixel,
DOM-Marker, echter Klick, Overflow, Unmount/Observer-Disconnect und Remount.

| Messgröße in identischem Laborszenario | Stable | Kandidat |
| --- | ---: | ---: |
| Aktive Container-Observer pro Karte | 2 | 1 |
| Resize-Aufrufe pro Fall | 24 | 13–14 |
| Resize-Aufrufe über jeweils 14 Fälle | 336 | 184 |

Das sind 45,2 % weniger Resize-Aufrufe in dieser Probe. Keine Aussage zu
App-Ladezeit, Akku, Feld-INP oder vergleichbaren Release-P50/P95-Kohorten.
Die Browserpräferenz ist keine vollständige Prüfung der MID-Light/Dark-Skins.
Kein physisches iOS/Android, WKWebView, VoiceOver, initial verdeckter Mount,
automatischer DPR-only-Wechsel oder GPU-/Worker-Restore qualifiziert.

Weitere ausgeführte Prüfungen: `npm ci`, beide TypeScript-Projekte,
Vite-Produktionsbuild und bestehendes Distribution-/Startup-Budget bestanden;
vier bestehende Karten-Unit-Dateien mit 65/65 Tests bestanden. Bestehende
Regressionen für MapLibre-Modulworker, mobile Karten, Runtime/Offline-Resume
und Wetterkarten einschließlich Original-/NoData-/Null-/Extremwertlogik
bestanden. Das ist keine vollständige Source-/Installer-Suite. Der lokale
Dirty-Tree-Build ist über Dateihashes gebunden, keine veröffentlichte Identität;
generierte Distribution wird nicht in den Source-Draft aufgenommen.

OpenRouter MID wurde mit öffentlicher enger Resize-Prüfung, geprüftem
Nullkostenlimit und exakter Route `recursive/flint-v1.1:free` /
`recursive/bf16` / Revision `recursive/flint-v1.1-20261202:free` versucht:
`mid-karten26122-native-resize-review-20261217-01`. Nach internem Toolfehler
meldeten reine Receipt-Reads weiterhin `DISPATCH_RESERVED` /
`RESERVED_OUTCOME_NOT_YET_KNOWN`. Kein neuer Inferenzversuch, keine angenommene
Antwort, kein bestätigter Kostenbeleg und keine externe Reviewfreigabe.

## Integration, Restaufgaben und Rückweg

Enger Karten-Vorbereitungsfokus neben dem disjunkten Leitpaket #1219
(`683a3619c400a6bb4bc7b5be21c1c4e2818ccd65`; CodeQL/Semver), das #1218
konsolidiert. Keine Änderung von Release-Target, Version, Queue oder Ready.
Auf tatsächlich nachfolgend promovierter Stable Quellhunk erneut komponieren,
Lockfile-/Runtimeänderungen abgleichen und kombinierte QA/Reviews über die
bestehende Source→Bot→Installer→Stable-Kette ausführen. Erst der Leitpfad
entscheidet über die konkrete Zielversion. Keine Versionsreservierung.

Priorisierung im vorhandenen Karten-Backlog: nach diesem eng qualifizierten
Resize-Transfer die Worker-/WebGL-Recovery und GPU-Owner-Abnahme in #889;
danach gesicherte Kartenkontext-/Konturpakete auf aktuelle Stable requalifizieren.
Overview-/Schneeintervalle in #1043 mit der Meteorologiearbeit koordinieren.
Keine neue Wetterquelle oder zweite Fachlogik. Fehlende Daten, native Intervalle,
Extrema, amtliche Warnungen und Quellenidentitäten bleiben unverändert.
Keine alten Donoren vor belegtem vollständigem Stable-Transfer schließen;
dieses Teilpaket erledigt nicht den gesamten #889-Scope.

Bei einer tatsächlichen Resize-Regression vor Merge: HOLD, den engen Hunk
zurücknehmen und Browserabnahme erneut ausführen. Nach Merge ausschließlich
vertragliche Recovery/Gegenrelease; keine direkten Main-/Stable-Writes.
