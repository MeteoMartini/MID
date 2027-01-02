# MID v2027.1.2.7

- Radarbilder erscheinen deutlich früher, weil die Terminliste kleiner geladen wird.
- Kopfzeile und Wetterprofil nennen denselben Regenbeginn.
- Radar-Nowcast und Vorhersage verwenden dieselbe Niederschlagsart.
- Stationsdruck aus AEMET- und NWS-Meldungen wird richtig zugeordnet.
- Statuszeilen der Karte brechen auf schmalen Anzeigen sauber um.

# MID v2027.1.2.6

- Konnte die Karte nach einer neuen Version nicht laden, holt „Neu laden“ jetzt die aktuelle Version. Das wirkt erst ab dieser Version; ältere offene Apps einmal aktualisieren oder neu öffnen.

# MID v2027.1.2.5

- Niederschlagssumme und gefallener Niederschlag zeigen wieder den Höchstwert im sichtbaren Ausschnitt.
- Reine Kartendienst-Ebenen erklären, warum dort kein Höchstwert möglich ist.

# MID v2027.1.2.4

- Ruhigerer Startbildschirm mit zentrierter Marke; das iOS-Startbild ist nicht mehr beschnitten.
- Glättehinweis auch, wenn Frost auf Regen oder Schnee folgt. Das ist eine Einschätzung von MID, keine amtliche Warnung.
- Keine dunklen Lücken mehr in Regensummen-Karten; das Kartenschild bleibt am Telefon vollständig lesbar.

# MID v2027.1.2.3

- Flugwettermeldungen mit Gefahren fallen nicht mehr als Quelle aus.
- Die Saisonprognose von NOAA NMME lädt wieder.
- Auf den DWD-Radarkarten zeigen Schneekristall, Tropfen und Körner die Niederschlagsart.

# MID v2027.1.2.2

- Erneutes Festpinnen einer Reise legt keine zweite mehr an. Bereits vorhandene Duplikate bleiben bestehen.
- In den Tageskarten der Widgets wird die Wetterbeschreibung nicht mehr verdeckt.
- Bricht die Quelle für Gelände- und Ortsdaten eine Abfrage ab, gilt das als fehlend und nicht mehr als leeres Gelände.

# MID v2027.1.2.1

- Die erste RUC-Abfrage nach einer Pause braucht weniger Rechenzeit. Das senkt das Risiko von Abbrüchen, beseitigt es aber nicht ganz.

# MID v2027.1.1.24

- Die Karte zeigt DWD-Blitze nur noch aus den letzten zwei Stunden, die neuesten zuerst. Bisher konnten alte Blitze erscheinen und aktuelle fehlen.
- Eine Blitz-Kennung wird nicht mehr als Anzahl ausgegeben.

# MID v2027.1.1.23

- Die Niederschlagsart zeigt in Wetter- und Umfeldkarte dieselbe DWD-Messung. Das Radarbild bleibt auch bei Überlastung des DWD-Servers sichtbar.
- Die Prognose wird mit weniger Rechenaufwand zusammengeführt. Das soll Abbrüche verhindern, vor allem für Orte in Österreich.
- Bergorte ohne eigenes Regionalmodell erhalten Wind und Niederschlag aus vollständigen Feldbündeln, für alle Höhenstufen oder keine.
- „Sichttrübung“ erscheint nur noch, wenn ein Signal vorliegt.
- Der Extremwetter-Ausblick bricht auf iPad und schmalen Desktopfenstern sauber um.

# MID v2027.1.1.22

- Die vorhergesagte Sichtweite folgt jetzt Feuchte und Niederschlag derselben Stunde und erscheint als Bereich, zum Beispiel 4–10 km. Gemessene Werte bleiben Zahlen.
- Die gefühlte Temperatur berücksichtigt die Sonne nach ihrem Stand statt nach dem UV-Index. Tagsüber liegt sie höher, an sonnigen Wintertagen um bis zu etwa 9 K.
- Lange Wettertexte im Bereich „Aktuelles Wetter“ werden nicht mehr verdeckt.
- Klimadiagramme und Windrose sind auf dem Smartphone besser lesbar. Fällt die Extremwetter-Karte aus, bleibt „Karte erneut starten“ sichtbar.

# MID v2027.1.1.21

- Der Radar-Nowcast zeigt die Farben des Radarbilds, Werte in mm/h und markiert, ab wann Niederschlag als mäßig oder stark gilt.
- Die Stufen leicht, mäßig und stark folgen jetzt je Niederschlagsart dem DWD-Wetterlexikon. Regen heißt erst ab 2,5 mm/h mäßig und ab 10 mm/h stark. Regenmengen und amtliche Warnungen ändern sich nicht.
- Die Legende der DWD-Radarkarte zeigt jetzt die Farben, die im Bild vorkommen.

# MID v2027.1.1.20

- Die herunterladbaren Wetter-Widgets werden häufiger neu erzeugt. Ziel ist ein Stand, der höchstens sechs Stunden alt ist.

# MID v2027.1.1.19

- Der vorhergesagte UV-Index ist genauer: bei tiefstehender Sonne niedriger, bei hoher Sonne etwas höher als bisher.

# MID v2027.1.1.18

- Fehlt eine Kartenkachel, lädt MID nur diese nach statt die ganze Ebene.
- Auf dem Telefon sind Hinweise wie „Radar lückenhaft“ vollständig lesbar.
- Springt MID auf das DWD-Radarbild zurück, liest es die Farben jetzt richtig. Die Grenze der Radarabdeckung gilt nicht mehr als Starkregen.

# MID v2027.1.1.17

- Die Warnseite ist ruhiger: ein Kopfbereich, kein doppelter Rahmen um die Warnkarten.
- Beginnt und endet eine Warnung am selben Tag, steht das Datum nur einmal.
- Der Pollenausblick zeigt nur die Tage, die der DWD tatsächlich liefert.
- Der Lüftungsassistent führt ohne Netatmo direkt zu den Einstellungen.

# MID v2027.1.1.16

- An kanadischen Flugplatzstationen, die nur 2- oder 1-Minuten-Mittel melden, wird der Wind jetzt angezeigt.

# MID v2027.1.1.15

- Nowcast-Diagramm: Ein Band unter den Balken zeigt die Art des Niederschlags (Regen, Regen/Schnee, Schnee, gefrierender Regen, Graupel/Hagel oder nicht bestimmt), mit Angabe, ob gemessen, fortgeschrieben oder aus dem Modell.
- DWD-Radarkarte: Der Schalter „Niederschlagsart“ zeigt die gemessene Art als Muster über dem Radarbild. Die Farbe zeigt weiter allein die Stärke.
- Gefrierender Regen wird vom Radar meist nicht erkannt. Bei Frost gelten die amtlichen Glatteiswarnungen.
- Karten: Bei Niederschlagssummen meldet die Kopfzeile nicht mehr „Keine Kartenzeitstände“.

# MID v2027.1.1.14

- Bedienung: Nach der Ortswahl reagierte die App teils sekundenlang nicht auf Tippen, weil Radardateien im Vordergrund entpackt wurden. Das läuft jetzt im Hintergrund.
- Vorhersage, Tagesdetails und Menüs öffnen deutlich schneller.
- Karten: Niederschlagssummen werden nicht mehr vom aktuellen Radarbild verdeckt. Der Zeitraum (1 bis 48 Stunden) lässt sich direkt unter der Karte wählen.

# MID v2027.1.1.13

- USA: Wind und Böen der amtlichen Stationen wurden 3,6-fach zu hoch angezeigt, Niederschlag 1000-fach. Beides ist korrigiert.
- Kanada: Es erscheinen nur noch aktuelle amtliche Meldungen mit richtigem Wind statt wochenalter Werte.
- Schweden: Amtliche Messwerte für Temperatur, Wind, Druck und Feuchte kommen wieder an.
- Nebelrisiko: In fast gesättigter, windstiller Luft unter Wolken wird es nicht mehr unterschätzt; auf der Südhalbkugel gilt die richtige Jahreszeit.

# MID v2027.1.1.12

- Bergwetter: Schneehöhe, Temperatur und Wind einer Station gelten nur noch so lange als aktuell, wie es ihre Quelle erlaubt. Danach erscheint der gekennzeichnete Modellwert.
- Sonnenschein: Am Polartag zeigen Widgets bis zu 24 statt höchstens 12 Stunden, in der Polarnacht 0.

# MID v2027.1.1.11

- Eigene Netatmo-Station: Veraltete Werte einzelner Module gelten nicht mehr als aktuell, und ein Innenraumsensor wird nicht mehr als Außenwert verwendet.
- Eigene Station: Die Regenmenge ist jetzt die Stundensumme, und jeder Wert behält die Zeit und Quelle seines Messgeräts.

# MID v2027.1.1.10

- Warnungen im Ausland: Orte außerhalb eines Warngebiets erhalten keine Warnungen der Nachbargebiete mehr, wenn die amtliche Karte dort kein Warngebiet zeigt. Im Zweifel bleibt die Warnung sichtbar.
- Lüften: Keine Empfehlung „Jetzt lüften“ mehr bei laufendem Regen. Kühlen mit feuchter Außenluft wird nicht mehr empfohlen, und die Zeitangaben beginnen nicht mehr in der Vergangenheit.
- Wassersport: Zu kaltes Wasser, starke Böen, hohe Wellen oder Gewitter begrenzen die Eignung; ohne Böenwert heißt es nie „günstig“.
- Wetterkarte: Die Datenquelle steht jetzt auch bei eigenen Kartenfeldern auf der Karte und klappt auf dem Smartphone nach wenigen Sekunden ein.

# MID v2027.1.1.9

- Radar: Minutenangaben zum Regenbeginn zählen ab jetzt und werden nicht mehr auf die Minute genau formuliert.
- Push-Hinweise: Beginn und Niederschlagsart (auch Schnee und gefrierender Regen) werden richtig benannt. Fehlende Werte lösen keine scheinbaren Prognoseänderungen mehr aus.
- Messkarte Niederschlag: feineres Raster, und der höchste Messwert im 1-km-Original geht nicht mehr verloren, sobald die Daten neu erzeugt sind.
- Niederschlagssummen 3 bis 24 Stunden bleiben auch bei Ausfall des DWD-Kartendienstes verfügbar, sobald die Daten neu erzeugt sind.
- Einheitlichere Schriftgrößen in Aktuell, Ab jetzt, Trend und Widgets; Widget-Farben folgen dem Widget-Thema. Kartenknöpfe im Dunkelmodus einheitlich.

# MID v2027.1.1.8

- Niederschlagsart: Die mit 2027.1.1.7 eingeführte Regel zeigte zu oft Schneeregen und ist zurückgenommen. Ein Vergleich mit Wetterstationen und Flugplatzmeldungen ergab bei kleinen Graupelanteilen meist Regen.
- Karten: Wer ein Produkt wählt, das erst später beginnt (zum Beispiel 24-Stunden-Summen), sieht sofort dessen ersten Termin statt weiter das Radarbild.
- Karten: Beim Ensemble-Höhenwind stehen nur noch Höhen zur Wahl, für die der DWD Daten anbietet.
- Event-, Reise- und Wassersportplaner sowie Fluggebiete verwenden dieselbe Auswahl; die Klimaansicht nutzt auf Tablets die ganze Fläche.

# MID v2027.1.1.7

- Schneeregen: Die Stundenprognose übernimmt jetzt die Niederschlagsart des DWD-Modells ICON-D2-RUC für die ersten Stunden nach jedem Modelllauf. Bisher kam von dort nur die Menge, Schneeregen und Graupel erschienen als Regen.
- Regenradar: Beginn und Ende des Niederschlags am Ort lagen fünf Minuten zu spät und stimmen jetzt mit dem Diagramm überein.
- Widgets auf dem iPhone: Regenrisiko und Sonnenschein gelten für die laufende Stunde, nicht mehr für die vergangene.
- Der automatische Bildexport wartet auf die vollständige MID-Prognose und nennt deren Quelle.

# MID v2027.1.1.6

- Vorhersage: MID fragt Modelle nur noch in ihrem Rechengebiet ab. Orte wie München und Wien erhalten dadurch zusätzliche passende Regionalmodelle; AROME von Météo-France fließt erstmals in die Tagesprognose ein.
- Ist eine Wetterquelle kurzzeitig ausgelastet, bleibt die letzte vollständige Prognose stehen und wird nicht durch eine lückenhafte ersetzt.
- Skandinavien: Der regionale Modellhintergrund für „Aktuelles Wetter“ funktioniert wieder.

# MID v2027.1.1.5

- Umschalter und Auswahlfelder sehen jetzt überall gleich aus, sind besser lesbar und leichter zu treffen. Das gilt unter anderem für Extremwetter, Ensemble, Tagesdetails, Ortsanalyse, Trend und Klima.
- Der Prognoserückblick beginnt mit den persönlichen Empfehlungen; Einzelheiten lassen sich aufklappen. Bei 0 % Regenwahrscheinlichkeit erscheint kein Balken mehr.
- Karten: Wind bei ICON Global wird wieder angezeigt, Windfiedern sind im Dunkelmodus lesbar, und die Legende ist auf dem Smartphone kompakter.
- Reisewetter und Vorhersage gelten für die Höhe und Zeitzone des gewählten Ortes. Passt eine Antwort der Quelle nicht dazu, wird sie nicht verwendet.

# MID v2027.1.1.4

- Korrekturen und neue Funktionen erreichen die App schneller. An Anzeige, Bedienung und Wetterdaten ändert sich nichts.

# MID v2027.1.1.3

- Gemessene Regenmengen in Deutschland stimmen jetzt mit dem Ort überein. Bisher las MID die DWD-Radarmengen rund 14 km zu weit nördlich; betroffen waren „letzte 1 h / 24 h“ und der Starkregenhinweis.
- Vorhersage: Jedes Modell zählt nur noch bei den Größen, die es wirklich liefert. „Quellen & Gewichtung“ zeigt alle Modelle, und MOSMIX nennt die tatsächlich angewandten Anteile.
- Flugwetter: Fehlende Stunden und Höhen erscheinen als „keine Daten“ oder als Mindeststufe, nicht mehr als unauffällig. Das gilt für Fluggebietskarten, Meteogramm und Streckenbriefing.
- Ortsvergleich: Regen und Regenwahrscheinlichkeit gehören jetzt zur richtigen Stunde. Trockene Zeitfenster enden damit nicht mehr eine Stunde zu spät.

# MID v2027.1.1.2

- Flugwetterkarten: Die Windscherung prüft jetzt auch die Schichtgrenzen der Modelldaten. Widersprüchliche Höhen erscheinen als „keine Daten“, nicht als ruhige Luft.
- Technische Grundlage aktualisiert. Bedienung und Anzeige bleiben gleich.

# MID v2027.1.1.1

- Flugwetterkarten: Fehlen in den Modelldaten einzelne Höhenangaben, zeigt MID dort künftig „keine Daten“ statt „keine Vereisung“ oder „keine Windscherung“. Die Kartendaten übernehmen das, sobald die getrennte Datenversorgung umgestellt ist.

# MID v2026.12.31.3

- Die Umfeldkarte bevorzugt aktuelle, verifizierte RUC-Wolkenoriginale, sofern verfügbar. Bei veralteten oder fehlenden Originalen verwendet MID passende bestätigte Ersatzquellen statt ungesicherter Zwischenbilder.
- Wolkenbilder behalten Modell- und Laufzeitangabe; beim Wechsel und bei verzögertem Laden verhindert die Karte unklare oder überalterte Anzeige. Die bestehende Ladezeitgrenze bleibt erhalten.

# MID v2026.12.31.2

- Amtliche Flugwettersignale werden unabhängig von lokalen Modellschätzungen ausgewiesen. Fehlende oder zeitlich unvollständige Wetterinformationen werden nicht als Entwarnung dargestellt.
- Zeitliche Zuordnung von Wolkenuntergrenze und Konvektionshinweisen präzisiert. Ältere amtliche Meldungen sowie nicht erneut verifizierte gespeicherte Flugpläne werden klar gekennzeichnet. Die MID-Flugwetteransicht ergänzt amtliche Flugwetterprodukte und ersetzt sie nicht.

# MID v2026.12.31.1

- Fehlende Wind-, Wolken-, Feuchte- oder Sichtweitendaten werden nicht fälschlich als bekannte Wetterbedingungen dargestellt. Nebel- und Sichttrübungsrisiken werden mit ihrer tatsächlichen zeitlichen Datenbasis angegeben; bei Datenlücken wird die Beurteilung explizit als unvollständig gekennzeichnet.
- Sehr geringe gültige Sichtweiten einschließlich 0 m bleiben erhalten. Die stärkste prognostizierte Sichttrübung wird an der Zeit des zugrunde liegenden Viertelstunden- oder Stundenwerts ausgewiesen; die Sichtweitenzahl im Stundenprofil bezeichnet weiterhin dessen Intervallbeginn.

# MID v2026.12.30.7

