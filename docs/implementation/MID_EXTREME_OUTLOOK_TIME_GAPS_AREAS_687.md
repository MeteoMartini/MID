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

## Nicht geändert

- **Schwellen:** Regen und Schnee liegen im Ausblick eine Stufe über den DWD-Schwellen in `src/dwdWarnings.ts`. Die Tabelle weist jetzt darauf hin. Eine Änderung entscheidet der Projekteigentümer.
- **24-h-Summen vor +24 h:** Die Regel „Fenster bleiben im gewählten Zeitraum“ gilt weiter. Dauerregen über die ersten 24 h wird daher nur über 1 h und 6 h erfasst.
- **Mittel und Streuung statt Einzelmitglieder:** Bei Böen lag die mittlere Abweichung zur Mitgliederhäufigkeit bei 5 (I1) und 3 Prozentpunkten (I2). Einzelmitglieder würden 6 MB statt rund 1,3 MB kosten. Für Regen und Schnee fehlte am Prüftag eine passende Lage.
