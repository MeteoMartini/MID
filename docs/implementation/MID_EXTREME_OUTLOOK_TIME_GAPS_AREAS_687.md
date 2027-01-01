# Extremwetter-Ausblick: Zeitbezug, Datenlücken, Flächenlage (Basis .687)

Geprüft mit ICON-D2-EPS-Originalmitgliedern vom 25.12.2026 (233 Rasterpunkte, 20 Mitglieder) und in der gebauten App mit Live-Daten.

## Behoben

| Befund | Ursache | Jetzt |
|---|---|---|
| Summen und Böen um eine Stunde verschoben | Stundenwerte gelten für die vorangegangene Stunde, gelesen wurde ab Index 0 | +0–6 h = Schritte 1 bis 6, auch im Langfristteil |
| Fehlende Stunden zählten als 0 | ICON-D2-EPS lieferte 45 von 49 Stunden | Letzter Zeitraum endet am tatsächlichen Modellende. Lücken ergeben „keine Daten“. 24-h-Summen sind dort Untergrenzen |
| Gewitter und Eisregen „kein Signal“ ohne Diagnosefelder | Fehlende Eingänge ergaben 0 % | Unbekannt, außer CAPE bzw. Temperatur und Niederschlag schließen die Gefahr aus |
| Schneefall als Starkregen | Gesamtniederschlag statt Regen | Feld `rain`; RUC-Summen stützen Regen nur bei überwiegend flüssigem Niederschlag |
| Temperaturgradient rund 8 % zu groß | Feste Schichtdicke 3,8 km | Hypsometrische Dicke 850–500 hPa, rund 4,1 km |
| RUC um das Alter des Laufs versetzt | Vorlaufstunden statt Gültigkeitszeit verglichen | Vergleich nach Gültigkeitszeit, mindestens halbe Überdeckung |
| RUC-CIN 0 galt als fehlend | `0||999` | 0 bleibt 0 |
| KONRAD3D ohne Wirkung auf die Karte | Nur die Zusammenfassung wurde erhöht | Das Wahrscheinlichkeitsfeld selbst wird erhöht |
| Gefahrenflächen rund 28 km nördlich und 25 km westlich versetzt, stärkste Region fehlte in der Liste | Ursprung aus `bounds` statt aus dem Raster | Ursprung aus den Rasterpunkten; der Originalwert benennt die Fläche |
| Ausblick fiel ganz aus | HTTP 429 des Prognosedienstes sperrte auch den Ensembledienst | Getrennte Sperren je Dienst |
| Alte Teilabrufe mit anderem Startzeitpunkt gemischt | Zugriff über Index | Alle Zeilen auf dieselbe Startstunde gebracht |
| Falsche Regionsnamen | Zu wenige Bezugspunkte | Ergänzt (u. a. Nordengland, Südschweden, Loire-Region, Pommern) |

Dazu: gemeinsamer Zwischenspeicher im Worker (30 min; bei Ausfall bis 3 h, dann als veraltet markiert), Signal auf den Zeitraum- und Gefahrenknöpfen, Legende auf Smartphones unter der Karte, „Eisregen“ statt „Glätte/Eisregen“, weil Glätte nicht bewertet wird.

## Entscheidung des Projekteigentümers vom 25.12.2026

**Regen und Schnee folgen den DWD-Schwellen** aus `src/dwdWarnings.ts`; ein Unit-Test vergleicht beide Quellen.

| Stufe | Regen 1 / 6 / 12 / 24 h (mm) | Schnee bis 800 m, 6 / 12 / 24 h (cm) | Schnee über 800 m (cm) |
|---|---|---|---|
| I2 | 15 / 20 / 25 / 30 | 5 / 10 / 15 | 5 / 10 / 15 |
| I3 | 25 / 35 / 40 / 50 | 10 / 15 / 30 | 20 / 30 / 40 |
| I4 | 40 / 60 / 70 / 80 | 20 / 25 / 40 | 30 / 50 / 60 |

- I1 hat dieselben Mengen wie I2 und erscheint deshalb nicht einzeln: Der DWD kennt für Regen keine Stufe 1, leichter Schneefall wäre im Winter fast überall dargestellt.
- Die bisherigen Höhenfaktoren für Schnee (1,5 und 2) entfallen zugunsten der DWD-Werte über 800 m. Der DWD entscheidet dort im Einzelfall.
- `rapid-extreme.json` enthält RUC-EPS-Wahrscheinlichkeiten für 15/25/40/60 mm und 20/35/60/90 mm. Der Worker ordnet sie den neuen Stufen zu; die Datenversorgung bleibt unverändert.
- Der Langfristteil nutzt dieselben 24-h-Werte.