- Nach der Installation dieser Version bleiben die verzögert geladenen Prognoseänderungen, der Unsicherheitsbereich und das Prognose-Radar einschließlich der benötigten Ressourcen im geprüften App-Cache verfügbar. Die Detailansichten werden weiterhin bedarfsgerecht angezeigt; ihre Dateien werden beim Vorbereiten der App-Shell für die Offline-Nutzung gesichert.

# MID v2026.12.30.6

- Die schwebende Hauptnavigation bleibt auch bei Scrollen und wechselnder Browserhöhe am vorgesehenen unteren Rand. Ein zusätzlicher Abstand wird nur bei tastaturfähigem Eingabefokus und passender Viewport-Geometrie verwendet; beim Fokusverlust wird der normale Abstand wiederhergestellt.

# MID v2026.12.30.5

- Stundendetails, Wetterpiktogramme und Niederschlagstexte beziehen sich konsistent auf die tatsächliche Akkumulationsdauer. Mäßiger Regen wird nicht mehr allein durch seine Position in einer Stundenreihe fälschlich als stark angezeigt. Die prognostizierten Niederschlagsmengen und amtlichen Warnungen werden dadurch nicht geändert.

# MID v2026.12.30.4

- Bei unveränderten Tageshöchst- und Tiefsttemperaturen wird der stündliche Temperaturverlauf nicht mehr allein wegen einer kleinen Tagesamplitude künstlich geglättet. Echte Tageskorrekturen sowie die bestehende stündliche MOSMIX-Verarbeitung bleiben erhalten.

# MID v2026.12.30.3

- Bekannte Regen-, Schauer- und Schneemengen bleiben erhalten, wenn die Niederschlagswahrscheinlichkeit fehlt. Tatsächlich gemeldete Nullwerte werden weiterhin berücksichtigt.
- Stunden- und Viertelstundenwerte werden nur bei passendem Zeitbezug durch qualifizierte Wetterdaten ergänzt. Fehlende Teilmengen werden nicht als vollständige Aufteilung interpretiert.
- Die Anzeige von Niederschlagsphasen und Wettercharakter berücksichtigt jetzt die Verfügbarkeit der tatsächlich vorliegenden Komponenten. Wetterdaten werden nicht anhand einer bloßen Abweichung von Bewölkung und Sonnenscheindauer ausgetauscht.

# MID v2026.12.30.2

- Die Niederschlagsbalken der Widget-Diagramme zeigen die fünf Phasen durch konsistente Farben – auch wenn das Widget und die App unterschiedliche helle oder dunkle Darstellungen verwenden.
- Diagrammlegenden sind kompakter, passen sich der verfügbaren Breite an und bleiben auch bei inaktiven Serien klar lesbar. Ensemble-Diagramme unterstützen die Tastaturnavigation mit sichtbarem Fokus und verständlichen Tooltip-Wechseln.
- Die meteorologische Klassifikation, Vorhersagewerte, Warnungen und Datenversorgung bleiben unverändert.

# MID v2026.12.30.1

- Die Modellstandanzeige unterscheidet den tatsächlich verwendeten Prognoselauf von separat verfügbaren Anbieterzyklen. Verfügbare, aber noch nicht nachweislich verwendete Modelle werden neutral gekennzeichnet.
- Fehlende oder nicht eindeutig zuordenbare Laufmetadaten bleiben als unverifiziert erkennbar. Die Wetterwerte und Modellgewichtung ändern sich nicht.

# MID v2026.12.29.10

- Die technischen Qualitätsprüfungen der Ensemble-Diagramme erkennen den tatsächlich veröffentlichten Quellstand zuverlässiger. Wetterberechnungen und Darstellungen bleiben unverändert.
- Eine Sicherheitsaktualisierung der Archiv-Verarbeitung in der Entwicklungs- und Build-Werkzeugkette schließt einen neu gemeldeten Abhängigkeitsbefund; Wetterfunktion und Benutzeroberfläche bleiben unverändert.

# MID v2026.12.29.9

- Seltene, aber markante Niederschlagsformen wie Hagelschauer, Eiskörner und Gefrierphasen werden bei der Auswahl der Tages- und Stundenwettersymbole vollständig berücksichtigt, statt durch gewöhnlichen Regen verdrängt zu werden. Die Vorhersagemengen und amtlichen Warnungen bleiben unverändert.

# MID v2026.12.29.8

- Zuverlässigere interne Release-Überwachung: bereits erfolgreich veröffentlichte Versionen werden mit ihrer tatsächlichen nativen Identität geprüft.

# MID v2026.12.29.7

- Blau bezeichnet in den Zeitprofilen und im Meteogramm Regen, nicht sämtliche Niederschlagsarten. Die Legende zeigt nur tatsächlich dargestellte Farbgruppen.
- Schnee, Eis und Graupel; Schneeregen und Mischphase; gefrierender (Sprüh-)Regen sowie Gewitter und Hagel werden mit bestehenden, einfach verständlichen Farbgruppen bezeichnet. Hagel ohne Gewitter wird nicht als Gewitter allein ausgegeben.

# MID v2026.12.29.6

- Beim zeitlichen oder modellbedingten Quellenwechsel bleiben Wolkenschichten an das dazugehörige Wetterbündel gebunden. Fehlende Schichten werden nicht aus fremden Wetterbündeln ergänzt.
- Explizite Bewölkungswerte einschließlich 0 % bleiben erhalten. Nicht verfügbare Schichtwerte werden weiterhin als fehlend behandelt.

# MID v2026.12.29.5

- Der Wetterzwilling korrigiert nur die Temperatur vollständig zukünftiger Tage mit getrennt belegten lokalen Verbesserungen für Minimum und Maximum. Die Stundenwerte folgen den tatsächlichen Temperatur-Extrema.
- Böen, Niederschlagswahrscheinlichkeit, Niederschlag und Wettercode bleiben im operativen Best-Match-Wetterbündel unverändert; eine nicht bestimmbare Tageswindrichtung bleibt fehlend.

# MID v2026.12.29.4

- MID prüft die tatsächliche Bereitschaft neuer Worker-Versionen vor der Live-Umschaltung und behält bei einem fehlgeschlagenen Test den bisherigen Worker bei.
- Die zuvor geprüften DMI-DINI-Modellgebiets- und Quellenkorrekturen bleiben enthalten; fehlende Werte werden nicht zu Nullwerten.

# MID v2026.12.29.3

- MID berücksichtigt das tatsächliche hochauflösende DMI DINI-Modellgebiet einschließlich Island und grenzüberschreitender Abdeckung.
- Fehlende Modellwerte werden nicht als Nullwerte ausgegeben. Verwandte HARMONIE-Modelle bleiben eine gemeinsame unabhängige Modellstimme.

# MID v2026.12.29.2

- Tagesbandbreiten, Szenarien und abgeleitete Ereigniswahrscheinlichkeiten verwenden echte Ensemble-Mitglieder statt künstlich zusammengesetzter Verläufe.
- Falls Mitgliederdaten fehlen, zeigt MID verfügbare stündliche Modellstatistiken separat an und lässt unbelegte Tageswerte aus. Veraltete ACCESS-Livequellen werden nicht mehr angeboten.

# MID v2026.12.29.1

- Die technischen Prüfungen der Wetterdaten verwenden eine einheitliche aktuelle Node.js-Laufzeit. Die Wetterdatenversorgung und die meteorologischen Berechnungen bleiben unverändert.

# MID v2026.12.28.6

- Temperatur, Luftfeuchte und Taupunkt bleiben nach lokalen Anpassungen konsistent.
- Die Prognose verwendet bei Orts-, Höhen- und Länderwechseln den passenden Fusionscache.
- Gefühlt-Werte werden auch nach einem Wechsel des Wetterbündels neu berechnet. Unzureichend belegte Fusionspakete ersetzen die Basisprognose nicht.
- Hinweise unterscheiden Modellvergleich, lokale Fehlerstatistik und tatsächliche Laufabdeckung verständlicher.

# MID v2026.12.28.5

- Die nächtliche Qualitätsprüfung kann den veröffentlichten MID-Stand auch prüfen, während die nächste Version noch vorbereitet wird.

# MID v2026.12.28.4

- DWD-Warnungen werden anhand des tatsächlichen amtlichen Warngebiets dem Standort zugeordnet. Benachbarte Warngebiete werden nicht allein wegen ihres umschließenden Rechtecks angezeigt.
- Grenzpunkte und Aussparungen der Warngebiete werden berücksichtigt. Bei nicht auswertbarer Warngeometrie greift die vorhandene Ersatzquelle.

# MID v2026.12.28.3

- Wetterlernen unterscheidet Standorte mit gleichen Koordinaten, aber unterschiedlichen Höhen. Favoriten und bestehende Lernarchive bleiben erhalten.
- Die Zusammenführung der Wettermodelle berücksichtigt Höhen- und Temperaturkonsistenz sowie die einmalige Verwendung von MOSMIX-Daten. Fehlende Werte werden nicht als echte Messwerte ausgegeben.

# MID v2026.12.28.2

- Der Release-Abschluss prüft nach einer Stable-Aktualisierung begrenzt erneut, wenn GitHub noch den exakt bekannten Vorgänger liefert.

# MID v2026.12.28.1

- Fehlende MOSMIX-Wind- und Böenwerte werden nicht mehr als Windstille behandelt.
- Wind und Böen werden unabhängig ausgewertet; Tagesmaxima berücksichtigen nur vollständige lokale Tagesreihen.

# MID v2026.12.27.8

- Daten für Wetter-Widgets unterscheiden fehlende Wind- und Böenwerte zuverlässig von echter Windstille.
- Bekannte Böen bleiben auch bei fehlendem Mittelwind erhalten; unbekannte Böen werden nicht aus dem Mittelwind erfunden.

# MID v2026.12.27.7

- Die aktuelle Sonnenscheindauer berücksichtigt bis zu vier zusammenhängende Viertelstunden und zeigt den tatsächlichen Auswertungszeitraum.
- Fehlende Sonnenscheindaten werden nicht als null Sonnenminuten dargestellt. Ersatzwerte werden mit ihrem tatsächlichen Zeitraum gekennzeichnet.

# MID v2026.12.27.6

- Neue Ortsfavoriten werden auch bei unterbrochenen Speichervorgängen und beim Wiederöffnen der App besser geschützt.
- Wenn der Speicherzustand nicht sicher ermittelt werden kann, weist MID darauf hin, statt Änderungen stillschweigend zu verlieren.

# MID v2026.12.27.5

- Die Warnlage der Favoriten berücksichtigt jetzt auch die Zeit bis zur nächsten vollen Prognosestunde.
- Bestätigte Warnungen zeigen Beginn und Ende; unmittelbar abgelaufene Warnungen werden nicht länger als aktuell angezeigt. Nicht vollständig belegte Gültigkeit bleibt erkennbar.

# MID v2026.12.27.4

- Die zeitlich aufgelöste Sonnenscheinprognose unterscheidet echte Nullwerte von ungültigen Mess- oder Modelldaten.
- Viertelstunden ersetzen einen Stundenwert nur bei exakt vier vollständig gültigen Intervallen. Andernfalls bleibt der vorhandene Stundenwert erhalten oder die Angabe fehlt.

# MID v2026.12.27.3

- Die Ortsübersicht und der Wettervergleich zeigen, wann amtliche Warninformationen für jeden gespeicherten Ort zuletzt empfangen und bestätigt wurden.
- Bei veralteten oder ausgefallenen Warnquellen bleiben zuletzt gemeldete relevante Warnungen klar gekennzeichnet sichtbar. Warnstatus und Prognosedaten werden unabhängig behandelt.
- Lange Ortsnamen, Warnstatus und Wetterbeschriftungen können auf schmalen Geräten bei vergrößerter Schrift umbrechen.

# MID v2026.12.27.2

- Bei unterbrochener oder veralteter amtlicher Warnquelle zeigt MID keine Entwarnung mehr. Die Warnlage wird als nicht aktuell bestätigt gekennzeichnet.
- Zuletzt gemeldete relevante amtliche Warnungen bleiben mit dem unveränderten Originaltext, Handlungsempfehlungen und Empfangszeit sichtbar; MID-Hinweise bleiben von amtlichen Warnungen getrennt.

# MID v2026.12.27.1

- Bergwetter bezieht sich bevorzugt auf das Skigebiet am gewählten Ort: Sölden wird nicht mehr mit einer entfernten Pitztaler Bergstation vermischt.
- Bereits gespeicherte automatische Höhenprofile werden beim Öffnen neu bestimmt. Eigene Höhen- und Stationsangaben werden nicht verändert.

# MID v2026.12.26.7

- Die App-Bau- und Releaseumgebung wird aktualisiert. Bedienung und Wetterlogik bleiben unverändert.

# MID v2026.12.26.6

- Wetterphasen im 14-Tage-Trend bleiben auf dem Smartphone auch bei breiteren Schriften kompakt.

# MID v2026.12.26.5

- Fluggebietskarten: Jede Gefahr hat jetzt eine eigene Kachel mit Symbol, Stufe und Höhe am gewählten Ort. Ein Tipp filtert Karte und Tabelle.
- Turbulenz, Turbulenz in klarer Luft, Windscherung und Gewitterwolken sind vorbereitet und erscheinen, sobald die Daten dafür bereitstehen. Bis dahin nennt MID die Lücke.
- Langfristtrend: Die Wochenabweichung nutzt dasselbe klare Diagramm wie die übrigen Zeiträume, mit Vorzeichen und Einheit an der Achse.

# MID v2026.12.26.4

- Klima: neue Windrose mit beschrifteten Prozentringen; die Werte des gewählten Monats stehen unter dem Diagramm, statt es zu verdecken.
- Trend ab 14 Tagen: eine ruhige Kartenebene, Modell und Parameter direkt umschaltbar, Wochenvergleich als Tabelle mit Mittel, Spanne und Klimamittel.

# MID v2026.12.26.3

- Regen, Schnee, Schneeregen, gefrierender Regen und Gewitter haben jetzt überall eigene, gut unterscheidbare Farben, auch bei Farbfehlsichtigkeit.
- Fluggebietskarten: Untergrenze und Nebel erscheinen in den Farben des militärischen Colour State, von BLU bis RED. Eine allgemeine Sichtweite fehlt dabei, weil der DWD sie nicht mehr offen bereitstellt; der tatsächliche Zustand kann schlechter sein.
- Fluggebietskarten: Gefahren erscheinen einheitlich als LGT, MOD und SEV, große Gebiete sind beschriftet. Die Karte zeigt Küsten, Flüsse und Orte wie die Umfeldkarte.
- Heute: Linie und Werte stehen genau an der angetippten Stunde, auch für thermisches Empfinden und Gefahren.
- Bergwetter: Bergstationen nutzen die Schneemessung aus dem eigenen Skigebiet, zum Beispiel in Sölden.
- Klima: Die Monatswerte stehen in einer kompakten Tabelle.
- Karten: Regen und Schnee erscheinen jetzt auch rund um Budapest vollständig. Diese Verbesserung hatte 2026.12.26.1 dort noch nicht erreicht.

# MID v2026.12.26.2

- Technische Korrektur im Veröffentlichungsweg. An den Funktionen der App ändert sich nichts.

# MID v2026.12.26.1

- Karten: Regen und Schnee erscheinen jetzt auch rund um Warschau und Budapest zuverlässig aus ICON-EU.
- Die Versionsnummer nennt ab jetzt das Datum: Jahr, Monat, Tag und laufende Nummer.

# MID v0.9.85.703

- Ab dem nächsten Release nennt die Versionsnummer das Datum, zum Beispiel 2026.12.26.1. An der App selbst ändert sich dadurch nichts.

# MID v0.9.85.702

- Vorhersage: Eine Glatteisangabe verschwindet nicht mehr, wenn MID eine lückenhafte Stunde durch ein anderes Modell ersetzt.
- Extremwetter-Ausblick: Ein bis zu drei Stunden alter Stand erscheint sofort, klar gekennzeichnet, und wird im selben Aufruf ersetzt.
- Bergwetter: Für Sölden und Gurgl führen Links zu Liften und Pisten, Schneebericht und Webcams des Betreibers.

# MID v0.9.85.701

- Bergwetter im Winter: gemessene Temperatur, Wind, Böen und Feuchte für Berg, Mitte und Tal, mit Station, Höhe und Messzeit.
- Fehlt eine Messung, steht dort gedämpft und benannt der Modellwert.
- Vereiste Windmesser zeigen keine falsche Windstille mehr.
- Karten: Die Niederschlagsart erscheint wieder auch außerhalb des ICON-D2-RUC-Gebiets.

# MID v0.9.85.700

- Flugmeteorologie: neue Fluggebietskarten für das ICON-D2-Gebiet mit Wolkenuntergrenze und Nebel sowie Gewitter, gefrierendem Regen, Vereisung und Böen für die nächsten 18 Stunden.
- Die Karten erscheinen, sobald der Datendienst die Flugwetterfelder veröffentlicht. Bis dahin steht dort, dass sie noch fehlen. Sie sind eine eigene MID-Übersicht und keine amtliche Flugwetterberatung.

