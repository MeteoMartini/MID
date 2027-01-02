# Niederschlagsart im Nowcast-Diagramm und im DWD-Radar

Auftrag des Projekteigentümers vom 01.01.2027. Basis: Stable 2027.1.1.12.

## Nowcast-Diagramm
Unter den 5-Minuten-Balken liegt auf derselben Zeitachse ein Band „Art“: Regen, Regen/Schnee, Schnee, gefrierender Regen, Graupel/Hagel oder nicht bestimmt, jeweils mit Farbe, Muster und Namen. Eine Schraffur im Balken scheidet aus, weil sie dort schon den Szenarioanteil zeigt.

- **Rückschau:** nächste DWD-Messung am Ort. Drei Messungen (jetzt, −30, −60 min) genügen und werden auch gelesen; fehlt eine Datei, gilt ihr Termin nicht als gemessen: In 48 h Originaldaten wurde gemessener Schnee zu 86 % als Schnee und zu 11 % als Regen/Schnee wiedergegeben, gemessener Regen zu über 99 % als Regen.
- **Bis +2 h:** letzte Messung am Ort fortgeschrieben (Prüfung unten).
- **Modell** nur dreifach: gefrierender Regen (erkennt das Radar kaum), ein vom Modell selbst erwarteter Wechsel als „Regen/Schnee“, und die Art außerhalb des DWD-Radars (gestrichelt umrandet). Wie gut diese Modellhinweise sind, ist nicht geprüft (n/a).
- Liegt die Modelltemperatur zu jedem Termin bei mindestens 10 °C, gilt Regen ohne weiteren Abruf; fehlt auch nur eine Temperatur, wird abgerufen. Hagel wird dann nicht gesondert genannt.
- Texte „Regen 14:20–15:00 Uhr“ und „Modell (>2 h): Regen bis“ nannten auch Schnee „Regen“ und sagen jetzt „Niederschlag“.

## Radarkarte
Im DWD-Radar zeigt der Schalter „Niederschlagsart“ Zeichen auf dem Echo: Schneekristall = überwiegend Schnee, Tropfen mit Kristall = Übergang Regen/Schnee, roter Tropfen über roter Welle = gefrierender Regen, Körner = Graupel/Hagel, „?“ = nicht bestimmt, ohne Zeichen = Regen (bis 2027.1.1.24 Muster, siehe Nachtrag). Die Radarfarbe zeigt weiter allein die Stärke. Das gilt für die Messung und bis +120 min.

## Quelle
DWD HymecNG (Open Data, 1 km, alle 5 min, rund 65 kB): polarimetrisches Radar mit interpolierter 2-m-Feuchttemperatur der Stationen. Klassen laut Legende in der Datei. Der Abruf bestand im Worker bereits.

## Verfahren
1. Mittelung auf 2-km-Zellen über 10 km: Schneeanteil ab 2/3 Schnee, über 1/3 Übergang, sonst Regen; gefrierend ab 1/3.
2. Vorhersage: Die Art bleibt am Ort, denn sie hängt an Temperatur und Gelände. Nur das Echo aus DWD-RV zieht.
3. Neue Echos übernehmen die Art aus höchstens 20 km; Regen gilt bis 50 km weiter, wenn dort weder Schnee noch Übergang liegt. Sonst „nicht bestimmt“.
4. Graupel und Hagel nur als Messung, nie fortgeschrieben.

## Prüfung an Originaldaten
576 HymecNG-Dateien, 30.12.2026 12:55 bis 01.01.2027 12:50 UTC; gemessen mit dem ausgelieferten Modul gegen die spätere Messung, zweite Hälfte des Zeitraums:

| Vorlauf | Schneezone: Schnee / Misch / Regen | Regenzone: Schnee | nicht bestimmt |
|---|---|---|---|
| 0 min | 89 / 10 / 1 % | 0,1 % | 0 % |
| +60 min | 83 / 13 / 5 % | 1,1 % | 4 % |
| +120 min | 79 / 14 / 7 % | 1,6 % | 12 % |

Die Parameter wurden vor der Trennung in Hälften festgelegt; es ist eine Wetterlage. Ein mit dem Vorlauf wachsendes Übergangsband war in allen Zeitschritten gleich gut oder schlechter und entfällt.

Gegen stündliche Stationsmeldungen (DWD POI, rund 24 h, Orte mit gemeldetem Niederschlag): Regenzone 847 von 863 Regen; Schneezone 121 von 187 Schnee, 43 Regen, 23 gefrierender Regen.

## Grenzen
- **Gefrierender Regen:** 63 Stationsmeldungen, HymecNG erkannte keine. Die Anzeige sagt das und verweist auf amtliche Glatteiswarnungen. Symbole für gefrierenden Niederschlag aus dem Regionalmodell bleiben zusätzlich sichtbar.
- Mischphase ist die unsicherste Klasse, auch laut DWD-Veröffentlichung (Trefferquote 0,23, Steinert u. a. 2021). Darum heißt sie „Übergang“.
- Frontdurchgänge mit rascher Temperaturänderung, Sommerlagen und der Gebirgsrand sind nicht geprüft. Keine amtliche Warnung.

