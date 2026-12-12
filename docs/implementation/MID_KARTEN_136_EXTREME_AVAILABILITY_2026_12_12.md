# MID-Karten 1.36 – Extremwetter: Datenlücken und positive Signale eindeutig darstellen

## Anlass und begrenzter Scope

Fortsetzung des vorhandenen Extremwetter-Drafts #1173 und des Fachbacklogs #422. Der frühere Neun-Dateien-Donor `792a600c8f24e7ce4ec051c673d10e93ebaa161f` erhält seine Herkunft. Dieses Folgepaket ergänzt einen fachlichen Statusfehler und die bisher fehlende tatsächliche React-/MapLibre-Abnahme. Overview/Schnee #1043, Fluggebietskarten und die überlappenden Umfeld-/Core-Donoren #937/#889 bleiben eigenständige vorhandene Owner.

Im Ausgangsstand stellte `assessExtremeOutlookPeriod` kurzfristige Daten immer als auswertbar dar, auch bei `assessedCells=0`. Vollständig fehlende oder ungültige Wahrscheinlichkeitsfelder konnten dadurch als fehlendes Gefahrensignal mit grünem Haken erscheinen. Die angezeigte Metadatenabdeckung hatte zusätzlich einen unbelegten 100%-Default.

Ein zweiter tatsächlich ausgeführter Gegenfall zeigte 25 vollständige Regenfelder `[80,70,0,0]` mit zwei gerenderten Konturen, aber ohne separate `hazards`-Zusammenfassung. Der alte Status zählte null Signale. Beide Gegenbeispiele sind durch fehlgeschlagene Prüfungen vor der jeweiligen Korrektur dokumentiert.

## Verbindliche Bedeutung

- Ein vollständiges I1–I4-Überschreitungsfeld besitzt genau vier eigene, primitive endliche Zahlen in 0–100 und ist nicht zunehmend. Echte `[0,0,0,0]` bleiben Daten. Löcher, geerbte Werte, falsche Typen und physikalisch widersprüchliche Folgen beweisen keine vollständige Abdeckung.
- Kurzfristige Verfügbarkeit besteht bei wenigstens einem gültigen Feld oder einem gültigen positiven Signal. Fehlende neue Feldmetadaten dürfen ein bestehendes echtes positives Altsignal nicht verstecken.
- `visibleCount` zählt Zellen, nicht die Anzahl einzelner Gefahren: höchstens einmal je Zelle, wenn ein gültiges Feld oder ein bekanntes gültiges Altsignal die unveränderte normale bzw. I4-Ausnahmeschwelle erreicht. Ein seltenes I4 unter seiner Schwelle verdeckt kein sichtbares I2.
- Gesamtansicht: fünf bekannte Kurzfristgefahren, drei bekannte Langfristgefahren. Unbekannte Schlüssel erzeugen keinen Abdeckungsnachweis. Einzelauswahl bezieht sich auf die ausgewählte Gefahr.
- Die bestehende Langfrist-Zulassung ab 65 % bleibt erhalten. Zulassung und vollständige Abdeckung sind getrennt. Unbekannter oder widersprüchlicher Rasterumfang beweist keine vollständige Abdeckung; es wird keine neue Kurzfrist-Prozentschwelle eingeführt.
- Datenlücken werden auch bei vorhandenen positiven Signalen angezeigt. Ohne vollständige ausgewählte Abdeckung erscheint kein grüner Nullbefund. Positive Felder ohne benannte Region werden als vorhandene Modellsignale ausgewiesen.
- Fehlende/ungültige Prozentmetadaten erscheinen als „nicht verfügbar“; echte Zahlen einschließlich 0 bleiben erhalten.

Das zunächst qualifizierte Statusdelta bleibt ein Rasterdurchlauf mit höchstens fünf Gefahren pro Zelle. Es verändert weder Originalwerte noch Konturbildung, Gefahrenschwellen, Warnpolygone, Worker, Datenabrufe oder Renderer. Die spätere, unten getrennt dokumentierte Fortsetzung korrigiert zusätzlich die Konturbildung an unbekannten Stützstellen. Die Anzeige nutzt vorhandene Styles und die bestehende Daten-/Zeitraum-/Gefahrauswahl-Memoisierung.

## Tatsächliche Rendererabnahme des erhaltenen #1173-Donors