# MID v0.9.85.699

- Widget- und Bildexport: ein ruhiges Formular mit klaren Bezeichnungen und großen Tippflächen, auf Tablets mehrspaltig.
- Klima: Höchst-, Mittel- und Tiefsttemperatur stehen gleich groß nebeneinander; Niederschlag, Wind und Bewölkung haben eigene, gut lesbare Kacheln.

# MID v0.9.85.698

- Info-Knöpfe sehen überall gleich aus: ein kleiner, ruhiger Kreis mit großer Tippfläche. Die Texte darin sind größer.
- Aktuell: Symbol und Bezeichnung der Messwerte stehen in einer Zeile.
- Temperaturspannen mit negativen Werten lesen sich eindeutig, zum Beispiel „-2 bis 1 °C“.

# MID v0.9.85.697

- Vorhersage: Jeder Tag steht in einer kompakten Zeile mit Symbol, Temperaturspanne, Niederschlag und Wind. So passen mehr Tage auf einen Blick.
- 24-Stunden-Profil: Wettersymbole überlappen nicht mehr. Fasst ein Symbol mehrere Stunden zusammen, zeigt es das bedeutsamste Wetter; Glatteis und Gewitter gehen nicht unter.
- Einzeldaten je Stunde knapper: Menge und Wahrscheinlichkeit zuerst, Art und Rate nur bei erwartetem Niederschlag. Die 7-Tage-Kurve nutzt die volle Breite.
- Extremwetter-Ausblick: Sturm, Eisregen und Gewitter folgen den Warnstufen des DWD.
- Karten: Quellenlinks in der Legende sind gut lesbar.

# MID v0.9.85.696

- Bergwetter zeigt zuerst die Schneelage: gemessene Schneehöhen für Berg, Mitte und Tal mit Station, Höhe und Messzeit, dazu die Entwicklung bis +7 Tage mit Unsicherheitsspanne.
- Neuschnee je Tag und Höhenstufe sowie weitere Messstationen im Umkreis. Ohne passende Station steht dort ein klar bezeichneter Modellwert.
- 14-Tage-Ensemble auf dem Handy über die ganze Kartenbreite, mit aufrecht lesbaren Tagen und größerer Schrift.
- Die fünf Einzeldiagramme unter der 7- und 14-Tage-Übersicht entfallen, weil sie sich mit dem Hauptdiagramm doppelten. Alle Tageswerte, auch Wind und Sonne, stehen in „Werte als Tabelle“.

# MID v0.9.85.695

- Amtliche Warnungen erscheinen jetzt auch für Orte, bei denen das Land nicht gespeichert ist, etwa aus geteilten Links oder älteren Favoriten.
- Fällt die Ortsprognose aus, bleiben Radar und Karten nutzbar. Statt einer leeren Seite steht dort, was fehlt und was weiter funktioniert.
- Ein unvollständiger Warnabruf ist als solcher erkennbar und gilt nie als Entwarnung.
- Radarlegende: Jede Farbe steht am richtigen Wert; im hellen Design gut lesbar. Knöpfe, Auswahlfelder und Quellenhinweise der Karten sind einheitlich gestaltet.
- Ortszeile mit Landesname und „MEZ“ statt „DE“ und „GMT+1“.

# MID v0.9.85.694

- Pollenflug: Bisher fehlte die Anzeige auf 43 % der Fläche, darunter Berlin, Hamburg, München und Stuttgart. Jetzt sind alle DWD-Regionen, Tage und amtlichen Stufen lesbar.
- Extremwetter-Ausblick: Der letzte Stand erscheint sofort und wird im Hintergrund erneuert. Bereits gefallener Regen markiert nicht mehr den nächsten Zeitraum.
- Karten: Der Exportknopf verdeckt auf dem Handy weder Kartenrand noch Legende.

# MID v0.9.85.693

- „Nächste 90 Minuten“: Alle sechs Karten passen ohne seitliches Scrollen in die Breite, jede Uhrzeit steht nur einmal.
- 24-Stunden-Wetterprofil auf dem Handy lesbar: einheitlich 12 px Schrift, keine überlappenden Beschriftungen mehr, größere Tippflächen.
- Werte der angetippten Stunde haben mehr Kontrast und werden nicht mehr verdeckt.

# MID v0.9.85.692

- Aktueller Niederschlag: Ohne Radar und Station war die Menge pro Stunde viermal zu klein. Der Zeitraum steht jetzt dabei, und trockenes Radar beendet modellierten Regen sofort.
- Klima: Bewölkungsanteile und Windrose zählen die einzelnen Tage 1991–2020 statt Mittelwerte. Klimadaten werden je Ort einmal neu geladen.
- Flug und Meteogramm: Turbulenz in der Höhe wird nicht mehr unterschätzt, Druckflächen unter dem Gelände zählen nicht mehr mit. Gefrierender Regen erscheint nur bei höchstens 0 °C und flüssigem Niederschlag. Ohne sicheren Nachweis entfällt die Tropopause.
- Das regelmäßige Widget-Paket enthält nur noch das 14-Tage-Ensemble (6 statt 18 Zusatzbilder). Niederschlag und Wind bleiben in der App wählbar.

# MID v0.9.85.691

- ICON-Global-Karten enden nicht mehr zeitweise bei +120 h: Spätere Tage kommen aus dem längeren vorherigen Lauf und sind so gekennzeichnet. Bei eigenen Kartendateien wirkt das, sobald auch die Datenversorgung angepasst ist.
- Der Extremwetter-Ausblick bewertet Regen und Schnee nach den DWD-Warnschwellen, mit eigenen Schneewerten über 800 m. Höhere Stufen erscheinen dadurch häufiger.
- Dauerregen über 12 und 24 Stunden wird schon am ersten Tag erkannt.

# MID v0.9.85.690

- Der Extremwetter-Ausblick fällt nicht mehr aus, wenn nur einer der Prognosedienste sein Kontingent erreicht hat. Gefahrenflächen liegen an der richtigen Stelle, und fehlende Daten heißen „unbekannt“ statt 0 %.
- Amtliche Regen-, Schnee- und Windwarnungen zeigen die Mengen des DWD vollständig, zum Beispiel „40–60 mm · örtlich bis 80 mm“ oder „38–47 kt“.
- Schnee- und Regenmengen werden in der Kurzfrist nicht mehr mit vermischten Einheiten berechnet.
- Hinweise zu Nebel, Frost, Hitze und Seegang nennen genauere Werte.

# MID v0.9.85.689

- Die 7-Tage-Kurve wird in echter Bildschirmbreite gezeichnet und ist auf dem Handy gut lesbar.
- Temperaturfarben nach ECMWF sind jetzt Standard. Wer früher eine andere Prognose-Einstellung geändert hat, muss sie gegebenenfalls einmal einschalten.
- Der regelmäßige Widget-Export enthält zusätzlich 14-Tage-Ensembles für Temperatur, Niederschlag und Wind.
- Widget-Einstellungen gehen nicht mehr verloren, wenn die App direkt nach einer Änderung geschlossen wird.

# MID v0.9.85.688

- Antwortet der DWD-Kartendienst nicht, zeigen Temperatur- und Niederschlagskarten nach acht Sekunden geprüfte Daten desselben Modells, mit Hinweis und Knopf zum erneuten Laden.
- Die Darstellung „Auto“ zeigt Temperatur, Wind, Böen, Bewölkung und Niederschlag neben dem Radar als farbige Fläche statt nur als dünne Linien.
- Hat eine Karte für „Jetzt“ keinen Termin, sagt sie das und bietet den nächsten an.

# MID v0.9.85.687

- Amtliche Warnungen des DWD und von MeteoSchweiz nennen den Höhenbereich, zum Beispiel „Nur oberhalb 1500 m“, und ordnen den gewählten Ort ein. Die Warnung bleibt immer sichtbar.
- Tageswind und Böen stehen bis Tag 10 in ganzen Einheiten statt auf 5 gerundet; ab Tag 11 bleibt es bei gerundeten Werten.
- Neben dem Radar bleibt das letzte Satellitenbild sichtbar, höchstens 60 Minuten alt und mit eigener Uhrzeit.
- Winter- und Sommerübersicht: Es werden nur noch Modelle mit vollständiger Übersicht angeboten.
- Hoch- und Tiefdruckzentren erscheinen in allen Karten mit Isobaren.

# MID v0.9.85.686

- Der Radar-Nowcast erscheint in weiten Teilen der Nachbarländer wieder. Wo Radardaten fehlen, steht „keine Daten“ statt „trocken“.
- Bergwetter: Wind, Regen und Neuschnee stehen auf dem Handy kompakt nebeneinander; das Diagramm der Schneefallgrenze ist gut lesbar.
- Bergwetter: Ein Gewitter bestimmt immer das Tagessymbol, auch neben gefrierendem Regen oder starkem Schneefall.
- Widget: Tage mit gefrierendem Regen heißen jetzt auch so, statt nur Schnee zu nennen.
- Radar-Nowcast: Die Spannenangabe entfällt, wenn beide Werte 0 mm sind.

# MID v0.9.85.685

- Die Kartenbibliothek ist aktualisiert. Laut Anbieter gibt sie beim Schließen von Karten Speicher frei und zeigt beim Herauszoomen vorhandene Kacheln weiter an.

# MID v0.9.85.684

- Reise-, Flug-, Event- und Wasseransichten nutzen dieselben Karten, Felder und Tabellen wie der Rest der App.
- Suche, Menü, Glocke und Einstellungen sind einheitlich gestaltet und auch auf kleinen Handys gut bedienbar.
- In den Einstellungen führen die Bereiche direkt zum Ziel; die doppelte Auswahlliste „Bereich direkt wählen“ entfällt.
- Automatische Aktualisierung von Reisen, Events und Hinweisen bleibt unverändert erhalten.

# MID v0.9.85.683

- Ort und Zeithorizonte (Ab jetzt, 7, 14, 46 Tage, Saison) stehen in einer Leiste und verdecken sich nicht mehr. Suche und Knöpfe sind auf dem Handy wieder da.
- Amtliche Warnungen und MID-Hinweise nutzen denselben Kartenaufbau, bleiben aber klar getrennt.
- Schrift ist in Warnungen, Klima, Bergwetter, Wasser, Reise, Events und Prognosegüte einheitlich und größer.
- Wochen- und Saisondiagramme zeigen Werte per Antippen und Tastatur; Datenlücken heißen „keine Daten“.
- Ein Fehler in der Karte legt nicht mehr die ganze App lahm.

# MID v0.9.85.682

- Fehlen Wind oder Windrichtung in den Modelldaten, zeigt MID „–“ statt Windstille oder Nordwind.
- Fehlt der Wettercode, richtet sich das Symbol nach der bekannten Bewölkung statt immer „Bedeckt“ zu zeigen.
- Direkt nach einer Datenveröffentlichung lädt MID die hochaufgelösten Modelldaten bei Bedarf von selbst erneut.

# MID v0.9.85.681

- Ein Tipp auf einen Favoriten wählt sicher genau diesen Ort. Bisher konnte auf langsamen Geräten der Nachbar ausgewählt werden.
- Gespeicherte Events und Reisen aktualisieren sich beim Öffnen, bei der Rückkehr zur App und auf Knopfdruck. Jede Karte nennt ihren Stand.
- Die Legende der Karte „Signifikantes Wetter“ zeigt nur mögliche Zustände; jede Farbe hat genau eine Bedeutung.
- Regenmengen erscheinen ohne „ca.“, Neuschnee in ganzen Zentimetern (darunter „<1 cm“).
- Wind ab morgen ist überall gleich gerundet. Favoritenhinweise und Szenarien nutzen die gewählte Windeinheit.

# MID v0.9.85.680

- Gefrierender Regen bestimmt jetzt das Tages- und Nachtsymbol, auch wenn er nur kurz oder schwach auftritt.
- Hört der Regen laut Radar auf, sagt MID das sofort und nicht erst zur vollen Stunde. Das Nowcast-Diagramm erscheint auch dann.
- Endet eine Regenphase erst mit dem Vorhersagefenster, heißt es „bis mindestens“.
- Widgets nennen gefrierenden Regen und Schneeregen beim Namen.

# MID v0.9.85.679

- Amtliche Warnungen: Fällt eine nötige Quelle aus, zeigt MID „Warnstatus nicht bestimmbar“ statt „keine Warnungen“. Das betraf vor allem Orte außerhalb Deutschlands.
- Bei teilweisem Ausfall bleiben bekannte Warnungen sichtbar, mit Hinweis auf mögliche weitere.
- Der Ersatzweg des DWD liefert jetzt alle Warnungen und nur für den richtigen Ort.
- Warnstufen aus MeteoAlarm-Kurzmeldungen erscheinen nicht mehr eine Stufe zu hoch.

# MID v0.9.85.678

- „Wetter im Umfeld“ wechselt weich zwischen den Zeitschritten, ohne leere oder schwarze Karte.
- Radar und Satellit füllen dort die ganze Karte.
- Trockenes Radarbild und fehlende Messung sind jetzt unterscheidbar.
- Karten außerhalb des Bildschirms geben Grafikspeicher frei.

# MID v0.9.85.677

- Die aktuelle Bewölkung richtet sich genauer nach nahen Wetterstationen. Melden sie klaren Himmel, zeigt MID nicht mehr viele Wolken.
- Symbol und Gesamtbewölkung passen nach einer Korrektur besser zusammen.

# MID v0.9.85.676

- Amtliche DWD-Warnungen erscheinen auch dann zügig, wenn der Hauptserver des DWD langsam ist.
- „Warnstatus nicht bestimmbar“ tritt dadurch seltener auf.

# MID v0.9.85.675

- Temperatur, Taupunkt und Luftfeuchte folgen genauer den Messungen in der Nähe.
- Die Korrektur wirkt bei Taupunkt, Feuchte, Wind und Luftdruck jetzt abklingend bis zu zwölf Stunden in die Vorhersage.
- Der Taupunkt liegt nie mehr über der Temperatur.

# MID v0.9.85.674

- MID prüft amtliche Warnungen jetzt alle fünf Minuten, solange die App sichtbar geöffnet ist.
- Nach einem kurzen Ausfall der Warnquelle versucht MID es nach wenigen Sekunden erneut.
- Bleibt die Quelle gestört, zeigt MID nach rund sechs Minuten „Warnstatus nicht bestimmbar“.

# MID v0.9.85.673

- Nach Tippen auf die Glocke liegt das Event-Center wieder vor der Ortsleiste.
- Auf dem Handy bleibt das Event-Center vollständig im Bild.

# MID v0.9.85.672

- Vorbereitet: Sommer- und Winterübersicht zeigen Niederschlagsart, Schneehöhe oder Temperatur, Wolken, Gewitter und Luftdruck in einer Karte (ICON-D2, ICON-EU, ICON Global).
- Vorbereitet: Die SigWx-Karten zeigen Schneeregen im Übergang zwischen Regen und Schnee.
- Beides erscheint, sobald die Datenversorgung den neuen Stand übernimmt.
- Push-Hinweise nennen Schneeregen und gefrierenden Regen beim Namen.

# MID v0.9.85.671

- Das thermische Empfinden (UTCI) fehlt nicht mehr, wenn in der laufenden Stunde das Wettermodell wechselt.
- Aktuelle Böen von DWD-Stationen zeigen die stärkste Böe der letzten Stunde statt nur der letzten 10 Minuten.

# MID v0.9.85.670

- Niederschlagsmengen für Tage und Zeiträume ab 3 Stunden erscheinen als Spanne, wenn genügend Modelldaten vorliegen. Stundenwerte und Messwerte bleiben Einzelwerte.
- Bei Sturm am Berg zeigt MID den gefühlten Kältewert als Obergrenze, zum Beispiel „≤ −55 °C“.

# MID v0.9.85.669

- Ensemble-Auswertung und fertige Modellkarten werden schneller bereitgestellt; die Werte bleiben gleich.
- Wirksam wird das, sobald die Datenversorgung den neuen Stand übernimmt.

# MID v0.9.85.668

- Die Ortsleiste verdeckt die Zeithorizonte „Ab jetzt“, 7, 14 und 46 Tage sowie Saison nicht mehr. Ort und Zeithorizonte stehen jetzt in einer gemeinsamen Leiste.
- Suche und Knöpfe im Kopfbereich erscheinen auch im Handy-Browser ohne installierte App.
- Das Flug-Streckenbriefing gibt keine Entwarnung mehr, wenn amtliche Quellen nicht geantwortet haben. Es nennt die nicht geprüften Punkte und die fehlenden Quellen.

# MID v0.9.85.667

- Updates bleiben seltener hängen: Scheitert eine Prüfung ohne belegten Fehler im Quellstand, wird sie einmal vollständig wiederholt.
- An der App selbst ändert sich nichts.

# MID v0.9.85.666

