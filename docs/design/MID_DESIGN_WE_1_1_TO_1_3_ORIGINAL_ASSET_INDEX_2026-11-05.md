# MID Design-WE 1.1–1.3 – Originalbild-Inventar und Provenienz

**Byte-Importstand 19.12.2026:** Die zwölf im ursprünglichen #661-Inventar zugeordneten PNG-Referenzen sind unverändert physisch unter `docs/design/references/` abgelegt. PNG-Signatur, Abmessungen, Bytezahl, SHA256 und Git-Blob wurden aus den tatsächlich materialisierten Originalbytes geprüft. Die sechs A/B/C-Zusatzkopien sind SHA256-byteidentisch; pro Original bleibt genau eine kanonische Datei. Keine Neukompression, keine Screenshots als Originalersatz.

**Vorbereitungsbasis:** promovierte v0.9.85.636 `1e534043e53ab88b9e921db33c90d50b5cfd9718` / Tree `cbf8830d968a71c61a616cd4f40eeea6fb346ba8`. Der erste gesicherte Import erfolgte auf .635; diese Fortschreibung erhält sämtliche tatsächlichen .636-Stable-Dateien. Dies ist ausschließlich eine separate Dokumentationsvorbereitung: DRAFT / NO_TARGET / NO_QUEUE / NO_READY. Keine heutige App-/Geräte-/Bildtreue-Abnahme und noch kein Stable-Transfer. Vor Integration auf tatsächlicher neuer Stable erneut qualifizieren.

## Originale und echte relative Dateilinks

Die Ablagenamen sind plattformverträgliche ASCII-Aliase. Originalnamen und unveränderte Bytes stehen vollständig im [maschinenlesbaren Manifest](references/MID_DESIGN_WE_ORIGINALS_MANIFEST.json). Private Library-IDs, Freigabetokens und Workspacepfade werden nicht veröffentlicht. `MID/Designs` ist der tatsächliche ursprüngliche Ordnername; Heute-A/B/C und Vergleich stammen aus `MID`.

| Originalname | Reale Referenzdatei | Originalbytes | Pixel | SHA256 |
| --- | --- | ---: | --- | --- |
| `MID_Design-WE_Heute_A.png` | [heute-a.png](references/we-1-1/heute-a.png) | 241507 | 780 × 2724 | `660bdc75ea2ee1cf9e3e28706caf1470f0e11febfea5066035136663dbfbf748` |
| `MID_Design-WE_Heute_B.png` | [heute-b.png](references/we-1-1/heute-b.png) | 310895 | 780 × 2552 | `8a3c8794e384b1ec2bad7307780d89de8e8bb5ed1abc0628425cfd00d850be62` |
| `MID_Design-WE_Heute_C.png` | [heute-c.png](references/we-1-1/heute-c.png) | 245010 | 780 × 2704 | `5c83316898c23911ff3343911691027d0d5ea9e6bdfcd7c36ae39817a6ededc9` |
| `MID_Design-WE_Heute_Vergleich.png` | [heute-vergleich.png](references/we-1-1/heute-vergleich.png) | 1247030 | 2076 × 2465 | `1fcd2e7a8c7aaa3d3c7a4e5cd2a7d6dda0ba4025cc75e8f01acbf66dc9d9e09e` |
| `Premium-Wetterapp für Köln.png` | [heute-kombinierte-richtung-koeln.png](references/we-1-1/heute-kombinierte-richtung-koeln.png) | 1608199 | 941 × 1672 | `3113a2642e27ac9ab57b79478498f1d47d694a2eb6f1a55f052e86f33663a909` |
| `MID Wetter‑App: 14‑Tage‑Redesign.png` | [14-tage-gesamtbild.png](references/we-1-1/14-tage-gesamtbild.png) | 1983619 | 1536 × 1024 | `a4b4cf36a23261ae2f38888da2444370389978af9a20997bcaf2ea70b059f8ff` |
| `image-gen-1(20261102-215747).png` | [7d-kompakte-tageszeilen.png](references/we-1-2/7d-kompakte-tageszeilen.png) | 1905205 | 1122 × 1402 | `2eb0efaed8978567e21f4aa231325e2b667ac59b9988a01a61173334fedf6feb` |
| `image-gen-2(20261102-215750).png` | [7d-parameterdiagramme.png](references/we-1-2/7d-parameterdiagramme.png) | 1949727 | 1122 × 1402 | `55aa9fd85e406f911426c3aa4a8d7e109d847374017afdd5cbc936983869345f` |
| `image-gen-3(5).png` | [7d-tagesmatrix.png](references/we-1-2/7d-tagesmatrix.png) | 2000351 | 1122 × 1402 | `d7e38b9137c051d7e5be5a68c8e84f54371d9f786ea874f40ca5c71b0a91e2d6` |
| `image-gen-1(20261102-220554).png` | [7d-originale-skybar.png](references/we-1-2/7d-originale-skybar.png) | 2084168 | 1122 × 1402 | `03d48f4df29893efedd444b9d93c809e056cfca20730691eb8e339c5f510eb72` |
| `image-gen-2(20261102-220557).png` | [7d-diagramme-mit-skybar.png](references/we-1-2/7d-diagramme-mit-skybar.png) | 2145147 | 1122 × 1402 | `f295e724cd834bf3b991c580fd2674018023254220cbb89db4dd967d3f3aec49` |
| `image-gen-3(6).png` | [7d-tagesmatrix-weitere-variante.png](references/we-1-2/7d-tagesmatrix-weitere-variante.png) | 2049791 | 1122 × 1402 | `eac686abca35dcb03c2b63959f11a293cd41f8f6382dad1fbc3f7a6854701925` |

