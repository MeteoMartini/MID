# Adaptive MID-Gewichtung: Ablaufprüfung und Gruppenbudgetkorrektur

Prüftag: 28.12.2026 UTC. Fachowner: MID-Meteorologie, bestehende erste Vorbereitung #1488 / wissenschaftlicher Scope #509. Kein Target, keine Queue, kein Ready, kein Merge oder Publisher durch die Spezialrolle.

## Verifizierte Basis und Abgrenzung

Main und mid-stable: Version2026.12.28.1, Commit `8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385`, Tree `08b0c8d4985355befe5d7f8e0d7afbf3bc98f2bc`. Die Ref-Promotion allein ist hier kein abgeschlossener Releasebeleg: Installer52237425263/1 FAILURE, Finalizer161544222258 las unmittelbar nach gemeldetem Fast-forward noch den alten Ref. Self-heal52239134592/1 klassifiziert ausschließlich foreign-or-stale-installer, ohne Retry. Tag/Katalog v2026.12.28.1 fehlen zum Prüfzeitpunkt. Vorheriger vollständiger Katalog500175806 bindet2026.12.27.8 an `ee4f96f7bc670527192136fffd8174615533ed6d` / `bc634d7488708ad2e9c05ad7cc574b565948c5c4`. Originalbefund direkt an LC/#1511 und #1488 übergeben. Keine Nachfolgefreigabe daraus.

MID-Data Main-Ref unverändert `511508ab45f71b8f2a400ff753170bdb38a05808`, Tree `94858e46260ae173925f06979b9f386aee8acef8`. Dies ist keine neue Datenautoritäts-/Freshnessqualifikation.

AGENTS.md, Baseline, Source of Truth, package.json, Vertragsindex, Forecast-Konsistenzvertrag, GitHub-Vertrag, Train-Vorgaben, offene PRs, aktuelle Claims und einschlägige Rulesets wurden geprüft. Der geänderte Lernpfad hat am aktuellen Stable exakt Blob `623dc510444ceefec21616c8e4d704b7190a56c5`; er ist bytegleich zur bisherigen .7-Basis. Vorheriger Fachhead `3f3c100dffc816305450d2d029c8de6fccd200a1` / `c436156b67cd60733fe199f695403c1859de5f46` bleibt verlustfrei erhalten. Historische .7-Qualifikation wird nicht auf einen neuen kombinierten Head übertragen.

## Tatsächliche Abfolge

| Stufe | Tatsächliche Funktion und Zweck | Ergebnis dieser Prüfung |
|---|---|---|
| Modellzulassung/Ensemble | Modellgebiet, Lauf-/Horizontabdeckung, Variantenwahl je Familie; Member- und Gruppenbudget; parameterabhängige Auflösungs-/Frischeheuristik | Aktuelle weather.ts nachvollzogen. Heuristische Faktoren sind keine empirisch optimalen Gewichte. Native Member-PoP bleibt von Mean/Spread-Schätzung getrennt. |
| Worker-Tageskonsens | `fusionWeightFactors`, `independentFusionRows`, `safeFusionValue`; höchstens ein Informationsbudget je Unabhängigkeitsgruppe | Quellenpfad nachvollzogen; begrenzte T-/Windanpassung. Kein neuer empirischer Skillbeleg. |
| MOSMIX-Tageskorrektur | DWD-Postprocessing wirkt nach dem Modellkonsens auf Tmin/Tmax/Wind/Böen | Kumulative Wirkung mit Stundenkorrektur tatsächlich reproduziert, siehe unten. |
| Stundenfusion | Tageskorrektur kontinuierlich zwischen lokalen Tagesmitten; anschließend begrenzte stündliche MOSMIX-Korrektur; Wetterbündel gemeinsam | Temperatur-/Feuchtewiderspruch an aktueller Funktion bestätigt. Produktwrite bleibt wegen LC-Claim an forecastFusion.ts HOLD. |
| Lokaler Wetterzwilling | Unabhängige vollständige Messreferenzen, archivierte Vorhersagen, eindeutige Tage, chronologischer Filter, Bias/Kalibrierung, parameterspezifische Gewichte | Gruppenobergrenze konnte durch verwandte Varianten umgangen werden; in diesem Paket korrigiert und funktional geprüft. T/Td-Widerspruch auch im echten Twin-Stundenpfad isoliert bestätigt, noch offen. |
| Finalisierung und Anzeige | `finalizeForecastHours` → `applyHyperlocalForecastHours`; Minutenwerte und Tagesköpfe aus kanonischen Stunden | App-Aufrufreihenfolge nachvollzogen. Kein zweiter Radar-Nowcast im Twin. Vollständige Browser-/Geräte-/Liveabnahme des neuen Heads noch separat nötig. |

Diese Ablaufprüfung kombiniert Quellprüfung und ausdrücklich bezeichnete Funktionsproben. Sie ist kein lückenloser Live-Nachweis aller Orte, Modelle, Wetterregimes und App-Plattformen.

## Behobener Budgetfehler

