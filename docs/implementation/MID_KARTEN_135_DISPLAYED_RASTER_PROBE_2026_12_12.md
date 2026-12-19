# MID Karten 1.35 — ausdrückliche Probe des dargestellten Rasters

> Historischer Nachweis auf .603. Die Fortschreibung [MID Karten 1.36](MID_KARTEN_136_SOURCE_IMAGE_GPU_QA_2026_12_12.md) präzisiert anhand echter MapLibre-WebGL-Befunde die Probe zu **„Rasterwert des Quellbilds“** (`source-image-nearest`). Aussagen dieses historischen Dokuments über dargestellte Pixel sind ausschließlich auf die CPU-/PNG-Geometrie bezogen. Der damalige Drift-HOLD und die damaligen QA-Zahlen sind zeitgebundene Befunde.

Stand: 12.12.2026. Bestehender Owner: [#1043](https://github.com/MeteoMartini/MID/pull/1043).
Status: **lokales additives QA-Paket; Remote-Source-HOLD; Produktanbindung offen**.

## Zweck und Abgrenzung

Das aktuelle Overview-Bild und die bestehende nächste-Gitterpunkt-Abfrage können an derselben geografischen Position verschiedene Zellen auswählen. Die Bildgrenzen liegen auf den äußeren Darstellungsraster-Stützstellen; das Bild besitzt jedoch ebenso viele Pixel wie das Gitter Stützstellen. Zusätzlich erzeugt der Renderer seine Bildzeilen über Mercator-Pixelzentren. Ein pauschaler Austausch von `round` und `floor` oder eine unbelegte Erweiterung um halbe Zellen wäre deshalb keine fachlich vollständige Korrektur.

Dieses Paket ergänzt eine ausdrücklich benannte **Probe des dargestellten Rasterpixels**. Die Auswahl nutzt dieselbe Zeilenzuordnung wie die tatsächliche CPU-Rastererzeugung. Bestehende nächste-Gitterpunkt-Abfragen behalten ihre Bedeutung. Die Overview-Kandidatenmodule bleiben außerhalb des Produktselektors; dieses Paket stellt weder eine bereits ausgelieferte HUD-Korrektur noch appweite Karten-/Exportparität dar.

## Verifizierte Ausgangsidentität

| Gegenstand | Identität |
| --- | --- |
| Promovierte Stable / Version | `b8d6fc27364fdc86dbec6d560ab727e1ff4394f0` / `0.9.85.603` |
| Stable-Tree | `5e2b53bba2c2704459ad1845df4a8a425718df9e` |
| Main beim erneuten Abgleich | `92304ec4639aeeb4c1ac5c98d786df2d330cc9de` |
| Bestehender #1043-Remote-Head / Parent | `dd0ce51e6201f6a69dd30e40a5789871737420f0` |
| #1043-Parent-Tree | `b3bc9dbde47cb5543570d28f0d8290a830609224` |
| Bestehender Remote-Branch | `chatgpt/v0.9.85.528-karten122-overview-snow-core-qa` |
| Ausschließlich lokaler Arbeitsbranch | `codex/karten135-displayed-raster-probe-qa` |

Stable/Main, 37 offene PR-Heads, acht aktive Rulesets, Rechte und die unveränderten promovierten Policy-Blobs wurden vor diesem Paket erneut geprüft. Zeitpunkt des Basisabgleichs: 18:05:38 UTC / 19:05:38 MEZ. Das ist eine zeitlich gebundene Beobachtung. Vor jeder späteren Integration erneut frisch lesen.

Die Paketversion bleibt die qualifizierte Basisversion. Es wurde keine neue App-Version reserviert oder veröffentlicht. Der exakte lokale End-Commit, Tree, Patch und dessen Prüfsummen stehen im begleitenden SHA-Handoff; diese Datei behauptet keinen selbstreferenziellen Commit-Hash.

## Kleiner, bestehendem Owner zugeordneter Scope

Dieses Delta gegenüber dem #1043-Parent betrifft vier Pfade:

- `src/nativeOverviewFrame.ts`: gemeinsame skalare Rastergeometrie, gemeinsame Auswahl der Quellzeile, neue Auswahl von Bildpixel und Darstellungsrasterzelle.
- `src/nativeOverviewPresentation.ts`: additive `nativeOverviewDisplayedProbe` und explizite Semantik-Metadaten.
- `tests/unit/native-overview-snow-candidate.test.ts`: 20 neue fachliche Fälle; bisherige 37 Fälle erhalten.
- Diese technische Dokumentation.

`nativeOverviewExport.ts`, `nativeSnowMapValues.ts`, Produktselektor, `MapLibreCore.tsx`, `CurrentSurroundings.tsx`, Release-Workflows, Verträge, Abhängigkeiten und Budgets sind nicht Bestandteil dieses Deltas. Die fünf ursprünglichen #1043-Dateien bleiben dessen Provenienz. Für die spätere Integration den Parent plus dieses Delta selektiv übernehmen; der lokale Commit ist kein Ersatz für die bestehende PR-Historie.

## Fachlicher und geometrischer Vertrag

### Zwei unterschiedliche, ausdrücklich getrennte Aussagen

| API | Bedeutung | Verwendung in diesem Paket |
| --- | --- | --- |
| `nativeOverviewProbe` / `nativeOverviewAt` | Nächste Stützstelle im regulären Darstellungsraster | Unverändert; weiterhin Grundlage für vorhandene Ortswerte, Isobarmasken und SVG-Exportzeilen |
| `nativeOverviewImageSample` | Bildpixel und tatsächlich dafür ausgewählte Darstellungsrasterzelle | Neue CPU-Geometrie-API |
| `nativeOverviewDisplayedProbe` | Gemeinsames Fünffeld-Tupel der im Bild verwendeten Zelle | Neue additive Probe; noch nicht im Produktfluss angeschlossen |

Die neue Probe meldet `sampling: 'display-image-nearest'` und die Bezeichnung **„Dargestellter Rasterwert“**. Ihre `displayGridSample`-Koordinaten beziehen sich auf das reguläre Darstellungsraster. Sie sind **keine nachgewiesenen ursprünglichen DWD-Dreieckszentren**. Die bereits vorgelagerte Zuordnung ursprünglicher nativer Felder auf dieses Raster wird nicht verändert oder neu qualifiziert.

`imagePixel` enthält `x` und `y`; `displayGridSample` enthält Zeile, Spalte, Index, Breite und Länge. Diese Metadaten bleiben auch beim Status `missing` erhalten. Bei `outside-grid` gibt es keine ausgewählte Zelle, deshalb ist `sample` dort `null`. Gültige Nullwerte bleiben gültige Werte; die vorhandene gemeinsame Fünffeld-Maske entscheidet weiterhin über Missing Data. Modelllauf, Gültigkeitszeit und Niederschlagsintervall werden aus demselben vorhandenen Zellwert übernommen. Stundenmenge und momentaner WW-Code bleiben getrennte Aussagen.

### Bildgrenzen und Auswahl

Die deklarierten Bildgrenzen bleiben exakt die bisherigen äußeren Darstellungsraster-Stützstellen. Es gibt keine Halbzellen-Erweiterung, kein Longitude-Wrapping und keine Behauptung über einen ursprünglichen physischen Footprint. Die zugelassenen Achsen bleiben endlich, aufsteigend, regelmäßig und ohne Dateline-Übergang; Bildbreite und -höhe entsprechen den kanonischen Achsenlängen.

Die Bildspalte ergibt sich aus dem abgerundeten normierten Längengradquotienten. Die Bildzeile ergibt sich analog aus der Mercator-Spanne. Für die zugehörige Darstellungsrasterzeile verwendet die Probe exakt dieselbe private Funktion `rasterSampleRow` wie der Rasterzeichner. Deren bisherige arithmetische Reihenfolge bleibt erhalten. Der innere Zell-/Farb-/Maskenloop des Renderers bleibt unverändert.

`floor` arbeitet auf dem tatsächlich repräsentierten Floatquotienten. Ein exakt ganzzahliger innerer Quotient wählt das östliche/südliche Pixel; eine inverse geografische Rundreise kann unmittelbar an der nominellen Grenze einen der beiden Nachbarn ergeben. Es wird kein unbegründetes Epsilon eingeführt. Die geschlossenen äußeren Ost-/Südränder werden auf das letzte Bildpixel begrenzt. Reale GPU-Grenzen, Minifizierung und Pitch sind damit nicht abgenommen.

### Ein bewusst neuer Fehlerfall

Wenn zwei verschiedene Breitenwerte in eine nicht unterscheidbare oder nicht endliche Mercator-Spanne fallen, bricht die neue Rastergeometrie kontrolliert ab. Beispiel: das synthetische Raster `lats=[0, Number.EPSILON]`. Der frühere Renderer konnte trotz kollabierter Projektion fortfahren. Diese **bewusste Fail-closed-Änderung ist die Ausnahme zur sonst unveränderten Rasterausgabe**.

Die tatsächlich zugelassenen DWD-Domänen haben eine erheblich größere Breitenabdeckung (Legacy mindestens 47,03–55,17° N; Full-Domain Süd <47° und Nord >55,2°). Das künstliche Gegenbeispiel ist ein adversarieller Geometrietest mit kontrollierter Evidenz, keine neue produktiv zugelassene Domäne. Eine fehlende oder degenerierte Geometrie wird nicht durch erfundene Werte ersetzt.

### Cache und Aufwand

Eine WeakMap hält pro Frame ein eingefrorenes Objekt mit konstant vielen skalaren Geometriewerten. Es entsteht kein zweites Gitter und kein Raster aus Zellobjekten. Die bisherige schwache Raster-/Kontur-Wiederverwendung bleibt erhalten. Eine einzelne Probe liest eine konstante Zahl von Werten und erzeugt nur ihre kleine Rückgabe.

Eingefroren ist die Geometrie, nicht das vollständige Frame samt Quellarrays. Unveränderlichkeit nach Zulassung bleibt der bestehende Aufrufervertrag. Es wird weder eine neue Laufzeit-Tiefenkopie noch eine technisch erzwungene Tiefen-Unveränderlichkeit behauptet. P50/P95, Gerätespeicher und Interaktionslatenz sind in diesem Paket **n/a**; aus der strukturellen Begrenzung wird kein gemessener Geschwindigkeitsgewinn abgeleitet.

## Lokale Prüfung und Evidenzgrenzen

| Prüfung | Ausgeführtes Ergebnis | Aussagegrenze |
| --- | --- | --- |
| App-TypeScript `tsc --noEmit -p tsconfig.app.json` | PASS | Kein App-/Gerätebuild |
| Node-TypeScript `tsc --noEmit -p tsconfig.node.json` | PASS | Kein CI-/Release-Gate |
| Gezielte Vitest-Datei | **57/57 PASS**: 37 bestehende + 20 neue Fälle | Canvas-Harness, tatsächliche CPU-Probe/Rasterpuffer; keine GPU |
| Tatsächliche PNG-Gegenprobe gegen Parent | **26 Fixtures, 108/108 Checks**; vollständige dekodierte Rasterausgabe bei allen 26 normalen Fixtures identisch | Kleine synthetische Referenzfelder; keine ursprüngliche GRIB-Abnahme |
| Bild-/Probenkontrolle | 371 dargestellte Samples; 579 unveränderte Legacy-Samples einschließlich 208 Außenfällen; 52 Light/Dark-Kompositionen | Tatsächliche PNG-Kodierung/Dekodierung mit CPU-Canvas |
| Unabhängiger Quellreview | Kein verbleibender neuer Source-Blocker; Floatgrenzen und Cachevertrag ausdrücklich eingegrenzt | Keine Produktfreigabe |

Die PNG-Erwartungszuordnung stammt aus einem eindeutig kodierten Parent-Referenzbild und nicht aus dem neuen Rowselector als eigener Erwartungswert. Insgesamt werden bei den 26 normalen Vorher/Nachher-Bildern 246 Pixel / 984 dekodierte RGBA-Bytes verglichen. Die neue degenerierte Mercator-Abwehr wird gesondert behandelt, nicht in eine pauschale Bytegleichheitsbehauptung eingeschlossen.

Die vier grundlegenden Gegenproben verwenden ein 3×3-Feld mit Breiten `[50,51,52]` und Längen `[0,1,2]`. Bei `(50.1,0.6)` wählt die Legacy-Probe Spalte 1, während Bild und neue Probe Spalte 0 verwenden. Bei `(50.6,0.1)` wählt Legacy Zeile 1, während Bild und neue Probe Zeile 0 verwenden. Beide Richtungen der Missing-Maske werden geprüft: gültiges Bild bei fehlender nächster Stützstelle sowie fehlendes Bild bei gültiger nächster Stützstelle.

Weitere Fälle prüfen alle fünf Feldmasken, echte Null, Modell-/Zeitprovenienz, wiederholte Mercator-Zeilen, äußere Ecken, Außenpunkte, NaN/Infinity, Weltkopien, exakt darstellbare innere Grenzen, Punkte beiderseits anderer Grenzen, unveränderte Ortswerte/Isobaren/Exportzeilen und die neue Degenerationsabwehr. Die erhaltenen Reports enthalten auch den ersten fehlgeschlagenen Lauf mit einer inzwischen korrigierten reinen Beschreibungsassertion; fehlgeschlagene Versuche werden nicht als Erfolg umgedeutet.

Der vorhandene Chromium-Starter verweist auf eine fehlende ausführbare Datei. Deshalb wurden kein Browser-/MapLibre-/GPU-Test und keine Geräte-, WidgetKit- oder VoiceOver-Abnahme ausgeführt. Es wurde für dieses lokale additive Paket kein neuer App-Build und kein Remote-CI-Lauf ausgelöst. Frühere #1043- oder #1173-Builds und CI-Zahlen gelten nicht als neue Evidenz dieses Deltas. Vor produktiver Verdrahtung und Integration gelten die vollständigen vorgeschriebenen Gates.

## Unabhängige OpenRouter-Prüfung

OpenRouter MID beantwortete den öffentlichen synthetischen Auftrag `mid-karten135-20261212-displayed-raster-probe-01` vollständig mit `meta/muse-ember-1.1:free` / Provider `meta`. Der Beleg zur Generation `gen-1797098888-2sOK8yLmY28V4pITuLFz` wurde unabhängig erneut gelesen: **VERIFIED, 0 USD, finish stop**. Keine kostenpflichtige Route wurde aktiviert.

Zwei materielle Aussagen wurden verworfen: eine im zugelassenen MID-Frame nicht mögliche Abweichung zwischen Bildhöhe und Achsenlänge sowie ein unvollständiger Breiten-Boundscheck im vorgeschlagenen Pseudocode. Die Originalantwort wird als externe Prüfinformation erhalten. Die unabhängige Inhaltsbewertung ist **nicht angenommen** (`mandatoryPassed=false`, `materialError=true`, Score `0.8615` unter `0.9`); sie ist kein Review-Approval. Die nützlichen Hinweise zu unterschiedlicher Probenbedeutung, Darstellungsrasterkoordinaten und nicht belegter GPU-Parität wurden separat anhand des tatsächlichen Codes geprüft.

## Koordination und sicherer nächster Schritt

#1173 bleibt auf Head `792a600c8f24e7ce4ec051c673d10e93ebaa161f` unverändert geparkt. Sein vorhandener Extremwetter-Nachweis unter #422 wird nicht mit diesem Delta vermischt. Die gemeinsame Karten-/Umfeld-Lane #937/#889/#868/#795 und der bestehende Aviation-Owner #446 behalten ihre Zuständigkeit; dieses Paket greift deren gemeinsamen Core-/App-Pfade nicht an.

Der produktive Release-/Recovery-Train verbleibt bei LW 1.16/1.17 und #526/#1170. Der neue Recovery-Root aus #1174 und der fehlgeschlagene Run `49006135581/1` mit tatsächlichem unveränderlichem Reservierungswrite sind im aktuellen Leit-Handoff berücksichtigt. Ein fehlgeschlagener Run oder Claim-404 beweist keine Schreibfreiheit. Kein Replay, Refund, neuer Controller, Source-Push, Ready, Queueeintrag oder Deployment erfolgt durch dieses Paket.

1. Lokalen Commit, Parent, Tree, exakten Patch und Evidenz zunächst verlustfrei sichern und dessen Rekonstruktion prüfen.
2. Der Leit-Work verifiziert vor Übernahme Stable/Main, #1043/#1173, Ownerbelegung, Rulesets und den tatsächlichen Recovery-Endstand erneut. Eine alte `.603`-Basis nicht blind auf eine neue Stable übertragen.
3. Nach zulässiger Wiederaufnahme der Source-Lane das kleine Delta bevorzugt in #1043 selektiv integrieren. Keine neue parallele Karten-PR und kein isolierter Publisher.
4. Für die Produktverdrahtung ausdrücklich entscheiden, ob ein UI-Element den dargestellten Rasterwert oder die nächste Gitterstützstelle erklärt. Quellen-/Zeit-/Missingstatus und Bezeichnung müssen dieser Entscheidung entsprechen. Originale Daten-/Footprint-/GRIB-/Consumer-Qualifikation und Karten-/Exportanforderungen bleiben bestehen.
5. Reale MapLibre-Pixel bei Zoom, Pitch, Rändern und Zeitwechseln prüfen; dann Smartphone/Tablet/Desktop, Light/Dark, Touch, Fokus, Safe Areas und Reflow abnehmen. Browser-, Simulator- und physische Gerätebelege getrennt ausweisen.
6. Vollständige Source-/Build-/Daten-/Release-Gates ausschließlich im bestehenden autorisierten Prozess; Donor erst nach belegtem Stable-Transfer schließen.

## Quellen und vorbereiteter Nutzer-Changelog

- [MapLibre Image Sources](https://maplibre.org/maplibre-style-spec/sources/#image): deklarierte Bildecken. Daraus allein folgt kein ursprünglicher physischer Zell-Footprint.
- [MapLibre Raster-Resampling](https://maplibre.org/maplibre-style-spec/layers/#raster-resampling): Nearest-Texturfilter für die Rasterdarstellung. Die Spezifikation ersetzt keine konkrete GPU-Abnahme.
- [Bestehende #1043-Geometrieevidenz](https://github.com/MeteoMartini/MID/pull/1043#issuecomment-7656071409): Parentbezogene zweiachsige Gegenbeispiele und Ownerkontext.

Vorbereiteter Changelog für eine spätere tatsächlich qualifizierte UI-Integration: „Die Kartenabfrage kann ausdrücklich den Wert des dargestellten Rasterpixels anzeigen. Fehlende gemeinsame Daten und echte Nullwerte bleiben unterscheidbar; Modelllauf und Gültigkeitszeit bleiben zugeordnet.“ Dieser Text wird hier nicht als bereits veröffentlichte App-Funktion ausgegeben.
