# Fluggebietskarten (24.12.2026)

## Warum sie bisher fehlten
Der Auftrag vom 10.12.2026 (#446) lag nur als Referenzcode auf `chatgpt/v0.9.85.601-aviation-area-reference-qa`
(67 Dateien): nicht eingebunden, ohne Datenlieferung, ohne PR. Er setzte das DWD-Feld VIS (Sichtweite) voraus, das der
DWD seit 30.11.2026 nicht mehr offen bereitstellt. Diese Umsetzung ersetzt ihn mit einem Produzenten, einem
Datenmodul und einer Ansicht.

## Inhalt
„Flugmeteorologie → Fluggebietskarten“, gesamtes ICON-D2-Gebiet, „nächste 9 h“ und „9 bis 18 h“ ab der laufenden Stunde,
ungünstigster Wert oder einzelne Stunde, Verlauf am gewählten oder angetippten Punkt.

| Karte | Quelle (DWD ICON-D2) | Stufen |
|---|---|---|
| Untergrenze | CEILING − HSURF, über Grund, abgerundet | Colour State: 200/300/700/1500/2500 ft (RED, AMB, YLO, GRN, WHT, BLU) |
| Nebel | WW 45/48 | laut Definition Sicht unter 1 km; gewertet als RED, schraffiert |
| Gewitter, gefrierender Regen | WW 17, 95–99; 56, 57, 66, 67 | siehe unten |
| Vereisung | QC auf 45 Modellflächen bis 24.500 ft, T aus Druckflächen, HHL | unterkühltes Wasser, Stufen siehe unten, mit Unter- und Obergrenze |
| Böen | VMAX_10M, Höchstwert der Stunde davor | 28/34/48 kt (Bft 7, 8, 10) |

`CEILING` = Geländehöhe + 16.000 m bedeutet „keine“. Fehlende Zellen bleiben `null` und werden schraffiert, nie als „frei“ gezeigt.

## Warum keine Feuchteregel für Vereisung
Vergleich mit dem Wolkenwasser des Modells (Lauf 24.12.2026 12 UTC, +6 h, unter Null, ab 0,05 g/m³):
„RH ≥ 80 %“ markiert 55 % zu viel, „RH ≥ 90 %“ 39 %. Das gespeicherte Feld stimmt an 98,8 % von 1.500 Zufallspunkten
mit der Rechnung aus exakter Temperatur und exaktem Druck überein; Untergrenze, Wetter und Böen an 100 %.
Die Stufen beschreiben Wassergehalt, keine amtliche Vereisungsstärke.

## Nicht enthalten
Allgemeine Sichtweite, Gebirgswellen als eigene Gefahr, Jetstream-Achse mit Windgeschwindigkeit, Wolkenobergrenze der Gewitter. Keine amtliche Flugwetterberatung, kein GAFOR, kein SIGMET.

## Betrieb
`flightFrames` (27 Termine stündlich) und `flightIcingFrames` (9 Termine, alle 3 h) im Synoptik-Index, rund 7,6 MB je Lauf.
Bauzeit 81 bis 119 s mit offenen Verbindungen (vorher 214 s), höchstens 300 s. Optional: Ein fehlendes Feld lässt nur diese Karte
aus; bei knappem Speicherbudget entfallen die fernsten Termine zuerst.

## Farben nach Colour State (26.12.2026)
- Auftrag des Projekteigentümers. Die GAFOR-Höhenstufen (500/1000/2000/5000 ft) entfallen als Farbstufen; die Untergrenze steht weiter in Fuß in der Tabelle.
- Grenzen und Bezug auf die Hauptwolkenuntergrenze (ab 5/8) wie beim GeoInfoDienst der Bundeswehr, DWD-Broschüre METAR/TREND/TAF. Der britische Colour State zählt schon ab 3/8 und teilt YLO; das Modellfeld passt zur deutschen Fassung.
- Der vollständige Colour State braucht die Sichtweite. VIS fehlt im DWD-Angebot für ICON-D2, ICON-D2-RUC und ICON-EU (geprüft 26.12.2026). Die Karte nennt deshalb die Einschränkung: Der echte Zustand kann schlechter sein, nie besser.
- Nebel unter 1 km kann AMB oder RED sein. Gewertet wird die ungünstigere Stufe. BLU+ (ab 20.000 ft) ist nicht ableitbar, das Feld endet bei 10.000 ft.
- Farbtöne rechnerisch auf Abstand bei Rot-, Grün- und Blauschwäche gewählt: kleinster Farbabstand ΔE76 24.

## Gefahren in LGT, MOD und SEV (26.12.2026)
Auftrag des Projekteigentümers. Eine Farbskala für alle Gefahren wie in den Vereisungskarten des DWD (ADWICE): LGT grün, MOD gelb, SEV rot.

| Gefahr | LGT | MOD | SEV | Grundlage |
|---|---|---|---|---|
| Vereisung in Wolken (unterkühltes Wasser) | 0,1 g/m³ | 0,6 g/m³ | 1,2 g/m³ | Vorhersageskala, wiedergegeben in FAA AR-01/91 |
| Böen am Boden | 28 kt | 34 kt | 48 kt | DWD: Windböen, Sturmböen, schwere Sturmböen |
| Gewitter (WW 17, 95–99) | – | – | immer | ICAO: starke Vereisung und Turbulenz sind mitgemeint |
| Gefrierender Regen (WW 66, 67) | – | – | immer | ADWICE setzt dieses Szenario stets auf SEV |
| Gefrierender Niesel (WW 56, 57) | – | leicht | mäßig, stark | eigene Festlegung |

- Die bisherigen Stufen 0,05/0,2/0,5 g/m³ entfallen; 0,05 bis unter 0,1 g/m³ steht in der Tabelle als „Spuren“.
- Verteilung im Lauf 26.12., 09 UTC (9 Termine, alle Gitterpunkte): ab 0,1 g/m³ 12,6 %, ab 0,6 g/m³ 2,7 %, ab 1,2 g/m³ 0,1 %.
- Grenze: Modelle können den Wassergehalt unterschätzen, und große Tropfen fehlen in dieser Größe. Starke Vereisung ist auch unter 1,2 g/m³ möglich. Kein Vergleich mit Pilotenmeldungen.
- Große MOD- und SEV-Gebiete tragen einen Namen, etwa „MOD ICE + GUST“ (Blöcke von rund 45 km, ab acht zusammenhängenden). Kleinere bleiben nur farbig.
- Kartenbasis: Küsten, Grenzen, Flüsse und Orte aus denselben Vektorkacheln wie die Umfeldkarte (`UnifiedVectorReference`), vorher vereinfachte Natural-Earth-Grenzen.

## Turbulenz, CAT, Windscherung und Cb (26.12.2026)
Auftrag des Projekteigentümers. Neue Datei `icon-d2-ft-HHH.bin` (`flightTurbulenceFrames`, 9 Termine, alle 3 h) und das Feld `echoTop` in `fa`.
Beides ist optional: Ohne die neuen Felder nennt die App die Lücke, die übrigen Gefahren bleiben sichtbar.

| Gefahr | LGT | MOD | SEV | Grundlage |
|---|---|---|---|---|
| Turbulenz ab 500 ft über Grund bis rund 16.000 ft | EDR 0,10 | 0,20 | 0,45 | Stufen ICAO; EDR aus TKE auf 34 Modellflächen |
| CAT FL180 bis FL390 | EDR 0,10 | 0,20 | 0,45 | Ellrod TI1, auf EDR abgebildet |
| Windscherung bis 2.000 ft über Grund | 3 kt/100 ft | 5 | 9 | ICAO: mäßig ab 5, stark ab 9; LGT eigene Festlegung |
| Gewitter (Cb) | – | – | immer | Bedeckung ISOL/OCNL/FRQ nach ICAO (50 %, 75 %), Obergrenze des 18-dBZ-Echos |

- **EDR aus TKE:** EDR³ = q³/(16,6·l), q² = 2·TKE, l = κz/(1+κz/500 m). 16,6 ist die Mellor-Yamada-Konstante, 500 m die Grenzlänge.
  Die Grenzlänge des DWD-Betriebs ist nicht geprüft; 150 m statt 500 m ändert EDR in 300 m Höhe um rund 13 %.
- **CAT:** TI1 = vertikale Windscherung × Deformation in vier Schichten zwischen 500 und 200 hPa, Wind über 1,25° × 1,75° gemittelt.
  ln EDR = a + b·ln TI1 nach Sharman und Pearson (2017): Mittel −2,953 und Streuung 0,602 der Flugzeugmessungen in 20.000–45.000 ft.
  Verteilung von ln TI1: ERA5, 48 Termine 2018–2021 über alle Monate, 30–60° N, Mittel −16,051, Streuung 1,138 → a = 5,536, b = 0,5289.
- **Übertragbarkeit auf ICON:** ICON global, 26.12. 06 UTC, +0/18/24 h, gleiche Rechnung: Mittel −15,71 bis −15,76, Streuung 1,13 bis 1,16;
  MOD auf 1,7 bis 2,3 % der Fläche je Schicht. ERA5-Wintertermine: Mittel −15,75 bis −15,99, MOD 0,4 bis 2,8 %.
- **Lauf 26.12. 09 UTC (starker Jet):** Turbulenz MOD 5 bis 10 %, SEV höchstens 0,3 %; CAT MOD 0 bis 33 %, SEV selten; Scherung MOD höchstens 0,2 %.
- **Grenzen:** ein Index statt des Verbunds der Weltvorhersagezentren; Kalibrierung gilt für die Fläche im Mittel, nicht für den Einzelfall;
  kein Vergleich mit Pilotenmeldungen. Gebirgswellen und Modellglättung können Turbulenz und Scherung unterschätzen lassen.
- **Bedeckung der Cb:** Anteil der Gewitterzellen an den betroffenen 45-km-Blöcken in der ungünstigsten Stunde. Die Wolke reicht höher als das Echo.
- **Betrieb:** Bauzeit des ganzen Pakets 132 s im Test (Grenze 300 s), rund 11 MB je Lauf, davon 3,8 MB neu.

## Lücken im Zeitraum (01.01.2027)
Anlass: Originalprüfung vom 31.12.2026 in #1045 (Kommentar 8256034324).

- **Zelle:** Fehlt in einer Stunde ein Wert, gilt „keine“ nicht mehr. Ohne Fund ist die Zelle schraffiert, ein Fund bleibt als Mindeststufe stehen.
  Dasselbe gilt für BLU; eine bekannte Einschränkung bleibt sichtbar.
- **Ort:** Die Kachel sagt „keine gefunden, Daten lückenhaft“. Ganz fehlende Stunden zählen je Quelle mit. Ein 3-h-Termin gilt für Stunden mit höchstens 1 h Abstand.
  Der Hinweis unter der Karte nennt die Zahl der Stunden, die Tabelle zeigt fehlende Stunden als Zeile.
- **Laden:** Eine fehlende oder ungültige Datei verwirft nicht mehr die übrigen. Prüfsumme, Lauf, Zeit und Achsen werden unverändert geprüft.
- **Cb-Bedeckung:** ISOL, OCNL oder FRQ steht nur da, wenn fehlende Zellen die Klasse nicht ändern können.
- **WMO-Code 98** (Gewitter mit Staub- oder Sandsturm) zählt als Gewitter. ICON erzeugt ihn nicht.
- **Datenbau:** Nicht aufsteigende oder fehlende Schichthöhen ergeben bei der Scherung „keine Daten“ statt 0. Im Betrieb nicht beobachtet.
  Wirkt erst mit einem Wissenschafts-Pin in MID-Data, der diesen Stand einschließt.

### Meteogramm und Streckenbriefing (gleiches Paket, #1045 Kommentare 8256315960 und 8256545643)
- **Meteogramm:** Vereisung, Turbulenz und Niederschlag ohne Daten sind grau („nicht beurteilbar“) statt leer. Die oberste Fläche hat keine Nachbarfläche darüber und bleibt bei Turbulenz grau.
- **Gemeinsame Scherungsrechnung:** nur bei Höhen, die von unten nach oben zunehmen; sonst keine Aussage. Gilt auch für den Eventplaner.
- **Gelände unter dem Meeresspiegel** wird nicht mehr auf 0 m gesetzt.
- **Streckenbriefing:** Scherung nur aus Flächen über Grund. Widersprüchliche Druckhöhen machen das Profil unvollständig. „Keine markante vertikale Schicht“ verlangt alle Flächen über Grund.
  Höhenbänder mit Lücken heißen „nicht durchgehend“, unbekannte Wolkenmengen stehen nicht als 0 %. Mittelwerte zählen nur bekannte Punkte.
- **Flugniveau Boden (SFC):** Der Datendienst macht aus 0 FL100 (`worker-src/30-push-events.js`, `Number(…)||100`). Die App setzt das angefragte Niveau selbst ein.
  Offen im Worker: dieser Ersatzwert und die Zeitauswahl ohne Höchstabstand. Schwellen sind überall unverändert.