## Frühere Entscheidung
HymecNG wurde mit 0.9.39.5 aus der Karte genommen, um nur einen Weg zu haben; eine fachliche Ablehnung ist dort nicht genannt. Der Grundsatz bleibt: je Radarquelle genau eine Flächendarstellung. OPERA nutzt weiter Echo und Regionalmodell.

## Nebenbefund
ICON-D2 mit Wettercode für gefrierenden Regen und Frost erschien in der Modellphase als „Regen“, weil die Regenmenge zuerst geprüft wurde. Behoben, Test `tests/unit/radar-phase-freezing-d2.test.ts`.

Quellen: https://opendata.dwd.de/weather/radar/composite/hymecng/ · https://journals.ametsoc.org/view/journals/wefo/36/5/WAF-D-20-0232.1.xml · https://doi.org/10.1002/qj.4121

Entpacken und Mitteln laufen im Radar-Thread, damit Tippen nicht darauf wartet.

## Nachprüfung in beiden Karten (01.01.2027, 21–22 Uhr MEZ, Stable 2027.1.1.20)
Echter Worker und echte DWD-/EUMETSAT-/OPERA-Daten im Browser, Regen-Schnee-Lage mit Kaltfront; Open-Meteo war dabei nicht angebunden.

| Befund | Ursache | Lösung |
|---|---|---|
| Radarbild der Wetterkarte blieb leer, damit fehlte auch die Art | `maps.dwd.de` brauchte 3–27 s, der Worker wartet 7 s. Der Ersatzserver `brz-maps.dwd.de` (0,7–3,8 s) kennt den Alias `dwd:Niederschlagsradar` nicht | Dort wird `dwd:Radar_rv_product_1x1km_ger` abgefragt: in 5 Ausschnitten (je 65.536 Bildpunkte) kein einziger abweichender Bildpunkt |
| Umfeldkarte zeigte DWD-Radar und Satellit nicht, wenn der Datendienst eine andere Adresse hat als die App (native Apps) | `ImageQuadLayer` lud ohne CORS-Anforderung, WebGL verwirft solche Bilder | `crossOrigin='anonymous'` für http(s)-Bilder |
| Umfeldkarte nutzte für die Art auch in Deutschland OPERA und Modell, ersetzte dafür das DWD-Radar und galt nur für „Jetzt“ | eigener älterer Weg | In Deutschland dieselbe DWD-Messung und dieselben Muster wie in der Wetterkarte, von −45 bis +120 min. OPERA mit Modell bleibt außerhalb Deutschlands und als Ersatz, wenn die DWD-Messung fehlt |
| Muster und Text flackerten bei jedem Bild der Wiedergabe (rund 0,5 s je Termin) | Laden erst nach dem Terminwechsel | Nächster Termin wird bei laufender Wiedergabe vorgeladen, fertige Muster werden wiederverwendet |
| Erklärung stand weit unter der Karte, Deckkraft war nicht regelbar | nur für OPERA vorgesehen | Legende direkt unter der Karte mit fester Reihenfolge, Regler auch für DWD |

Die Muster liegen jetzt weiter auseinander, damit die Radarfarbe lesbar bleibt. Die Zuordnung der Art selbst ist unverändert.

## Nachtrag 02.01.2027: Zeichen statt Muster
Der Projekteigentümer wies darauf hin, dass kleine Kreise für Schnee an Graupel, Schneegriesel oder Hagel erinnern. Das trifft zu: Der DWD zeichnet auf seinen Karten Punkte für Regen, Sterne für Schnee und rote Schlangenlinien für gefrierenden Regen; Graupelkörner sind rund.

| Art | bisher | jetzt | Anlehnung |
|---|---|---|---|
| Schnee | Kreise | sechsarmiger Kristall | Stern (WMO/DWD) |
| Regen/Schnee | Schraffur | blauer Tropfen mit Kristall | Regen- und Schneezeichen (WMO ww 68) |
| gefrierender Regen | rote Kreuzschraffur | roter Tropfen über roter Welle | rote Schlangenlinie (DWD) |
| Graupel/Hagel | Dreieck | drei Körner | eigene Wahl; WMO nutzt Dreiecke, die Laien als Warnzeichen lesen |

Jedes Zeichen bleibt vollständig und sitzt auf einem Echo der eigenen Art, in einem am Boden verankerten Raster von 44 px. Auch kleine einzelne Echos erhalten eines. Gefrierender Regen und Graupel/Hagel gehen häufigeren Arten vor. Die Zeichen stehen für die Art in ihrem Feld, nicht für einzelne Messpunkte. Einteilung, Messung und Vorhersage sind unverändert.

Im Browser mit DWD-Daten vom 02.01.2027, 08:10–08:15 Uhr geprüft: Wetterkarte hell und dunkel, Umfeldkarte dunkel. Gefrierender Regen und Graupel nur auf einem Farbblatt, nicht in einer echten Lage.

Quellen: https://www.wetterdienst.de/Deutschlandwetter/Thema_des_Tages/2075/wie-ist-das-wetter-ww · https://www.meteoschweiz.admin.ch/wetter/wetter-und-klima-von-a-bis-z/graupel.html
