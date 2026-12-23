# ICON-Karten: Umstellung auf das DWD-Verzeichnis v1 (#446)

**Ursache:** Der DWD hat ICON-EU und ICON-D2 auf regelmäßigem Gitter nach dem 30.11.2026 eingestellt (DWD, „Änderungen und Neuerungen auf Open Data“, September 2026). Die alten Pfade `weather/nwp/icon-d2|icon-eu|icon/grib/` liefern 404. MID meldete das nur als Warnung; im Katalog fehlten ICON-D2-Karten, Niederschlagssummen sowie Synoptik und Wolken/Wetter aller drei ICON-Modelle.

**Lösung:** `tools/ruc/dwd_icon_v1.py` ist die einzige Stelle für Pfade, Laufkoordinaten (CLAT/CLON) und Gitterzuordnung. Jeder Kartenpunkt erhält den Wert der nächsten nativen Zelle. Keine Mittelung, keine Extrapolation; ohne nahe Zelle bleibt der Punkt leer. Schemas und Anzeigegitter bleiben gleich, die App braucht dafür keine Änderung.

| Modell | Anzeigegitter | größter Zellabstand | Mindestabdeckung |
|---|---|---|---|
| ICON-D2 | 0,02° | 2,5 km | 70 % des Rechtecks (gedrehtes Modellgebiet); Deutschland lückenlos |
| ICON-EU | 0,125° | 8 km | 95 % |
| ICON Global | 0,25° | 30 km | 99 % |

- Jedes Feld muss die Gitterkennung und Zellzahl desselben Laufs tragen, sonst wird es verworfen.
- ICON-D2 liefert den Wettercode erst ab +1 h und lässt dessen Flächenwert ungesetzt, wie ICON-D2-RUC.
- Der Deutschlandausschnitt hat jetzt 411 × 506 statt 410 × 505 Punkte; vorher fiel durch Rundung je eine Randreihe weg.

**Zusätzliche DWD-Karten:** ICON-EU Niederschlag 24 h, seit Modellstart und fester Niederschlag seit Modellstart (Wasseräquivalent, keine Schneehöhe); ICON Global Niederschlag 3 h.

**Abnahme:** `.github/workflows/mid-icon-map-originals-qa.yml` baut bei Änderungen alle ICON-Karten aus aktuellen DWD-Dateien, vergleicht sie mit den Originalzellen sowie untereinander und liest sie mit den Prüfern der App. Er veröffentlicht nichts.

**Weiterhin ohne ICON-EU/Global:** Böen, Wind und Gesamtbewölkung als Einzelkarten von ICON-EU sowie Böen, Gesamtbewölkung und 1-h-Niederschlag von ICON Global. Der DWD bietet dafür keine WMS-Ebenen an; im v1-Verzeichnis liegen die Größen als GRIB vor. Wolken und Wetter beider Modelle sind in „Wolken und signifikantes Wetter“ enthalten.

**Betrieb:** Wirksam erst, wenn dieser Stand als Stable promoviert ist und MID-Data seinen Wissenschafts-Pin darauf setzt.