- ICON-EU und ICON Global erhalten Karten für Böen, Gesamtbewölkung, „Winter & Berge“ und „Sommer & Gewitter“, dazu Wind (ICON-EU) und Stundenniederschlag (ICON Global).
- Neu sind Schneehöhe für ICON-D2, ICON-EU und ICON Global sowie die Schneefallgrenze für ICON-D2 und ICON-EU.
- Die neuen Karten erscheinen, sobald die Datenversorgung sie bereitstellt.
- Die Darstellung „Auto“ zeigt Flächen, wenn eine Karte keine Linien hat; bisher blieb sie dann leer.

# MID v0.9.85.665

- Sehr starker Regen an einer nahen Messstation wird nicht mehr als Messfehler verworfen.
- Misst eine Station im Umkreis von 5 km einen Schauer, bleibt er berücksichtigt, auch wenn weiter entfernte Stationen trocken melden.

# MID v0.9.85.664

- Die gefühlte Belastung (UTCI) wird nur noch aus vollständigen, gültigen Daten berechnet.
- Fehlen im Bergwetter Werte, steht dort ein Strich statt einer zu milden Zahl.

# MID v0.9.85.663

- Die Karten von ICON-D2, ICON-EU und ICON Global sind auf die neue Datenquelle des DWD vorbereitet. Fehlende ICON-Karten und Niederschlagssummen kehren mit der anschließenden Datenfreigabe zurück.
- Neue DWD-Karten: ICON-EU Niederschlag über 24 Stunden, seit Modellstart und fester Niederschlag seit Modellstart (Wasseräquivalent, keine Schneehöhe); ICON Global Niederschlag über 3 Stunden.

# MID v0.9.85.662

- Gemessener Niederschlag in der Nähe fließt jetzt in voller Höhe in die lokale Kurzfristprognose ein.
- Regen, den nur das Modell zeigt, gilt nicht mehr als Messung.

# MID v0.9.85.661

- „Ab jetzt“ nutzt dieselben Schriftgrößen, Abstände und denselben Kopf wie die 7- und 14-Tage-Ansicht. Kleine Texte sind besser lesbar.
- Die nächsten 90 Minuten passen auf dem Smartphone vollständig ins Bild.
- „Weitere Stunden“ ist jetzt eine übersichtliche Liste. Zuerst erscheinen sechs Stunden, der Rest über „mehr anzeigen“.
- Die 14-Tage-Zusammenfassung nennt Datenlücken und eine schwache Datenbasis, statt pauschal hohe Prognosekonfidenz anzugeben.

# MID v0.9.85.660

- Enden Niederschlagsphasen erst am Folgetag, steht das jetzt dabei, zum Beispiel „ab 15:00 bis mindestens morgen 11:00 Uhr“.

# MID v0.9.85.659

- Interne Verbesserungen am Veröffentlichungsprozess; Funktionen und Darstellung der App bleiben unverändert.

# MID v0.9.85.658

- Amtliche Warnungen werden für genau den gewählten Ort abgefragt und laden auch dann, wenn die Wetterprognose ausfällt.
- Solange die amtliche Quelle nicht geprüft oder nicht erreichbar ist, zeigt MID das deutlich an und meldet keine Entwarnung.
- Die Niederschlagskarte nutzt auf Smartphones die volle Breite. Zeitangaben und Einheit überdecken sich auch bei stark vergrößerter Schrift nicht mehr.
- Eine Bibliothek für Diagramme wurde auf eine Version mit Sicherheitskorrektur aktualisiert.

# MID v0.9.85.657

- Bereits besuchte Umfeldbilder werden beim Zurück- und Weiterblättern schneller erneut angezeigt.
- Die Darstellung der Modellwolken und Wetterarten benötigt weniger wiederholte Rechenarbeit; Wetterwerte, Farben und Quellen bleiben erhalten.

# MID v0.9.85.656

- Die Sicherheitsprüfung des MID-Quellcodes verwendet die aktuelle CodeQL-Sicherheitskorrektur.

# MID v0.9.85.655

- Aktuelle Wetterwerte und Ortsdetails folgen einer einheitlichen, responsiven Darstellung.
- Fehlende Wetterwerte bleiben sichtbar unverfügbar; echte Nullwerte und ursprüngliche Quellen bleiben erhalten.
- Pollenübersicht mit regionalem DWD-Quellenstatus, lesbarer Dreitagesmatrix und ausdrücklich gekennzeichneter MEZ/MESZ.
- Tages-Skybars in 7- und 14-Tage-Ansichten erhalten eine grobe Zeitachse mit Lokal-/Z-Zeit und korrekten Positionen an Zeitumstellungstagen.

# MID v0.9.85.654

- Nach einer Grafikunterbrechung werden Kartenebenen wieder eingeblendet, auch wenn die Wiederherstellungssignale in wechselnder Reihenfolge eintreffen.
- Kartenausschnitt und gemeinsame Datenquellen bleiben bei der Wiederherstellung erhalten.

# MID v0.9.85.653

- Wolken und Wetter im Umfeld berücksichtigen den qualifizierten RUC-Katalog und zeigen ausschließlich verfügbare Modellstunden.
- Fehlgeschlagene Bilder lassen sich gezielt erneut laden; Quellenzeiten erscheinen erst nach tatsächlicher Darstellung.
- Grafik- und Worker-Neustarts stellen Kartenebenen wieder her; verspätete abgebrochene Radarantworten werden verworfen.

# MID v0.9.85.652

- Niederschlagswahrscheinlichkeit als grafischer Tagesüberblick mit vier Zeitfenstern und getrenntem Tageswert.
- Tagesmengen und Wind ab dem Folgetag angemessen gerundet; heutige, stündliche und gemessene Werte behalten ihre Auflösung.
- Modellspannen, Neuschnee-Einheiten, fehlende Werte und die Herkunft der Wahrscheinlichkeiten bleiben klar erkennbar.

# MID v0.9.85.651

- Die Kurzfristprognose kennzeichnet fehlende Niederschlagswerte als unvollständig. Fehlende Mengen oder Wahrscheinlichkeiten erscheinen nicht als trockenes Wetter mit 0 mm oder 0 %.
- Native Neuschneemengen bleiben in Zentimetern erhalten. Die Anpassung der Niederschlagskomponenten vermischt Neuschnee-cm nicht mehr mit Wasser-mm; eine bekannte Menge bleibt auch bei fehlender Wahrscheinlichkeit sichtbar.

# MID v0.9.85.650

- Beim aktuellen thermischen Empfinden öffnet eine eigene Infoschaltfläche die Erklärung zu UTCI oder zur Gefühlstemperatur des Wetterdiensts. Sie lässt sich per Touch, Maus und Tastatur bedienen.
- Die Erklärung bleibt auch außerhalb enger Wetterkarten lesbar. Schließen und Escape führen den Fokus zur Infoschaltfläche zurück; Wetterwerte, Datenquellen und die Kennzeichnung fehlender Werte bleiben erhalten.

# MID v0.9.85.649

- Je 7 und 14 Tage eine gemeinsame Prognoseseite: oben die ursprüngliche 7-Tage-Stundenkurve beziehungsweise die 14-Tage-Ensemble-Übersicht, in Kompakt und Profi.
- Temperatur, Niederschlagsmenge, tägliche Wahrscheinlichkeit, Wind/Böen und Sonne lassen sich jeweils unabhängig aufklappen. Die Einzeldiagramme starten geschlossen; Tagesdetails und die ergänzende Tabelle bleiben erreichbar.
- Geöffnete Tagesdetails erben die App-Schrift; Diagrammlegenden unterscheiden Linien, Balken und einzelne Messpunkte und übernehmen die tatsächlich verwendeten Farben.
- Gerundete Punktprognosen bleiben von Modellkern, Median und ursprünglichen Modellspannen unterscheidbar; Rohwerte und echte Quantile werden nicht verändert.

# MID v0.9.85.648

- Ein gemeinsamer Wetterausblick mit Parameterdiagramm, Tagesliste, Tagesdetails und ergänzender Tabelle ersetzt die mehrfachen 7-/14-Tage-Ansichten.
- Die hochwertige Gestaltung gilt für beide Detailstufen: Kompakt als Standard, Profi-Ansicht mit Modellanalyse auf Nachfrage.
- Mengenklassen, Neuschnee in nativen Zentimetern, Tages- und Folgenacht, Wind/Böen, UV-Index und ursprüngliche Stundenprofile bleiben verfügbar.
- Ausgewählter Parameter und Tagesdetails bleiben beim Wechsel zwischen sieben und vierzehn Tagen erhalten; echte Orts- oder Zeitzonenwechsel setzen die Details zurück.
- Ensemble-Ersatzwerte ohne MID-Punktprognose sind ausdrücklich gekennzeichnet. Mengenklassen in Kurvenlabels verändern weder Rohwerte noch echte Modellspannen.

# MID v0.9.85.647

- Kurzfrist, Bergwetter, Eventplanung, native Reisetage und Wassersport verwenden dieselben festen Mengenklassen.
- Gesamtwasser und verfügbarer Neuschnee bleiben mit mm und cm getrennt; fehlende Werte und geringe Spuren werden eindeutig dargestellt.
- Radar-Prognosesumme, Tagesdetails und kompakte Cockpitwerte nutzen die gemeinsame Darstellung; Beobachtungen, Raten und Schneedecken behalten ihre fachlichen Formate.

# MID v0.9.85.646

- Niederschlagsmengen in Tageskarten, Tabellen und Widgets erscheinen als einheitliche Von-bis-Mengenklassen.
- Belegte Modellspannen und Niederschlagswahrscheinlichkeit bleiben davon getrennt zugänglich.
- Die gemeinsame Darstellung erhält fehlende Werte, echte Nullmengen und ungerundete Prognosedaten.

# MID v0.9.85.645

- Premium und Profi-Ansicht sind klar in den Einstellungen auswählbar.
- Das Wolken-/Niederschlagsartbild unter Ab jetzt entfällt.
- Bessere Lesbarkeit, Bedienung und Darstellung von Niederschlagsmengen in Prognose und Widgets.
- Datenlücken und unvollständige Radar-/Ensembleintervalle werden zuverlässiger erkannt.

# MID v0.9.85.644

- Zuverlässigere Hintergrundprüfung der veröffentlichten Anwendung.

# MID v0.9.85.643

- Zuverlässigere unabhängige Hintergrundprüfungen der veröffentlichten Anwendung.

# MID v0.9.85.642

- Zuverlässigere frühzeitige Prüfung von Änderungen an der Abhängigkeitswartung.

# MID v0.9.85.641

- Erhält bekannte Böen auch bei fehlendem Mittelwind und behandelt fehlende thermische Rohwerte strikt. Tatsächliche Nullwerte bleiben gültig.
- Wendet Stationsniederschlag vor dem gemeinsamen Radarblend einmal an. Nach dessen trockener Entscheidung wird vergangener Stationsniederschlag nicht nochmals addiert; der Stationsfallback bei fehlendem oder nicht abgedecktem Radar bleibt erhalten.

# MID v0.9.85.640

- Trennt gemessene Schneedecke, Modellschneedecke und modellierten Neuschnee. Tiroler Stationswerte zeigen tatsächliche Station, Höhe, Entfernung, Messzeit und Rohdatenstatus; fehlende Werte bleiben fehlend.
- Unterscheidet den verbleibenden heutigen Zeitraum von vollständigen Folgetagen. Stationsänderung der Schneehöhe wird ausdrücklich von Neuschnee getrennt.

# MID v0.9.85.639

- Aktualisiert den Kartenunterbau mit Upstream-Korrekturen für Apple-Grafik, Gelände und Karteninteraktionen. Wetterdarstellung, Datenquellen und Kartenfunktionen bleiben erhalten.

# MID v0.9.85.638

- Fehlerhafte Wetterquellen liefern verständliche Verfügbarkeitshinweise ohne interne URLs, Zugangsdaten oder Stack-Details. Quellenstatus, HTTP-Status und gültige Wetterdaten bleiben erhalten.

# MID v0.9.85.637

- Tagesüberschriften und Warn-Gültigkeitslabels ordnen heute und morgen auch bei Zeitumstellungen nach dem lokalen Kalendertag zu.
- Temperatur-, Niederschlags- und Böentexte sind in hellen und dunklen Ansichten besser lesbar; Messwerte, Extreme, Datenlücken und amtliche Warnfarben bleiben erhalten.

# MID v0.9.85.636

- Fehler aus Wetterdiensten erscheinen als sichere Verfügbarkeitshinweise; Prognosewerte, amtliche Warngebiete und vorhandene Fallbacks bleiben erhalten.
- DWD-Analyselinks werden eindeutig verarbeitet.

# MID v0.9.85.635

- Höchst- und Tiefsttemperaturen in Widgets stehen lesbarer in zwei Zeilen.
- Fehlende Temperaturwerte erscheinen eindeutig als „–“; echte Nullwerte und extreme Temperaturen bleiben erhalten.
- Temperaturfarben, lange Ortsnamen und Exporte werden auf schmalen und breiten Ansichten konsistent geprüft.

# MID v0.9.85.634

- Automatische Darstellungsprüfungen verarbeiten ihre Testdateien und Testdaten über klar begrenzte Schnittstellen.

# MID v0.9.85.633

- Ein neuer lokaler Preflight prüft Voraussetzungen für begrenzte Copilot-Aufgaben, behandelt unklare Kosten oder veraltete Angaben ausdrücklich und startet selbst keine Aufträge.

# MID v0.9.85.632

- Automatische Wartungsprüfungen erkennen fehlgeschlagene Vorprüfungen zuverlässig und verwenden einen eindeutig gebundenen veröffentlichten Stand.

# MID v0.9.85.631

- Favoriten werden bei verzögerten Touch-Klickereignissen einmalig ausgewählt.
- Tastatur, neue Mausgesten und die Erholung nach fehlgeschlagenen Auswahl-Callbacks bleiben unabhängig bedienbar.

# MID v0.9.85.630

- Sieben-Tage-Temperaturkurven zeigen echte stündliche Werte und lassen fehlende Abschnitte sichtbar offen.
- Einzelne verfügbare Stundenwerte bleiben erkennbar; Kurven überschwingen keine gemessenen Stützwerte.
- Tagesminima und Tagesmaxima sowie vorhandene stündliche Unsicherheitsbänder bleiben erhalten.

# MID v0.9.85.629

- Kartenausschnitte funktionieren auch ohne ausdrücklich gesetzte maximale Zoomstufe.
- Ein manueller Kartenneustart bewahrt den gewählten Ausschnitt; eine neue Ortswahl hat Vorrang.
- Grafikunterbrechungen werden von fehlender Browserunterstützung unterschieden.

# MID v0.9.85.628

- Info-Dialoge lassen sich standardmäßig über eine sichtbare Schließen-Schaltfläche bedienen; bewusst ausgeblendete Schaltflächen bleiben berücksichtigt.
- Meteogramm-Werte lassen sich mit lückenlosen, eindeutigen Trefferflächen auswählen. Lange Überschriften und Legenden brechen auf kleinen Displays besser um.
- Wertetooltips reagieren frühzeitig auf Escape. Zusätzliche Regressionsprüfungen sichern Textskalierung und gültige Grid-Geometrie ab.

# MID v0.9.85.627

- Automatische Release-Prüfungen erkennen unverträgliche Vorbereitungen früher und zeigen gehaltene Vorgänge verständlicher an.

# MID v0.9.85.626

- Automatische Release-Prüfungen effizienter verteilen und den geschützten Release-Anschluss beschleunigen; alle Qualitäts- und Sicherheitsprüfungen bleiben erhalten.

# MID v0.9.85.625

- Automatische Build- und Release-Prüfungen effizienter organisieren; sämtliche notwendigen Qualitäts- und Sicherheitsprüfungen bleiben erhalten.

# MID v0.9.85.624

- Die automatische Prüfung des freigegebenen App-Stands bleibt auch während einer laufenden Veröffentlichung möglich.

# MID v0.9.85.623

- Das Meteogramm zeigt positive Schneehöhen unter einem Zentimeter als „<1 cm“. Fehlende und ungültige Schneehöhen bleiben als „–“ erkennbar.
- Schneehöhenkurven behalten ihre zeitlichen Lücken und unveränderten Modellwerte.

# MID v0.9.85.622

- Die Karten verzichten beim Anpassen ihrer Größe auf doppelte interne Verarbeitung. Funktionen und Wetterdaten bleiben erhalten.

# MID v0.9.85.621

- Die automatische Codeprüfung wird gemeinsam mit ihren Wartungs- und Konsistenzprüfungen aktualisiert. Wetterdarstellung und Datenversorgung bleiben erhalten.
- Die Entwicklungswerkzeuge erhalten ein Sicherheitsupdate für die Verarbeitung von Versionsbereichen.

# MID v0.9.85.620

- Bei Netzunterbrechungen und wiederverwendeten Wetterdaten bleibt das nachgewiesene ursprüngliche Datenalter erhalten. Ein alter Wetterstand wird nicht allein durch erneutes Speichern als frisch dargestellt.
- Die Wolken- und Signifikantwetterkarte kann nach vorübergehendem Kachelfehler ihre aktuelle Darstellungsbereitschaft wieder eindeutig bestätigen.

# MID v0.9.85.619

