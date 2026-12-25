# Höhenangaben in amtlichen DWD-Warnungen

Stand: 25.12.2026, Basis v0.9.85.683

## Befund
Der DWD liefert zu jeder Gemeindewarnung einen Höhenbereich (`ALTITUDE`, `CEILING`; im CAP `altitude`, `ceiling`), angegeben in Fuß über Meer. 0 bedeutet ab Meeresniveau, 9842,52 ft (3000 m) keine Obergrenze. MID las die Felder nicht aus. Die Höhe stand nur im Fließtext der Meldung, nicht in Titel, Gültigkeitszeile, Ereignis-Timeline und Bergliste.

Stichprobe vom 25.12.2026, etwa 08:27 MEZ: 9 von 22 Einträgen waren höhengebunden (Glätte und Schneefall ab 1000 m, Sturmböen ab 1500 m). In allen neun nannte der Meldungstext dieselbe Höhe wie das Feld.

## Umsetzung
- Worker: `dwdAltitudeRange` rechnet in Meter um und liefert `altitudeMinM`/`altitudeMaxM`. Fehlende oder widersprüchliche Werte bleiben offen.
- CAP-Ersatzweg: Treffen mehrere Gebiete denselben Ort mit verschiedenen Bereichen, wird keine Höhe genannt.
- Zwei Warnungen, die sich nur in der Höhe unterscheiden, werden nicht mehr zusammengelegt.
- Anzeige: „Nur oberhalb 1000 m“ steht am Anfang der Gültigkeitszeile. In der Warnkarte ordnet ein als MID gekennzeichneter Satz den gewählten Ort ein. Näher als 100 m an der Grenze wird keine Lage behauptet.

## Grenzen
- Die Warnung wird nie ausgeblendet, herabgestuft oder anders gezählt. Warnstufe und amtlicher Text bleiben unverändert.
- MeteoSchweiz füllt dieselben CAP-Felder in Metern (geprüft am 25.12.2026: 0/1800, 1800/3000, 2000/3000). MID liest sie nur für diesen Absender in Metern; 3000 m heißt „keine Obergrenze“. Beispiel Albulatal: Die Regenwarnung gilt nur unterhalb 1800 m, der Meldungstext nennt das nicht.
- Der MeteoAlarm-Kartendienst lässt die Höhe weg. Gewinnt beim Zusammenführen seine Fassung derselben Meldung (gleiche Kennung, gleicher Ausgabezeitpunkt), übernimmt MID die Höhe aus der CAP-Fassung.
- Andere MeteoAlarm-Länder bleiben ohne Höhenangabe: Einheit und Bedeutung ihrer Felder sind nicht geprüft. Österreich, Italien, Frankreich und Tschechien lieferten in der Stichprobe keine.
- Keine Änderung der Prognose.

## Abgeschnittene Texte
Geprüft und nicht gefunden: Beschreibung, Handlungsempfehlung und Titel werden weder im Worker noch in der App gekürzt. Mit den echten Warnungen für Garmisch-Partenkirchen (25.12.2026) war bei 320 und 390 px in Karten und Timeline kein Text abgeschnitten.

## Prüfung
`tests/unit/mid-warning-altitude.test.ts`