Der isolierte Browser importiert die echten React-/MapLibre-/Canvas-Komponenten. Ein ausdrücklich synthetisches Feld mit 55 % außen und 80 % im Kern prüft die lokale Schraffur; es wird nicht als Wettervorhersage oder Original-DWD-Nachweis ausgegeben.

- Chromium 141.0.7390.37, React 19.3.1, MapLibre 6.20.0, WebGL2 über ANGLE/SwiftShader.
- 12/12 Profile: 320/390/834/1024/1440 px in Light/Dark bei DPR 1, zusätzlich 390/Dark und 834/Light bei DPR 2.
- Native GPU- und Canvas-Außenpixel sind geschraffiert, alle geprüften 80%-Kernpixel unverändert. Kein Anspruch auf allgemeine RGBA-Gleichheit zwischen den beiden Renderern.
- Quellenfehler lösen echten React-Fallback aus. Vier eigene native Paintdeckkräfte werden null; fremde Quellen-Recovery heilt den betroffenen Fehler nicht. Erst eigene vollständige Reloadfolge gibt frei.
- Nach vollständiger Wiederherstellung sind 901.728 native Framebufferpixel bytegleich zum ursprünglichen nativen Bild: null Abweichungen.
- Ein zusätzlicher Resizefall 390→834→390 bei tatsächlich unsichtbarer Hatch-Ebene erhält passende Canvas-/Mapflächen, Zentrum und Zoom. Anschließende native Recovery bestanden.
- Keine externen Browserrequests, Page- oder Consolefehler in den finalen Rendererläufen.

Diese 12 Rendererprofile und der zusätzliche Recovery-/Resizefall wurden auf dem integrierten `.604`-Arbeitsstand ausgeführt. Ihre Übernahme auf `.605` ist an zehn unveränderte Renderer-/Abhängigkeits-Quellhashes und identische Dependency-Einträge gebunden; sie werden nicht als erneute `.605`-Rendererläufe ausgegeben. Die unten beschriebene vollständige Panelprüfung wurde dagegen tatsächlich auf `.605` neu ausgeführt.

Frühe fehlgeschlagene Harnessannahmen bleiben als Historie erhalten: MapLibre kann durch eigene Opazitäts- und Viewportänderungen echte Source-Reloadfolgen auslösen. Die finalen Prüfungen kontrollieren deshalb den tatsächlichen Ereignisablauf und halten für den Resizefall einen realen Layerfehler offen; keine Produktinvariante wurde gelockert.

## Regressionen, Review und Oberfläche

Der bestehende Pflichtfall `scripts/test-extreme-outlook-modelled-areas-096618.mjs` enthält nun die Missing-/Null-/Teilabdeckungs-, Sparse-/Typ-/Monotonie-, Known-Hazard-, Legacy-/Feldpositiv- und Rasterumfang-Gegenproben. Alte 75%-gegen-50%-Langfristfälle bleiben erhalten. App- und Node-TypeScript sowie der bestehende Original-EPS-Mitglieder-Fixture-Test wurden am finalen Statusdelta ausgeführt.

Ein unabhängiger ausführender Review prüfte 14 Fallgruppen, einschließlich exakter 65%- und I4-5%-Grenzen, Periodenwechsel, mehrfacher Signale und des Feldpositiv-Gegenbelegs. Die tatsächliche Panel-Browserprüfung ist getrennt von der Rendererprüfung geführt und bindet ihre Nachweise an die konkreten Sourcehashes.

Nach der tatsächlichen Promotion auf `.605` (`a5d9d4606a8ee954ce418fd4ba75f737d088ad2e`) wurde das vollständige Panel erneut ausgeführt: 12 Profile mit jeweils 9 Zuständen, insgesamt 108 bestandene Prüfungen. Die Breiten 320/390/844/834/1024/1440 px decken Smartphone, Tablet und Desktop einschließlich Querformat in Light/Dark ab. Nullbefund, fehlende/partielle/ungültige Felder, Einzelauswahl, erhaltenes Altsignal, unbekannte Gefahr, positives Feld ohne Altsignal und Tastaturwechsel werden tatsächlich bedient. Keine Pagefehler oder horizontalen Seitenüberläufe. Der Panelharness liefert synthetische API-Daten lokal und blockiert externe Basiskartenabrufe; er belegt keine Online-Kachelauslieferung. Die eigenständige Rendererprüfung bleibt davon getrennt.