- Die getrennte Wetterdatenversorgung erhält eine zusätzlich abgesicherte, exakt gebundene Freigabekette. Die vorhandenen Daten- und Rückfallpfade bleiben erhalten.

# MID v0.9.85.618

- Die eigenständige Wetterdatenversorgung wird für den nächsten qualifizierten Betriebsschritt vorbereitet; bestehende Wetterdaten bleiben verfügbar.

# MID v0.9.85.617

- Die Veröffentlichung von MID-Updates wird vereinfacht; die vorgeschriebenen Qualitäts- und Sicherheitsprüfungen bleiben unverändert.

# MID v0.9.85.616

- Wetterdatenversorgung und App-Aktualisierung werden technisch weiter voneinander getrennt; die vollständigen Wetterdaten- und Kartenprüfungen bleiben erhalten.

# MID v0.9.85.615

- App-Aktualisierungen und unabhängige Wetterdatenprüfungen werden klarer abgegrenzt; meteorologische Prüfungen und Sicherheitsanforderungen bleiben bestehen.

# MID v0.9.85.614

- Der getrennte Betrieb von App und Wetterdaten ist mit klaren Zuständigkeiten, Überwachungswegen und Herkunftsnachweisen einheitlich dokumentiert.

# MID v0.9.85.613

- Wettermodelldaten werden in MID-Data berechnet und unabhängig von App-Updates bereitgestellt. Die Veröffentlichungsprüfung erkennt den Datenclient eindeutig.
- DWD-Schnellprognosen werden auch bei vorübergehenden Verbindungsproblemen zuverlässig vorbereitet.

# MID v0.9.85.612

- MID bezieht die DWD-Modelldaten über die separate Veröffentlichung MID-Data. Wetterdaten können unabhängig von App-Updates bereitstehen. Auch ältere App-Versionen erreichen die Daten über die bisherige Adresse.

# MID v0.9.85.611

- MID bezieht die DWD-Modelldaten über die separate Veröffentlichung MID-Data. Neue Wetterdaten können damit unabhängig von App-Updates bereitstehen. Auch ältere App-Versionen erreichen die Daten über die bisherige Adresse.

# MID v0.9.85.610

- Die Aufbereitung vollständiger DWD-Modellläufe erhält einen begrenzten zusätzlichen Zeitrahmen für langsame Originaldownloads und die vollständige Verarbeitung.

# MID v0.9.85.609

- App-Updates warten vor der Worker-Veröffentlichung auf die bestätigte Verfügbarkeit der hochgeladenen Version. Die bisherige Version bleibt bis zur erfolgreichen Prüfung aktiv.

# MID v0.9.85.608

- Karten und Niederschlagssummen verwenden einen gemeinsamen Datenkatalog. In der neuen Datenversorgung werden unveränderliche Kataloge vor ihrer Verwendung auf Identität, Größe und Vollständigkeit geprüft; fehlende Werte bleiben fehlend.
- Die getrennte Veröffentlichung von Wetterdaten wird vorbereitet. Die bestehende Datenversorgung einschließlich der schnellen Kurzfristdaten bleibt bis zur vollständigen Abnahme und kontrollierten Umschaltung aktiv.

# MID v0.9.85.607

- Aktuelle Wetteransicht und Kurzfristprofil unterscheiden lokal berechneten UTCI von anderen gefühlten Temperaturen. Anbieter- und Ersatzwerte bleiben entsprechend gekennzeichnet und erhalten keine UTCI-Belastungsklasse.
- Vor der lokalen UTCI-Berechnung werden bekannte, fehlende und ungültige Eingaben getrennt. Echte Nullwerte bleiben verwendbar. Reichen die Eingaben nicht aus, zeigt die aktuelle Ansicht einen vorhandenen gültigen Anbieterwert neutral als Modellwert oder kennzeichnet den thermischen Wert als fehlend.
- Die aktuelle Ansicht berücksichtigt den UV-Index aus dem aktuellen Modelldatensatz. Ungültige ursprüngliche Zeitangaben werden vor der UTCI-Berechnung verworfen.
- Kurzfristdiagramme unterbrechen die Kurve der gefühlten Temperatur an Datenlücken und Methodenwechseln. Skalen, Markierungen, Detailwerte und thermische Einordnung behandeln fehlende Werte konsistent.
- Ausdrücklich fehlende Viertelstundenwerte bleiben in Anzeige und thermischer Ableitung als fehlend erkennbar. Lücken in Gesamt-, tiefer, mittlerer und hoher Bewölkung werden bei der zeitlichen Interpolation erhalten; ein unabhängig bekannter Böenwert bleibt auch bei fehlendem Wind verfügbar.
- Fehlende Böen bleiben auch im zusammengefassten Kurzfristprofil als fehlend erkennbar. Der Stundenhinweis zeigt bei unbekannter Bewölkung keine scheinbar wolkenlosen Verhältnisse; gültige Nullwerte und bekannte Böenspitzen bleiben erhalten.
- Ausdrücklich fehlende Viertelstunden-Böen bleiben als fehlend erkennbar. Ein Stundenwert wird nur verwendet, wenn die optionale Böenangabe tatsächlich fehlt; bekannte Windwerte und echte Nullwerte bleiben erhalten.
- Die Temperaturzeile der Kurzfristvorhersage zeigt bei fehlenden Werten einen Gedankenstrich ohne Gradzeichen. Bekannte Nullwerte, negative Temperaturen und die bisherige Rundung bleiben erhalten.
- Die Gefühlstemperatur im Kurzfristprofil bewahrt auch innerhalb einer Stunde bekannte Viertelstundenwerte, Methodenwechsel und Datenlücken. Kurve, Skala und thermisches Band verwenden dieselbe vorhandene Kurzfristreihe; stündliche Niederschlagsmengen und übrige Profilparameter bleiben erhalten.

# MID v0.9.85.606

- Extremwetterkarten behalten ihre örtlichen Wahrscheinlichkeitsschraffuren auch bei einer Störung der beschleunigten Kartendarstellung. Die Erholung jeder betroffenen Kartenquelle wird getrennt geprüft; doppelte Flächenzeichnung wird vermieden.
- Fehlende, ungültige oder unvollständige Gefahrenfelder sind deutlicher erkennbar. Tatsächlich vorhandene Nullwerte und positive Modellsignale bleiben von fehlenden Daten unterscheidbar; eine Datenlücke wird nicht als Entwarnung dargestellt.

# MID v0.9.85.605

- Die internen Betriebsanweisungen sind auf das veröffentlichte Git-basierte Update-Verfahren abgestimmt.

# MID v0.9.85.604

- Das interne Update-Verfahren überträgt den geprüften Quellstand direkt aus Git. Die bestehenden Funktions-, Sicherheits- und Veröffentlichungsprüfungen bleiben verbindlich.

# MID v0.9.85.603

- Die interne Vergleichsprüfung wird an die tatsächliche Veröffentlichung gekoppelt, damit gültige Prüfbelege zeitnah genutzt werden können. Die bisherige Veröffentlichung und alle Qualitätsprüfungen bleiben verbindlich.

# MID v0.9.85.602

- Die geschützte Vergleichsprüfung des neuen Update-Verfahrens wird an die tatsächliche Produktionsumgebung angeglichen.
- Die interne Prüfung vermeidet unnötige Build-Schritte bei einer abweichenden Laufzeitumgebung und überprüft bereitgestellte Build-Dateien weiterhin vollständig. Die bestehende Veröffentlichung und sämtliche Qualitätsprüfungen bleiben verbindlich.

# MID v0.9.85.601

- Die interne Vorbereitung des neuen Update-Verfahrens erhält eine geschützte Vergleichsprüfung mit tatsächlich veröffentlichten Produktionsdaten.
- Die bestehende Veröffentlichung und sämtliche Qualitätsprüfungen bleiben bis zur vollständigen Abnahme verbindlich.

# MID v0.9.85.600

- Die Vorbereitung weiterer App-Updates wird gegen Fehler beim Lesen von Prüfprotokollen abgesichert.

# MID v0.9.85.599

- Apple-Widget-Daten unterscheiden bekannte Nullwerte besser von fehlender Temperatur und Niederschlagswahrscheinlichkeit.
- Die vorbereiteten nativen Widget-Ansichten verwenden eine einheitliche Temperaturhierarchie und zeigen unbekannte Werte als Strich statt als scheinbar gemessene Null.

# MID v0.9.85.598

- Die interne Release-Steuerung soll nach abgeschlossenen Updates bereits vorbereitete Nachfolger zuverlässiger und ohne zusätzliche Veröffentlichungsroute prüfen.
- Die Browser-Prüfumgebung berücksichtigt begrenzte tatsächliche Paketindex-Transfers bei der Auswahl der vorhandenen Ubuntu-Archive. Alle Qualitäts- und Sicherheitsprüfungen bleiben verpflichtend.

# MID v0.9.85.597

- Die interne Update-Steuerung soll bereits gestartete Installationsläufe zuverlässiger erkennen, wenn GitHub ergänzende Metadaten kurzzeitig noch nicht vollständig liefert.
- Unklare oder widersprüchliche Installationsidentitäten stoppen weiterhin sicher; keine doppelte Auslösung und keine verkürzte Qualitätsprüfung.

# MID v0.9.85.596

- Lokale Wetterdaten werden bei Änderungen der Gerätezeit zuverlässiger auf Aktualität geprüft; veraltete oder zukünftige Cache-Einträge werden nicht als gültige Mess- oder Modelldaten verwendet.
- Die Verarbeitung geprüfter Kartenfelder begrenzt den Speicherbedarf und weist unvollständige oder übergroße Datenströme zurück.
- Die interne Update-Prüfung berücksichtigt versionsgenaue Installationsnachweise und unterscheidet ausgeführte Jobzeit von unbelegten Zwischenzeiten.

# MID v0.9.85.595

- Die interne wissenschaftliche Prüfung von Ensemble-Prognosen wird vorbereitet. Vorhersagen, Modellgewichte und Warnungen bleiben unverändert.

# MID v0.9.85.594

- Die Prüfung von App-Updates verarbeitet gültige Zeitangaben des Build-Dienstes robuster.
- Abgebrochene Updateprüfungen lassen sich anhand präziserer Fehlerangaben gezielter beheben.
- Unbekannte Installer-Konfigurationen werden vor dem Zusammenführen eines Updates erkannt, damit kein bereits integrierter Stand unnötig festhängt.

# MID v0.9.85.593

- RainViewer-Radarkarten übernehmen ausschließlich belegte historische Beobachtungen. Mehrdeutige oder ungültige Datenstände werden ausgeschlossen.
- Der Radar-Ersatzabruf pausiert im Hintergrund und prüft beim Wiederöffnen die Aktualität; amtliche DWD-/OPERA-Prognosepfade bleiben getrennt.

# MID v0.9.85.592

- Ungültige Radarwahrscheinlichkeiten und Niederschlagsraten werden strenger abgegrenzt. Fehlende Radarabdeckung wird nicht als trocken gewertet.
- Die Prüfung archivierter Niederschlagsprognosen gegen Messdaten berücksichtigt Zeitbezug und fehlende Werte genauer. Zusätzliche wissenschaftliche Prüfmodule verändern keine amtlichen Warnungen oder Modellgewichte.

# MID v0.9.85.591

- Niederschlagssummenkarten unterscheiden Mess- und Prognosedaten strenger und weisen ungültige Rastermaxima oder vollständig fehlende Raster ab. Echte Nullwerte bleiben gültig.
- Die Validierung großer Summenraster benötigt nur einen Wertedurchlauf; die bisherigen Zeitfenster und Einheiten bleiben erhalten.

# MID v0.9.85.590

- Ungültige Höhenprofile werden nicht als gültige Geländedaten übernommen. Ältere ungeprüfte Geländecache-Einträge werden bedarfsgerecht ersetzt.
- 24- und 48-Stunden-Neuschneesummen beruhen auf vollständigen nativen Stundenintervallen mit ausgewiesenem Bezugszeitraum; fehlende Werte werden nicht als null Zentimeter dargestellt.

# MID v0.9.85.589

- Fehlende MOSMIX-Zustandswerte lösen keine künstliche Nullkorrektur aus. Echte numerische Nullwerte und vorhandene gültige Korrekturgewichte bleiben erhalten.
- Die Vorbereitung nachfolgender Updates wird auf kompatible Änderungspakete konzentriert; fehlende Laufzeitbelege werden nicht als vollständige Messung dargestellt.

# MID v0.9.85.588

- Die Höhenzonenanalyse bewertet nur vollständig belegte, vergleichbare zukünftige Tageslichtstunden. Fehlende Daten und Gleichstände führen nicht zu einer scheinbar eindeutigen Empfehlung.
- Gewittersignale nutzen nur gültige numerische Wetterdaten; fehlende Werte erzeugen keine künstlichen Konvektionssignale. Echte Gewittercodes und vorhandene amtliche Warnungen bleiben erhalten.
- Die Bergwetterbewertung beschreibt relative Modellbedingungen statt einer Tourenfreigabe. Unbelegte Aussagen zur Schneebeschaffenheit und zum Liftbetrieb werden durch transparentere Hinweise ersetzt.

# MID v0.9.85.587

- Die Luftqualitätsanzeige unterscheidet den vom Modell gelieferten europäischen Index, einzelne Schadstoffe und unvollständige Angaben. Fehlende Messwerte werden nicht als 0 dargestellt.
- Modellwerte und verfügbare UBA-Stationsmessungen bleiben getrennt. Widersprüchliche Indizes erhalten keine scheinbar eindeutige Gesamtbewertung.

# MID v0.9.85.586

- Der Radar-Nowcast unterscheidet fehlende Daten, belegte Trockenheit und unvollständige Niederschlagsmengen klarer. Unbelegte Zeitfenster werden nicht als 0 mm dargestellt.
- Wetterzwilling: lokale Korrekturen und Wetterregimes werden nur mit tatsächlich belegten Parameter-Vergleichstagen und gültigen Niederschlagsdaten erläutert.

# MID v0.9.85.585

- Die Vorbereitung künftiger Entwicklungswerkzeug-Updates wird abgesichert.
- Die interne Release-Laufzeitdiagnostik unterscheidet fehlende Messwerte, parallele Prüfungen und bereits früher ausgeführte Arbeit genauer.

# MID v0.9.85.584

- Die Kartenbibliothek wird auf MapLibre GL JS 6.20.0 aktualisiert.
- Performancegrenzen werden künftig anhand nachvollziehbarer Messungen und Gesamtkosten bewertet, ohne Start- und Sicherheitsgrenzen pauschal zu lockern.

# MID v0.9.85.583

- Die Vorbereitung nachfolgender Updates wird robuster, wenn ein vorheriges Update nachweislich keine zusätzliche A/B-Abnahme benötigt.
- Die Kartenprüfungen decken die vorgesehenen Smartphone- und Tabletbreiten konsistent ab.

# MID v0.9.85.582

- Die Veröffentlichung wird robuster gegen vorübergehende Lesefehler bei GitHub. Fehler bei der unabhängigen Buildprüfung werden genauer unterschieden.
- Beim anfänglichen Zentrieren der Wetterkarte bleibt der ursprüngliche Standort mit seinem Beobachtungstermin erhalten. Eine späte Zentrierung löst keinen unbeabsichtigten Wechsel auf einen Modelltermin mehr aus.

# MID v0.9.85.581

- Die Symbolbibliothek der Bedienoberfläche wird aktualisiert. Wetterfunktionen und gespeicherte Einstellungen bleiben unverändert.

# MID v0.9.85.580

- Die Werkzeuge für die Erstellung der MID-App werden auf kompatible Wartungsversionen aktualisiert. Wetterfunktionen und Bedienoberfläche bleiben unverändert.

# MID v0.9.85.579

- Die Bibliotheken für die Bedienoberfläche werden gemeinsam aktualisiert. Wetterfunktionen und gespeicherte Einstellungen bleiben erhalten.
- Die Performance-Grenzen für den aktualisierten React-Baustein werden anhand echter Buildmessungen angepasst und zusätzlich über komprimierte Gesamtgrößen abgesichert.

# MID v0.9.85.578

- Die internen Entwicklungs- und Bereinigungswerkzeuge werden gezielt gegen bekannte Sicherheitslücken aktualisiert. Wetterfunktionen und Bedienung bleiben unverändert.
- Die technische Release-Auswertung unterscheidet tatsächlich ausgeführte Prüfschritte von übersprungenen Schritten sowie einzelne Phasen der Veröffentlichung.

# MID v0.9.85.577

- Zwei native MID-Bibliotheken für Dateizugriff und Standortbestimmung werden auf kompatible Wartungsversionen aktualisiert. Die bestehende Bedienung und Wetterlogik bleiben unverändert.

# MID v0.9.85.576

- Eigene MID-Windhinweise zeigen bei fehlenden, widersprüchlichen oder nicht belastbaren Richtungsdaten keine erfundene Windrichtung an. Echte Nordrichtungen und belegte Richtungswechsel bleiben erhalten; amtliche Warntexte bleiben unverändert.
- Die technische Build-Vergleichsprüfung startet längere Prüfgruppen bevorzugt früher; der vollständige Prüfumfang bleibt unverändert.

