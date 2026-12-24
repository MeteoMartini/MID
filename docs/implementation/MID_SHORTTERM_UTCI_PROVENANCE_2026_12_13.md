# Kurzfrist: UTCI-Zulassung und Methodenprovenienz

Stand: 13.12.2026, Europe/Berlin. Fortsetzung des bestehenden Meteorologie-Intakes #1045.

## Aktuelle Integration und historische Donorbasis

Der kombinierte Nachfolger #1181 basiert auf der tatsächlich veröffentlichten
.606 `a00739ef38c4b976a2eab23265c60161b4d2a430`, Tree
`329adafbc393a4126127f1234fb41ba133728b07`. Die folgenden Donoridentitäten
beschreiben die gesicherte Herkunft auf .605. Sie sind kein aktueller Main-/
Stable-Stand und keine Aussage über einen bereits veröffentlichten .607-Stand.

- Historische promovierte Donorbasis: `a5d9d4606a8ee954ce418fd4ba75f737d088ad2e`, Version `0.9.85.605`.
- Direkter Donor-Parent: `0ec6c1f5f2aac2ffad9d643696e107ecf3570802`, Tree `6bd7895cf3ca73a5ddd873d0227ec148a745790d`.
- Bestehender Branch: `chatgpt/v0.9.85.605-meteo115-current-utci-intake`.
- Produktpfade des hier beschriebenen historischen ShortTerm-Donorschritts sind `src/ShortTermForecast.tsx` und `src/ForecastCockpit.tsx`. Der gemeinsame UTCI-Kern bleibt numerisch unverändert. Der kombinierte Nachfolger #1181 enthält zusätzlich die separat dokumentierten Current-, Minute15-Finalizer-, Wetterfragment- und Worker-Änderungen; die Begrenzung dieses Donorschritts beschreibt deshalb nicht den gesamten PR-Umfang.
- Design #1150 berührt ebenfalls `ForecastCockpit.tsx`; sein geprüfter Ausgangs-HEAD ist `8323c47c5124e89b3aeb610c16db4bc44e0d984d`. Alte Donoren #745/#868 dürfen keine vollständigen älteren Dateien darüberkopieren. APR #1148 berührt den mitgenutzten Mengenformatter, nicht diese beiden Produktdateien.
- Die über #1179 veröffentlichte .606 und ihr einziger kombinierter Nachfolger #1181 bleiben maßgeblich. Dieser Donor beansprucht keinen zusätzlichen Release-Train, Queue-Slot oder Publisher und reserviert keine Versionsnummer.

## Problem und tatsächlicher Datenweg

`Hour → buildShortTermForecast → ShortTermForecastPoint → ForecastCockpit` verlor bisher die Methodenkennung. Beide Kurzfrist-Neuberechnungen verwendeten `Number(uvIndex) || 0`. Damit konnte aus fehlender UVI ein berechneter UTCI entstehen. Die Interpolation von `apparent` konnte verschiedene thermische Größen vermischen. Das Wetterprofil vergab zudem UTCI-Klassen auch für Anbieterwerte oder eine ersatzweise Lufttemperatur.

Die Änderung schützt diesen vollständigen Consumer-Pfad. Sie ist kein empirischer Nachweis besserer Wetterprognosen und keine neue Validierung der gemeinsamen UTCI-Formel.

## Fachliche Zulassung

Die vorhandene UTCI-Funktion wird nur mit tatsächlich bekannten numerischen Eingaben aufgerufen. `null`, `undefined`, Booleans, numerische Strings und nichtendliche Werte werden nicht in thermische Zahlen umgewandelt. Geprüft werden sowohl die verwendeten Ausgangswerte vor lokaler Begrenzung als auch der endgültige Zustand.

