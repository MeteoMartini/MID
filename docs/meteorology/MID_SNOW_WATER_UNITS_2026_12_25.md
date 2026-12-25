# Schnee und Regen: cm und mm nicht addieren

Stand: 25.12.2026, Basis Stable v0.9.85.687 (`a336f234b8c41c9e19ba62fd8c5c0388a5e5ce92`).

## Fehler

Regen und Schauer stehen in mm, Schneefall in cm. Der Anbieter rechnet 1 mm Schmelzwasser in
0,7 cm Neuschnee um. An mehreren Stellen der Fusion (App und Worker) wurden beide Einheiten
addiert und die Summe auf eine neue Gesamtmenge skaliert. Sobald Radar, Station oder RUC eine
Menge anpassten, stieg reiner Schnee dadurch von 0,7 auf 1,0 cm je mm (+43 %). Unveränderte
Stunden und Tage blieben bei 0,7. Mischniederschlag verletzte seine eigene Massenbilanz.

Zusätzlich verglich die Form-Einstufung gemessene Wolkenuntergrenzen (Hundert Fuß) mit einer
Schwelle in Fuß. Jede gemessene Höhe galt als tief, Regen konnte als Sprühregen erscheinen.

## Änderung

- Summen nur als Wasseräquivalent (`src/precipitationUnits.ts`, im Worker gleich benannt).
- Wasser wird beim Setzen von Schneefall mit 0,7 cm/mm umgerechnet.
- Gemessene Wolkenuntergrenze wird vor dem Vergleich in Fuß umgerechnet.

Das ist eine Korrektur der Einheiten, keine nachgewiesene Verbesserung der Prognosegüte.

## Warum nicht einfach 1,0 cm/mm

Geprüft gegen DWD-Tagesneuschnee, Stationen unter 900 m, 90 zufällige Schneetage seit 11/2020,
Vorlauf 6–30 h. GEFS-Ensemblemittel mit dem gefrorenen Anteil des Modells:

| Modell-Höchsttemperatur | Fälle | Neuschnee je mm Modell-Schneewasser |
|---|---|---|
| bis 0 °C | 3.192 | 1,04 (95 %: 0,88–1,15) |
| über 0 bis 2 °C | 5.545 | 0,83 (0,73–0,93) |
| über 2 bis 4 °C | 3.312 | 0,72 (0,57–0,91) |
| über 4 °C | 1.697 | 0,41 (0,34–0,50) |
| alle | 13.746 | 0,82 (0,75–0,90) |

Ein pauschaler Wert passt nicht: 0,7 ist bei Frost zu niedrig und oberhalb von 4 °C zu hoch.
Bei höchstens 1 °C werden Mengen ab 5 cm mit 1,0 gesichert besser getroffen (CSI ECMWF-IFS-ENS
0,31 → 0,37, GEFS 0,31 → 0,36), Mengen ab 1 cm gesichert etwas schlechter. Der mittlere
Betragsfehler unterscheidet sich nicht gesichert. Bei Frost fallen angepasste Kurzfriststunden
mit dieser Korrektur also niedriger aus und liegen im Mittel weiter unter der Messung.

## Nachprüfung: temperaturabhängiges Verhältnis nicht umgesetzt

Ableitung auf 110 Tagen der Winter 2020/21 bis 2022/23: 0,98 cm je mm bis −1 °C, linear auf 0 bei +3 °C.
Unabhängige Prüfung an 60 Tagen mit Modellschnee von November 2023 bis Dezember 2025 (GEFS, Vorlauf 6–30 h,
DWD-Stationen unter 900 m, n = 9.854):

| Verhältnis | mittlerer Fehler (cm) | Summe gemessen / Modell |
|---|---|---|
| fest 0,7 | 1,403 | 1,02 |
| fest 1,0 | 1,638 | 1,45 |
| temperaturabhängig | 1,335 | 1,06 |

Der Vorteil gegenüber 0,7 ist nicht gesichert (Differenz 95 %: −0,158 bis +0,002 cm). Bei Dauerfrost
(Höchstwert bis 0 °C) ist die Formel gesichert schlechter (+0,014 bis +0,169 cm). Deshalb bleibt es bei 0,7.
Eine Anpassung an die Prüfdaten wurde nicht vorgenommen.

Grenzen: nur Deutschland unter 900 m, 0,25°-Raster, Ensemblemittel, Setzung und Schmelze bis zur
Ablesung um 06 UTC, Minderfang der Regenmesser.