Die gemeinsame Regression erkannte außerdem die veraltete pauschale Textforderung „Flächen aus dem vollständigen Wahrscheinlichkeitsfeld“. Der bestehende Feldkonturtest führt jetzt den tatsächlichen JSX-Statusausdruck für vollständige, partielle und fehlende Evidenz mit und ohne positive Signale aus. Alle bisherigen Geometrie-, Schwellen-, Worker- und Baselineprüfungen bleiben erhalten; ein unzutreffender Vollständigkeitsanspruch bei Teilabdeckung ist ausdrücklich ausgeschlossen.

OpenRouter MID lieferte eine vollständige öffentliche synthetische Reviewantwort (`gen-1797110674-2TIkZTEf2Qv7bL3cdh9M`, Meta, `meta/muse-ember-1.1-20261208:free`, `stop`) mit eigenständig zurückgelesenem verifiziertem 0-USD-Beleg. Dessen Forderung, die bestehende Langfrist-Zulassung allein bei abweichender Zellanzahl zu sperren, würde den bisherigen 65%-Vertrag verschärfen und wurde nicht übernommen. Die externe Antwort ist eine geprüfte Teilhilfe, keine vollständige fachliche Freigabe und keine Releaseautorität.

## Bekannte Grenzen und koordinierter Anschluss

Dies ist eine Prüfung der eingegangenen Feldstruktur und der dargestellten Aussage. Sie attestiert nicht die Herkunft oder Vollständigkeit sämtlicher vorgelagerter Wetter-/GRIB-Eingänge. Die folgende Fortsetzung qualifiziert den Umgang mit fehlenden Stützstellen innerhalb des deklarierten Rasters. Eine gesonderte Qualifikation der ursprünglichen Produzenten-/DWD-Abdeckungsmaske bleibt erforderlich; das Paket behauptet dafür keine neue Maskentreue.

Physische iPhone-/iPad-/Android-, Hardware-GPU-, WebKit-, WidgetKit-, VoiceOver- und Dynamic-Type-Abnahmen bleiben offen. Einzelne lokale Testlaufzeiten oder Software-WebGL-Erfolge sind keine Produkt-Performance-P50/P95. Keine Budgetanhebung, neue Abhängigkeit, Versionsreservierung, Queue-/Claim-/Ready-Aktion oder zusätzlicher Publisher.

Der endgültige Head/Tree, die tatsächlich promovierte Integrationsbasis, aktuelle CI-Runs/Attempts und die verifizierten Handoffs werden im vorhandenen Owner-Kommentar zu #1173 und im Leit-Handoff zu #422 festgehalten. Nach jeder weiteren Promotion müssen die exakten Ausgangsidentitäten erneut geprüft werden.

## Vorgeschlagener Nutzer-Changelog

Der Extremwetterausblick unterscheidet fehlende Daten, belegte Nullwerte und positive Modellsignale zuverlässiger. Unvollständige Abdeckung wird auch bei vorhandenen Gefahren sichtbar; fehlende Prozentmetadaten erscheinen nicht mehr als 100 %. Die Ersatzdarstellung erhält lokale Wahrscheinlichkeitsschraffuren und kehrt nach Quellenfehlern kontrolliert zur nativen Karte zurück.

## Fortsetzung: unbekannte Stützstellen bis zur finalen Kontur erhalten

Während dieser Fortsetzung wurde der unveränderte Donor `fbb0271a1f831684564ec78d9a045f65d774e757` in den einzigen `.606`-Integrationskandidaten #1179 aufgenommen. Dessen zusätzlicher quellgebundener Loading-/Content-/Loaded-Recoveryfix gehört dem Leit-Work und wird durch diesen Folgeumfang nicht ersetzt. #1179 und der bereits aufgenommene Donor bleiben unverändert; die nachfolgend beschriebenen Änderungen werden als separater SHA-gebundener Delta im bestehenden Karten-/Fachbacklog übergeben. Neue Source-/Produktionsgates und Integration auf die tatsächlich nächste Stable bleiben beim Leit-Work.

Ausgang ist der bereits qualifizierte #1173-Tree `a2a2879e20533f62d5880d5a28722d766c1cbb94` auf Stable `.605`. Der tatsächlich ausgeführte Vorher-Test fand sechs fehlschlagende Gegenfälle bei zwei bestandenen Kontrollen: eine fehlende Innenstütze wurde wie echte Null behandelt, ungültige Werte wurden numerisch repariert, und bloßes Entfernen der Stütze normierte die übrigen Werte in die Lücke. Ein unbekannter Gefahrenschlüssel konnte zusätzlich positive Konturen erzeugen.