| Eingabe | Zulassung in diesem Adapter |
| --- | --- |
| Lufttemperatur | Endlicher Wert im UTCI-Anwendungsbereich −50 bis +50 °C am Berechnungszeitpunkt |
| Relative Feuchte, Bewölkung | Tatsächliche Werte von 0 bis 100 %; physikalische Grenzen auch an den verwendeten Interpolationsstützen |
| Wind | Bekannter nichtnegativer 10-m-Wind in kn; abgeleiteter Zustand höchstens 17 m/s, Umrechnung der Grenze mit 1852/3600 |
| UVI | Tatsächlicher endlicher Wert ab 0; keine erfundene obere Grenze und kein Missing-zu-0-Ersatz |
| Tag/Nacht | Bekannter boolescher Zustand; vorhandene gültige Sonnenereignisse dürfen ihn bestimmen |
| Höhe | Tatsächlicher endlicher Wert zwischen −500 und 9000 m; diese Zulassungsgrenze ist MID-Policy |
| Dampfdruck und MRT-Differenz | Bestehende Dampfdruckfunktion höchstens 5 kPa; berechnete MRT minus Lufttemperatur innerhalb −30 bis +70 K |

Bekannter sehr schwacher Wind behält den vorhandenen Referenzboden von 0,5 m/s. Dieser Boden ersetzt keinen unbekannten Wind. Polynom, Dampfdruckformel und Strahlungsproxy bleiben numerisch unverändert. Insbesondere findet hier keine isolierte Hardy-Umstellung statt.

Physikalische Eingangsprüfung und UTCI-Anwendungsbereich werden unterschieden: Windstützen von 34 und 10 kn sind meteorologisch mögliche Werte. Ihr interpolierter Mittelpunkt von 22 kn darf innerhalb des UTCI-Bereichs ausgewertet werden. Eine negative Windstütze darf dagegen durch Mittelung keinen gültigen Eingang erzeugen. Entsprechend werden Feuchte-/Wolkenstützen außerhalb 0–100 % nicht durch Interpolation rehabilitiert. Ein exakt passender gültiger Zeitpunkt braucht seinen ungültigen Nachbarn nicht.

Die Zulassungsentscheidung wird innerhalb des Builders bis zur bestehenden Temperatur-Plausibilisierung mitgeführt. Ein bereits abgelehnter Rohwert darf durch späteres Begrenzen oder eine zweite Temperaturberechnung keinen UTCI zurückerhalten. Kriterien und Umfang der bestehenden Temperatur-Plausibilisierung werden nicht verändert; es wird keine zusätzliche Extremwertglättung eingeführt.

## Zeitbezug und Ersatzwerte

Open-Meteo definiert stündliche UVI als Mittel der vorangehenden Stunde. Die vorhandene MID-Strahlungsnäherung wird deshalb ausdrücklich als stundenbezogener Proxy beschrieben; sie liefert keine unabhängig belegte Viertelstunden-Strahlung.

- Eine exakte gültige UVI-Stütze einschließlich 0 bleibt verwendbar.
- Eine innere Interpolation braucht zwei bekannte unmittelbare Stützen, höchstens eine Stunde Abstand und dieselbe nichtleere UV-Quelle. Seit 24.12.2026 zählt dafür `uvSourceId` (ersatzweise `weatherSourceId`): Die Modellfusion tauscht Wetterfelder und `weatherSourceId`, nie aber den UV-Index. Vorher fehlte der UTCI bei jedem Modellwechsel innerhalb der betroffenen Stunde.
- Einseitige Lückenfüllung, Extrapolation, doppelte Stützzeitpunkte und Quellenwechsel liefern in diesem Pfad keinen UVI-Ersatz.
- Die Stunde als maximale Stützweite ist eine konservative MID-Zulassungsregel, keine behauptete WMO-Schwelle.
- Gleicher `weatherSourceId` beweist weder denselben Modelllauf noch vollständige feldbezogene Provenienz. Eine vollständige Intervall-/Strahlungs- und Laufidentität bleibt Folgearbeit.

`apparentKind='utci'` wird nur gemeinsam mit einer erfolgreichen Neuberechnung gesetzt. Ein alter UTCI ist kein Fallback nach gescheiterter Ableitung. Verschiedene Apparent-Metriken werden nicht miteinander interpoliert.

