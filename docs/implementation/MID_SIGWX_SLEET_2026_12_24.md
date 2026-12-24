# Schneeregen in den SigWx-Karten (24.12.2026)

## Ursache
MID entschlüsselt WMO 4677 richtig. ICON selbst gibt aber in keiner Stichprobe 68, 69, 83 oder 84 aus (113 DWD-Originaltermine
D2/EU/Global und 7 RUC-Termine vom 24.12.2026). Der Übergang von Regen zu Schnee erscheint deshalb als harte Grenze.
Die Gewittercodes sind echte Modellausgabe und bleiben unverändert.

## Lösung
`tools/ruc/precipitation_sleet.py` nennt die Mischzellen aus den DWD-Mengen desselben Laufs und Rasters:
- fester Anteil 10–90 % der Menge im Intervall vor dem Termin (1 h, später 3 h), mindestens 0,05 mm/h;
- nur neben Regen-, Niesel-, Schnee- und Schauercodes, nie neben gefrierendem Regen, Hagel oder Gewitter;
- 2-m-Temperatur ab −2 °C (kälteres flüssiges Wasser ist unterkühlt);
- Graupel zählt als bereifter Schnee: In ICON-D2-RUC sind 99 % der festen Menge, die DWD als Schnee kodiert, Graupel.
  Überwiegt Graupel über 3 °C, bleibt der Code unverändert (Graupelschauer).

Das Feld `weather` bleibt der unveränderte DWD-Code. `sleet` ist eine zusätzliche Zellenliste in den Wolken-/Wetterfeldern
von ICON-D2, ICON-EU, ICON Global und ICON-D2-RUC. Fehlt sie, zeigt die App den Modellcode; ältere Apps ignorieren sie.
Die App bildet sie an einer Stelle (`withSleet`) auf 68/69 bzw. 83/84 ab. Kartenbereich, Umfeldkarte, Punktwert, Favoriten und
Export lesen dasselbe Ergebnis; der Punktwert nennt Herkunft und Modellcode. Eigene MID-Ableitung, keine amtliche Aussage.

ICON-D2/EU/Global brauchen keinen zusätzlichen Abruf (Summen der Wetterübersicht). RUC lädt drei Summen je Stunde;
schlägt das fehl, erscheint die Karte ohne Ergänzung.