Vorher wurde ein gemeinsames Gruppenbudget zuerst auf IFS/AIFS bzw. verwandte Varianten aufgeteilt. Die anschließende Obergrenze griff auf jede einzelne Variante. Eine zusätzliche identische Variante konnte daher die Gruppengrenze umgehen.

Kontrollierte zwölf Zieltage, drei Gruppen, identische Prognosen und Fehler, tatsächliche `statsFor`-, Identitäts-, `regularizedWeights`- und `weightedPrediction`-Funktionen:

| Gewicht | Einzelvariante vorher | Zwei identische Varianten vorher | Nach Korrektur, beide Fälle |
|---|---:|---:|---:|
| Gesamtbudget der ECMWF-Gruppe |56%|77.4891%|56%|
| Temperatur |56%|91.7431%|56%|
| Niederschlag |56%|79.5455%|56%|
| Wahrscheinlichkeit |56%|84.2105%|56%|
| Böen |56%|89.2857%|56%|
| Sonnenschein |56%|75.6757%|56%|

Die reine Variantenanzahl änderte außerdem die tatsächlich berechneten Temperaturen/Böen. Nun bleiben diese Werte bei identischen Varianten gleich. Das ist eine Integritätsanforderung, kein Beweis, dass56% das meteorologisch optimale Gewicht sind. In der synthetischen Probe sind die zusätzlichen Varianten fehlerfrei; eine Begrenzung kann dann höhere Fehler als ein unbeschränkter Sieger erzeugen. Das wird ausdrücklich nicht als Skillgewinn ausgegeben.

Korrektur: Das bestehende inverse Fehlerbudget und die bestehende adaptive Staffel bleiben erhalten. Die Obergrenze wird einmal auf das gemeinsame positive Informationsbudget angewandt, bevor dieses proportional auf Varianten verteilt wird. Der redundante iterative modellweise Kappungspfad wurde entfernt. Nichtendliche Budgetevidenz erhält keinen Anteil; es entstehen daraus keine Wetter-Nullwerte. Bei nur zwei positiven unabhängigen Gruppen ist eine beidseitige Grenze unter50% unmöglich; tatsächliche Grenze und Diagnose werden deshalb auf100/Gruppenzahl begrenzt. Keine neue Modellquelle, Anfrage, Abhängigkeit, trainierte Konstante oder Freigabeschwelle.

Der bestehende Modell-Skill-Regressionsprüfer führt nun die echte lokale Bewertungs- und Vorhersagekette aus: Gesamt-/alle fünf Parameterbudgets, Wirkung auf Prognosewerte, Zweigruppenfall, vier statt fünf Lerntage, zeitlich später angehängte Fälle, ausgeschlossene abgeleitete Kontrollprodukte sowie40 Grenzfälle für Gruppenzahlen, Grenzwerte und Reihenfolgen. Original-RED und lokales GREEN gesichert. Lokale Ausführung verwendet Node24-Type-Stripping anstelle der im regulären Projekt installierten TypeScript-Strada-Transpilierung; keine Bewertungs-/Vorhersagefunktion wird gemockt. Reguläre vollständige Projekt-CI ist separat auszuweisen; ein lokaler Komponententest ersetzt sie nicht.

Der unabhängige Abschlussreview fand einen wichtigen Folgefehler der ersten Fassung: Bei zwei Gruppen und fünf Tagen konnte ein50/50-Gruppenbudget nach Aufteilung in25/25/50 den Wetterbündel-Sieger von der fehlerfreien ECMWF-Variante zur schlechteren GFS-Probe wechseln lassen (0→4mm,0→80%,3600→18000s Sonnenschein). Dieser tatsächliche Prognosefall wurde eigenständig RED reproduziert und im einzelnen Fixpass GREEN nachgewiesen. Die bereits vorhandene inverse Parameter-Fehlergüte wird nun vor Budgetaufteilung als optionales `weatherSkill` erhalten und für die Auswahl genau eines vollständigen Wetterbündels verwendet. Ein gedeckelter Informationsanteil ist kein Gütemaß; eine zusätzliche identische Variante darf den Gewinner nicht nur durch Aufteilung verändern. Bestehende explizite Gewichte ohne dieses optionale Feld behalten den bisherigen Auswahlfallback. Kein neues Lernmodell, keine nachträgliche Abstimmung von Koeffizienten auf Beobachtungen. Der erweiterte Regressionstest prüft nun auch diesen Zweigruppen-Prognosefall. Keine weiteren Critical-/Important- oder Minor-Befunde im unabhängigen Delta-Review; Voll-CI, Browser, Geräte, Liveautorität und empirische Güte wurden ausdrücklich nicht von diesem Komponentenreview abgenommen.

## Nachgewiesene verbleibende Mehrfachwirkung

