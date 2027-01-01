# MID parameter display precision contract · v0.9.85.243

## 21.12.2026 · Vorhersagehorizont und grafische Ereigniswahrscheinlichkeit

Die ausdrückliche Nutzerkorrektur ersetzt für prognostische **Tagesmengen** und
Tageswind/-böen die zuvor allein größenabhängige Punktauflösung:

- Heutige Tageswerte sowie Stunden-, Radar- und Messwerte behalten ihre bisherigen
  passenden Formatter; keine pauschale Klassifikation oder Eingriff in Rohdaten.
- Ab dem nächsten lokalen Kalendertag: positive Tagesmengen unter1mm bzw.1cm als
  `<1`, sonst ganze Einheiten. Ab Tag8 Mengen ab5 in5er-Schritten. Echte Null bleibt
  Null, fehlend bleibt fehlend. Keine Umdeutung von Schnee-cm zu Wasser-mm.
- Tageswind/Böen ab Tag2: nach Einheitenumrechnung5kt/10km/h/2m/s/5mph; positive
  Werte unter dem Schritt als `<Schritt`, sonst `ca.`. Das ist eine gewählte
  Darstellungsauflösung, keine behauptete Vorhersagegenauigkeit.
- Derselbe lokale Tag verwendet dieselbe Darstellung in7d und14d. Der Toggle
  allein darf den Wert nicht ändern. Lokale Kalendertage/DST statt Arrayindex.
- Echte vorhandene Modellquantilgrenzen werden nach außen gerundet, unveränderte
  native Werte bleiben Rechen-/Plotgrundlage. Keine neuen Grenzen aus Punktwerten,
  keine erfundene80%-Abdeckung. Primärpunkt und Modellverteilung bleiben getrennt.
  Heutige Spannen behalten den bisherigen passenden Mengen-/Windformatter.
  Identische native Endpunkte bleiben ein einzelner Anzeigewert; die neue
  Tagesrundung darf daraus kein künstliches Intervall erzeugen.
- Vier direkt beschriftete6h-Spalten und zwei Mengenschwellen ersetzen die sichtbare
  wiederholte Fließtextbeschreibung. Tageswahrscheinlichkeit separat; weder Summe
  noch Maximum der vier Fenster. Null, fehlend und geschätzte/native Herkunft
  unterscheiden. Keine Bezeichnung einer eigenen MID-Auswertung als amtliche
  DWD-Vorhersage. Stundenmax-Fallback erhält keine Ereignisfenster.

Dies sind MID-UX-Regeln, keine WMO-/DWD-vorgeschriebenen Rundungsschritte. Begründung:
ECMWF empfiehlt im mittelfristigen Bereich Ensemblekontext und warnt vor
Überinterpretation einzelner detaillierter Lösungen; DWD unterscheidet
Mengenschwellen-/Zeitraumwahrscheinlichkeit von Menge, Dauer und Phase.
Prüfbar mit scripts/test-forecast-horizon-readability.mjs und dem separaten
Komponenten-/Workspace-Browserharness. Wissenschaftliche Prognosegüte wird daraus
nicht abgeleitet. Quellen/Scope im Fachhandoff.

## Scope and invariant

This is the normative app-wide presentation contract for cards, charts/tooltips, maps, favorites, widgets and URL/PNG exports. Format after unit conversion. Native source values, calculation precision, thresholds, ranking, intervals, stored/exported machine data and provenance must not be rounded. Missing/non-numeric values stay missing, not zero. Use `src/weatherValueFormat.ts`, shared `wind` and `compactPrecipitationAmount`; common renderers must also serve exports. No blanket change to `formatDecimal`, which also formats coordinates, scores and geometry.

## Scientific boundary

SYNOP FM12 is a reporting code, not a universal forecast UI accuracy standard. Its resolutions must not be described as measurement accuracy, forecast confidence or modern BUFR precision. The matrix distinguishes its established reporting conventions from explicitly chosen MID presentation rules. Preserve source inequalities/ranges; never reconstruct a precise measurement from a coded bin. Legal/official warning text and thresholds retain the published source meaning.

Primary references checked 2026-10-12:
- WMO Manual on Codes, FM12, tables 3590, 3889, 4377 (legacy alphanumeric conventions): https://www.mgm.gov.tr/FILES/resmi-istatistikler/WMO_NO_306.pdf
- ECCC MANOBS, section 15, current official reproduction of SYNOP rules: https://www.canada.ca/en/environment-climate-change/services/weather-manuals-documentation/manobs-surface-observations.html
- DWD SYNOP-derived KX description (temperature/pressure tenths, humidity percent): https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate/subdaily/standard_format/formate_kx.html
- Current WMO binary-code maintenance, including distinction from FM12: https://community.wmo.int/site/knowledge-hub/programmes-and-initiatives/wmo-information-system-wis/about-manual-codes-volume-i2