## Byteidentische Varianten

A/B/C `(1)` und `(2)` werden ausschließlich nach tatsächlichem SHA256-Vergleich derselben kanonischen PNG zugeordnet. Ihre Originalnamen bleiben im Manifest; keine eigenständige Variante wird stillschweigend entfernt. Die Originalquellen bleiben erhalten. Fünf weitere `image-gen-3`-Originale sind ohne belegte WE-Zuordnung ebenfalls an der Quelle erhalten; sie werden nicht erfundenen Versionen zugewiesen oder als hier importiert bezeichnet.

## Bedeutung und Grenzen

- Illustrative Entwurfsbilder sind keine Wetterbeobachtungen, Modellläufe, amtlichen Warnungen oder aktuellen Produkt-Screenshots. Beispielwerte niemals produktiv verwenden.
- Die dokumentierten Nutzerentscheidungen stehen in [Entscheidungen und visuelle QA](MID_DESIGN_WE_1_1_TO_1_3_DECISIONS_AND_VISUAL_QA_2026-11-05.md); aktuell promovierte Fach-/Designverträge haben Vorrang.
- `A/B/C` sind historische Entwurfskennungen, keine neuen sichtbaren App-Modi; reale Ansichten heißen Übersicht, Diagramme und Tabelle.
- WE-1.3-Text-/Handoff-Unterlagen und .415/.416 sind historische Referenzen, keine heutige Source- oder Freigabeautorität. Historische Code-ZIPs werden nicht importiert.
- `docs/design/` ist kanonisch; kein zweites `.docs/Design/`-Verzeichnis.

## Abnahme vor Abschluss von #661

Der frühere Rohbyte-Blocker ist für die zwölf benannten PNG-Referenzen behoben. Verbindlich bleiben vollständiger Git-Tree-/Blob-Readback, Manifest-/Link-/Dubletten-/PNG-Prüfung, normale fachlich passende Source-/Installer-/Signer-/Consumer-/Produktionsgates und tatsächlicher Stabletransfer. Ein gesicherter Draft ist kein Produktionsabschluss. Keine Schließung allein durch diese Dokumentation.

Die Originale erhöhen die Source-/Snapshot-Übertragungsgröße um 17770649 Byte; sie liegen außerhalb von `src/` und `public/` und werden nicht als neue App-Runtimebilder eingebunden. Die unveränderten 64-MiB-Native-Source-/128-MiB-Snapshot-Grenzen werden vor Integration geprüft, nicht angehoben. Eine genaue Messung des neuen nativen Source-/Snapshot-Artefakts auf der aktuellen Integrationsbasis steht noch aus; aus historischen Artefaktgrößen wird keine Budgetfreigabe abgeleitet.