Ein endlicher Anbieter- oder Legacywert bleibt nur aus einem exakt zeitpassenden eingehenden `Hour` erhalten, wenn seine thermischen Felder innerhalb dieses Consumers unverändert bleiben. Die Kennung bleibt erhalten; unbekannte Herkunft wird nicht zu Anbieterprovenienz aufgewertet. Das ist ein Nachweis relativ zum eingehenden `Hour`, kein neuer Nachweis der ursprünglichen Providerlinie. Die promovierte zentrale Hyperlocal-/Fusion-Korrektur einschließlich ihrer Apparent-Verschiebung bleibt unangetastet.

Nach einer zusätzlichen Kurzfrist-Temperaturänderung gibt es bei gescheiterter UTCI-Ableitung keinen Ersatz aus Lufttemperatur plus altem Apparent-Abstand.

## Fachliche Reviewkorrektur vom 13.12.2026

Die ursprüngliche Quarter-Auswahl ersetzte auch ausdrücklich vorhandene ungültige
Felder durch Stundenwerte. Der tatsächliche Builder erhält jetzt solche Werte als
Missing in Anzeige und UTCI-Zulassung; nur eine wirklich abwesende optionale
Eigenschaft nutzt den Stundenwert. Der Minute15-Finalizer fügt bei Änderungen
anderer Parameter keine künstlichen `cloud`-/`lowCloud`-Eigenschaften hinzu.
Gesamt-, tiefe, mittlere und hohe Bewölkung folgen derselben auf gültige
unmittelbare Stützen begrenzten Interpolation. Bekannte genaue Stützzeitpunkte
und echte Null bleiben erhalten; ein unabhängig bekannter Böenwert bleibt bei
fehlendem Wind verfügbar. Die Pflichtprüfung enthält die sieben ursprünglichen
SSR-Fälle und 159 zusätzliche reale Builder-/Mapper-/Finalizer-Fälle. Die
native Qualifikation des konsolidierten Heads bleibt ein eigener Nachweis.
Das bereits bestehende numerische Cloud-Clamping im vorgelagerten Finalizer
(z. B. -1 → 0 oder 101 → 100) wird hier nicht verändert; die neue
Abwesenheitsprüfung belegt keine vollständige Rohwertzulassung dieser
vorgelagerten Kette. Diese Grenze bleibt im gemeinsamen #1045-Scope.

## Abschließender Anschluss an Profil und Stundenhinweis

Eine vollständig fehlende Böenreihe bleibt nun auch bei der Stundenaggregation
des Kurzfristprofils Missing. Der bestehende strenge Windwertvalidator erhält
bekannte Nullwerte und gültige Böenspitzen unverändert. Im tatsächlichen
Stunden-Tooltip werden unbekannte oder ungültige Wolkenwerte als fehlend
angezeigt; Oktaszahl und Wolkentext benötigen einen echten endlichen Wert von
0 bis 100 %. UVI und Sonnenscheindauer bleiben davon unabhängig sichtbar.
Der gleiche vorhandene Pflichtverifier ergänzt 20 echte Consumerfälle zu
den vorherigen 166 Fällen: insgesamt 186, mit erhaltenen sieben ursprünglichen
SSR-Fällen und zusätzlichen Invalid-Gust-Unterproben. Das originale Tooltip-JSX
wird aus der tatsächlichen Forecast-Funktion extrahiert und mit den
Produktionsformattern gerendert; es wird kein Ersatzrenderer geprüft.
Dieser Anschluss verändert weder den Provider-Stundenmapper noch den
gemeinsamen Windvalidator oder die oben dokumentierten vorgelagerten Grenzen.

## Darstellung und Konsistenz

Die gemeinsame Anzeige unterscheidet berechneten UTCI, endlichen Fallback und fehlenden Wert. Nur ein endlicher Wert mit UTCI-Kennung erhält eine UTCI-Belastungsklasse. Fallbacks heißen „Gefühlt“, tragen ihre Methodenbeschreibung und bleiben ohne UTCI-Klassifikation. Missing wird als Gedankenstrich mit „nicht bewertet / UTCI nicht verfügbar“ angezeigt; es erzeugt keine thermische Entwarnung.

