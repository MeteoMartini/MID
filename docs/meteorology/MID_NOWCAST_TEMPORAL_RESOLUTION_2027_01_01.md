# Nowcast: Sind Minutenschritte sinnvoll? (01.01.2027)

**Ergebnis: technisch möglich, fachlich nicht sinnvoll.** MID bleibt bei den originalen 5-Minuten-Werten von DWD RV.

## Grundlage
- Der DWD-Radarverbund tastet alle 5 Minuten ab; RV liefert 5-Minuten-Summen bis +120 min auf 1 km. Minutenwerte gibt es in der Quelle nicht, sie müssten interpoliert werden.

## Prüfung
- Zeitraum 30.12.2026 22:00 bis 01.01.2027 09:00 UTC, 211 RV-Läufe (alle 10 min), 1.343 DWD-Regenmesser mit Minutenwerten (Messbeginn 31.12. 00:00).
- Regenbeginn am Messer: 30 min trocken (≤ 0,01 mm), danach ≥ 0,1 mm in 15 min; 4.927 Fälle an 1.285 Stationen.
- Minutenreihe: Verlagerung zwischen den RV-Feldern aus Kreuzkorrelation (67 × 67 km), vor- und rückwärts verlagert und gewichtet. Das ist das in der Fachliteratur übliche Verfahren (u. a. Seo und Krajewski 2015, Nielsen u. a. 2014).
- Vertrauensbereiche: Block-Bootstrap über Kalenderstunden.

| Vorlauf | mittlerer Fehler 5 min | mittlerer Fehler 1 min | Unterschied (95 %) | auf ± 5 min genau |
|---|---|---|---|---|
| 1–15 min | 6,7 min | 6,5 min | −0,25 (−0,37 bis −0,12) | 63 % |
| 16–30 min | 7,1 min | 6,9 min | −0,25 (−0,35 bis −0,14) | 47 % |
| 31–60 min | 10,5 min | 10,4 min | −0,09 (−0,18 bis +0,01) | 37 % |
| 61–90 min | 13,3 min | 13,3 min | −0,07 (−0,16 bis +0,05) | 27 % |

Mittlere Fehler nach Abzug des Medianfehlers, gleiche Fälle; letzte Spalte alle Treffer innerhalb ± 45 min, ohne Abzug. Nur Fälle, in denen das Radar vorher trocken war.

Minutenmengen gegen Messer: Korrelation 0,508 → 0,516 (+1–5 min) und 0,392 → 0,399 (+31–60 min).

Der Gewinn beträgt höchstens 15 Sekunden bei einem typischen Fehler von mehreren Minuten. Eine Minutenanzeige würde Genauigkeit vortäuschen.

## Umgesetzt
1. „In X Minuten“ zählt ab jetzt statt ab der Radaranalyse. Live gesehen: 70 statt 62 min.
2. Angaben in 5-Minuten-Schritten bis 30 min, danach in 10-Minuten-Schritten.
3. Der Abruf folgt der DWD-Veröffentlichung. RV erscheint 3,4 min nach Basiszeit (Median, P95 4,1; n = 576), der MID-Dienst hatte zwei beobachtete Läufe nach 4,2 bis 4,5 min. Abruf bei 4,75 min, weiterhin höchstens alle 5 min. Rechnerisch sinkt das mittlere Alter der Anzeige von etwa 9,4 auf 7,5 min, das höchste von 14,4 auf 10,3 min.

Nutzen frischerer Daten (gleiche Regenbeginne, 10 min neuerer Lauf): mittlerer Fehler −0,39 min bei 21–40 min Vorlauf (−0,68 bis −0,12), −0,75 min bei 41–80 min (−0,93 bis −0,56). Der Gewinn durch knapp 2 min ist entsprechend klein und nicht einzeln nachgewiesen.

## Grenzen
- Eine einzige Winterlage mit überwiegend großflächigem, ziehendem Niederschlag (Zug im Median 55 km/h). Sommerliche Schauer sind nicht geprüft; dort wachsen und zerfallen Zellen, was eine reine Verlagerung nicht abbildet.
- Beheizte Regenmesser melden Schnee verzögert; das vergrößert die gemessenen Fehler.
- Punktmesser gegen 1-km-Fläche.
