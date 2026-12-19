# UTCI: erneuter Abgleich der Primärquellen

Stand: 13.12.2026. Quellenprüfung durch die Leit-Integration für PR #1181 auf
der tatsächlich veröffentlichten .606 `a00739ef38c4b976a2eab23265c60161b4d2a430`.
Die folgenden offiziellen Seiten und benannten Abschnitte wurden erneut gelesen.
Dies ist eine Dokumentationsprüfung, keine empirische Validierung der MID-Physik.

| Primärquelle und Abschnitt | Tatsächlich geprüfte Aussage |
| --- | --- |
| [Open-Meteo Forecast API](https://open-meteo.com/en/docs), Current Weather, Hourly Parameter Definition und API Response | Current ist modellbasiert; Stundenvariablen können als Current angefordert werden. Stündlicher UVI ist ein rückwärts gerichteter Stundenmittelwert. `current.interval` beschreibt die Dauer rückwärts gerichteter Aggregation. Knoten sind als `kn` auswählbar. |
| [ECMWF/Copernicus UTCI User Guide](https://confluence.ecmwf.int/spaces/CKB/pages/340759409/UTCI%2B-%2BUser%2BGuide), Missing values; sichtbarer Quellenstand 04.12.2026 | Die Polynomdomäne umfasst −50 bis +50 °C, 0,5 bis 17 m/s in 10 m Höhe, MRT minus Lufttemperatur von −30 bis +70 K und tatsächlichen Wasserdampfdruck bis 50 hPa. Außerhalb der Domäne kann UTCI trotz vorhandener Wetterdaten fehlen. |
| [ECMWF Heat/cold indices](https://confluence.ecmwf.int/spaces/FCST/pages/462912535/New%2Bparameters%2Bheat%2Band%2Bcold%2Bindices%2Bmean%2Bradiant%2Btemperature%2Band%2Bglobe%2Btemperature), Apparent Temperature und UTCI; sichtbarer Quellenstand 02.12.2024 | Apparent Temperature und UTCI sind getrennte Größen. Die Anbieter-Gefühlstemperatur besitzt keine universelle Belastungsskala; UTCI verwendet seine eigenen Modellkategorien. |

Ein gemeinsamer Gültigkeitszeitpunkt belegt keine identischen physikalischen
Mittelungsintervalle aller Felder. Die MID-Regeln für Zeitspanne, Höhe und
Interpolationsstützen bleiben eigene begrenzte Zulassungspolitik. Insbesondere
folgt aus dieser Prüfung keine zusätzliche Qualifikation der vorhandenen
Strahlungs-/Dampfdrucknäherung oder der empirischen Vorhersagegüte.

Der getrennt dokumentierte echte HTTP-200-Anbieterabruf mit öffentlichen Berliner
Referenzkoordinaten bestätigte die zusätzliche Current-UVI-Abfrage einschließlich
eines numerischen Nachtwerts 0. Er führte keinen MID-Client-/Worker-Code aus und
belegt keine Strahlungsmessung oder produktive Workerabnahme.

Der ältere ShortTerm-OpenRouter-Auftrag mit HTTP 429 und `OUTCOME_UNKNOWN` bleibt
ohne Reviewtext und verifizierten Kostenbeleg. Die erneute Quellenprüfung macht
diesen Fehlversuch nicht zu einem erfolgreichen KI-Review. Ausgeführte lokale
Gegenproben und aktuelle native CI-/Browsernachweise sind getrennt zu lesen.
