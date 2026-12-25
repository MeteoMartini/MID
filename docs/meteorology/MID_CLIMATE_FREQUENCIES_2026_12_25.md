# Klima: Häufigkeiten aus echten Tagen

Stand: 25.12.2026, Basis Stable v0.9.85.688 (`6f94d41b96e6d1bc0b4b4734bad3bfc3b68298bb`).

**Fehler:** Bewölkungsanteile und Windrose wurden aus 30-jährigen Mittelwerten je Kalendertag
gebildet. Das Mittel aus bedeckten und klaren Tagen ist „wolkig“. Klare und bedeckte Tage
verschwinden dadurch. Bei der Windrose fallen seltenere Richtungen weg, und das gemittelte Tempo
landet fast immer in derselben Klasse. Die Fußnote nannte die Methode, die Überschriften „Anteile
der Bedeckungsgrade“ und „Windrose“ weckten aber eine andere Erwartung.

**Änderung:** MID zählt die einzelnen Tage 1991–2020 aus derselben ERA5-Tagesreihe, ohne
zusätzlichen Abruf je Ort. Gezählt wird je Monat und nur mit gültigem Wert. Unter 80 % Abdeckung
eines Monats erscheint keine Verteilung. Klassen und Grenzen sind unverändert (DWD-Achtel).

**Nebenwirkung:** Der lokale Klimaspeicher wechselt auf v10. Klima- und Reisedaten werden je Ort
einmal neu geladen.

**Grenzen:** Reanalyse, Tagesmittel und vorherrschende Tagesrichtung. Keine stündliche Verteilung,
keine Stationsmessung. Kein Vergleich mit DWD-Stationen durchgeführt.
