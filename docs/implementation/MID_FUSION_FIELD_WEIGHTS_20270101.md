# Modellgewichte je Feld und MOSMIX-Feldherkunft (01.01.2027)

Bezug: Issue #422 (Kommentare 8253702126 und 8256788222).

## Behobene Ursachen

1. Das Gruppenbudget wurde verteilt, bevor Modelle ohne Feldwert entfielen. AIFS, AIGFS und JMA liefern keine Böen, halbierten aber das Böengewicht ihrer Gruppe oder zählten als Vergleichsgruppe.
2. MOSMIX-Tagesextreme entstanden auch aus dem Rest eines angebrochenen Tages.
3. Ersatzwerte von Nachbarpunkten erbten die Eignung des Hauptpunkts (Zugspitze und Brocken: Luftdruck aus Garmisch und Schierke).
4. Die Anzeige nannte theoretische Anteile statt der tatsächlich angewandten, verschwieg Modelle ab Platz neun und kennzeichnete Modelle als eingeflossen, auch wenn kein Tageswert verändert wurde.

Koeffizienten, Begrenzungen und Schwellen sind unverändert.

## Vergleich auf identischen Originalantworten

Sieben Orte, Abruf 01.01.2027 00:25 bis 00:32 UTC, alter und neuer Worker mit denselben Antworten. Stundenwerte des Workers: keine Änderung. Tageswerte: Böen an einzelnen Tagen um -2,5 bis +1,9 kt; Tmin/Tmax des angebrochenen ersten Tages um bis zu 0,8 K, weil dort keine MOSMIX-Tageskorrektur mehr wirkt.

## Güte der Böen gegen DWD-Messungen

Dezember 2026, 23 Stationen, 661 Stationstage, Vorhersage vom Vortag (Open-Meteo Previous Runs), Tagesmaximum 00 bis 23 UTC.

| | mittlerer Fehler | mittlere Abweichung | Tage ab 15 m/s getroffen/verpasst |
|---|---|---|---|
| Best Match | 3,68 kt | -1,58 kt | 101/34 |
| Endwert bisher | 3,66 kt | -1,95 kt | 99/36 |
| Endwert neu | 3,66 kt | -1,94 kt | 99/36 |

Die Korrektur ist damit güteneutral; sie behebt einen Rechenfehler und ist kein Gütegewinn. IFS und JMA hatten in diesem Archiv keine Böen; an 170 Stationstagen fehlten ICON, HARMONIE, UKMO und GEM.

## Nicht übernommen

Der Modellvergleich senkt Böen auf hohen Bergen: vier Bergstationen im Dezember 6,35 auf 7,05 kt Fehler, verpasste Tage 6 auf 9 (n = 115). Die vorab festgelegte Regel „ab 700 m keine Absenkung“ bestand die Gegenprobe im November an sechs anderen Stationen nicht eindeutig: verpasste Tage 9 auf 5, Fehlalarme 5 auf 11, Fehler 3,38 auf 3,46 kt (n = 167). Keine Änderung; weitere Prüfung für Gipfellagen offen.