Die gemeinsame reine Validierung `extremeOutlookProbability.ts` wird jetzt von Status, Feldauflösung und Canvas genutzt. Vier eigene endliche Zahlen in 0–100 müssen eine nicht zunehmende Folge bilden. Ein ungültiges Feld wird weder geklemmt noch geglättet oder durch Nullen ersetzt. Nur bekannte Gefahrenfamilien tragen zum Gesamtmaximum bei. Gültige positive Legacy-Signale bleiben als vorhandene Stütze nutzbar; eine vollständige neue Feldabdeckung beweisen sie nicht.

Der bilineare Sampler trennt Rasteranwesenheit und Feldgültigkeit. Jede unbekannte Stütze innerhalb des Rasters mit positivem Interpolationsgewicht sperrt das Sample. Er verwendet weder Nullersatz noch eine Normierung ausschließlich der übrigen bekannten Werte. Bei vier gleich gewichteten Ecken `[80,80,80,0]` bleibt der Mittelwert 60; `[80,80,80,missing]` ist unbekannt. Die bisherige äußere Paddingregel, Coverage-Schwelle 0,28, zehnfache Unterteilung und Gefahrenschwellen bleiben erhalten.

Die Gültigkeitsmaske wird einmal pro Konturaufruf berechnet und für alle I-Stufen verwendet; bei einem vollständig gültigen Raster wird sie nicht angelegt. An NoData angrenzende finale Ringe behalten die exakt nachgezeichnete Grenze. Nur diese Ringe verzichten auf die bisherige Chaikin-Glättung, die ansonsten in ein Innenloch oder eine konkave Datenlücke hineinragen könnte. Vollständig bekannte und entfernte Ringe nutzen weiterhin die bestehende Glättung. Eine Flächenbeschriftung außerhalb der eigenen gefüllten Kontur wird auf einen tatsächlich enthaltenen räumlichen Stützpunkt gesetzt. Ein weiterer reproduzierter Gegenfall zeigte eine interpolierte Fläche ohne enthaltenen Grobrasterpunkt. Für diesen Fall liefert ein horizontaler Evenodd-Schnitt einen ausdrücklich geprüften geometrischen Innenpunkt. Diese interpolierte Beschriftungsposition ersetzt weder die Originalquellzelle noch deren Metriken. Kontur-IDs werden dafür nicht neu konstruiert.

Die Gesamtlage erfordert eine zusätzliche Unterscheidung: das Maximum verfügbarer bekannter Gefahren ist bei fehlenden übrigen Gefahren nur eine Untergrenze. Es kann ein positives Signal begründen, aber keinen Gesamtwert unter 60 %. Deshalb benötigt die lokale Gesamt-Schraffur vollständige Felder aller erwarteten Gefahren. Die eindeutige ausgewählte Zeitspanne bestimmt fünf Kurzfrist- bzw. drei Langfristgefahren; unbekannte, widersprüchliche oder mehrdeutige Metadaten erlauben keine Gesamt-Schraffur. Positive Füllungen und vollständig belegte lokale Teilgebiete bleiben sichtbar. Fehlende Hatch-Stützstellen bleiben mit ihren Koordinaten erhalten und werden ebenfalls durch den maskenbewussten Sampler gesperrt.

Zwei weitere unabhängige Gegenfälle wurden vor Abschluss behoben: Bei genau 60 % erzeugte Fließkomma-Divisionsrauschen kleine falsche Schraffurinseln; bei genau 40 % bzw. I4=5 % entstanden falsche Löcher. Inklusive Mindest- und exklusive Höchstschwellen werden nun mit gewichteten Differenzen zur jeweiligen Schwelle verglichen. Kein Epsilon und keine Wertglättung verdecken echte Unterschiede: die jeweils unmittelbar benachbarten darstellbaren Zahlen bleiben auf der richtigen Seite. Außerdem verwendet die Auswahl der zugehörigen Gefahrenart jetzt dieselbe Feld-/Legacy-Auflösung wie die Kontur. Ein Wind-Altsignal I2/80 neben Regenfeldern `[90,1,0,0]` wird dadurch als Windfläche ausgewiesen, statt irrtümlich Regen I2/80 zu benennen.

### Nachweise und Grenzen der Fortsetzung