**12- und 24-h-Summen** dürfen vor dem gewählten Zeitraum beginnen, frühestens jetzt. Sie zählen dort, wo sie enden und mindestens zur Hälfte liegen. Damit ist Dauerregen ab +6–12 h (12 h) und ab +12–24 h (24 h) erfassbar. Nach dem Ende des Regens kann eine Summe den folgenden Zeitraum noch mit niedrigerer Stufe kennzeichnen.

## Höhe und Niederschlagsart

Mit Geländehöhe rechnet die Quelle Temperatur und Mitgliederwerte um und bestimmt Regen oder Schnee neu. Beispiel Tirol, 25.12.: Modellzelle 2280 m mit 1,2 bis 1,9 cm Schnee je Stunde, umgerechnet auf 2041 m fast nur Regen. Der Ausblick fordert deshalb `elevation=nan` an: unveränderte Modellwerte und die Höhe der Modellzelle. Der Langfristteil zählt für Regen und Schnee die ohnehin geladenen 40 Mitglieder direkt aus.

## Nicht geändert

- **Schwellen für Sturm, Eisregen und Gewitter.**
- **Mittel und Streuung statt Einzelmitglieder im Kurzfristteil:** Die 20 Mitglieder für Regen und Schnee kosten rund 930 gewichtete Abrufe je Berechnung; erlaubt sind 600 je Minute. Bei Böen lag die mittlere Abweichung zur Mitgliederhäufigkeit bei 5 (I1) und 3 Prozentpunkten (I2). Einzelmitglieder würden 6 MB statt rund 1,3 MB kosten. Für Regen und Schnee fehlte am Prüftag eine passende Lage.

## Nachtrag .691: Antwortzeit und Nachlauf

Live nach Veröffentlichung am 25.12.2026: Schwellen, Modellhöhen und Modellende wie vorgesehen, Diagnose- und Rasterabdeckung 100 %. Aus dem Zwischenspeicher 0,25 bis 0,38 s, eine Neuberechnung einmalig 18,5 s. Die App wartet 18 s, deshalb fiel der erste Abruf nach Ablauf auf den Ersatzweg.

- Zwischen 30 und 55 Minuten antwortet der Worker sofort mit dem bekannten Ergebnis und erneuert es im Hintergrund.
- KONRAD3D, RUC, Ensemble und Diagnose laden gleichzeitig statt nacheinander. Gleicher Worker lokal, je zwei Läufe: 3,2 und 3,6 s vorher, 2,0 und 2,1 s jetzt.
- Browser dürfen die Antwort 5 statt 30 Minuten behalten, damit Alter und Anzeige zusammenpassen.
- Eine 12- oder 24-h-Summe, die vor dem Zeitraum beginnt, zählt nur, wenn mindestens ein Viertel der Menge im Zeitraum fällt. Beendeter Dauerregen markiert den folgenden Zeitraum nicht mehr.

## Nachtrag: Sturm, Eisregen und Gewitter nach DWD-Stufen

Entscheidung des Projekteigentümers vom 25.12.2026: Alle Gefahren des Ausblicks folgen den DWD-Stufen, die `src/dwdWarnings.ts` für Orte verwendet.

| Gefahr | vorher | jetzt |
|---|---|---|
| Sturm I1/I2/I3/I4 | Tiefland 70/90/110/140, Mittelgebirge 80/100/125/155, Hochlagen 90/110/140/170 km/h | überall 50/65/105/140 km/h |
| Eisregen | I1 0,1, I2 0,5, I3 2 mm oder 3 h, I4 5 mm | I2 0,1 mm, I3 2 mm oder 3 h, keine I4 |
| Gewitter | nur Umgebung (CAPE, Gradient, Scherung …) | zusätzlich mindestens die Stufe von Böen (65/105/140 km/h) oder Regen (15/25/40 mm/h) im Gewitter |

- Der DWD beschreibt Glätte ohne Mengen. Die Millimeterwerte bleiben ein MID-Modellindikator; angeglichen sind die Stufen (kurzer gefrierender Regen = 2, verbreitetes Glatteis = 3).
- Gewitter mit Begleiterscheinung: Produkt aus Gewitter- und Überschreitungswahrscheinlichkeit je Stunde. Böen ohne Gewittersignal heben die Gewitterstufe nicht.
- Hagel ab 1,5 cm (DWD-Stufe 3) ist nicht als Schwelle umgesetzt: Das Modell liefert hier keine Korngröße.
- Die DWD-Stufe 1 „leichter Schneefall“ hat keine untere Menge und wird im Ausblick nicht dargestellt.
- Für exponierte Gipfel entscheidet der DWD im Einzelfall. Der Ausblick rechnet mit Modellhöhen und verwendet auch dort die allgemeinen Stufen.