# MID v0.9.85.575

- Responsiv verfeinerte Wetteransichten und konsistente Darstellung auf unterschiedlichen Bildschirmgrößen.
- Verbesserte technische Qualitätskontrolle für die bestehende Anwendung; Wetterdaten, amtliche Warnungen und vorhandene Funktionen bleiben erhalten.

# MID v0.9.85.574

- Der Installer kann einen unabhängig signierten Build innerhalb desselben Veröffentlichungslaufs für alle zehn Regressionsteile wiederverwenden.
- Alle Qualitätsprüfungen laufen weiterhin vollständig; unklare Herkunft, Signaturen oder Dateien stoppen die Veröffentlichung.

# MID v0.9.85.573

- Die Veröffentlichungsprüfung erkennt sowohl das bestehende als auch das separat qualifizierte künftige Installer-Profil.
- Die Herkunftsprüfung für Wetterdaten und Pages-Veröffentlichungen bleibt streng an das jeweilige vollständige Jobprofil gebunden.

# MID v0.9.85.572

- Die gewählte Kartenzeit bleibt bei neu eintreffenden Katalogterminen erhalten. Ein notwendiger Ersatztermin wird ausdrücklich gekennzeichnet.
- Veröffentlichungen behandeln kurzzeitig verzögerte GitHub-Nachweise zuverlässiger.
- Automatische Wiederholungen stoppen bei zusätzlichen ungeklärten Prüfergebnissen.

# MID v0.9.85.571

- Veröffentlichungen prüfen ihre vollständigen Testnachweise genauer.
- Die Worker-Aktualisierung bricht bei unvollständiger oder mehrdeutiger Remote-Konfiguration frühzeitig ab.

# MID v0.9.85.570

- Reise-Klimadaten unterscheiden künftig belegte Referenzwerte von Schätzungen und fehlenden Daten.
- Die Modellfusion erhält strengere Herkunfts- und Gültigkeitsprüfungen für Niederschlag und Niederschlagswahrscheinlichkeit.
- Der Abruf der originalen ICON-D2-Daten wird auf die neue amtliche DWD-Verzeichnisstruktur umgestellt; die geschützte Kartenfreigabe bleibt unverändert erforderlich.
- Eine Sicherheitskorrektur im Entwicklungswerkzeug verbessert den sicheren Start externer Programme unter Windows.

# MID v0.9.85.569

- Die RUC-Wetterdatenversorgung erhält eine zusätzliche abgesicherte Herkunftsprüfung für tatsächlich veröffentlichte Pages-Artefakte nach Installer-Wiederholungen.
- Unklare GitHub-Katalogantworten werden lesend abgeglichen, ohne eine fehlende Originalquittung als Erfolg auszugeben.

# MID v0.9.85.568

- Die Veröffentlichungssteuerung erhält die erforderliche Merge-Herkunft und die originale Startquittung über passende GitHub-API-Verträge.

# MID v0.9.85.567

- Die Veröffentlichungssteuerung kann verzögert sichtbare Mergezustände begrenzt erneut prüfen und meldet abweichende Identitäten genauer.

# MID v0.9.85.566

- Veröffentlichungsquittungen werden vor der anschließenden Statusprüfung zuverlässig auf dem Runner-Dateisystem synchronisiert.

# MID v0.9.85.565

- Die automatische Veröffentlichung verarbeitet größere Projektdateien zuverlässig und erkennt vollständig übersprungene interne Läufe.

# MID v0.9.85.564

- Die geschützte Nachprüfung erkennt Build-Zeitpunkte innerhalb der von GitHub gemeldeten Abschlusssekunde zuverlässig.

# MID v0.9.85.563

- Fehlende oder ungültige Ensemble-Wetterwerte werden in der eigenen Warnlogik zuverlässiger von echten Nullwerten unterschieden. Amtliche Warnungen bleiben getrennt.
- Dialoge erhalten eine konsistentere Fokusführung und zuverlässigere Rückkehr zum auslösenden Bedienelement, auch bei verschachtelten Fenstern und Scrollbewegungen.
- Die technischen Veröffentlichungsprüfungen erhalten zusätzliche Herkunfts-, Signatur-, Paket- und Wiederanlaufsicherungen. Die regulären Qualitätsprüfungen bleiben verpflichtend.

# MID v0.9.85.562

- Die geschützte Nachprüfung erkennt den bereits veröffentlichten älteren CD-Integrationsbranch anhand seiner exakten Herkunft.
- Alle regulären Release- und Sicherheitsprüfungen bleiben verpflichtend.

# MID v0.9.85.561

- Der Veröffentlichungsprozess erhält eine geschützte Reservierung gegen doppelte Verarbeitung.
- Vorbereitete Folgeversionen können nach belegter erfolgreicher Veröffentlichung über den bestehenden vollständigen Prüfpfad aktiviert werden.
- Zusätzliche vollständige Vergleichsprüfungen prüfen die Gleichwertigkeit unabhängig gebauter und wiederverwendeter Web-Artefakte.

# MID v0.9.85.560

- Die Veröffentlichung prüft die Vollständigkeit ihrer Release-Informationen bereits vor dem Build.
- Enthält die in v0.9.85.558 erfolgreich veröffentlichte Korrektur der Kartenzeitprüfung.
- Der Veröffentlichungsprozess erkennt die geprüfte Installer-Version auch nach Aktualisierungen seiner Build-Werkzeuge zuverlässig.
- Die verlustfreie Transportaufbereitung der vollständigen RUC-Prüfdaten benötigt weniger Rechenzeit.

# MID v0.9.85.558

- Die Qualitätsprüfung der Kartenzeitsteuerung berücksichtigt verspätet eintreffende Originaldaten und bewahrt den gewählten Gültigkeitszeitpunkt.
- Enthält die bereits geprüften Verbesserungen der Stylesheet-Verarbeitung aus dem noch nicht veröffentlichten Vorgänger.

# MID v0.9.85.556

- Die App-Buildwerkzeuge erhalten Verbesserungen für das Nachladen von CSS und die Aufbereitung der Web-App. Wetterdaten, Warnungen und die fachliche Darstellung bleiben unverändert.

# MID v0.9.85.555

- Die Diagramm-Bibliothek erhält Korrekturen für Größenänderungen, Tooltip-Positionen, Touch- und Tastaturbedienung sowie nicht darstellbare Koordinaten. Wetterwerte, NoData-Verträge und fachliche Diagrammlogik bleiben unverändert.
- Softwareupdates werden zusätzlich mit einer frühen, tatsächlichen Build- und Größenprüfung abgesichert.

# MID v0.9.85.554

- Die technische App-Hülle erhält Sicherheits- und Stabilitätskorrekturen. Die Standortfreigabe unter iOS wird zuverlässiger angefordert; Browser-Fallback und bestehende Berechtigungsregeln bleiben erhalten.

# MID v0.9.85.553

- Die technische Stylesheet-Verarbeitung wird aktualisiert. URL-Schreibweisen, CSS-Quellverweise und Fehlermeldungen werden zuverlässiger verarbeitet.

# MID v0.9.85.552

- Die technische Prüf- und Veröffentlichungsumgebung erhält eine aktualisierte, festgeschriebene Python-Setup-Komponente.

# MID v0.9.85.551

- Die technische Zuverlässigkeit der Veröffentlichungsprüfung bei wiederholten Prüfabläufen wird verbessert.
- Die Entwicklungsumgebung erhält einen geprüften Sicherheitsfix für die Archivverarbeitung.

# MID v0.9.85.550

- Die technische Nachvollziehbarkeit blockierter Veröffentlichungsprüfungen wird verbessert.

# MID v0.9.85.549

- Die technische Browser-Prüfumgebung berücksichtigt ein zusätzliches eng begrenztes regionales Ubuntu-Mirrorprofil.

# MID v0.9.85.548

- Die technische Herkunftsprüfung wiederholter Veröffentlichungsprüfungen wird präzisiert.

# MID v0.9.85.547

- Die technische Browser-Prüfumgebung erhält eine zusätzliche Erreichbarkeitsprüfung für Paketarchive.
- Die Herkunftsprüfung berücksichtigt die unterschiedlichen Zeitangaben regulärer CI-Wiederholungsversuche.

# MID v0.9.85.546

- Die technischen Release-Prüfungen erhalten robustere Prüfpläne und eine korrigierte Prüfung der Zertifikatsherkunft.

# MID v0.9.85.545

- Die technische Build- und Veröffentlichungsumgebung erhält ein Sicherheitsupdate. Wetterdaten und Bedienung bleiben unverändert.

# MID v0.9.85.544

- Die technische Release- und Widget-Publikationsinfrastruktur erhält ein geprüftes Wartungsupdate. Wetterdaten, Warnungen und Bedienung bleiben unverändert.

# MID v0.9.85.543

- Die technische Nachvollziehbarkeit der Release-Prüfungen wird um unabhängig abgeleitete Prüfpläne und präzisere Herkunftsnachweise erweitert.

# MID v0.9.85.542

- Die technische Sicherheitsanalyse wird mit einem aktualisierten CodeQL-Prüfpaket gepflegt.

# MID v0.9.85.541

- Die technische Nachvollziehbarkeit der Release-Prüfungen wird verbessert. Wetterdaten, Warnungen und Bedienung bleiben unverändert.

# MID v0.9.85.540

- Technische Prüfmodule für spätere automatisierte Review-Wiederaufnahme werden ergänzt. Wetterdaten, Warnungen und Bedienung bleiben unverändert.
- Eine Sicherheitslücke in einer Build-Abhängigkeit wird durch das offizielle Herstellerupdate geschlossen.

# MID v0.9.85.539

- Die technischen Freigabebeobachtungen prüfen Vorgängerveröffentlichungen und Veröffentlichungszeitpunkte einheitlicher. Wetterdaten, Warnungen und Bedienung bleiben unverändert.

# MID v0.9.85.538

- Unabhängige technische Vergleichsbuilds prüfen jetzt auch die tatsächlich übertragenen Web-Dateien und unveränderte Build-Eingaben. Wetterdaten, Warnungen und Bedienung bleiben unverändert.

# MID v0.9.85.537

- Die technische Wiederholung vorübergehend fehlgeschlagener Veröffentlichungsprüfungen wird genauer abgesichert. Wetterdaten, Warnungen und Bedienung bleiben unverändert.

# MID v0.9.85.536

- Technische Fehler bei Veröffentlichungen lassen sich anhand des exakten Prüflaufs und seiner vollständigen Jobübersicht besser nachvollziehen. Wetterdaten, Warnungen und Bedienung bleiben unverändert.

# MID v0.9.85.535

- Technische Veröffentlichungsprüfungen erkennen den abgeschlossenen Vorgängerstand zuverlässiger und dokumentieren offene Folgearbeiten. Wetterdaten, Warnungen und Bedienung bleiben unverändert.

# MID v0.9.85.534

- Die technischen Prüfungen der RUC-Datenversorgung werden robuster gegen unvollständige GitHub-Artefaktlisten. Meteorologische Werte, Warnungen und Datenformate bleiben unverändert.

# MID v0.9.85.533

- Die technische Browser-Prüfumgebung wird widerstandsfähiger gegen Ausfälle einzelner Ubuntu-Paketserver. Wetterfunktionen und Datenquellen bleiben unverändert.

# MID v0.9.85.532

- Unter Aktuell wird der Taupunkt ohne Ungefähr-Zeichen angezeigt. Berechnete Taupunkte bleiben als solche gekennzeichnet; fehlende Werte bleiben unbekannt.

# MID v0.9.85.531

- Erhalt unabhängiger hyperlokaler Beobachtungskorrekturen für Luftfeuchte, Taupunkt, Druck, Böen, Windrichtung und tiefe Bewölkung.
- Unterscheidung fehlender Modellhintergründe und Beobachtungswerte von echten Nullwerten.
- Zeitkohärente Temperaturreferenzen und belastbare Eingaben für die gefühlte Temperatur.

# MID v0.9.85.530

- Saisonale Begleitfelder für ICON-D2-RUC werden nur bei passendem Modelllauf, Gültigkeitszeitpunkt und identischem Raster kombiniert. Fehlende Daten bleiben erkennbar.
- Radar- und Niederschlagsphasenraster verwenden vorbereitete Projektionskonstanten bei unveränderter Zuordnung der Originalzellen.

# MID v0.9.85.529

- Reiseplanung: Nur vollständig belegte Wetterparameter fließen in Zeitraumkennzahlen und passende Bewertungen ein. Datenlücken bleiben sichtbar; gespeicherte Reisen ohne Abdeckungsnachweis können neu ausgewertet werden.
- Die technische Beobachtung der Veröffentlichungskette unterscheidet vollständig nachgewiesene Prüfungen von unvollständigen oder fehlerhaften Jobinventaren.

# MID v0.9.85.528

- Modellkarten: Wolken, signifikantes Wetter und zugehörige Druckkonturen sollen beim Terminwechsel gemeinsam und ohne irreführende Zwischenzustände dargestellt werden.
- Die technische Prüfung kurzer RUC-Originaldatenläufe wird durch verlässlichere Diagnoseartefakte verbessert.

# MID v0.9.85.527

- Die technischen Qualitätsprüfungen für kommende MID-Updates wurden erweitert.

# MID v0.9.85.526

- Karten und Umfeldkarte: Nach einer unterbrochenen Bildüberblendung können weitere Kartenbilder wieder geladen werden.
- Umfeldkarte: Die Zeitanzeige pausiert im Hintergrund und aktualisiert sich beim Wiederöffnen unmittelbar.

# MID v0.9.85.525

- Wetterzwilling: Statt einer vermeintlichen Systemgüte in Prozent werden unabhängige Vergleichstage angezeigt.
- Die Quellenübersicht zeigt bis zu sechs unterschiedliche Referenzquellen; das Quellvertrauen ist ein heuristischer Hinweis.
- Bei offenen Defiziten wird auch ein intern bereiter Wetterzwilling weiterhin als lernend angezeigt.

# MID v0.9.85.524

- Karten: Niederschlag, Windgeschwindigkeit und Böen zeigen nur das Maximum; Temperatur, Luftdruck, Theta-E und Bewölkung behalten Minimum und Maximum. Einheitliche Felder erhalten eine neutrale Kennzeichnung. Native Einzelfeld-Exporte verwenden dieselbe Auswahlregel.

# MID v0.9.85.523

- Wartung: Verbesserte interne Priorisierung und Nachvollziehbarkeit der MID-Weiterentwicklung; Wetterdaten und Darstellung bleiben unverändert.

# MID v0.9.85.522

- Technisches Wartungsupdate: zusätzliche interne Sicherheits- und Datenqualitätsprüfungen. Keine neue aktive Datenquelle oder Schreibfreigabe.

# MID v0.9.85.521

- Technisches Wartungsupdate für den Veröffentlichungsprozess.

# MID v0.9.85.520

- Technisches Wartungsupdate: Die GitHub-Release-Katalogabfragen unterscheiden bestätigte fehlende Einträge, temporäre Serverfehler und andere HTTP-Fehler zuverlässiger.
- Interne Diagnosewerkzeuge für Logicc-Ergebnisse und DWD-RUC-Verzeichnisdaten wurden ergänzt. Keine neue aktive Datenversorgung oder Logicc-Schreibfreigabe.

# MID v0.9.85.519

- Technisches Wartungsupdate zur Prüfung des Release-Katalogs und der veröffentlichten Pages-Ausgangsbasis. Die tatsächliche Aktualität der Wetterdaten wird separat geprüft.

# MID v0.9.85.518

- Technisches Wartungs- und Sicherheitsupdate ohne sichtbare Funktionsänderungen der Wetter-App.

# MID v0.9.85.517

- Bei vorübergehenden HTTP-Fehlern wiederholt der Installer den Abgleich mit dem bestehenden Pages-Archiv begrenzt. Die Prüfung auf identische Inhalte bleibt verpflichtend.

# MID v0.9.85.516

- Die bereits geprüften Änderungen für Reiseplaner, Karten und Bergwetter aus den unveröffentlichten Ständen .514 und .515 sind im Release-Kandidaten enthalten.
- Bei aktiviertem Fast-Pages-Modus prüft der Installer ausgewählte Dateien des bisherigen Pages-Stands, bevor er verfügbare Fast-Daten übernimmt.

# MID v0.9.85.515

