# Radarintervall-Zulassung · #1045 · 20.12.2026

Basis: promovierte App .642, a9335df0571db46671ca899e008b285722ca87bd,
Tree 0fbdc72e526bbece01019ec036f2ccfa118a5f4a. Voriges Fusionspaket ist über
#1271/.641 produktiv; Bergwetter über #1270/.640. Dies ist ein neues, begrenztes
Restdelta und keine erneute Freigabe jener Pakete.

## Befund und Korrektur

Ein vorhandener trockener 5-min-Schritt oder zwei Schritte um eine Datenlücke
belegten im bisherigen Fusionspfad fälschlich das gesamte trockene Zielintervall.
Koercion konnte fehlende Werte als Null lesen; Duplikate konnten Mengen verdoppeln.

Der Fusionspfad verwendet jetzt die bereits gemeinsame radarCoverage-Zulassung.
Ausschließlich originale endgestempelte Slots in (Ende − Dauer, Ende] zählen;
explizite absolute Kalenderzeit, Ursprung, 5-min-Raster, Beobachtung/Prognosephase,
Mengen-/Ratenverfügbarkeit und native Intervallgrenzen werden geprüft.
Identische Duplikate zählen einmal; widersprüchliche oder ungültige Duplikate
lassen ihren Slot unverifiziert, unabhängig von der Eingangsreihenfolge.
Kein Auffüllen durch nächste Nachbarn oder eine aus Lücken inferierte Schrittweite.

Unvollständige positive Evidenz darf die Wahrscheinlichkeit stützen, aber weder
Modellmenge ersetzen noch Modellwahrscheinlichkeit absenken. Sie liefert keine
vollständige Radarmenge. Nachgelagerte Grundschicht-/Konvektionsheuristiken dürfen
diesen Schutz nicht rückgängig machen. Eine bloße Nullzusammenfassung genügt für
den trockenen Shortcut nicht mehr. Die aktuelle Niederschlagsanzeige benutzt das
wirkliche 15-/60-min-Modellfenster und behält es in der Ausgabe; fehlt ein voller
Trockenbeleg, bleibt der Modellwert mit verständlicher Quellenangabe erhalten.
Ein Trockenkennzeichen überstimmt keine positiven Originalraten/-mengen oberhalb
der bereits bestehenden Detektionsgrenze. Vollständig belegte Trockenintervalle und bisherige quantitative Blends bleiben
wirksam. Ursprüngliche numerische Mengenextreme werden nicht zusätzlich gekappt.

Fünf überholte private Zeit-/Median-/Frame-Auswahlhelfer entfallen. Alte isolierte
Regressionen bündeln die wirklichen gemeinsamen Abhängigkeiten über einen kleinen
Testhelfer; keine zweite meteorologische Implementierung. Veraltete Fixtures mit
fehlendem Ursprung/unvollständigem Trockenintervall erhalten originale vollständige
Slots; die bisherigen fachlichen Mengen-/Wahrscheinlichkeitsassertionen bleiben.

## Fachliche Grundlage und Grenzen

DWD, RADOLAN/RADVOR-Kompositformat v2.6, Produkt RV (5 min), Header INT/VV:
https://www.dwd.de/DE/leistungen/radolan/radolan_info/radolan_radvor_op_komposit_format_pdf.pdf?__blob=publicationFile&v=26#page=5
Der Ursprung plus VV definiert das Vorhersageende; INT die Intervallgrenzen.
Dies begründet die strukturelle Zulassung, keine empirische Kalibrierung der
bestehenden MID-Gewichte, Trefferanteile oder Grundschichtheuristiken.

Gezielte Originalmodul-/Consumer-Regression zunächst 27 FAIL/4 PASS auf unveränderter
.642. Nach Korrektur 53 gezielte Fälle PASS einschließlich echter UI-Funktion,
Null/NaN/Typen, Löcher, Phasen, Kalender/Offsets, Bounds, Duplikatreihenfolge,
Teiltreffer, hohe Modell-PoP, explizite Uhrzeit und erhaltenem Extremwert.
Weitere vollständige Unit-, Typ-, Build-, zielgerichtete und Browser-Ergebnisse
sind dem SHA-gebundenen Übergabenachweis zu entnehmen; lokale Tests sind keine
Produktionsfreigabe. Kein MAE-/CRPS-/Forecast-Skill- oder physischer Gerätebeleg.

## Integration

Bestehendes #1045 bleibt Aufgabenanker; breitere Feldzeit-/Kalibrierungsreste offen.
Leit-Paket #1275 und Design #1274 haben Vorrang. Source-Donor getrennt sichern,
keinen weiteren Ready-/Queue-/Target-/Publisherpfad anlegen. src/App.tsx ist ein
geteilter Pfad mit Design #1274: nur die geprüften Import-/combineRadarAndModel-
Hunks auf tatsächliche neue Stable übertragen; keine vollständige Dateiübernahme.
Capacitor-/Datenautoritäten bleiben getrennt. Nach Transfer alle durch die endgültige
Komposition erforderlichen nativen Source-/Browser-/Produktionsgates frisch abnehmen.
