# Reise- und Event-Ansichten, Event-Glocke

Stand 23.12.2026. Folgepaket zu #1331, darauf gestapelt (Block R9). Prognose-, Klima- und Bewertungslogik, Schwellen, amtliche Quellen, Workflows, Budgets und CI-Planer sind unverändert.

## Behobene Fehler

| Fehler | Lösung |
|---|---|
| Event ohne Auswertung zeigte ein Klarwetter-Symbol (fehlender Wettercode wurde zu 0) | Strich mit Vorlesetext, neutraler Bewertungspunkt |
| Glocken-Fenster ragte auf dem Handy links aus dem Bild und lag unter der Ortsleiste | Gemeinsame Overlay-Ebene `AppPortalPopover` |
| Glocke nutzte ersatzweise die höchste Einzelstunde als Regenwahrscheinlichkeit | Gleiche Regel wie im Planer: Wert für den Zeitraum oder „nicht verfügbar“ |
| Knöpfe zum Aktualisieren auf dem Handy ohne Beschriftung | Beschriftet |
| „Sonnenscheindauer“ lief aus der Karte, Zeitstempel am Modellstand fast unsichtbar | Gemeinsame Wertekarten |
| Event ohne Auswertung öffnete aus der Glocke eine leere Detailseite | Öffnet die Eingabe |
| Symbole der Datumsfelder im dunklen Design schwarz | `color-scheme` am Feld |

## Aufbau

- `Planner.tsx` und `Planner.module.css` sind einziger Stil-Eigentümer für Übersicht, Ergebnis, Auswahl, Stunden- und Tagesstreifen beider Planer sowie das Glocken-Fenster.
- `EventSummaryValues.tsx` liefert Eckdaten und Wettersymbol für Übersicht und Glocke. Der Bewertungspunkt bleibt gemäß `MID_UI_ARCHITECTURE_CONTRACT.md`, Abschnitt 10, ein platzneutrales Overlay; die Zustände unterscheiden sich zusätzlich durch ihre Füllung.
- Werte im Event-Ergebnis standen doppelt (Kurzleiste und Karten) und stehen jetzt einmal. Der Stundenverlauf ist ohne Aufklappen sichtbar.
- Der lange Methodentext der Reise steht unter „So entsteht die Auswertung“. Die Kennzeichnung von Prognose, Trend und Klima über den Tageskarten bleibt.
- Schrift folgt der gemeinsamen Skala (mindestens 12 px), Trefferflächen sind mindestens 44 px.

## Abbau

694 CSS-Regeln (66 KB) entfernt.

## Prüfung

Echte App mit Testdaten bei 390 und 1024 px, hell und dunkel: Übersicht, Ergebnis und Glocke (Glocke auch 320 px); Flug, Eingabe und Reiseplanung bei 390 px. Keine Schrift unter 11 px, kein seitlicher Überlauf, keine Trefferfläche unter 44 px in den gemessenen Übersichts- und Ergebnisansichten. `tests/unit/planner-parts.test.ts` prüft fehlende Werte, echte Nullwerte und Auswahlzustände. Echte Geräte, VoiceOver, WidgetKit und native Builds sind nicht geprüft.