- Zwölf neue fachliche Unitfälle bestanden nach der Änderung; zusammen mit den vorhandenen Hatch-/Render-Health-Fällen sind es 45/45. Drei gespeicherte SHA256-Golden bestätigen bytegleiche vollständige Referenzfeldkonturen einschließlich Gradient und Schraffur gegen den unveränderten Ausgangsbaum. Dies ist keine pauschale Gleichheit aller Labels, Metadaten oder der bewusst korrigierten exakten Schwellenfälle.
- Ein begrenzter Paarbenchmark identifizierte zusätzliche Arbeit durch die präzisen Schwellenvergleiche. Exakte Knotengrenzen vermeiden jetzt unnötige Vergleiche und sicher leere Intensitätsdurchläufe. 138 vollständige Ausgaben sind gegen die vor dieser Optimierung gesicherte Fassung bytegleich, einschließlich exakter/benachbarter Schwellen, Missing, Legacy und 48 deterministischer Mischraster. Die 45 Units bleiben grün. Im abschließenden lokalen 21×31-Paarbenchmark liegt normale Konturbildung bei vollständigen Feldern etwa 6 % und bei Missing etwa 16 % über dem alten Kernelmedian; Hatch liegt etwa 3 % bzw. 12 % darunter. Sieben Paare mit sichtbarer Hoststreuung belegen kein Produkt-P50/P95; Zeichnen, Netzwerk und Geräte sind nicht Teil dieser Kernmessung. Es wurde kein Budget gelockert.
- Die bestehenden Regressionen laden den tatsächlichen neuen gemeinsamen Modulgraphen über den bereits vorhandenen Bundler. Ein älteres physikalisch widersprüchliches Hatch-Fixture `[p,0,0,I4>0]` wurde zu `[p,I4,I4,I4]` berichtigt; seine Assertions bleiben bestehen. Der Glättungstest verwendet nun ein vollständiges bekanntes Feld statt erfundener Nullnachbarn und prüft auch den gültigen unter-60%-Saum eines 70%-Kerns.
- Der vorhandene Pflichtfall für modellierte Gebiete prüft zusätzlich Known-Hazard-Filterung, nullable Felder, Legacy, lokale Gesamt-Schraffur, Zeitspannen, unbekannte/mehrdeutige Metadaten und die Position der Beschriftung.
- Der neue Browsernachweis wird mit dem tatsächlichen geänderten Konturbuilder und echten React-/MapLibre-/Canvas-Komponenten ausgeführt. Die älteren zwölf Rendererprofile und 108 Panelzustände bleiben historische Nachweise; sie ersetzen diese neue Geometrieabnahme nicht. Finale Sourcehashes, Profilzahlen, Läufe und Grenzen stehen im konsolidierten Owner-/Leit-Handoff.
- OpenRouter MID prüfte ausschließlich ein öffentliches synthetisches Zahlenbeispiel. Die vollständige Antwort `gen-1797113652-Yyzaj5TX1qrROTQqzcQo` von `meta/muse-ember-1.1-20261208:free` / Meta endete mit `stop`; ein verifizierter Beleg weist 0 USD aus. Numerik, Unsicherheitsgrenze, lokale Hatch-Vollständigkeit und Glättungsrisiko wurden unabhängig nachvollzogen; die gespeicherte Teilbewertung ist keine Produktionsfreigabe.

Die unveränderte äußere Paddingregel kann bei einer einzigen gültigen Rasterecke weiterhin eine kleine Kontur ausschließlich außerhalb des Rasters erzeugen. Innerhalb des Rasters bleiben unbekannte Stützen gesperrt. Ein bereits vorgelagert fälschlich als Null geliefertes Feld kann dieser Consumer nicht von einer echten Null unterscheiden. Originalmasken-/GRIB-Herkunft, physische Geräte, WebKit/Hardware-GPU und Produkt-P50/P95 bleiben gesonderte Abnahmen. Keine neue Abhängigkeit, Provideranfrage, Grenzwertänderung, Budgetlockerung oder Releaseaktion gehört zum Anschluss.

Ergänzung für den Nutzer-Changelog: Unbekannte Stellen erzeugen im Extremwetterausblick keine künstlichen niedrigen Wahrscheinlichkeiten mehr. Datenlücken bleiben in Gefahrenflächen und Schraffuren erhalten; die Beschriftung liegt innerhalb der belegten Fläche.