Die getrennte MID-Schwüleheuristik bleibt unverändert. Ihre vorhandene Lufttemperatur-Ersatzregel ist keine UTCI-Klassifikation und wird in der Hilfe als eigene Heuristik beschrieben.

Die thermische Diagrammskala berücksichtigt nur endliche Werte. Kurven werden an Datenlücken und die Apparent-Kurve zusätzlich an Methodenwechseln getrennt. Fehlende Temperatur-/Windwerte erzeugen keine ungültigen SVG-Pfade; Temperaturmarkierungen und -extrema brauchen endliche Werte. Kurzfristtexte verwenden die vorhandenen Wetterformatter für Missing Data. Detailwerte, Legende, ausgewählter Zeitpunkt und Zusammenfassung tragen dieselbe Methodenkennzeichnung.

Kurzfristpunkte werden aus den eingehenden Daten in diesen beiden Verbrauchern erzeugt; es wird kein neuer persistenter Cache eingeführt. Benutzer- und Ortsdaten werden nicht zurückgesetzt.

## Regressions- und Integrationsnachweise

Die Ergebnisse und exakten Kandidaten-/Kombinationstrees werden im #1045-Handoff dokumentiert. Reproduzierbare Prüfungen:

- `tests/unit/shortterm-utci-provenance.test.ts`: öffentliche Builder-, Plausibilisierungs-, Profil- und Anzeige-APIs; Null/Missing/Typen, Domains, zeitliche Stützen, Methodenwechsel und der zweite Berechnungspass.
- `scripts/verify-shortterm-utci-provenance.mjs`: tatsächliche ForecastCockpit-Komponente mit ihren Produktionsabhängigkeiten im SSR, ohne thermische oder Renderer-Stubs. Prüft unter anderem Provider-Null, unbekannte Herkunft, Missing, gemischte Kurven, fehlenden Wind und fehlende Lufttemperatur.
- `scripts/verify-shortterm-utci-browser.mjs`: tatsächliche Komponenten und CSS in 24 Kombinationen aus sechs Bildschirmgrößen, Light/Dark und Next/Classic; kontrollierte Daten, Methodenwechsel, Missing, Texte und verdoppelte CSS-Schrift. Dies ist Browser-Komponenten-QA, keine physische Geräte-, WidgetKit- oder VoiceOver-Abnahme.
- Die bestehenden Thermik-/Schwüle-/Radar-/Auswahllinien-Gates bleiben erhalten. Ihre früher unbedingten UTCI-Textannahmen werden durch methodenabhängige Wiring-Prüfungen ergänzt beziehungsweise ersetzt; die neue verhaltensbasierte Rendererprüfung wird vom bestehenden registrierten Pflichtwrapper vollständig ausgeführt.
- App-/Node-TypeScript, forecast-/hyperlocal-/precipitationbezogene Regressionen, Versionierung, Aggregatidentität und Draft-Regressionsplanung bleiben eigenständige Prüfungen.

Der geschützte Publisher verlangt die fünf promovierten Planermodule
bytegleich. Deshalb bleiben `scripts/regression-shards.mjs`, die beiden
1102er-Baseline-Inventare und alle ursprünglichen Zuordnungen unverändert.
Neue vollständige Programme werden über passende vorhandene Pflichtwrapper
aufgerufen: Current-Caller in Core 1, Current-Query in Core 3, Kurzfrist-SSR
über `test-cockpit-shortterm-insight-09171.mjs` in Core 4 und die vollständige
24/168-Browsermatrix über `test-forecast-display-persistence-0985166.mjs` im
bestehenden Browser-State-Shard. Statische Imports erhalten die gesamte
Prüflogik; Fehler propagieren. Der Browser-Artefaktwrapper
`verify-shortterm-utci-browser-artifacts.mjs` verlangt alle sieben Originaldateien.
Die ursprünglichen Wrapperprüfungen, Heavy-Zuordnungen, Swaps und Budgets bleiben
erhalten. Source und beide A/B-Arme sichern sechs PNGs und `results.json`.
Tatsächliche Laufzeit, vollständige Fälle und Uploads sind nativ zu belegen;
lokale Vorprüfung ist keine Browser- oder P95-Evidenz.