## Display matrix

| Parameter | Display resolution | Basis |
|---|---|---|
| Temperature, dew point, wet bulb | at most 0.1 °C in detail; whole degrees allowed for compact forecast summaries | FM12 tenths; compact MID rule |
| Favorites temperature range | whole °C; equal displayed endpoints become a single value | explicit MID overview rule |
| Pressure and pressure change | at most 0.1 hPa; chart ticks/contour labels may be whole | FM12 tenths |
| Wind/gusts | whole displayed kt, m/s, km/h or mph, after conversion | FM12 whole native units; converted-unit MID rule |
| Wind direction number | multiples of 10°, normalized 0–350; directional arrows use the native angle | FM12 dekadegrees |
| Precipitation amount | positive <0.1 mm: `<0,1`; <1 mm: 0.1 mm; >=1 mm: whole mm; zero: `0` | FM12 RRR table 3590 inspired display; actual interval retained |
| Precipitation rate | positive <0.1: `<0,1`; <10: at most 0.1 mm/h; >=10: whole | MID rule, not FM12 RRR |
| Snow depth | whole cm; positive sub-centimetre values shown as `<1`, never dry zero | FM12 table 3889 inspired display |
| Snowfall accumulation | whole cm; positive below 1 cm: `<1` | user decision 24.12.2026; still distinct from snow depth |
| Visibility, measured | <100 m: `<100 m`; below 1 km: 100 m steps; to 5 km: 0.1 km; above 5 to 30 km: whole km; above 30 to 70 km: 5 km; >70: `>70 km` | FM12 table 4377; lower step at boundaries |
| Visibility, forecast | classes only: `unter 1 km`, `1–4 km`, `4–10 km`, `10–20 km`, `über 20 km`; missing `–` | MID rule: the forecast is right to about a factor of 1.5 to 2 (docs/meteorology/MID_FORECAST_VISIBILITY_2027_01_01.md) |
| Humidity, cloud percentage, rain probability | whole %; cloud oktas remain discrete | DWD humidity resolution; MID probability/cloud rule |
| Native map scalar contours | same parameter resolution above via shared modelMapValue/weatherValueFormat; isoline labels include the selected unit | derived contour values of the available published raster; no interpolation through missing values |
| Visible native model-map extrema | use the same canonical parameter precision AFTER unit conversion; on-map marker shows only a subtle white number with dark halo, without a visible Min/Max prefix or repeated unit (unit belongs in legend/parameter context). Accessible name/popup retains extremum type, unit and validity; never change the native value before selecting the extremum | select minimum/maximum solely from finite scalar raster cell centres within the currently visible map viewport; recompute after map pan/zoom/resize and model/validity changes, while hiding stale markers during movement; missing/null is never zero, identical extrema yield one marker; no full-model-domain or daily-extreme claim |
| Native model-map PNG/SVG exports | use the same numeric-only white style and accessible type, with canonical formatted parameter values; unit remains available in export metadata | the full exported raster is the export's own displayed image extent and therefore has its own whole-raster extrema; the UI viewport is not falsely applied to an uncropped exported image |
| Cloud base, freezing/snowfall level, elevation | whole displayed m/ft/hft maximum precision; model-level approximation remains labeled | MID rule; no invented FM12 precision |
| CAPE/CIN, radiation | whole J/kg or W/m² | MID rule |
| UV index | whole, nonnegative | established MID UVI convention |
| Waves, period, marine level, current speed | at most 0.1 of displayed unit; official gauge source retains its reporting unit | MID rule, outside land SYNOP |
| DWD objective weather classification | original category 1–40 and five-letter code; native UTC analysis/forecast validity | separate regional circulation index, not a local MID forecast, warning or calibrated probability; missing class remains unavailable |
| Climate/seasonal anomalies | at most 0.1 K or mm/day; whole % | MID rule; signed anomalies are not precipitation accumulations |

Trailing zeroes are optional; no negative zero. Charts may retain smaller numeric tick spacing for low positive quantities so the axis remains meaningful; this is not a displayed sample precision. Scientific verification scores, coordinates, spatial resolution, weights, timestamps and SVG coordinates are outside this parameter matrix and may need their own meaningful precision.

## Favorites information architecture and sorting

