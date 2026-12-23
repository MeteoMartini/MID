# Umfeldkarte: Wetterbild füllt den sichtbaren Ausschnitt (#853)

**Ursache:** Radar, Satellit und OPERA wurden fest für 2,8° × 1,3° angefordert. MapLibre passt diesen Bereich in die Karte ein; bei jedem breiteren Format blieb daneben Grundkarte ohne Wetterbild, die wie „trocken“ aussah.

**Lösung:** `src/surroundingsRasterExtent.ts` leitet aus Fokusbereich und gemessener Kartengröße den tatsächlich sichtbaren Bereich ab. WMS-Anfrage, OPERA-Abtastung und Bildecken verwenden dieselbe Geometrie.

- WMS in EPSG:3857 statt EPSG:4326. Dieselben Dienste liefern der großen Karte über denselben Proxy bereits EPSG:3857. OPERA-Zeilen liegen in Mercator-Abständen statt in gleichen Breitengraden.
- Unverändertes Budget von höchstens 131.072 Bildpunkten. Bis rund 1.100 px Kartenbreite bleibt ein Bildpunkt feiner als das 1-km-Radarraster.
- Die Zulassung einer Quelle wird weiterhin nur im bisherigen Fokusbereich geprüft. Ein fernes Echo belegt keine Abdeckung am gewählten Ort.
- Nach Drehung oder Größenänderung wird die Karte neu eingepasst und erst nach 160 ms Ruhe neu angefragt.
- Kamera, Ortsauswahl, Temperaturen, Zeiten, „Karte öffnen“ und Wolkenansicht bleiben unverändert.

**Grenzen:** Das Phasenraster reicht nur ±0,95° × ±0,65° um den Ort. Echos außerhalb erscheinen mit eingeschalteter Niederschlagsart als „Phase offen“, nicht als geratene Art. DWD-Radar zeichnet die Grenze seiner Abdeckung selbst ins Bild (grau mit Randlinie). Bei OPERA bleiben Flächen ohne Daten transparent; eine Kennzeichnung dafür ist nicht Teil dieses Pakets. Safari/WebKit und physische Geräte sind nicht geprüft.

**Originalbilder, 23.12.2026, Tablet-Anfrage 595 × 220 px in EPSG:3857, direkt beim Anbieter:** DWD `Radar_rv_product_1x1km_ger` 14:10 UTC, EUMETSAT `mtg_fd:rgb_geocolour` 13:50 UTC und DWD `Satellite_meteosat_1km_euat_rgb_day_hrv_and_night_ir108_3h` 12:00 UTC liefern jeweils ein vollständiges Bild. Geprüft per Sichtkontrolle, nicht über den MID-Proxy.

Vorarbeit: #937. Übernommen wurde das Ziel, nicht der Codebestand.

## Zeitschritte ohne Ausblenden, PseudoSat wie im Kartenbereich (Nutzerauftrag 23.12.2026)

**Ursache:** Beim Wechsel des Termins wurde das Wetterbild entfernt, bevor das neue geladen war; das Wolkenbild wurde je Termin sogar neu aufgebaut. Für künftige Radartermine fehlte jeder Hintergrund, weil es kein Satellitenbild gibt.

- `src/heldMapFrame.ts`: Das gezeichnete Bild bleibt, bis der Nachfolger gezeichnet ist; die Überblendung übernimmt der vorhandene `ImageQuadLayer`. Während der Wartezeit nennt die Statuszeile Quelle und Zeit des noch sichtbaren Bildes. Temperaturen bleiben mit ihrem eigenen Bild sichtbar.
- **Bewusste Vertragsänderung:** Bisher durfte beim Laden kein älteres Bild erscheinen. Jetzt darf es das, aber nur mit eigener Zeitangabe und nur, solange der Abruf läuft. Schlägt er fehl oder gibt es kein Original, verschwindet das Bild wie bisher.
- Künftige Radartermine erhalten wie im Kartenbereich das PseudoSat-Bild als Hintergrund: nächstes Modelloriginal innerhalb von 90 Minuten, nur Wolken, als Modellprognose gekennzeichnet. Niederschlag kommt dort allein aus dem Radar-Nowcast.
- Grundkarte und Deckkraft des PseudoSat-Bildes entsprechen dem Kartenbereich, einschließlich der dort gewählten Deckkraft.

## Trockene Bilder und Datenlücken (Rest aus #937)

- **Bild ohne Echos:** Ein geladenes, aber durchsichtiges DWD-Bild galt als Fehler („Radarbild nicht verfügbar“ mit „erneut laden“), bei Vorhersageschritten also bei jedem trockenen Termin. Jetzt steht dort Quelle, Art und Zeit mit „keine Echos dargestellt, Abdeckung nicht bestätigt“. Das ist keine Trockenheitsaussage. Zum aktuellen Termin prüft weiterhin OPERA unabhängig.
- **Entfernte Echos:** Liegen Echos nur außerhalb der näheren Umgebung, bleibt das Bild sichtbar, mit demselben Hinweis für den Ort.
- **OPERA ohne Daten:** Zellen ohne Messung werden neutral grau gezeichnet und in der Statuszeile erklärt. Gemessene Zellen ohne Echo bleiben durchsichtig.
