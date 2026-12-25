# Radar-Nowcast außerhalb Deutschlands

Stand: 25.12.2026, Basis v0.9.85.684

## Anlass
Sölden, 25.12.2026, 08:39 MEZ: 100 % Niederschlagsrisiko, aber kein Nowcast-Diagramm.

## Ursachen
1. MID fragte den DWD-Nowcast (RV) nur für Orte mit Land DE ab. Das Radarprodukt reicht aber über die Grenze.
2. Die europäische Radarquelle (EUMETNET OPERA) ist umgezogen. Der amtliche ORD-Katalog nennt `s3.r1.cloud.eumetsat.int`; der bisherige Speicher antwortet mit HTTP 200 und leerem Index. MID ließ die neue Adresse nicht zu und meldete HTTP 502. Damit fehlte jedes europäische Radar. Eine Stichprobe (Stand 07:40 UTC) war am neuen Ort und in der ECMWF-Sicherung byteidentisch.
3. OPERA enthält nur Messungen. Ein Zwei-Stunden-Diagramm braucht den DWD-Nowcast.

## Umsetzung
- OPERA: neue Adresse. Ist deren Index leer oder veraltet, nutzt MID den Index der amtlichen Sicherung.
- DWD RV: auch außerhalb Deutschlands bis 130 km Abstand zu einem DWD-Radar. Qualität „mittel“, keine zusätzlichen Abfragen.
- Bright Sky gibt Zellen ohne Radardaten als 0 aus. Eine 0 gilt deshalb nur bis zum belegten Vorlauf als trocken, danach als „keine Daten“. Vorhergesagter Regen bleibt immer erhalten.
- Endet Regen im nicht belegten Teil, bleibt das Ende offen.
- Push-Prüfung: dieselbe Regel. Bisher galten Orte ohne Radarabdeckung (z. B. Wien) dort als trocken.

## Belegter Vorlauf
96 RV-Läufe vom 22.–24.12.2026. Längster Vorlauf mit im Mittel höchstens rund 2 % Zellen ohne Daten:

| Abstand bis (km) | 60 | 70 | 80 | 90 | 100 | 110 | 120 | 130 |
|---|---|---|---|---|---|---|---|---|
| Minuten | 115 | 110 | 100 | 90 | 80 | 70 | 55 | 45 |

Die Messung selbst (+0 min) ist bis 130 km im Mittel lückenlos.

## Güte an Stationen
Gleiche Läufe gegen 10-Minuten-Niederschlag (DWD und GeoSphere TAWES), Regen ab 0,1 mm:

| Gebiet | Stationen | Vorlauf | Regen erkannt | „trocken“ gemeldet, Regen gemessen | Grundhäufigkeit |
|---|---|---|---|---|---|
| Deutschland 60–130 km | 649 | 15 min | 91 % | 1,5 % | 13 % |
| Österreich bis 90 km | 45 | 15 min | 88 % | 4,2 % | 24 % |
| Österreich 90–130 km | 43 | 15 min | 80 % | 9,0 % | 30 % |
| Deutschland 60–130 km | 649 | 65 min | 83 % | 3,1 % | 13 % |
| Österreich bis 90 km | 45 | 65 min | 82 % | 6,7 % | 25 % |
| Österreich 90–130 km | 43 | 65 min | 82 % | 8,9 % | 32 % |

Das Radar trennt nass und trocken also auch dort klar, aber schwächer. Mengen unterschätzt es: Verhältnis Radar/Messung 0,40–0,68 in Österreich, 0,64–0,80 in Deutschland (15 min).

## Grenzen
- Ein Winterzeitraum von zwei Tagen; Schauer im Sommer sind nicht geprüft. Schweiz, Tschechien, Frankreich, Benelux, Dänemark und Polen: nur Abdeckung, keine Stationsprüfung.
- Keine nachgewiesene Verbesserung der Niederschlagswahrscheinlichkeit; dafür fehlt ein Vergleich der fertigen MID-Prognose.
- Ohne DWD-Radar bleiben z. B. Wien, Graz, Bozen, Genf, Zermatt und Kopenhagen. Dort liefert OPERA Messungen, aber keine Vorhersage.
- Nicht geändert: Auch am Rand Deutschlands kann eine 0 in der zweiten Stunde fehlende Daten bedeuten (im Mittel 2–10 % bei 50–100 km, +120 min).
- Die Liste der Radarstandorte ist fest hinterlegt und bei Änderungen im DWD-Verbund nachzuführen.

## Prüfung
`tests/unit/mid-dwd-nowcast-abroad.test.ts`, `tests/unit/mid-opera-storage.test.ts`, `scripts/test-opera-raster.mjs` (neue Adresse in den Testdaten)
