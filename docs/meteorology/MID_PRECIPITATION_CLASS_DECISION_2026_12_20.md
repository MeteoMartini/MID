# Niederschlagsklassen: historische fachliche und gestalterische Entscheidung

**Durch die anschließende Nutzerkorrektur zum Screenshot abgelöst.** Aktuell gilt die Punkt-/Modellvergleich-Darstellung aus `MID_PRECIPITATION_POINT_AND_DISTRIBUTION_2026_12_20.md` und dem ergänzten Präzisionsvertrag. Die folgende dokumentierte ursprüngliche Klassenentscheidung bleibt historische Evidenz und ist keine aktuelle UI-Anweisung.

20.12.2026 · M2612.3 · Vorbereitung im bestehenden Design-Schwerpunkt.
Verifizierte Basis: promovierte .646 `df1b0e4c316c3c73bccc57324e655dbfe236dc28`, Tree `ce2b6ae38730f10572c2148370bd6f125cb2577e`.
MID-Data: `b802f605d45a1bc8bc43e89c83025b433f999e41`, Tree `fdb4215e1bc0012df96d80bcc4f969a26a9d2332`; keine Änderung ihrer Autorität.

## Vergleich und Entscheidung

| Angebot / Primärquelle | Nachgewiesener Ansatz | Konsequenz für MID |
|---|---|---|
| [Yr: Forecasts and uncertainty](https://hjelp.yr.no/hc/en-us/articles/4402772811026-Weather-forecasts-and-uncertainty) | echte Prognoseintervalle, dunkle erwartete Menge und helleres Unsicherheitsband; Wahrscheinlichkeit separat | eine feste Mengenklasse darf keine solche Spanne vortäuschen |
| [Apple Weather](https://support.apple.com/guide/iphone/check-the-weather-iph1ac0b35f/26/ios/26) | kompakter Stunden-/Tagesausblick, Parameter und weitere Angaben per Antippen | hochwertige gemeinsame Oberfläche; auswählbar ist der Detailgrad |
| [Windy, eigene Produktbeschreibung](https://community.windy.com/topic/3361/description-of-weather-overlays/3) | Mengen für definierte Stunden-/Tagesfenster; Neuschnee und Schneedecke getrennte Produkte | Zeitbezug und Größe ausdrücklich erhalten; deren pauschale Schneeumrechnung wird nicht übernommen |
| [DWD-Warnkriterien](https://www.wettergefahren.de/warnungen/wetterwarnkriterien.html) | zeitabhängige Stark-/Dauerregen- und Schneefallkriterien | Tagessummenklassen weder als Intensität noch als amtliche Warnstufen darstellen |
| [meteoblue, Niederschlag](https://content.meteoblue.com/en/research-education/specifications/weather-variables/precipitation) | eigene Suchindexbeschreibung trennt Wahrscheinlichkeit und Menge ausdrücklich | unterstützende Bestätigung, Vollseite wegen robots.txt nicht abrufbar; kein alleiniger Beleg |

**Gewählt:** bestehende numerische Mengenklassen in der kanonischen blauen Niederschlagsfamilie beibehalten. Kompakt beispielsweise `3–5 mm`, Wahrscheinlichkeit gesondert `70 %`; bei bekanntem Schnee zusätzlich `❄ 5–10 cm`. Kein zusätzliches Ampelsystem, keine Intensitätsadjektive für Akkumulationen und keine große ständig sichtbare Klassentabelle.

Die Grenzen `.1, 1, 3, 5, 10, 20, 30, 50, 75, 100` sind eine **eigene MID-Präsentationsentscheidung**, keine WMO-/DWD-Norm, keine kalibrierte Unsicherheit und kein Prognosegütenachweis. Nichtlineare Abstände komprimieren eine breite Mengenspanne, erhalten kleine Signale und vermeiden wechselnde Dezimalpräzision. Die genaue Grenzwahl ist eine UX-Heuristik, nicht aus Referenzdaten optimiert. Nur die jeweils zutreffende Klasse ist sichtbar.

Die untere Grenze gehört zur Klasse, die obere zur nächsten (`3 ≤ x < 5`). Der kompakte Gedankenstrich bleibt erhalten; die bestehende zugängliche Beschreibung sagt ausdrücklich „3 bis unter 5 mm; keine Unsicherheitsgrenzen“. Die technische Schreibweise `3–<5 mm` wird wegen zusätzlicher Zeichendichte nicht überall eingeführt. Diese Abwägung ist keine empirisch bewiesene Überlegenheit. Eine kontextnahe Erklärung und der Originalmodellwert mit der verbindlichen Anzeigepräzision bleiben erforderlich; ein Hover-Titel allein ersetzt keine bedienbare mobile Detailansicht.

Null, positive Spur unter 0,1 und Missing sind getrennte Fälle. Klassifikation ausschließlich aus ungerundeten Quelldaten, niemals aus einem fertigen Label. Eine offene Oberklasse `≥100` begrenzt weder Quelldaten noch Diagramm; der Originalbetrag muss in Details erhalten bleiben. Gleiche Grenzen in cm und mm bedeuten keine gleiche physikalische Menge. Gesamtwasser umfasst feste Anteile als Wasseräquivalent; es ist bei Schneefall keine zusätzliche reine Regenmenge. Keine Addition oder feste Dichteumrechnung von cm zu mm. Mengen verschiedener Zeitfenster sind keine vergleichbaren Intensitäten.

Echte zugelassene Modellspannen bleiben zusätzlich sichtbar bzw. abrufbar und als unkalibrierte Ensembleverteilung bezeichnet. Fehlende Member-/Lauf-/Ort-/Feld-/Zeitprovenienz wird nicht durch künstliche Spannen mit Vorlaufmultiplikatoren ersetzt. PoP bleibt die Eintrittswahrscheinlichkeit ihres Ereignisses im ausgewiesenen Intervall, keine Regendauer und kein Mengenfaktor. Fachliche Skybar-Intensitätsklassen bleiben von diesen Mengenklassen getrennt.

## Konkreter behobener Funktionsverlust

.645 verwendete in `DailyPrecipitationValue` ohne zugelassene Modellspanne das phasenerhaltende `fallbackLabel`. Seit .646 verdrängt `amountClass.label` dieses Label. Dadurch verschwinden bekannte Neuschneemengen aus den tatsächlichen kompakten Widgetkarten und den verbleibenden SevenDayDesignModes, obwohl deren Daten Schnee enthalten.

Der gemeinsame Renderer erhält jetzt optional die **native numerische** Neuschneemenge, klassifiziert sie eigenständig mit derselben APR-Funktion und zeigt sie in cm an. Die beiden Verbraucher reichen den vorhandenen Wert weiter. Die zugängliche Beschreibung enthält Neuschneeklasse und Modellwert. Fehlendes Gesamtwasser bleibt fehlend, auch wenn Neuschnee bekannt ist. Ein zusammengesetztes historisches Fallback wird dabei nicht doppelt ausgegeben. Ungültiger oder nicht bekannter Schnee wird nicht in eine Nullmessung verwandelt; bekannte Null erzeugt wie bisher keinen zusätzlichen Schnee-Badge. Keine neue Berechnung, Anfrage, Abhängigkeit oder CSS-Schicht.

## Sonstige Nachsicht und Prioritäten

- #1283: appweite Anschlüsse bestehender Klassen bleiben im einzigen laufenden App-Train; nicht parallel ändern/aktivieren.
- #1284: Premium-Wetterausblick als bestehender Vorbereitungsschwerpunkt. In den tatsächlichen Tagesdetails müssen Originalmenge, nachvollziehbare Mengenklassen und qualifizierte Modellspannen erreichbar bleiben. Fehlende native Ensembleprovenienz aus #1147 wird nicht durch das Design erledigt.
- #999: Missing-≠-0-Reiseklimafix und Feld-Coverage sind bereits in Stable vorhanden. Keine erneute Implementierung und kein pauschaler Abschluss; die dokumentierten Provider-/Client-/Zeitbasisbelege bleiben eigenständige Restabnahme.
- Amtliche Warnungen, Beobachtungen, Raten, Schneedecken und numerische Exporte behalten ihre eigenen Pfade. Kein zusätzlicher App-/Daten-Publisher.

## Prüfung und Grenzen

Die Regression ist am unveränderten .646-Renderer deterministisch reproduziert (bekannte 5 cm fehlen), anschließend korrigiert. Direkte Renderer- und tatsächliche Widget-SSR-Fälle prüfen Mischphase, positive Schneespur, Missing-Gesamtwasser, Null sowie ungültige Werte. Vorhandene APR-, Tagesfenster-, Widget- und Designprüfungen bleiben erhalten. SSR ist kein Layout-/Touch-/Exportnachweis. Der normale lokale Chromium-Start scheiterte am untersagten Unix-Socket seines Prozess-Singletons. Der vorhandene gepinnte Chromium Headless Shell 1194 war anschließend nutzbar; der tatsächliche Widget-Renderer wurde in 24 Kombinationen aus 320/390/430/768/1024/1440 CSS px, Light/Dark und 100/200 % Text geprüft. Seitenoverflow und Textgrenzen gegen die echte Tageskarte wurden geprüft. Browseremulation ersetzt keine physische iOS-/Android-/VoiceOver-/WidgetKit-Abnahme. Die vollständigen nativen Source-/Installer-/Consumer-/Produktionsgates des kombinierten Heads bleiben erforderlich.

OpenRouter MID: eng begrenzte öffentliche Fachgegenprüfung, `z-ai/glm-5.3-20260816:free` / Decart, Generation `gen-1797791247-IrBbtI9Rk7lgXXefIA2N`, `finish=stop`, verifizierter Beleg 0 USD. Antwort unabhängig geprüft: Grundtrennung plausibel; Formulierungswahl widersprüchlich, Beispiel einer 0,04-mm-Detailanzeige verletzt den MID-Präzisionsvertrag. Bewertung 0,7975, unter 0,8; **keine unabhängige fachliche Freigabe** daraus. Entscheidung beruht auf den oben geprüften Primärquellen, bestehenden Verträgen und deterministischen Tests.
