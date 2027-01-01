# MID-Bergwetter-Produkt `mid.mountain-forecast.v1`

Gemeinsame, versionierte Höhenprognose für die MID-Bergansicht und angebundene Anwendungen wie den SSB-Hub. Das Produkt ist ein Lesemodell der kanonischen Prognosefusion (`mid.forecast-fusion.v1`). Verbraucher zeigen diese Werte und rechnen keine eigene Modellgewichtung.

## Abruf

`GET ?mode=mountain-forecast&lat=…&lon=…&elevation=…&country=AT`

- Genau ein Punkt je Abruf. `elevation` ist Pflicht (-500 bis 9000 m). Ein Höhenprofil besteht aus einem Abruf je Höhenstufe.
- `country` steuert nur die Modellauswahl der Fusion. `refresh=1` umgeht jeden Zwischenspeicher.
- Der Worker hält eine fertige Prognose höchstens zehn Minuten vor. Die restliche Gültigkeit in `Cache-Control` berücksichtigt das Alter.

## Antwort

| Feld | Bedeutung |
| --- | --- |
| `schema`, `version` | `mid.mountain-forecast.v1`, Nebenversion ab 1 |
| `status` | `ok`, `degraded` (mehrere Modellquellen fehlten vorübergehend) oder `unavailable` |
| `generatedAt`, `validUntil` | Rechenzeit der Fusion und Ende der Verwendbarkeit (30 Minuten) |
| `point` | angefragte Koordinaten und Höhe, unverändert |
| `timezone`, `units` | IANA-Zeitzone und Einheit je Feld |
| `hours[]` | 12 Stunden zurück bis 192 Stunden voraus, aufsteigend, `epoch` in UTC-Millisekunden |
| `days[]` | bis zu 14 Kalendertage der Fusion; `applied` sagt, ob zusätzliche Modelle in den Tag eingeflossen sind, `false` ist reine Basisprognose |
| `basis` | Fusionsversion und die tatsächlich eingeflossenen Quellen |

Nicht verfügbar: HTTP 400 mit `reason: invalid-request`; HTTP 503 mit `Retry-After` und `reason: forecast-unavailable` oder `upstream-error`. Fehler werden nicht zwischengespeichert.

## Verbindliche Regeln

1. **Zeitbezug.** Temperatur, Wind, Richtung und Bewölkung gelten zu `epoch`. Der Wettercode beschreibt den Zustand zu `epoch` einschließlich des Niederschlags der endenden Stunde. Böe, Niederschlag, Schneefall, Wahrscheinlichkeit und Sonnenschein beschreiben die Stunde, die zu `epoch` endet.
2. **Fehlend ist nicht 0.** Ein nicht verfügbarer Wert ist `null`. Eine echte Null bleibt `0`.
3. **Unvollständige Stunden.** `complete: false` kennzeichnet Basisstunden, deren Wetterbündel unvollständig ist. Einzelne vorhandene Felder dürfen genutzt werden, die Stunde aber nicht als vollständiges Wetter.
4. **Einheiten.** Wind und Böen in Knoten, Schneefall in Zentimetern Neuschnee, Niederschlag in Millimetern Wasser. Umrechnung ausschließlich in der Anzeige (1 kn = 1,852 km/h).
5. **Neuschneesummen.** Ein Zeitraum `(A, B]` summiert `snowfall` aller Stunden mit `A < epoch <= B`. Ein Kalendertag reicht von lokaler Mitternacht bis zur nächsten, auch bei Zeitumstellung. Der laufende Tag beginnt mit der nächsten vollen Stunde. Die nächsten 24 oder 48 Stunden beginnen ebenfalls dort. Fehlt eine Stunde, fehlt die Summe. `days[].snowfall` ist der ganze Kalendertag und ersetzt diese Restsumme nicht.
6. **Temperatur und Höhe.** `temperature` ist der auf `point.elevation` bezogene Wert der Basisprognose. ICON-D2-RUC liefert im Punktspeicher keine Geländehöhe; seine Temperatur wird deshalb hier nicht eingemischt. Wind und Niederschlag enthalten die Kurzfristgewichtung.
7. **Keine Messwerte.** Schneehöhen und Stationswerte liefert `mode=mountain-snow`. Messung und Prognose bleiben getrennt benannt.
8. **Weiterentwicklung.** Zusätzliche Felder und Codes erhöhen `version`; Verbraucher ignorieren Unbekanntes. Änderungen an Bedeutung, Einheit oder Zeitbezug brauchen ein neues `schema`, das alte bleibt während der Umstellung verfügbar.

## Verbraucher

- **MID-Bergansicht:** `src/mountainForecastProduct.ts`. Nur wo kein eigenes Regionalmodell zugelassen ist, derzeit unter anderem in Österreich, ersetzt das Produkt vollständige Feldbündel für Wind und Niederschlag. Es gilt für alle Höhenstufen oder für keine. `degraded` wird nicht übernommen. Temperatur, Schneehöhe, zurückliegende Stunden und Höhenprofil bleiben bei Best Match.
- **SSB-Hub:** liest das Produkt je Punkt und nutzt `mode=forecast-fusion` nur, solange der Worker diese Betriebsart noch nicht kennt.

Gemeinsame Vertragsprobe: `tests/unit/fixtures/mountain-forecast-v1.json`, in beiden Repositories bytegleich. Sie enthält nur synthetische Werte und die erwarteten Neuschneesummen.

## Bekannte, begründete Unterschiede

- Best Match der MID-Bergansicht nutzt `cell_selection=nearest`, die Fusion `land`. Temperaturen können deshalb trotz gleicher Höhe leicht abweichen.
- In Ländern mit eigenem Regionalmodell zeigt die MID-Bergansicht weiter dieses Modell.
- Ein Zwischenspeicher kann bis zu zehn Minuten alt sein. Vergleiche gelten nur bei gleichem `generatedAt` und gleichem Zeitfenster.