Exakter Worker-MOSMIX-Tagesabschluss plus exakte affine/stündliche Frontendfunktion, synthetischer identischer Modellkonsens, eingefrorene Uhr, Qualitätsfaktor1, +24h: Ausgangsstunde6°C, MOSMIX7°C, Tagesextrema jeweils+1°C. Tagesstufe allein6.52°C, Stundenstufe allein6.38°C, beide6.7024°C. Der tatsächliche kumulative Einfluss ist70.24% des kontrollierten Signals, gegenüber dem separat ausgewiesenen stündlichen38%-Faktor. Das belegt die Mehrfachwirkung, nicht deren beabsichtigte oder meteorologisch beste Ausgestaltung.

Nächste Abnahme im zuständigen LC-/Stundenfusionsscope: parameter- und stundenweise genau einen qualifizierten MOSMIX-Thermal-/Windpfad bestimmen; Modell-Tageskonsens getrennt halten; täglicher Ersatz nur bei fehlender geeigneter Stundenkorrektur; benachbarte Tage, Lücken, Qualitäts-/Horizontgrenzen und Wetterbündel erhalten. Vor Rückbau tatsächliche Endkette und Tagesaggregate prüfen. Kein pauschales Entfernen eines Fallbacks und keine zweite Engine.

Bekannter T/Td/RH-Fehler an aktueller Tageskorrektur bestätigt:6°C/Td5.5°C/RH95 wird4°C/Td5.5°C/RH95. Nun auch `applyLocalTwinHours` tatsächlich mit aktivierten Einstellungen ausgeführt und identisch widersprüchlich; zuvor nur Quellverdacht. Dies ist eine isolierte Funktionsprobe, kein Nachweis bereits erfüllter Twin-Aktivierung oder Livehäufigkeit. Gemeinsame fachliche Abnahme #509/8133921392: vorhandenen Dampfdruck konsistent tragen, Sättigungsgrenze beachten, Missing nicht erfinden, keine automatische Schnee-/Glatteis-Umklassifikation. Im vorliegenden Budgetfix bewusst noch nicht umgesetzt.

## Wissenschaftliche Entscheidung

Alle neun bisherigen experimentellen Höhen×Parameter×Lead-Gates bleiben FAIL. Native C-LAEF-/neue adaptive Gewichtsaktivierung bleibt HOLD. Keine Wiederholung unveränderter Studien und keine Optimierung auf bereits betrachteten Prüfdaten. Neue meteorologische Gewichte erst mit vorab gebundener zeitlich getrennter Studie auf denselben vollständigen Prognose-/Messpaaren und gegen einfache Gruppenmittel sowie Best Match, einschließlich Unsicherheit, Extremen, Phasenfehlern und Höhenübertragbarkeit.

ECMWF betont passende Vorhersage-/Beobachtungsdefinitionen, Repräsentativität und Unsicherheitsintervalle für Verifikationsmaße: [User-oriented verification](https://www.ecmwf.int/sites/default/files/elibrary/2016/16429-user-oriented-verification.pdf). Der neuere ECMWF-Bericht zeigt, dass geringerer RMSE durch verringerte Vorhersageaktivität nicht automatisch mehr nutzbare Information bedeutet: [Forecast verification using information and noise](https://www.ecmwf.int/sites/default/files/elibrary/052025/81662-forecast-verification-using-information-and-noise.pdf). Daraus folgt für MID die Entscheidung, mathematische Integrität zu korrigieren, Schutz und Extreme zu erhalten und einen Gesamtgüteanspruch erst aus unabhängiger Verifikation abzuleiten. Diese Quellen validieren keine MID-spezifische Prozentstaffel.

## Übergabe

Neue Fachänderungen nur in forecastVerification.ts, vorhandenem Modell-Skill-Test, dem notwendigen Alt-Audit-Strukturcheck und diesem Bericht, innerhalb #1488. Frühere31Fachpfade bleiben erhalten. Finaler Head/Tree, neue Runs/Attempts, unabhängiger Review und Releasezustand werden direkt am PR hinterlegt. Kein Donorabschluss ohne Stable-Transfer. Physische Geräte, VoiceOver und WidgetKit nicht geprüft; keine dauerhafte Hintergrundüberwachung zugesagt. GitHub bleibt Source of Truth; das Library-Archiv dient ausschließlich der Evidenzsicherung.

Nativer Draft52243726245/1 scheiterte am obsoleten capPercentages-Symbolcheck in test-weather-twin-audit-08001.mjs; die echte neue Budgetprüfung war davor grün, Unitjob161558882486 SUCCESS. Ausschließlich dieser bedeutungslose Symbolcheck wird entfernt: seine fachliche Dominanzanforderung wird bereits im weiterhin verpflichtenden Modell-Skill-Test stärker als echte Gesamt-/5Parameter-/Sparse-Vorhersageprüfung geprüft. Keine Test-/Gateschwelle oder Schutzregel wird gelockert; Mutationstests gegen entfernte Gesamt-/Parametergrenzen belegen, dass die funktionale Absicherung tatsächlich anschlägt. Alle übrigen Auditprüfungen einschließlich ausführbarer Höhenzonenevidenz bleiben bytegleich. Originalfehler bleibt historisch FAILURE.
