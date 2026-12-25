# Pollenflug: vollständige DWD-Regionen

Stand 25.12.2026, Basis v0.9.85.691, Quelle DWD-Geoserver `dwd:Pollenflug` (Produktstand 25.12.2026).

## Befund

- Der DWD liefert 27 Pollenregionen in 54 Teilflächen. Sieben Regionen (11, 12, 20, 31, 102, 112, 121) kommen als mehrere Features mit derselben `CELL_ID`.
- Der Worker behielt je Region nur die erste Teilfläche. Bei „Geest, Schleswig-Holstein und Hamburg“ war das ein Vieleck mit vier Punkten.
- Die App las `MultiPolygon` nicht und zählte Löcher zur Region.
- Folge: Auf 43 % der Fläche aller DWD-Pollenregionen fehlte der Pollenflug ohne Hinweis, darunter Berlin, Hamburg, München, Stuttgart, Bremen und Kiel.
- Unabhängig davon verglich die App den Kalendertag „2026-12-25“ mit dem DWD-Zeitstempel „2026-12-25T00:00:00Z“. Sie fand nie einen Wert und zeigte auch in Regionen mit Flächentreffer „DWD-Angaben unvollständig“.
- Der DWD schreibt „Beifuß“, MID erwartete „Beifuss“. Dadurch galt immer eine Pollenart als fehlend.
- Der Worker ließ beim Index nur 0–3 zu. Die amtliche Legende des Layers nennt sieben Stufen mit 0–6. Texte wie „geringe“ oder „hohe“ hätte die App nicht erkannt.
- Der Produktstand „01:00 MEZ“ entstand aus einem reinen Datum. Der DWD gab das Produkt um 11:00 MEZ aus (`SYSTEM_DATE`).

## Änderung

- Der Worker gibt jede Teilfläche als eigenes `Polygon` mit der Regionskennung aus (114 Polygone). Flächen mit Löchern stehen am Ende; so treffen auch ältere App-Stände die richtige Region.
- Je Region, Pollenart und Tag gibt es genau eine Zeile (648 statt 1.296). Widersprechen sich Teilflächen, gilt der Wert als fehlend, nicht als 0 und nicht als Höchstwert.
- Statt des Vollabrufs (25,3 MB) lädt der Worker die Werte ohne Geometrie und danach die Flächen für eine Pollenart und einen Tag (zusammen 2,0 MB, inhaltsgleich).
- Der Worker gibt „Beifuß“ unter dem erwarteten Namen aus.
- Die sieben Stufen der DWD-Legende werden auf die DWD-Codes 0, 0-1 … 3 abgebildet. Der Text gilt zuerst, bei unbekanntem Wortlaut der Index. Der Test `dwd-pollen-native-missing-provenance` erlaubt deshalb jetzt 0–6 statt 0–3 (bewusste Vertragsänderung nach amtlicher Legende).
- Vorhersagetage sind Kalendertage, im Worker und beim Einlesen in der App. Der Produktstand kommt aus `SYSTEM_DATE`; fehlt er, nennt die App den Abruf.
- Vor der täglichen Ausgabe reicht das Produkt des Vortags nur noch über zwei Tage. Das gilt nicht mehr als Datenlücke; fehlende Werte innerhalb der Tage weiterhin.
- `src/pollenRegion.ts` wertet `Polygon`, `MultiPolygon` und Löcher aus.
- Die App wartet bis zu 20 s statt 9 s auf dieses Nebenmodul. Gemessen am 25.12.: neuer Weg 14 von 14 Abrufen erfolgreich, meist 2–3 s, zweimal rund 9 s, einmal 25 s; Vollabruf 3–29 s, einmal nach 60 s unvollständig.

## Nachweis

- Raster über Deutschland, flächengewichtet, gegen die vollständigen DWD-Flächen: Deckung 56,9 % → 100 %, keine mehrdeutigen Punkte. Alter App-Code mit neuer Worker-Antwort: 100 %, keine abweichende Region.
- Alle 1.296 Einzelwerte des Vollabrufs stimmen mit den 648 Zeilen überein.
- Alle Werte des Prüftags waren „keine“ (Winter). Höhere Stufen sind nur mit Testdaten nach der amtlichen Legende geprüft; der genaue Wortlaut des Dienstes in der Saison ist n/a.

## Entfernt

Die MET-Norway-Ersatzvorhersage im Worker war nicht mehr angeschlossen und fachlich fehlerhaft (Mengen eine Stunde zu früh, fehlende Werte als 0). Sie ist mit weiteren nie aufgerufenen Hilfsfunktionen entfernt. Drei Regressionen verbieten ihren Anschluss weiterhin. Der Eintrag im Dienststatus entfällt.