- **Reiseplaner (mitgeführter, bislang unveröffentlichter .514-Quellstand):** GEFS-24h-Originalintervalle und EC46-Wochenanomalien erhalten korrekte UTC-Gültigkeit und vollständige Belegschwellen. Missing Data werden nicht zu 0 und Wochenregen nicht zu Tageswahrscheinlichkeiten umgerechnet.
- **Karten (mitgeführter .514-Quellstand):** der lesende WMS-Audit prüft Original-Lauf-, Zeit- und Akkumulationsfenster sowie vollständige PNG-Transporte; ein gültiges PNG allein ist keine meteorologische Freigabe.
- **Berg- und Wintersport:** Sommer-, Winter- und Automatikansicht verwenden denselben gültigen Höhenwetter-Originaldatensatz, statt beim reinen Profilwechsel einen identischen Core-Abruf zu wiederholen. Später eintreffende Bergdiagnostik wird in die jeweils aktive Saisonansicht projiziert; vorhandene Schnee-, UTC-, NoData-, Höhen- und Quellenverträge bleiben erhalten.
- **Qualität:** unveränderte 60-Sekunden-Akzeptanz für die tatsächliche Bergwetter-Ansicht, zusätzliche Profil-/ARIA- und unnötige-Core-Request-Prüfung sowie begrenzte Browserdiagnose. Keine abgeschwächten Release- oder meteorologischen Gates.
- **Governance (mitgeführter .514-Quellstand):** dynamische Auswahl bestehender Plugins ohne neue autonome Agenten, Abonnements oder Release-Berechtigungen.
- **Status:** Source-Recovery-Kandidat aus dem Original-.514-Source-Merge mit nachweisbar fehlgeschlagenem Installer; Veröffentlichung erst nach regulärem Source-PR-Gate, Review, kontrolliertem Bot-ZIP, Installer, Worker/Pages und Stable-Promotion.

# MID v0.9.85.514

- Reiseplaner: GEFS-Niederschlagsstunden werden dem korrekten UTC-Tag zugeordnet und nur bei vollständigen 24-Stunden-Belegen aggregiert. Fehlende Mess- oder Modellwerte gelten nie als 0 mm; extreme Originalwerte werden nicht ungeprüft verworfen.
- Reiseplaner: EC46-Wochenanomalien werden nur auf fachlich vollständige Kalenderwochen und belegbare Tagesparameter angewandt. Unzulässige Tages-Niederschlagswahrscheinlichkeiten werden nicht aus Wochenwerten abgeleitet.
- Kartenaudit: Der lesende WMS-Prüfpfad prüft Modelllauf, Gültigkeitszeit, Akkumulationsfenster und die Integrität vollständiger PNG-Transporte; ein gültiges PNG gilt nicht automatisch als meteorologischer Datenbeleg.
- Amtliche DWD-/WMO-Warnungen, bestehende RUC-/EPS-Schranken sowie alle Source-/Release-/Worker-/Pages-/Stable-Gates bleiben unverändert.

# MID v0.9.85.513

- 14-Tage-Prognose: Die bestehende Ensemble-Hauptgrafik ist in der 14-Tage-Ansicht unmittelbar sichtbar. Die redundante obere Temperaturgrafik und der doppelte Analyse-Aufklapper entfallen; originale Tageswerte, Modellinfos, Unsicherheitsbereiche und Detailmodi bleiben verfügbar.
- GitHub-Release-Katalog: Der nach erfolgreicher Stable-Promotion vorgesehene Katalogjob wird nicht länger durch regulär übersprungene, optionale Installer-Vorgänger unterdrückt. Release-Core und Stable-Finalizer müssen weiterhin ausdrücklich erfolgreich sein; abgebrochene Workflows bleiben gesperrt.
- Keine Änderung der amtlichen Warnungen, RUC-/EPS-Frischeprüfung, Datenherkunft, WMO-/DWD-Zeitsemantik oder produktiven Worker-/Pages-Freigabegates.

# MID v0.9.85.512

- GitHub-Release-Katalog: Nach einem vollständig geprüften Installer-/Worker-/Pages-Release und der erfolgreichen Stable-Promotion wird die aktuelle MID-Version zusätzlich als SHA-gebundener GitHub-Release-Eintrag mit Tag und Änderungsnotizen aufgeführt.
- Bestehender Release-Bot mit minimalem Schreibumfang und Original-Installer-Gates; keine automatische Nachdatierung älterer Versionen, keine erfundenen ZIP- oder Recovery-Assets.
- DWD-/WMO-Verträge, amtliche Warnungen, RUC-/EPS-Frische-/NoData-Prüfungen sowie alle bestehenden Source-/Core-/Heavy-/Installer-/Worker-/Pages-/Stable-Gates bleiben unverändert.

# MID v0.9.85.511

- Release-Selbstheilung: Abgebrochene GitHub-Installerjobs werden mit Original-Run-Link ausdrücklich als nicht automatisch retry-fähig diagnostiziert. Unbekannte Abbruchursachen und manuell abgebrochene Workflows werden weiterhin nicht blind wiederholt.
- Karten-QA: Nach simuliertem ECCC-GDPS-502 erkennt die Browserprüfung eine bereits erfolgte automatische Wiederherstellung nur bei belegtem neuen Original-GetMap und gültigem INIT; ein ausgebliebener Recovery-Nachweis bleibt Releaseblocker.
- DWD-/WMO-Datenverträge, amtliche Warnungen, NoData, Modelllaufzeiten und sämtliche Source-/Core-/Heavy-/ZIP-/Installer-/Worker-/Pages-/Stable-Gates bleiben unverändert geschützt.

# MID v0.9.85.510

- ICON-D2-RUC-Fast-Lane: Zusätzlich zu den bestehenden :13/:43-UTC-Terminen prüft ein geschützter Nachholpfad um :28/:58 UTC, ob die Fast-Veröffentlichung zuletzt bereits erfolgreich war oder noch läuft. Nur bei tatsächlichem Nachholbedarf setzt er die bisherigen DWD-Originaldaten-, Qualitäts- und Pages-Gates fort. Der reguläre DWD-RUC/EPS-Vollpfad bleibt unverändert; fehlende EPS-/Originaldaten werden nicht durch Ersatzwerte ersetzt.

# MID v0.9.85.509

- UV-Index in Stunden- und Tagesprognosen: Echte Stundenmittel bleiben an Dämmerungsgrenzen erhalten; fehlende Werte werden nicht als 0 ausgegeben. Fehlt UVI in der Stundenprognose, bleibt für die gefühlte Temperatur der vorhandene Anbieter-Fallback verfügbar.
- Karten: Canvas-Überblendungen mit großem Backing-Store werden übersprungen, um zusätzlichen Speicherbedarf zu vermeiden; bei der Rückkehr aus dem Hintergrund wird die aktuelle Ebene nur einmal gezeichnet. Bei einem Fehler während einer Canvas-Überblendung wird das vorherige Canvas-Bild wiederhergestellt. Original-Wetterdaten und Warnungen bleiben unverändert.

# MID v0.9.85.508

- Der Wetter-Worker prüft die GitHub-Signaturschlüssel für die DWD-Fast-Lane über den festen Herausgeber-Endpunkt.

# MID v0.9.85.507

- Der signierte DWD-Fast-Lane-Beleg wird über den etablierten Pages-Einstieg für RUC abgerufen.

# MID v0.9.85.506

- Die Fast-Lane-Diagnose zeigt, an welcher Stelle der produktive Worker den signierten Datenbeleg verwirft. Der Produktionsnachweis steht aus.

# MID v0.9.85.505

- Der Wetter-Worker erhält mehr Zeit für den Abruf signierter Fast-Lane-Daten. Der Produktionsnachweis steht aus.

# MID v0.9.85.504

- Das Niederschlagsphasenraster nutzt natives ICON-D2-RUC über Open-Meteo, wenn an einer Zelle geprüfte DWD-Originaldaten fehlen. Die Zellquelle bleibt sichtbar. Produktivabnahme nach Stable-Promotion.

# MID v0.9.85.503

- Behebt einen Abbruch beim Erhalt vorhandener RUC-Daten während der GitHub-Pages-Veröffentlichung. Die Prüfung erkennt den laufenden Job anhand seiner GitHub-Identität.

# MID v0.9.85.502

- Die RUC-Fast-Lane kann die aktuelle Pages-Auslieferung auch bei einer vollen GitHub-Deploymentliste prüfen und für neue DWD-Daten verwenden.

# MID v0.9.85.501

- Die unabhängige DWD-ICON-D2-RUC-Fast-Lane wird für einen SHA-authentifizierten, R2-freien GitHub-Pages-Vertrauenspfad vorbereitet. Neue zusätzliche Cloudflare-R2-Kosten oder Abonnements sind dafür nicht vorgesehen.
- Die geplante Fast-Versorgung prüft originale 0–6-Stunden-DWD-Daten, veröffentlicht einen kryptografisch gebundenen Herkunftsbeleg und verwendet nur nach erfolgreicher Worker-Prüfung gültige Wetterwerte; fehlende EPS-Daten bleiben nicht verfügbar.
- Das bisherige 27-Stunden-RUC/EPS-Produkt, amtliche Warnungen und die Unterscheidung zwischen fehlenden und tatsächlichen Nullwerten bleiben geschützt. Die produktive Fast-Lane gilt erst nach den vorgeschriebenen Release- und echten End-to-End-Prüfungen als aktiv.

# MID v0.9.85.500

- Die Einstellungen laden die Bedienbereiche Ansicht, Wetter, Navigation und Einheiten erst beim Öffnen des jeweiligen Bereichs. Alle neun Einstellungsregister und gespeicherten Präferenzen bleiben erhalten.
- Beim Umordnen der Dashboard-Module werden Status und Änderungen für Tastatur, Maus und Touch einheitlicher zugänglich angesagt. Die bestehende Modulreihenfolge bleibt gespeichert.
- Wetterprognosen, Originalwerte, amtliche Warnungen sowie die getrennten RUC-Voll- und Fast-Lane-Produktionswege bleiben unverändert; fehlende Werte werden nicht zu Null umgedeutet.

# MID v0.9.85.499

- Der Prognose-Cache unterscheidet jetzt exakt passende Ortsdaten von Daten aus nahegelegenen Orten. Ein räumlich abweichender Cache-Eintrag wird nicht länger als ortsgenaue frische Vorhersage dargestellt.
- Das Ensemble-Temperaturdiagramm trennt Wetter- und Gefahrenstreifen vom eigentlichen Datenplot und schützt Beschriftungen sowie Best-Match-Werte vor Überlagerung auf schmalen Displays.
- Der WMS-Kartenproxy begrenzt große Rasteranfragen und prüft Bounding-Boxen, Bildabmessungen und doppelte Parameter, bevor externe Kartendienste angesprochen werden.
- Die Taupunkt-Legende verwendet wieder das gleiche gestrichelte Linienmuster wie die zugehörige Kurve.
- Die vorhandenen DWD-RUC-Fast-Lane-Funktionen, amtlichen Warnungen und meteorologischen Originalwerte bleiben erhalten. Fehlende Daten werden nicht als gemessene Nullwerte ausgegeben.

# MID v0.9.85.498

- Die DWD-ICON-D2-RUC-Fast-Lane kann qualifizierte, eigenständige Prognosen für die nächsten sechs Stunden bereitstellen, ohne auf einen vollständigen 27h-Ensemble-Lauf zu warten.
- Originale Temperatur-, Wind-, Wolken- und Niederschlagswerte bleiben mit Laufzeit und Herkunft erkennbar; schnelle Niederschlagsdaten verwenden echte 5-Minuten-Schritte, Konvektionsdaten echte 15-Minuten-Schritte.
- Fehlende EPS-Ensemblewerte bleiben ausdrücklich nicht verfügbar und werden nicht als null Prozent Regenwahrscheinlichkeit oder Trockenheit ausgegeben.
- Die Fast-Pages-Veröffentlichung erhält den bisherigen Voll-RUC-Stand und kann bei fehlgeschlagener Prüfung zurückrollen.
- Bei einem neueren authentifizierten Modelllauf nutzt MID die eigenständige 0–6h-Fast-Lane; ein gleich aktueller oder neuerer Voll-RUC-Lauf behält seinen 27h-Horizont. Unbestätigte Fast-Daten verdrängen nie einen geprüften Voll-Lauf.
- Der Worker akzeptiert Fast-Daten ausschließlich mit einem extern gesetzten, SHA-geprüften Manifest-Digest: entweder über die ausdrücklich konfigurierte administrative Bindung oder über den nach erfolgreicher Pages-Prüfung gesicherten R2-Publisher-Beleg. Der unveränderte Datenpfad bleibt als Rückfall erhalten.

# MID v0.9.85.497

- Lange Ladehinweise bleiben auch auf schmalen Displays und bei vergrößerter Schrift vollständig lesbar.
- Ensemble-Detailinformationen umbrechen besser und die Erklärung der Methodik lässt sich leichter per Touch öffnen.
- Die 7-Tage-Kurve unterscheidet Tageslicht und Nacht deutlicher. Sonnenzeiten und Wetterprognosen bleiben unverändert.
- Nachtbänder behalten im Widget-SVG-Export eine ausfallsichere Ersatzfarbe.

# MID v0.9.85.496

- Eine rein lesende Eingangsprüfung für neue Pull Requests ist vorbereitet. Ihr aktiver Einsatz gilt erst nach erfolgreicher Stable-Veröffentlichung und geprüftem Echt-PR-Ereignis als nachgewiesen; sie erteilt selbst keine Merge- oder Releasefreigabe.
- Hyperlokale Stationsanalysen verwenden nur belegte ursprüngliche Messzeiten und unterscheiden fehlende Messwerte zuverlässig von tatsächlich gemessenen Nullwerten.
- Beim Wiederherstellen von RUC-Datensnapshots werden doppelte oder nichtkanonische Manifest-Schlüssel vor parallelen Schreibvorgängen zurückgewiesen.

# MID v0.9.85.495

- Aufsummierte Ensemble-Niederschlagsmengen verwenden nur vollständig belegte aufeinanderfolgende Tageswerte. Fehlende Werte erscheinen nicht mehr als 0 mm oder vermeintliche Trockenheit.
- Stationswerte ohne gültige Angaben zu Messalter, Entfernung oder Höhenunterschied werden nicht mehr als frische hyperlokale Messanker gewertet.
- Negative Rohwerte einer Niederschlagsmessung gelten als nicht verfügbar; tatsächlich gemessene 0 mm bleiben erhalten.

# MID v0.9.85.494

- Lange Orts- und Favoritennamen brechen auf kleinen Bildschirmen um und bleiben vollständig lesbar.
- Die Quellenangaben lassen sich leichter antippen. Die Bezeichnungen der Prognosereihen sind verständlicher.
- Schaltflächen für Wetterinfos sind für assistive Technik eindeutig mit ihrem jeweiligen Dialog verbunden.

# MID v0.9.85.492

- Wenn der neueste gemeinsame DWD-RUC- und RUC-EPS-Lauf nachweislich zu alt ist, bricht MID die Aufbereitung frühzeitig ab. Der zuletzt veröffentlichte Datenstand bleibt erhalten.

# MID v0.9.85.491

- Die Prognosespannen der Ensemble-Ansicht werden einmal je Darstellung skaliert. Fehlende oder ungültige Quantile fließen nicht als Nullwerte in die Skala ein.
- Die Legende nativer Modellkarten passt sich der Breite ihres Kartenbereichs an und ordnet ihre Bedienelemente bei wenig Platz untereinander an.
- EC46- und GEFS-Wochenwerte und ihr Klimavergleich verwenden vollständige Sieben-Tage-Zeiträume. Fehlende Tage und unvollständige Randwochen werden nicht als vollständige Wochensummen ausgegeben.

# MID v0.9.85.490

- Auf Touch-Geräten wird die neue Reihenfolge beim Loslassen über einem anderen gültigen Modul gespeichert. Ein ungültiges Loslassen oder ein Abbruch verwirft die Vorschau.
- Der Wetterzwilling zeigt fehlende Temperatur- und Niederschlagsmessungen ausdrücklich als fehlend an. Tatsächlich gemessene 0 mm bleiben als Messwert sichtbar.

# MID v0.9.85.489

- Der Wetterzwilling wertet archivierte Modellvorläufe nur aus, wenn Ausgabezeit, örtlicher Zielmittag und tatsächliche Zeitdifferenz zusammenpassen. Unplausible Horizonte beeinflussen die Prognosegüte nicht.
- Sicherheitswartung im vorbereiteten Build: Für GHSA-fc5q-39xc-vjpf / CVE-2026-112366 wird die betroffene Build-Abhängigkeit durch das gepinnte Community-Fork-Paket `@ryotsu/picomatch@4.0.7-a` ersetzt. Dies ist kein offizieller Upstream-Fix; Prognosewerte und amtliche Warnungen bleiben unverändert.

# MID v0.9.85.488

- Fehlende, fehlerhafte oder negative beobachtete Niederschlagsmengen zählen bei der Verifikation weder als trockene Tage noch als gültige Brier- oder Kalibrationsbelege.
- Wetterzwilling-Vergleiche verwenden für Temperatur, Windböen und Sonnenschein nur tatsächlich gültige Messwerte; fehlende Beobachtungen bleiben fehlend.
- Die mobile Bottom-Navigation vermeidet redundante Style-Änderungen bei unveränderter Bildschirmtastatur-Geometrie und bewahrt fremde Inline-Einstellungen.

# MID v0.9.85.487

