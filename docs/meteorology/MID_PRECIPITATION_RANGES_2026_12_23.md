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

- **Unkalibriert.** Ein Vergleich mit Stationsmessungen steht aus; Trefferquote und Prognosegüte sind n/a. Die Änderung verbessert die Darstellung, nicht die Vorhersage.
- Mitglieder mehrerer Modelle sind nicht unabhängig; 40 Mitglieder sind nicht 40 unabhängige Meinungen.
- Weil die Quelle keine laufgebundenen Mitgliedslisten liefert, sperrt ein unbekannter Laufzeitpunkt nicht; ein bekannter Lauf über 48 Stunden sperrt.
- Neuschnee, Berg- und Reisetage behalten Einzelwerte, weil dafür keine Mitglieder vorliegen.
- Die Spanne ist keine Obergrenze und ersetzt keine amtliche Warnung.

## Vereinfachung

Mengenklassen, Laufnachweis-Parser und `tools/meteorology/aprSourceEvidence.ts` samt Test entfallen; sie waren nie angeschlossen. Keine neuen Anfragen, Abhängigkeiten oder Endpunkte. Punktprognose, Quantile, Schwellen und Warnlogik sind unverändert.
