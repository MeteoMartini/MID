# Umfeldkarte: Wetterbild füllt den sichtbaren Ausschnitt (#853)

**Ursache:** Radar, Satellit und OPERA wurden fest für 2,8° × 1,3° angefordert. MapLibre passt diesen Bereich in die Karte ein; bei jedem breiteren Format blieb daneben Grundkarte ohne Wetterbild, die wie „trocken“ aussah.

**Lösung:** `src/surroundingsRasterExtent.ts` leitet aus Fokusbereich und gemessener Kartengröße den tatsächlich sichtbaren Bereich ab. WMS-Anfrage, OPERA-Abtastung und Bildecken verwenden dieselbe Geometrie.

- WMS in EPSG:3857 statt EPSG:4326. Dieselben Dienste liefern der großen Karte über denselben Proxy bereits EPSG:3857. OPERA-Zeilen liegen in Mercator-Abständen statt in gleichen Breitengraden.
- Unverändertes Budget von höchstens 131.072 Bildpunkten. Bis rund 1.100 px Kartenbreite bleibt ein Bildpunkt feiner als das 1-km-Radarraster.
- Die Zulassung einer Quelle wird weiterhin nur im bisherigen Fokusbereich geprüft. Ein fernes Echo belegt keine Abdeckung am gewählten Ort.
- Nach Drehung oder Größenänderung wird die Karte neu eingepasst und erst nach 160 ms Ruhe neu angefragt.
- Kamera, Ortsauswahl, Temperaturen, Zeiten, „Karte öffnen“ und Wolkenansicht bleiben unverändert.

**Grenzen:** Das Phasenraster reicht nur ±0,95° × ±0,65° um den Ort. Echos außerhalb erscheinen mit eingeschalteter Niederschlagsart als „Phase offen“, nicht als geratene Art. Flächen außerhalb der Radarabdeckung bleiben transparent; eine sichtbare NoData-Kennzeichnung ist nicht Teil dieses Pakets. Originalpixel der Anbieter und physische Geräte sind hier nicht geprüft.

Vorarbeit: #937. Übernommen wurde das Ziel, nicht der Codebestand.