Overview answers the weather/warning situation per favorite and uses compact two-column weather values. Compare answers where the chosen profile fits and uses a single ranked list with emphasized matching hours, an absolute dry time window and explicit criteria. Neither adds a new source or mixes different validity windows.

Default overview sort is `settings`, exactly the incoming settings favorite order. The durable v1 preferences gain a validated `sort` field without replacing other settings. Name, warning priority, maximum temperature ascending/descending, precipitation amount ascending, maximum gust ascending and distance ascending are selectable. Tie order follows settings. Missing/loading/failed/stale metric values are last; do not coerce null to zero. Sorting uses native values. Compare retains its quality-first ranking and shared profile/radius/horizon preferences.

## Regression requirements

Boundary fixtures must cover missing, positive trace, signed temperature, equal displayed range endpoints, unit conversion, visibility steps and lower binning. Favorites checks must cover preference migration, reload persistence, settings order, stable ties, missing/stale last, comparison quality gating and responsive touch/overflow in both themes. Browser emulation does not certify physical iOS/WKWebView/VoiceOver.

## MID v0.9.85.317 · Extrema display precision amendment (source candidate)

This additive presentation rule is the user's explicit viewport-number requirement, not a change to source meteorological data or WMO/SYNOP coding conventions. Every model/parameter with a **complete trusted numeric scalar field** uses the common native renderer; categorical WMO weather codes and image-only WMS products cannot claim independently verified extrema. Verify 320/390/844/1024/1440-pixel viewports, both themes, pan/zoom/resize, masked and genuine zero cells, ties, unit conversion, keyboard focus, lossless full-field exports and pressure-center coexistence before release. No actual iOS/WKWebView/VoiceOver-device approval is implied.

## MID v0.9.85.524 · Parameterbezogene Auswahl sichtbarer Extremwertmarker (Source-Kandidat)

Die Auswahl der **angezeigten** nativen Rasterextrema folgt einer gemeinsamen Policy für Karte und native PNG-/SVG-Ausgabe: Niederschlag, Windgeschwindigkeit und Böen ausschließlich Maximum; Temperatur, Luftdruck, Theta-E und Bewölkung Minimum und Maximum. Einheitliche bidirektionale Felder erhalten einen neutralen Marker, echte Nullmaxima bleiben gültig. Signifikantes Wetter ist kategorial und erhält keine numerische Extremwertmarkierung. Diese Regel konkretisiert ausschließlich die Marker-Auswahl; mathematische Original-Minima/-Maxima, Isolinien, Skalen, Einheiten, Zeit-/Quellenprovenienz und NoData-Semantik bleiben unverändert. Der sichtbare Kartenausschnitt und die volle Exportausdehnung sind jeweils eigenständige Bezugsflächen. Keine neue Extremwertbehauptung für bildbasierte WMS-Produkte. Sämtliche bisherigen Geräte-, Theme-, Pan-/Zoom-, Export- und Accessibility-Abnahmen bleiben verpflichtend.

## Nutzerentscheidung 24.12.2026 · Schlichte Werte, ganzer Schnee, einheitlicher Tageswind

Dieser Abschnitt geht allen übrigen Abschnitten vor, soweit sie `ca.` vor Mengen- und Windwerten, Zehntel beim Neuschnee oder abweichende Tageswindwerte vorsehen.

- **Regen:** Stunden-, Radar-, Push- und Einzelwerte stehen ohne `ca.` als schlichte gerundete Zahl. Unsicherheit zeigt die zugelassene Spanne der Tages- und Mehrstundensummen; ohne Spanne bleibt der gerundete Einzelwert. Hinweistext und Vorlesetext nennen weiterhin Punktprognose und Rundung.
- **Neuschnee:** überall ganze Zentimeter, in Übersicht und Detail gleich. Positive Mengen unter 1 cm heißen `<1 cm`, echte Null `0 cm`, fehlend `–`. Spannen werden auf ganze Zentimeter nach außen gerundet.
- **Wind und Böen kommender Tage** (geändert durch Nutzerentscheidung 25.12.2026): in Tageskacheln, Kurvenübersicht, Widget, Modellvergleich, seinen Windhinweisen und 14-Tage-Ansicht dieselbe Auflösung, ohne `ca.`: **bis Tag 10 (heute = Tag 1) ganze Einheiten, ab Tag 11 und bei unbekanntem Vorlauf 5 kt, 10 km/h, 2 m/s, 5 mph.** Spannen werden mit derselben Auflösung nach außen gerundet. Nachweis: `docs/meteorology/MID_WIND_RESOLUTION_2026_12_25.md`. Der heutige Tag, Stundenwerte, die aus Stunden gebildeten Maxima der Tagesdetails und Messwerte behalten ganze Einheiten. Bergstufen behalten vorerst ganze Einheiten.
- **Einheit:** Prognosewind folgt der gewählten Windeinheit, auch in Szenarien und Favoritenhinweisen. Luftfahrtangaben bleiben in Knoten, Zuggeschwindigkeiten von Gewitterzellen in km/h.
- **Keine Windspanne als Hauptwert:** P10–P90 trifft an den ersten Tagen deutlich zu selten. Die Spannen bleiben im Modellvergleich.
- Rohwerte, Schwellen, Warnstufen, Sortierung, Spurgeometrie und Datenexporte bleiben ungerundet. `ca.` bei Entfernungen, Höhen und Zeiten ist nicht betroffen.