Der Browserbericht enthält jetzt den tatsächlich ausgecheckten Git-Head, den
PR-Quellhead beziehungsweise Dispatch-Head und die native Ereignis-SHA. Direkter
Draft-Checkout und synthetischer Merge bleiben unterscheidbar; beim Merge werden
die beiden ursprünglichen Git-Eltern mit dem Ereignis abgeglichen. Die Identität
wird vor und nach dem Browserlauf sowie unabhängig beim Lesen des Berichts
geprüft. Der Import des gemeinsamen Lesers startet weder Browser noch Server.
Sieben gültige Git-/Ereigniskontexte einschließlich beider bestehender Zeitpläne,
21 ungültige Kontexte und elf ungültige Berichte sind lokal geprüft. Erwartete
Assertion-, Datei- und Syntaxfehler werden konkret zugeordnet; ein fremder
Git- oder Einrichtungsfehler erfüllt keine dieser Negativprüfungen. Die native
Ereignisdatei wird über denselben nur lesend geöffneten Handle vor und nach
einem auf höchstens 4 MiB plus ein Prüfbyte begrenzten Lesevorgang geprüft.
Sieben gezielte Datei-I/O-Fälle decken Teilreads, Größenlimit, Wachstum und
Fehlerpfade einschließlich geschlossenem Handle ab. Diese diagnostischen Felder erteilen keine Signatur-,
Reuse- oder Releasefreigabe; native Originale und unabhängige Consumer bleiben Pflicht.

Für die bestehenden täglichen und wöchentlichen Prüfungen ist der native
`schedule`-Ereignistyp an Main-Ref, nichtleeren begrenzten Cronstring und
unverändert identische Checkout-/Ereignis-SHA gebunden. Der Crontext wird nur
als Metadatum gelesen. Bereits bestehende Grenzen bei Main-/Stable-Drift oder
verzögerten Ereignissen werden nicht aufgehoben. Dies ist keine tatsächlich
ausgeführte native Zeitplanabnahme.

## Übernahme mit den parallelen Donoren

Die Kombination mit Design #1150 auf `8323c47c5124e89b3aeb610c16db4bc44e0d984d` erfordert zwei ausdrückliche Auflösungen in `ForecastCockpit.tsx`. Im Canvas bleiben der erweiterte Tastaturhinweis, `aria-keyshortcuts="ArrowLeft ArrowRight Home End"` und `onKeyDown={handleProfileKeyDown}` aus Design erhalten; das SVG verwendet weiterhin das methodenabhängige `profileApparentLabel`. Im Stunden-Hitlayer bleibt `data-mid-profile-hour={item.point.id}` aus Design erhalten; der Temperaturtitel verwendet weiterhin den gemeinsamen Missing-Data-Formatter. Andere automatisch kombinierte Inhalte werden nicht durch vollständige ältere Dateien ersetzt. Der exakte kombinierte Tree und seine beiden Eingangsidentitäten gehören zum externen #1045-Handoff.

Die getrennte APR-Übernahme #1148 auf `50dd20078c2f69535d2f4219bb491c9109455186` verwendet den verifizierten ursprünglichen 39-Pfad-Delta. Der Modell-/Extrema-Test hat eine gemeinsame Datei, aber getrennte, sauber anwendbare Änderungen. Eine erfolgreiche Meteo/Design- und Meteo/APR-Paarprüfung ist keine Abnahme ihrer Dreierkombination.