- Die Wetterzwilling-Auswertung berücksichtigt für den Volltagesvergleich nur Prognosen, die spätestens zu Beginn des Zielorts-Tages vorlagen.
- Ungültige archivierte Regenwahrscheinlichkeiten zählen weder als 0 % noch für Brier-Score oder Kalibrierung. Die Anzeige nennt den Brier-Score und die Vergleichstage ohne unbelegte Güteklasse.
- Die Anzeige der Modellfrische fasst fehlende Zeitnachweise kompakter zusammen. Die ausführliche Modellliste bleibt verfügbar.

# MID v0.9.85.486

- **Karten-Zeitachse mit zuverlässigeren Home-/End-Tasten:** Nach asynchronen Terminwechseln wird eine neue Tastatureingabe nicht mehr durch einen veralteten internen Seek-Cache unterdrückt. Gültige Originalzeiten und Screenreader-Zeitangaben bleiben unverändert.
- **14-Tage-Prognose auf weiteren Smartphonegrößen lesbarer:** Für 393–430 CSS px ordnen sich Wetterbeschreibung, Temperatur und Ensemble-Vertrauen platzsparend über zwei Zeilen an. Sehr kleine Zusatzwerte werden auf mindestens 10,5 CSS px angehoben.
- **Zusätzliche responsive Qualitätskontrollen:** 32 echte Chromium-Layoutfälle einschließlich simulierter 200%-Textvergrößerung und 14-Tage-Cockpit-Ansicht schützen Textumbruch, Touchziele und Überlauf.
- **Wetterdaten und amtliche Warnungen unverändert:** Keine neuen Modelle, gefälschten 15-Minuten-Wolkenbilder, geänderten Einheiten oder Warnungsregeln.

# MID v0.9.85.485

- 14-Tage-Vorhersage: Wetterbeschreibungen werden in der kompakten Ansicht vollständig umbrochen statt mit Auslassungspunkten abgeschnitten.
- Die kompakte 14-Tage-Darstellung nutzt besser lesbare Zahlen und Beschriftungen; kleine Smartphones erhalten eine geordnetere Kopfzeile.
- Die technische CSS-Prüfung erkennt gemeinsame Navigations-, Berg- und Vorhersageregeln, bevor eine spätere Lazy-Auslagerung diese versehentlich entfernt.

# MID v0.9.85.484

- **Offline-Assets transparent geprüft:** Die technische Qualitätsprüfung trennt tatsächlich deklarierte Offline-Shell-Dateigrößen von Start-JavaScript und Start-CSS und erkennt außerdem unzulässige Preload-Mischdeklarationen. Es wird keine ungemessene Beschleunigung behauptet.
- **Verlässlichere Startasset-Prüfung:** Die technischen Startbudgetkontrollen weisen auch kodierte unzulässige Dateipfade zurück und verwechseln sie nicht mit tatsächlich ausgelieferten JavaScript- oder CSS-Dateien.
- **Umfeldkarte auch bei Radar-Ersatzdaten korrekt:** Die unabhängige europäische OPERA-Radarquelle sowie ihre Niederschlagsart verwenden jetzt eine an Ort, Kartenausschnitt und tatsächlichen Beobachtungstermin gebundene Bildidentität. Beim Wechsel wird kein altes Bild als neues ausgegeben.
- **Lüftungsassistent startet gezielter:** Seine Bedienoberfläche wird erst beim Öffnen der bestehenden Sektion geladen. Nach vollständiger Offline-Installation bleibt der benötigte Code über den vorhandenen Offline-Mechanismus verfügbar; Wetter-/Sensorlogik und gespeicherte Einstellungen bleiben erhalten.
- **Karten-Originale ohne Altbild:** Beim Zeit- oder Ortswechsel werden Radar- und Wolkenbilder erst nach vollständiger Prüfung von Quelle, Zeitpunkt und Ausschnitt angezeigt; alte Bilder erscheinen nicht kurz unter falscher Zeit.
- **CSS-Diagnose robuster:** Die verpflichtende CSS-Quellprüfung verwendet den tatsächlichen Repositorypfad, auch wenn sie aus einem anderen Arbeitsverzeichnis gestartet wird; fehlende Daten bestehen die Prüfung nicht.
- **Umfeld-Radar im Viertelstundenraster:** Radar/Satellit erhalten eine kompakte −15-/+15-Minuten-Zeitachse mit persistent gewählter Darstellungsart. Die Quellenzeit bleibt getrennt vom gewünschten Termin; fehlende Beobachtungs- oder Nowcast-Bilder werden nicht ersetzt.
- **Echte Wolken-/SigWx-Zeitstempel:** Die Umfeldkarte zeigt nur nachgewiesene Originaltermine und meldet fehlende Viertelstunden als nicht verfügbar. Die native lückenlose Viertelstunden-Datenpipeline ist weiterhin offen.
- **Schonendere Kartenbedienung:** Gleichzeitig geladene Kartenlayer benötigen weniger unnötige Sortierungen. Optionale Kartenflüge berücksichtigen die Geräteeinstellung für reduzierte Bewegung.
- **Verlässliche Kartenzeiten:** Die Zeitregler der Wetter- und Kompositkarten geben ihren tatsächlichen Gültigkeitszeitpunkt und die Phase (Beobachtung, Nowcast oder Modellprognose) auch für Screenreader verständlich an. Die sichtbare Kartenzeit bleibt kompakt.
- **Korrekte Temperatur am gewählten Termin:** Beim schnellen Wechsel zwischen Viertelstunden und Orten blendet die Umfeldkarte keine Temperatur mehr ein, die noch zu einer vorherigen Anfrage gehört. Modellherkunft und Original- beziehungsweise Zwischenwert bleiben unterscheidbar; fehlende Daten werden nicht als null angezeigt.
- **Flüssigeres PseudoSat-Bedienen:** Schnell überstrichene Zeitpunkte lösen erst nach einer kurzen Ruhephase teure Wolken-/Wetterbild-Abrufe aus. Die tatsächlichen Originalfelder und die fachlichen Grenzen ihrer Darstellung bleiben bestehen.
- **Sicherere Wartung:** GitHub-Checkout-Schritte speichern in 13 weiteren Fällen keine Zugangsdaten dauerhaft. Der Codeprüfer protokolliert Sicherheitsbefunde vollständig statt sie zu verkürzen, ohne daraus eine Freigabe abzuleiten.

# MID v0.9.85.483

- **Startmodule entlastet:** Benachrichtigungen, iCloud-Sicherheitskopie, Wetterzwilling und Verbindungsdiagnose laden ihre Einstellungsoberflächen erst bei Bedarf. Bestehende Bedienung, Push-/Datenfachlogik und gespeicherte Einstellungen bleiben erhalten.
- **Performancebudgets erweitert:** SHA-gebundene Produktionsbuild-Messung für Start-CSS und HTML-referenziertes JavaScript, mit zusätzlichen Obergrenzen und Negativtests. Fehlende Mess- und Herkunftsdaten gelten nicht als bestanden.
- **Quellen und Warnungen unverändert:** Keine Änderung an Wettermodellen, amtlichen Warnungen, Prognose-Originalwerten oder physikalischen Einheiten. Bei der Performancearbeit wurden CSS-Änderungen nur mit gesondertem Vergleich geprüft.
- **Umfeldwetter im Viertelstundentakt:** Die Wolken-/SigWx-Karte wählt feste UTC-Viertelstunden-Ziele mit gültigem Originalfeld-Vorrang, kompakter Quellenzeit und konsistenter Übergabe in die große Karte; Wettercodes und extreme Werte werden nicht künstlich interpoliert. Die ortsbezogene Temperatur wird von eigenen Best-Match-Stundenwerten abgeleitet und ist nicht als natives 15-Minuten-Original ausgewiesen.

# MID v0.9.85.482

- **Wetterdatenqualität verständlicher prüfen:** Die interne Datenquellenkontrolle unterscheidet jetzt technische Verbindungsprobleme von HTTP-Störungen des Wetterdienstes und tatsächlich fehlerhaften API-Antworten. Ein nicht erreichbarer Anbieter wird nicht länger fälschlich als geändertes Datenformat bezeichnet.
- **Keine falschen Erfolgsmeldungen:** Fällt ein erforderlicher Datenabruf aus, bleibt der Qualitätscheck fehlgeschlagen. Fehlende Werte bleiben fehlend; die vorhandenen begrenzten Wiederholungsversuche bleiben unverändert.
- **Datensparsame Diagnose:** Netzwerkfehler werden ohne sensible URL- oder Tokeninhalte protokolliert. Prognosemodelle, Wetterkarten, Warnungen und Bedienoberfläche sind unverändert.

# MID v0.9.85.481

- **Wetter im Umfeld:** Im Wolken-/SigWx-Modus sind „Jetzt“ sowie +15, +30, +45, +60, +75, +90, +105 und +120 Minuten auf einer kompakten, gut bedienbaren Zeitachse auswählbar. Die absolute Zielzeit wird nur einmal sichtbar angegeben und beim Öffnen der großen Karte übergeben.
- **Meteorologisch nachvollziehbar:** 15-Minuten-Zwischenbilder der Wolkendecke entstehen ausschließlich zwischen zwei zeitlich höchstens eine Stunde getrennten, SHA-geprüften Originalfeldern desselben Modelllaufs auf identischem Raster. Die kategorischen WMO-SigWx-Codes werden nicht interpoliert; rasche Wolkenwechsel, fehlende Zellen und nicht passende Originalfelder werden nicht künstlich geglättet. Modell- und Originalgültigkeiten sowie Zwischenberechnung werden kenntlich gemacht.
- **Temperaturen:** Die farbigen 2-m-Zahlen sind klarer konturiert, größer und weiterhin ohne deckende Hintergrundplatten. Die Basiskarte zeigt Ortsnamen nur einmal. Orts- und zukünftige Standorttemperaturen stammen aus realem Open-Meteo-Best-Match-Abruf; Zwischenwerte erfordern vollständige Stundenoriginale und plausible Änderungen. Fehlende Daten werden nicht als 0 dargestellt.
- **Responsive und sicher:** Touchbedienung und Zeitanzeige auf schmalen Smartphone-, Tablet- und Desktopansichten berücksichtigt; Radar/Satellit bleiben ausschließlich nach ausdrücklicher Auswahl aktiv. Kein neuer kostenpflichtiger Dienst, keine Anpassung amtlicher Warnstufen oder Schutzregeln.

# MID v0.9.85.480

- Umfeldwetter startet mit der hochwertigen MID-Kartenbasis und einer geprüften Modellkarte für Wolken + signifikantes Wetter (SigWx) statt langsamer Radar-/Satelliten-Vorababrufe. Beobachtungsradar und Satellit bleiben auf Wunsch über eine separate Ansicht erreichbar.
- Gut erkennbare Temperaturzahlen mit der appweiten ECMWF-orientierten Farbskala werden direkt an geografisch belegten Orten gezeigt; der ausgewählte Standort ist zusätzlich markiert. Farbige und schwarze Hintergrundplatten um die Zahlen entfallen.
- Karten-Zeitleiste: Der relative Zeitschritt und die absolute Gültigkeitszeit stehen gemeinsam im Zeitband, auch auf schmalen Displays. Überflüssige doppelte Zeitangaben und eine zusätzliche Karten-Pille werden vermieden.
- MID unterscheidet Modellvorhersage, Beobachtung, Modelllauf und Gültigkeitszeit eindeutig. Fehlende Wolken-/SigWx-Felder werden nicht als wolkenfrei oder als amtliche Warnungen ausgegeben.

- Ortsbezogener Modell-Fallback: Fehlt ein brauchbares, zeitlich gültiges ICON-D2-Wolken-/SigWx-Feld, werden weitere SHA-überprüfte regionale und überregionale Modelle geprüft. Unbekannte Daten bleiben als solche gekennzeichnet.
- Widget-PNG-Export robuster: Eine vollständig überprüfte neue PNG-Datei ersetzt die vorherige atomar. Fehlgeschlagene Schreibvorgänge oder Wiederholungsversuche löschen die bisher gültige Ausgabe nicht.

# MID v0.9.85.479

- Changelog direkt in MID öffnen und über „Zurück zu MID“ zur bisherigen App-Ansicht zurückkehren – ohne neuen Browser-Tab oder PWA-Fenster.
- Bedienbarkeit: Schließen über Escape, Wiederherstellung des Fokus, mobile Safe Areas, Light/Dark-Modus und verständliche Fehlermeldung mit weiterhin nutzbarem Rückweg.
- Codequalität: Bestehende Prüfwerkzeuge, deren Status und deren Grenzen verbindlich dokumentiert. actionlint, zizmor, Biome und axe bleiben optionale Diagnosen mit nachvollziehbarer Befundpflicht; alle bisherigen Release- und Schutzgates bleiben erhalten.

# MID v0.9.85.478

- Wetter im Umfeld: dieselbe hochwertige OpenFreeMap-/MapLibre-Kartengrundlage wie im MID-Kartenbereich mit Wasser, Länder- und Regionalgrenzen sowie Orts- und Flussbeschriftungen statt schematischer SVG-Grenzlinien.
- Temperaturwerte erscheinen bei bis zu vier tatsächlich benannten, nach regionaler Bedeutung ausgewählten Städten bzw. Orten. Die bisherigen frei gewählten Modellrasterpositionen entfallen. Werte stammen aus echten ortsbezogenen Open-Meteo-Best-Match-Abfragen; fehlende und unplausible Werte werden nicht als 0 dargestellt.
- Niederschlagsradar und Satellitenbilder liegen georeferenziert auf der Kartenbasis. Der gewählte Ort bleibt als dezente Standortmarkierung mit seinem eigenen aktuellen Temperaturwert erkennbar.

# MID v0.9.85.477

- Stabilere GitHub-Actions-Artefaktübertragung bei HTTP-429-Drosselung: Die offizielle GitHub-Action `actions/download-artifact` verwendet jetzt v8.0.2 mit berücksichtigt­em `Retry-After`, ohne MID-Daten, Wetterberechnungen oder Benutzeroberfläche zu ändern.
- Sicherheitswartung: SHA-verifizierte Action in zehn kanonischen Workflow-Paaren, im Installer-Spiegel, im Workflow-Synchronisierer und in den zugehörigen Regressionen aktualisiert. Herkunfts-/Digest-Fehler bleiben blockierend; die vollständigen Release- und Stable-Gates bleiben verpflichtend.

# MID v0.9.85.476

- Extremwetter-Ausblick: Kurz- und Mittelfrist können mit einer validierten lokalen Vorschau sofort geöffnet werden. Kürzere begrenzte zentrale Abruffristen und kontrollierter serieller Direkt-Fallback vermeiden doppelte Datenanforderungen; fehlende Modelllauf-Metadaten und unvollständige Gefahrenfelder bleiben ausdrücklich gekennzeichnet. Eigene MID-Diagnostik ist keine amtliche Warnung.

- Wetter im Umfeld: vier echte, georeferenzierte Modelltemperaturen rund um den gewählten Ort, ergänzt durch Kartengrenzen und Ortsnamen. Bei fehlenden Daten erscheinen keine erfundenen Nullwerte.
- Open-Meteo Best Match als eigenständiger, begrenzter Vierpunktabruf: Quelle, tatsächliche UTC-Gültigkeitszeit und verfügbare Punkte werden ausgewiesen; ein unbekannter individueller Modelllauf wird nicht behauptet. Radar und Niederschlagsphase beeinflussen die Temperaturabfrage nicht.
- Dezente, kontrastgesicherte Orts- und Temperaturbeschriftungen auf heller und dunkler Karte, einschließlich Schnee- und Wolkenbildern.
- Kostenneutrale, optionale P1-Qualitätsprüfungen für actionlint, zizmor und Biome sowie axe-core/Playwright im Revisionsworkflow. Die neuen Piloten verändern oder ersetzen keine bestehenden Source-/Review-/Release-Gates; ihre Findings sind unabhängig zu bewerten.

# MID v0.9.85.475

- Sicherheits-/Qualitätswartung: CodeQL-Workflow auf die offiziell verifizierte GitHub-Action v4.39.3 aktualisiert. Initialisierung und Analyse verwenden denselben festgeschriebenen Commit.
- MID hält beide GitHub-Workflowspiegel und den Pin-Generator synchron. Eine neue Pflichtregression schützt vor einem erneuten Rückfall auf die alte Action-Version.
- Wetterdaten, Warnungen, Bedienoberfläche und bestehende Funktionen bleiben unverändert.

# MID v0.9.85.474

Der Release-Bot kann nach einem nachgewiesenen Installerfehler vor dem Deployment einen vollständig geprüften Folge-PR übernehmen.

# MID v0.9.85.473

- „Wetter im Umfeld“ ergänzt die Startseite um Radar, Satellit und zeitlich passende Temperaturwerte.
- MID lädt den Systemstatus erst beim Öffnen des Einstellungsbereichs, um das Startpaket zu verkleinern.

# MID v0.9.85.472

- Unter Aktuell zeigt „Wetter im Umfeld“ eine kompakte Radar- und Satellitenvorschau. Bestätigte DWD-Nowcast-Termine sind auswählbar.