Begründung und Nachweise: `docs/meteorology/MID_VALUE_DISPLAY_2026_12_24.md`.

## Nutzerentscheidung 23.12.2026 · Niederschlagssummen als Spanne

Dieser Abschnitt geht für **Tagesniederschlag und Niederschlagssummen über mindestens drei Stunden** der Nutzerkorrektur vom 20.12.2026 vor. Für alle anderen Größen gilt jene unverändert.

- Sichtbar ist genau **eine** Mengenangabe: P10–P90 der nativen Ensemblemitglieder, erweitert um die MID-Punktprognose. Damit stehen nie zwei konkurrierende Intervalle nebeneinander, und der Punktwert liegt nie außerhalb der gezeigten Spanne. Die Quantile selbst werden nicht verändert; Diagramm und Modellvergleich zeigen sie weiterhin unverschoben.
- Die Breite folgt ausschließlich der vorhandenen Modellstreuung. Der Prognosehorizont ändert nur die Rundung: ab Tag 8 gelten 5-mm-Schritte ab 5 mm, stets nach außen gerundet. Keine künstliche Verbreiterung und keine Kappung hoher Werte.
- Zulassung: mindestens zwei unabhängige Modellfamilien, zehn Mitglieder, 65 % der erwarteten Mitglieder und kein bekannter Lauf älter als 48 Stunden. Unvollständige Tage und aus Mittelwert/Streuung nachgebildete Mitglieder zählen nicht. Sonst bleibt der Einzelwert `ca. X mm`.
- **Einzelwerte bleiben** Stundenwerte, Messwerte, Raten, Summen unter drei Stunden, Mengen unter 1 mm und Größen ohne Ensemblemitglieder (Neuschnee, Berg- und Reisetage). Null, positive Spur und Missing bleiben getrennt.
- Die Spanne ist unkalibriert. Sie darf nicht als 80-%-Trefferquote, Höchstmenge oder amtliche Warnaussage bezeichnet werden.

Begründung und Nachweise: `docs/meteorology/MID_PRECIPITATION_RANGES_2026_12_23.md`.

## Nutzerkorrektur 20.12.2026 · Punktprognose und Modellvergleich

Feste Mengenklassen dürfen in der primären Prognoseanzeige nicht als zweites Von-bis-Intervall neben Modellperzentilen erscheinen. Der gemeinsame Forecast-Formatter zeigt den vorhandenen Prognosewert mit der obigen Parameterpräzision; positive Zahlen ab 0,1 werden als `ca. 15 mm` bzw. `ca. 3,7 cm` bezeichnet. `ca.` kennzeichnet ausschließlich die gerundete Anzeige, keinen berechneten Unsicherheitsbereich. Null, positive Spuren und Missing bleiben getrennt. Beobachtungen, Raten, Schneedecken und numerische Exporte behalten ihre bisherigen fachlichen Formatter und unveränderten Originaldaten.

Echte zugelassene Modellspannen bleiben zusätzlich erhältlich. Der sichtbare Modellvergleich nennt Größe, Tagesbezug, Modellkern P25–P75, P10–P90 und Ensemblemedian; dessen Verteilung ist keine garantierte Begrenzung der getrennten Punktprognose. Kein Verschieben oder Aufweiten von Quantilen, um den Punktwert einzuschließen. Niederschlagsgrenzen werden mit `aprRangeLabel` nach außen gerundet, während Trackgeometrie und Quelldaten unverändert bleiben. Gesamtwasser heißt Niederschlag und bleibt in mm; bekannter Neuschnee bleibt separat in cm. Die native Member-/Quell-/Ort-/Lauf-/Zeit-/Coverage-Zulassung wird durch diese Anzeigeänderung nicht ersetzt.
