# MID Karten 1.36 — Quellbildprobe und echte MapLibre-Prüfung

Stand: 12.12.2026. Bestehender Intake-Owner: [#1043](https://github.com/MeteoMartini/MID/pull/1043). Die Overview-Kandidaten bleiben außerhalb des Produktselektors. Dieses Paket korrigiert die Bedeutung der vorbereiteten Bildprobe und qualifiziert sie auf der tatsächlich promovierten `.604`; es aktiviert keine Produktfunktion und keine Release-Queue.

## Verifizierte Herkunft und Umfang

- Promovierte Basis Main = mid-stable: `ebbfab5b0250b9fb517bc51dd83ca962036c5d12`, Tree `8109041b2834c339ee7123261918d5185345c156`, Version `0.9.85.604`.
- Bestehender Remote-Owner vor der Fortsetzung: `dd0ce51e6201f6a69dd30e40a5789871737420f0`, Tree `b3bc9dbde47cb5543570d28f0d8290a830609224`.
- Gesicherter lokaler 1.35-Delta: `a6b1aedcdc238e7df3f5b8d586d63e422a8e748d`, Tree `7b48f8cc8e8e3ca7d4bb1213840ddb16741d45f0`. Vor jeder Synchronisation wurden der saubere Altcheckout und die Patch-/Bundle-Prüfsummen aus seiner Übergabe bestätigt.
- Selektive Übernahme: sechs isolierte Kandidatenpfade auf der vollständigen verifizierten `.604`, zusätzlich dieses Dokument. Keine Übernahme eines alten Produktbaums. Der einzige Lockfile-Unterschied `.603`→`.604` betrifft die Versionsspiegel; Produktabhängigkeiten bleiben gleich.
- Aktuelle Parallelprüfung: 37 offene PRs, 952 vollständige Dateieinträge. Die vier Rasterprobe-Deltapfade überschneiden nur #1043, keinen anderen offenen PR. #1173 bleibt als getrennte Extremwetterkorrektur geparkt. Gemeinsame Core-/Umfeld-/App-Pfade und der P0-Owner #1177 bleiben getrennt.

Die [1.35-Dokumentation](MID_KARTEN_135_DISPLAYED_RASTER_PROBE_2026_12_12.md) bleibt als historische CPU-/PNG-Evidenz erhalten. Ihre ursprüngliche Bezeichnung und damalige Drift-Sperre werden durch diese zeitgebundene Fortschreibung präzisiert. Historische Testerfolge gelten ausschließlich für ihre ursprünglichen Quellidentitäten.

## Fachliche Korrektur

Eine einzelne Bildrasterzelle ist nicht allgemein mit dem sichtbaren Kartenpixel gleichzusetzen. Der bestehende Aufruf `nativeOverviewDisplayedProbe` bleibt erhalten, damit vorbereitete Verbraucher ihre Funktion behalten. Seine Rückgaben benennen nun ausdrücklich die tatsächlich verwendete Quelle:

| Metadatum | Bedeutung |
| --- | --- |
| `sampling: source-image-nearest` | Auswahl einer Zelle des erzeugten Quellbilds |
| `samplingLabel: Rasterwert des Quellbilds` | Sichtbare Bezeichnung für diese begrenzte Aussage |
| `geometry: declared-image-bounds` | Deklarierte, nicht durch MapLibre gerundete Bildgrenzen |
| `renderedPixelParity: not-asserted` | Keine Zusage einer Identität mit dem gerenderten Bildschirm-Pixel |
| `outside-grid` / `Außerhalb des Quellbildrasters` | Außerhalb dieser ausdrücklich bezeichneten Quellbildgrenzen |

Diese Metadaten begleiten `available`, `missing` und `outside-grid`. Die Beschreibung erläutert gerundete Kartenpositionen und Bildverkleinerung. Die Gitterkoordinaten bezeichnen weiterhin das reguläre Darstellungsraster, keine nachgewiesenen ursprünglichen DWD-Dreieckszentren oder physischen Footprints.

Originalwerte, gemeinsame Fünffeld-Maske, echte Nullwerte, Niederschlagsmenge der vorangegangenen Stunde, momentaner WW-Code, Modelllauf und Gültigkeit bleiben erhalten. Die mathematische Quellbildauswahl, Rasterbytes, Farben, Isobarmasken, Ortsabfragen, Exportzeilen und Caches werden durch diese Präzisierung nicht verändert. Private MapLibre-Interna werden ausschließlich im isolierten Diagnoseharness gelesen, nicht in Produktcode übernommen.

## Tatsächlich reproduzierte WebGL-Befunde

Der Harness importiert die installierte MapLibre-Version `6.20.0` und die tatsächlichen TypeScript-Kandidatenmodule. Er erzeugt synthetische Bilder, rendert mit einem echten ImageSource und liest den WebGL2-Framebuffer über `readPixels`. Externe Browserrequests sind blockiert. Die `.604`-Fortsetzung wurde mit demselben portablen Harness erneut ausgeführt und über Hashes der tatsächlich geladenen Quellen gebunden.

### Gerundete Bildgrenzen

Für ein 3×3-Quellbild über 0–2° E / 50–52° N rundet ImageSource die Eckpunkte auf Tilekoordinaten. Der nominale Ostrand 2° E liegt tatsächlich bei 2,0001983642578125° E; die erste innere Spaltengrenze liegt bei 0,6667327880859375° E statt 0,6666666666666666° E.

Am tatsächlichen Bildschirm-Pixelzentrum 51,09999957891824° N / 0,6667003979288495° E, Zoom 19 und Pitch 0, liefert die CPU-Probe Bildzelle `(1,1)`. Der GPU-Framebuffer zeigt eindeutig die kodierte Bildzelle `(0,1)`: RGBA `[30,110,90,255]` anstelle `[100,110,90,255]`. Der Punkt liegt zwischen zwei unterschiedlichen Grenzen; dies ist kein bloßer Gleichheitsfall an derselben mathematischen Grenze.

Die neue Unit-Gegenprobe fixiert absichtlich die deklarierte Quellbildgeometrie. Sie übernimmt keine privaten gerundeten Rendererkoordinaten. Auch eine Position zwischen nominalem und beobachtetem GPU-Ostrand bleibt korrekt als außerhalb des Quellbildrasters bezeichnet.

### Bildverkleinerung

Die offizielle [MapLibre-Stylespezifikation](https://maplibre.org/maplibre-style-spec/layers/#raster-resampling) beschreibt `raster-resampling` als Vergrößerungsfilter. Der installierte Quellcode bindet bei `nearest` den MAG-Filter NEAREST; ImageSource ohne Mipmaps verwendet beim Verkleinern MIN=LINEAR. Das wurde am echten Texturzustand und an den gerenderten Pixeln geprüft.

Ein opakes 64×64-Bild aus ausschließlich roten und blauen Spalten erzeugte bei Zoom 2,5 **216 Mischfarben in 216 geprüften Innenpixeln**. Die dargestellte Bildfläche beträgt ungefähr 17×25 Bildschirmpixel. Ein solches Mischpixel besitzt keine einzelne zugehörige meteorologische Originalzelle, deren Wert als exakter sichtbarer Pixelwert behauptet werden dürfte. Die Korrektur begrenzt daher die Aussage der Probe; sie verändert nicht den gemeinsamen Renderer.

### Kontrollfälle

- 27 vergrößerte Innenpunkte bei Zoom 5/6 und Pitch 0/45 stimmen mit den erwarteten Bildzellen überein.
- Ein tatsächliches `ImageSource.updateImage` zeigt die neuen Bildfarben.
- Das echte `nativeOverviewRaster`-PNG mit synthetischen Fünffeld-Eingängen unterscheidet Null und NoData auf hellem und dunklem Hintergrund. Gültige Null bleibt transparent verfügbar; die fehlende gemeinsame Zelle bleibt opak mit `value:null`.
- Vier getrennte WebGL-Prüfgruppen bestanden. PASS bedeutet hier die erfolgreiche Reproduktion der Gegenbeispiele und Kontrollfälle, keinen allgemeinen GPU-Paritätsnachweis.

Umgebung: Chromium 141.0.7390.37, ANGLE/SwiftShader, WebGL2/OpenGL ES 3, DPR 1, 512×512. Dies ist isolierte Software-WebGL-QA. Produktverdrahtung, TemporalMapFrame-End-to-End, Hardware-GPU, WebKit, physische iPhone-/iPad-/Android-Geräte, WidgetKit und VoiceOver sind damit nicht abgenommen. Die synthetische Pixelprobe umgeht ausdrücklich die Zulassung originaler DWD-Felder und ersetzt kein GRIB-/Footprint-/Consumer-Gate.

## Gezielte Abnahme und unabhängige Prüfung

- Die bestehende Unitdatei besteht mit **58/58 Fällen**. Die bisherigen mathematischen, Masken-, Null-, Zeit-, Export- und Cachebedingungen bleiben erhalten; ein neuer aus tatsächlichen WebGL-Pixeln abgeleiteter Grenzfall sichert die präzisierte Semantik.
- App- und Node-TypeScript werden für den finalen Quellstand separat protokolliert. Der vollständige Repo-/Source-/Build-/Release-Gatezustand ist aus aktuellen SHA-genauen Runs abzulesen, nicht aus diesem Dokument abzuleiten.
- Unabhängige Sourceprüfung und GPU-Ausführung werden mit Quellhashes dokumentiert. Keine Aussage über P50/P95, Gerätespeicher oder Performancegewinn; diese Messwerte sind n/a.
- OpenRouter MID: exakt ein öffentlicher synthetischer Auftrag `mid-karten136-20261212-gpu-raster-semantics-01`, Auto-Auswahl `meta/muse-ember-1.1-20261208:free`, Provider `meta`. HTTP 503 / OUTCOME_UNKNOWN; ein lesender Receipt-Abruf lieferte keinen Antworttext und keinen verifizierten Kostenbeleg. Kein externer Reviewnachweis, keine Inhaltsbewertung, kein Replay und kein kostenpflichtiger Fallback. Konfiguriertes und effektives Limit jeweils 0 USD; tatsächliche Kosten bleiben unverifiziert.

Der portable Diagnoseharness und vollständige Ergebnis-JSONs werden zusammen mit der Übergabe gesichert. Er benötigt den SHA-geprüften Checkout, dessen installierte esbuild-/MapLibre-Abhängigkeiten sowie eine vorhandene Playwright-/Chromium-Runtime. Er installiert keine Abhängigkeiten und verändert keine Produktdatei. Historische Erstläufe und deren technisch korrigierter Import-Auflösungsfehler bleiben von der erfolgreichen `.604`-Prüfung getrennt.

## Nächster zulässiger Anschluss

Den vorhandenen #1043-Owner mit seinem exakten aktuellen Head weiterqualifizieren und der bestehenden Leit-Integration übergeben. Die Probe im späteren Produktfluss ausdrücklich als Quellbildwert auswählen; tatsächliche Bildschirm-Pixelparität nicht aus dem Namen, einer `nearest`-Styleangabe oder einem CPU-Test ableiten. Vor Produktanbindung Originaldaten-, Consumer-, UI-/Plattform- und vollständige Sourcegates erfüllen. Neue Stable-Promotion erfordert erneuten Drift-/Pfadabgleich und QA der tatsächlichen Integration.

Kein zusätzlicher Ready-Train, keine Queue-/Claim-Aktivierung und kein Publisher werden durch dieses Paket autorisiert. Bestehende Owner für Aviation #446/#541, Umfeld/Core #937/#889/#795 und Extremwetter #1173 behalten ihre Zuständigkeit; ihre offenen Arbeiten sind keine zusätzliche Implementierungslane dieses Deltas.