Bei der Browserprüfung wurde ein bereits bestehender Design-Befund eingegrenzt: Unter coarse-pointer verbreitert die globale 44-px-Mindestbreite die unsichtbaren Stundenbuttons über ihre tatsächlichen Zeitspalten hinaus. Der Mittelpunkt des aufgeweiteten Buttons kann deshalb auf einen späteren Button treffen. Das Verhalten und die maßgeblichen CSS-Regeln sind in Stable und im geprüften Design-Donor vorhanden. Die meteorologische Browserprüfung tippt auf die frisch gemessene Mitte der tatsächlich gezeichneten ersten Zeitspalte und verlangt den richtigen Button sowie exakt die ausgewählte Stunde. Sie behauptet damit keine bestandene allgemeine Touch-/Accessibility-Geometrieprüfung. Der gesonderte Befund ist zur Bearbeitung an Design #1150 übergeben; hier werden keine konkurrierenden CSS-Änderungen eingeführt.

Quelländerung, lokale Prüfungen, kombinierte Design-Vorqualifikation und native Releasefreigabe sind unterschiedliche Nachweise. Vor Übernahme bleiben die tatsächliche Stable-Neuqualifikation, Source-Gate, Bot-Merge, Consumer-/Signatur-/Worker-/Pages-/Datengates und Promotion durch die bestehende Leitkette erforderlich.

## Wissenschaftliche Referenzen und offene Grenzen

Primärquellen erneut durch die Leit-Integration am 13.12.2026 geprüft; konkrete Abschnitte, sichtbare Quellenstände und begrenzte Schlussfolgerungen stehen im [Quellenabgleich](MID_UTCI_SOURCE_RECHECK_2026_12_13.md):

