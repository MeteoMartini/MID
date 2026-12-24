# Niederschlagssummen als Spanne

23.12.2026 · Nutzerauftrag: Spannweiten nach Unsicherheit und Prognosehorizont, nicht bei Stundenwerten oder Messwerten. Basis: Stable v0.9.85.661 `1a8f81887b015f5d399fc46e2cc618f71b98bbc4`. Fachauftrag #1147.

## Befund

Der bisherige APR-Vertrag verlangte Laufnachweise, die keine Quelle liefert. Im Produktcode erzeugte deshalb nichts eine Spanne; sichtbar war an jedem Tag nur `ca. X mm`, auch an Tag 12. Das vermittelt eine Genauigkeit, die Mengenprognosen nicht haben.

## Entscheidung

Angezeigt wird P10–P90 der nativen Mitglieder, erweitert um die MID-Punktprognose, z. B. `1–6 mm`. In Detailansichten steht die Punktprognose zusätzlich.

| Frage | Festlegung | Grund |
|---|---|---|
| Welche Breite? | P10–P90 | Schon bei idealer Kalibrierung läge jeder zweite Tag außerhalb von P25–P75. Rohe Ensembles streuen zudem meist zu wenig. |
| Punktwert außerhalb? | Spanne schließt ihn ein | Punktprognose und Ensemble sind getrennte Verfahren; zwei widersprüchliche Angaben wären nicht nutzbar. |
| Horizont? | Breite nur aus der Streuung; ab Tag 8 gröbere Rundung | Ein fester Zuschlag je Tag wäre erfunden. |
| Unter 1 mm? | Einzelwert | Die Spanne wäre nur Rundungsrauschen. |
| Fenster unter 3 h? | Einzelwert | Nutzervorgabe: keine Spannen für Stundenwerte. |

## Fachliche Grundlage

- MeteoSchweiz zeigt die Unsicherheit der Niederschlagsmenge als Balken zwischen dem 10- und 90-%-Quantil: https://www.meteoschweiz.admin.ch
- Yr (MET Norway) nennt neben der erwarteten eine mögliche niedrige und hohe Menge: https://hjelp.yr.no
- Mass et al. (2009), Probcast: Vorhersageintervalle für Laien, 80-%-Intervall als Standardfall. Bull. Amer. Meteor. Soc. 90, 1009–1014.
- Arbeiten zur Nachbearbeitung von 6-stündigem Ensembleniederschlag finden Rohensembles verzerrt und unterdispersiv.

## Grenzen

- **Nicht nachkalibriert.** Die Spanne ist an archivierten Ensembles geprüft (siehe „Verifikation“), aber nicht mit genau dem Modellmix der App. Die Änderung verbessert die Darstellung, nicht die Vorhersage.
- Mitglieder mehrerer Modelle sind nicht unabhängig; 40 Mitglieder sind nicht 40 unabhängige Meinungen.
- Weil die Quelle keine laufgebundenen Mitgliedslisten liefert, sperrt ein unbekannter Laufzeitpunkt nicht; ein bekannter Lauf über 48 Stunden sperrt.
- Neuschnee, Berg- und Reisetage behalten Einzelwerte, weil dafür keine Mitglieder vorliegen.
- Die Spanne ist keine Obergrenze und ersetzt keine amtliche Warnung.

## Verifikation (24.12.2026)

Archivierte Ensembles ECMWF IFS ENS (51 Mitglieder) und NOAA GEFS (31), 0,25°, jeder zweite 00-UTC-Lauf vom 21.06.2025 bis 21.12.2026 (275 Läufe). Verglichen mit Tagessummen (00–24 UTC) von bis zu 1.385 DWD-Stationen, nur vollständige Tage. Regel wie in der App: P10–P90, beide Familien gleich gewichtet, erweitert um einen Punktwert (hier der ECMWF-Kontrolllauf statt der MID-Punktprognose), sichtbare Rundung. Vorab festgelegt: rund 80 % innerhalb, höchstens 10 % darüber. Gezählt sind Fälle, in denen eine Spanne erscheint.

| Vorhersagetag | Fälle | innerhalb | darüber | darunter | mittlere Breite |
|---|---|---|---|---|---|
| 1 (heute) | 194.523 | 82 % | 7,4 % | 10,5 % | 6,0 mm |
| 2 | 201.927 | 85 % | 8,4 % | 6,7 % | 6,5 mm |
| 3–4 | 441.627 | 88 % | 8,4 % | 3,5 % | 7,0 mm |
| 5–7 | 827.818 | 91 % | 8,4 % | 0,6 % | 7,1 mm |
| 8–10 | 1.009.740 | 93 % | 6,7 % | 0,0 % | 8,4 mm |
| 11–15 | 1.803.405 | 93 % | 6,6 % | 0,0 % | 9,2 mm |

Tagesblock-Bootstrap (95 %): Tag 1–3 innerhalb 84,0–86,0 %, Tag 4–7 89,5–91,3 %, Tag 8–15 92,4–94,3 %. Jahreszeiten: 89 bis 94 % innerhalb, 5 bis 10 % darüber.

- **Die Rundung nach außen trägt dazu bei.** Ohne Rundung liegen an Tag 2 nur 63 % innerhalb, vor allem weil Modelle an trockenen Orten Spuren melden.
- **Starkregen wird oft unterschätzt.** Fielen mindestens 10 mm, lag die Messung an Tag 2 in 47 % und ab Tag 11 in 81 % der Fälle über der Spanne. Der Hinweis „seltener auch mehr“ ist deshalb nötig.
- Zum Vergleich: Der Einzelwert des Kontrolllaufs lag an Tag 2 nur in 46 % der Fälle höchstens 1 mm neben der Messung.
- P5–P95 brächte 90 bis 96 % innerhalb bei rund ein Viertel bis ein Drittel größerer Breite; nicht nötig.

Grenzen: Punktmessung gegen Gitterzelle; UTC-Tag statt Ortstag; die App nutzt zusätzlich regionale und deutsche Ensembles sowie eigene Gewichte. Quellen: dynamical.org (ECMWF IFS ENS und NOAA GEFS, CC BY 4.0), Deutscher Wetterdienst.

## Vereinfachung

Mengenklassen, Laufnachweis-Parser und `tools/meteorology/aprSourceEvidence.ts` samt Test entfallen; sie waren nie angeschlossen. Keine neuen Anfragen, Abhängigkeiten oder Endpunkte. Punktprognose, Quantile, Schwellen und Warnlogik sind unverändert.