1. [Open-Meteo Forecast API](https://open-meteo.com/en/docs): unterschiedliche Definitionen und Zeitbezüge von Apparent Temperature, Momentanwerten und stündlichem UVI.
2. [ECMWF/Copernicus UTCI User Guide](https://confluence.ecmwf.int/spaces/CKB/pages/340759409/UTCI%2B-%2BUser%2BGuide): UTCI-Eingänge, Anwendungsbereich und Behandlung ungültiger Ergebnisse als Missing; Stand der Quelle 04.12.2026.
3. [ECMWF heat/cold indices](https://confluence.ecmwf.int/spaces/FCST/pages/462912535/New%2Bparameters%2Bheat%2Band%2Bcold%2Bindices%2Bmean%2Bradiant%2Btemperature%2Band%2Bglobe%2Btemperature): Apparent Temperature und UTCI sind unterschiedliche Größen; die UTCI-Klassen sind keine universelle Skala für beliebige Anbieter-Gefühlstemperaturen.

Offen bleiben insbesondere die schon upstream zu Zahlen umgewandelten Missing-Werte im kanonischen Stundenmapping, vollständige Modelllauf-/Feld-/Intervallprovenienz, die gemeinsame Kern-/Mountain-/Fusion-Migration und empirische Fehlermaße gegen unabhängige Beobachtungen. Die bestehenden Tetens-/Strahlungsnäherungen werden durch diesen Consumer-Fix nicht zusätzlich wissenschaftlich qualifiziert.

OpenRouter MID wurde für einen öffentlichen Gegenreview auf einer live geprüften kostenlosen Route eingesetzt. Auftrag `mid-meteo115-shortterm-provenance-20261213-01` endete beim Anbieter mit HTTP 429 und `OUTCOME_UNKNOWN`; gespeicherter Readback bestätigte dies. Kein Reviewtext und kein verifizierter Kostenbeleg wurden erhalten; keine Inferenz wiederholt. Die fehlgeschlagene Modellanfrage ist kein externer Reviewnachweis. Die separat dokumentierten lokalen Inhaltsprüfungen und Gegenfälle sowie der verlinkte erneute Primärquellenabgleich sind davon getrennte Nachweise; sie ersetzen keine native Browser-/Releaseabnahme.

## Nutzerhinweis für den nächsten Sammelrelease

Die Kurzfristansicht kennzeichnet berechneten UTCI und andere gefühlte Temperaturen getrennt. In der UTCI-Ableitung dieses Consumers bleiben fehlende Eingaben fehlend. Bereits upstream entstandene Ersatzwerte werden dadurch nicht rückwirkend erkannt. Diagramme trennen Datenlücken und Methodenwechsel; gültige Werte bleiben erhalten. Dieser Nutzerhinweis gilt erst nach vollständiger nativer Abnahme und Veröffentlichung des Sammelreleases.


## Nachträglicher Review: Böenlücken und Browserprüfung

Die zusätzliche Gegenprobe im bestehenden Skybar-Vertrag zeigte vor dem Fix:
Ein eigenes `gust:null` in einem Viertelstundenwert fiel noch auf die bekannte
Stundenböe zurück. Die vorhandene strenge Quarter-Feldzulassung gilt deshalb
auch für Böen. Ein ausdrücklich ungültiger Wert bleibt Missing; nur eine
tatsächlich abwesende optionale Böeneigenschaft nutzt den Stundenwert. Bekannter
Mittelwind bleibt bei fehlender Böe erhalten. Echte Nullwerte werden nicht mit
Missing verwechselt. Die vorhandene Punktnormalisierung bei zwei bekannten
Wind-/Böenwerten und die übrige thermische Berechnung bleiben unverändert.

Die Pflichtgegenprobe unterscheidet ausdrücklich fehlende, ungültige und
abwesende Böen. Der gültige Stundenfallback 19 ist vom Viertelstundenwert 7
und Windfallback 10 verschieden. Zusätzlich bleiben die bisherigen Wolken-,
Temperatur-, Wind-, Druck- und Rendererprüfungen erhalten. Es wird kein neuer
Testname registriert und kein geschützter Planer oder Budgetwert geändert.

Die Browserprüfung erfasst zusätzlich Fehler aus der Konsole und schließt ihre
Ressourcen auch bei Startfehlern. Sämtliche 24 Profile, 168 Zustände, sieben
Originalausgaben sowie die bereits qualifizierten Berichts-/Dateigrenzen bleiben
Pflicht. Die vollständige native Source-/A-B-/Produktionsabnahme muss den
tatsächlichen neuen Quellhead prüfen; historische Pässe werden nicht übertragen.

## Zweiter Vollreview: Temperatureinheit und Browserumgebung

Die Temperaturzeile der tatsächlichen Kurzfrist-Matrix hing das Gradzeichen
auch an den gemeinsamen Missing-Wert an. Die Einheit wird dort nur bei einem
endlichen Temperaturwert ausgegeben. Fehlende Werte erscheinen als `–`;
bekannte Nullwerte, negative Temperaturen und die vorhandene Rundung behalten
ihre Einheit. Die zugrunde liegenden Daten und Berechnungen werden nicht
verändert.

Der bestehende SSR-Pflichtverifier rendert zusätzlich die echte
`ShortTermForecast`-Komponente mit ihren Produktionsabhängigkeiten. Sieben
zusätzliche Fälle prüfen fehlende und bekannte Temperaturen sowie eine
ausdrücklich fehlende Viertelstunde neben weiterhin bekannten Stundenwerten.
Die ursprünglichen 186 Fälle blieben erhalten; nach diesem Zwischenschritt
betrug der Umfang 193 Fälle. Der aktuelle Gesamtstand nach der nachfolgenden
Intervallkorrektur ist unten mit 199 benannten Fällen ausgewiesen.
Die originale Rotprobe zeigte 30 Werte `–°` statt `–`. Der Browserfall
`missing-air` verlangt zusätzlich in jedem Profil eine nichtleere vollständige
Temperaturzeile mit exakt `–`.

Die Browserprüfung bindet ihre Vite-Wurzel ausdrücklich an den eigenen
Repositorypfad. Die Playwright-Auflösung übernimmt die vorhandene begrenzte
CLI-/Versionskonvention des Browser-Bootstraps; sie behauptet keine im Lockfile
fehlende Playwright-Abhängigkeit. Die Ressourcenprüfung entscheidet anhand
der tatsächlich geparsten Origin und erfasst jeden abgewiesenen fremden
Ressourcentyp. Die gezielten Gegenproben ergänzen den bestehenden Pflichtanker;
alle bisherigen Prüfungen, 24 Profile, 168 Zustände, sieben Originalausgaben,
Registry, Planermodule und Budgets bleiben erhalten. Lokale Gegenproben sind
keine native Browser- oder Produktionsabnahme.

## Vollreview am Draft: thermische Grenzen innerhalb einer Stunde

Der vollständige Review am Draft zeigte einen noch offenen Übergang zwischen
Builder und Profilrenderer: Die stündliche Zusammenfassung übernahm nur den
ersten Gefühlstemperaturwert und seine Methodenkennung. Spätere bekannte
Werte, Methodenwechsel und explizite Missing-Marker derselben Stunde konnten
deshalb vor der korrekten Kurvensegmentierung verloren gehen.

Für Gefühlstemperaturkurve und thermisches Band werden die bereits
vorhandenen finalisierten Kurzfristpunkte mit ihren eigenen Werten,
Methodenkennungen und tatsächlichen Intervallgrenzen verwendet. Die gemeinsame
Temperaturskala und die Methodenlegende berücksichtigen dieselbe dargestellte
Reihe. Fehlende Punkte bleiben für die Segmentierung erhalten; bekannte Werte
werden weder verworfen noch zwischen unterschiedlichen Methoden gemittelt.
Die Bänder verwenden tatsächliche Start- und Endepochen statt angenommener
Stundendauern oder Mittelpunkte zwischen Nachbarwerten. Auch das verkürzte
Übergangsintervall zwischen Viertelstunden- und Stundenraster bleibt dadurch
zeitlich korrekt begrenzt.

Diese feinere Darstellung verwendet vorhandene MID-Kurzfristpunkte. Sie
behauptet weder zusätzliche native Viertelstunden eines Providers noch eine
höhere physikalische Prognosegenauigkeit. Stündliche Niederschlagsmengen,
Wahrscheinlichkeiten, Wind, Gefahren, Lufttemperatur, Taupunkt und Luftdruck
behalten ihre bisherige Aggregation. Die stündlichen Einzeldaten bleiben
Punktwerte an ihrem angezeigten Zeitpunkt; ihre Methode ist keine Behauptung
einer homogenen gesamten Stunde. Kernel, UTCI-Domänen, Schwellen und
Strahlungsnäherung bleiben unverändert.

Der aktuelle SSR-Verifier enthält **199 benannte Prüffälle**: die bisherigen
193 einschließlich der Böenprüfungen und sieben Temperaturanzeigefälle sowie
sechs zusätzliche Intervallfälle. Die Zahl zählt erfolgreiche `check`-Aufrufe;
Assertions und weitere Unterproben innerhalb eines solchen Falls werden nicht
noch einmal hinzugezählt.

Die ergänzte Prüfung verwendet die tatsächliche Builder- und Renderer-Kette
mit expliziten Viertelstunden: UTCI mit innerer Datenlücke, echter
Provider-Nullwert mit späterem UTCI sowie fehlender erster Wert mit späteren
bekannten Werten. Hinzu kommen homogene Stunden mit erhaltener
Niederschlagsbilanz, eine vollständig fehlende Reihe und tatsächliche
Intervallgrenzen. Nullwerte und bisherige stündliche Niederschlagsbilanzen
bleiben Positivkontrollen. Tatsächliche Ausführungen, Rot- und Grünproben sowie
der genaue Quellhead werden außerhalb dieser Notiz nachgewiesen. Alle
vorhandenen Prüfungen und geschützten Releasegrenzen
bleiben erhalten. Lokale SSR- und Harnessprüfungen ersetzen keine native
Browser- oder Produktionsabnahme.

Die begrenzte Fachvertragspräzisierung steht in
`MID_24H_PROFILE_STORY_AXIS_CONTRACT.md`. Sie ersetzt ausdrücklich nur die
bisherige Stundenverdichtung von Gefühlstemperatur und thermischem Band;
Stundenraster, Auswahl und kanonische Lufttemperatur-Extrema bleiben
verbindlich. Der vorhandene Extrema-Pflichttest schützt beide Quellen getrennt.
