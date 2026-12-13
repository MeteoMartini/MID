# MID-Karten 1.36: Kartenausschnitt und Standort-Provenienz

Stand: 13.12.2026. **PARKED / DEFERRED_CAPACITY / NO_QUEUE / NO_READY / NO_RELEASE_TARGET.**

Dieses kleine Paket ergänzt die bestehenden Owner #868 (gemeinsamer Kartenkern) und #795 (Umfeldkarte). Kanonischer Leit-Handoff bleibt [#422 / 7656085241](https://github.com/MeteoMartini/MID/issues/422#issuecomment-7656085241). Es eröffnet keinen zusätzlichen PR oder aktiven Vorbereitungsschwerpunkt.

## Unveränderliche Ausgangsbasis

- Main = promoviertes mid-stable v0.9.85.606: a00739ef38c4b976a2eab23265c60161b4d2a430.
- Stable-Tree: 329adafbc393a4126127f1234fb41ba133728b07.
- Tatsächlich geprüfter Codecommit: bf0795476ea6325006676ae72861d2175b7f0f56, Tree cff85f2f2c443550eacdb9186117c14f347594ca, alleiniger Parent die tatsächliche .606.
- Dieser Dokumentationsabschluss ändert keine geprüften Produkt- oder Testbytes. Der endgültige Remote-Head und Tree werden nach Erstellung unabhängig zurückgelesen und im Leit-Handoff gebunden.

AGENTS, Baseline, Source of Truth, Paket-/Lockstand, Vertragsregister und einschlägige Karten-, Daten-, UI-, Cross-Platform-, GitHub- und Releaseverträge sind an .606 gebunden. Alle acht Rulesets wurden vollständig erneut gelesen und gegenüber der vorherigen .606-Prüfung unverändert bestätigt. Bestehende Arbeitsbäume waren vor dem neuen isolierten Checkout sauber und SHA-/Tree-gesichert.

## P1: Optionalen Zoomgrenzwert wirklich weglassen

Der tatsächliche .606-Wrapper MapFitBounds übergab bei fehlender optionaler Zoomgrenze einen eigenen Schlüssel maxZoom mit dem Wert undefined. Das Optionsobjekt überschreibt in der tatsächlich installierten MapLibre-Version 6.20.0 den vorhandenen Standard. Bei gültigen Bounds entsteht Invalid LngLat object: (NaN, NaN); die angeforderte Kameraanpassung schlägt fehl.

Der bekannte Owner #868 dokumentiert diesen Fall bereits in [6948275809](https://github.com/MeteoMartini/MID/pull/868#issuecomment-6948275809) und verlangt die separate observationRequest-Abnahme in [6949378086](https://github.com/MeteoMartini/MID/pull/868#issuecomment-6949378086). Die neue Umsetzung ist eine selektive Nachqualifikation dieses bestehenden Befunds auf tatsächlicher .606.

Nur endliche optionale Zoomgrenzen werden als eigener Schlüssel übergeben. Fehlende Werte, NaN und beide Unendlichkeiten lassen den Bibliotheksstandard bestehen. Endliche Null und negative Werte bleiben erhalten; die Kartenbibliothek wendet weiterhin ihre eigenen Kameragrenzen an. Padding, duration:0, Effect-Abhängigkeiten und das Warten auf die Mapinstanz bleiben unverändert.

Der zusätzliche Bounds-Guard des älteren #868-Donors wurde bewusst nicht übernommen. Die tatsächliche Antimeridian-Semantik mit west=170 und east=-170 funktioniert und darf durch einen pauschalen west<east-Test nicht verloren gehen. Sämtliche Bytes außerhalb MapFitBounds entsprechen exakt .606, einschließlich Fade, Recovery, Watchdog, Image-Staging, GPU-Owner, Resize und Listenern.

Betroffene vorhandene Aufrufe ohne maxZoom sind RadarPanel/observationRequest aus der Umfeldkarte und die Routenübersicht in RouteWeatherPanel. Die Routen-Gesamtfunktion wird durch diesen engen gemeinsamen Komponentenbeweis nicht vollständig abgenommen.

## P2: Quellenzeit an den tatsächlich gewählten Standortwert binden

In CurrentSurroundings wählt die zukünftige Wolkenkarte einen Forecastwert; vergangene und zukünftige Radaransichten zeigen keine aktuelle Standorttemperatur. Die bisherige Quellenzeile zeigte trotzdem weiterhin die Zeit der aktuellen Standorttemperatur, sobald deren Props endlich und zeitgestempelt waren.

Der Originalgegenbeleg zeigt 3 °C im zukünftigen Standortmarker mit Rastergültigkeit 13:00, gleichzeitig aber die zusätzliche aktuelle Standortzeit 12:00. Dieselbe verwaiste Quellenzeile blieb bei Forecast-NoData und Radar −15 Minuten erhalten.

Ein gemeinsames lokales Prädikat steuert jetzt sowohl die Auswahl der aktuellen Standorttemperatur als auch ihre Quellenzeit: Wolken Schritt 0 oder Radar Schritt 0, jeweils mit endlichem aktuellen Wert. Der vorhandene Forecastwert und dessen eigenständige Rasterprovenienz bleiben erhalten. Echte Null, negative Temperaturen, fehlende Werte, fehlende Zeit sowie zeitliche/räumliche Requestbindung werden nicht umgedeutet. Es entstehen keine neuen Abrufe, Renderer, Quellen oder meteorologischen Algorithmen.

## Umfang und automatisierte Aufnahme

Zwei Produktdateien, zwei neue fokussierte Unitdateien, eine eng angepasste bestehende Regression und dieses Dokument bilden das Paket. Es gibt keine Änderung an CSS, Datenversorgung, Abhängigkeiten, Lockfile, Versionen, Baseline, Testplaner, Workflows oder Watches.

Der bestehende Temperatur-Vertragstest enthielt eine wörtliche Strukturprüfung des alten Ausdrucks. Genau diese Prüfung bindet jetzt das gemeinsame Prädikat; eine zusätzliche Assertion sichert die gemeinsame Quellenbindung. Alle übrigen Bytes bleiben erhalten, die AST-Assertionzahl steigt von 135 auf 136. Die neuen Unitdateien werden automatisch über die bestehende tests/unit/**/*.test.ts-Auswahl aufgenommen.

## Tatsächliche Qualifikation

| Nachweis | Ergebnis und Grenze |
| --- | --- |
| Neue Standortzeit-Units | 23/23, echte React-SSR mit gesetzten Anfangszuständen; Original .606: 10 FAIL / 13 PASS |
| Neue MapFitBounds-Units | 9/9, tatsächliche exportierte Funktion mit Hook-/Map-Adaptern; Original .606: 4 FAIL / 5 PASS |
| Fokussierter Kamera-Browservergleich | 30 Kandidatenfälle bestanden; dieselben 30 Originalfälle enthalten 10 erwartete Fehler und 20 gültige Kontrollen |
| Tatsächlicher Kartenaufrufer | Erster Klick auf Karte öffnen: Original .606 scheitert auf 390/834 px; Kandidat besteht auf beiden Breiten |
| Promovierter gezielter Selektor | 17 registrierte Regressionen, unavailable=[]; alle 17 ausgeführt und bestanden |
| Bestehender Modellkarten-Browserlauf | Erfolgreich, 45 ausgegebene Szenarien zu Modellkarten, Einheiten, Exporten, WMS und Navigation |
| Bestehender Unified-Browserpilot | Vier unveränderte Profile bestanden; außerdem zwei Umfeldproben und drei Zeit-/Callback-Suiten bestanden |
| Typprüfung und Syntax | App- und Node-Typecheck bestanden; unabhängiger Diffreview bestätigt null Syntaxdiagnosen |
| Vite-Vorqualifikation | Frischer Build auf bf079; 150 Assets, gebundene Buildidentität |

Die fokussierte Kameramatrix verwendet 320×740/DPR2, 390×844/DPR2, 834×1194/DPR2, 1024×768/DPR1 und 1440×900/DPR1. Je Profil: fehlende Zoomgrenze, 5, 0, −1, NaN und Antimeridian. Der Kandidat hat endliche Center-/Zoomwerte, vollständig innerhalb 22 px Padding liegende Bounds, keine Page-/Consolefehler und keinen horizontalen Overflow.

Der separate Aufrufernachweis montiert tatsächlich CurrentSurroundingsEntry → CurrentSurroundings → MapWorkspacePanel → UnifiedWeatherMap → RadarPanel → MapFitBounds. Beim ersten echten Klick werden exakt dieselben Bounds und dieselbe synthetisch belegte Radar-Originalzeit weitergegeben. Der Empfänger wird einmal montiert, besitzt ein Canvas und erreicht einen endlichen passenden Kartenausschnitt. Nur die App-Navigation und ViewportGate-Umschaltung sind durch einen kontrollierten React-Host ersetzt. Die Originalgegenprobe verwendet einen eigenen vollständig unveränderten Checkout der tatsächlichen .606.

Laufzeit: Node 24.24.0, React 19.3.1, MapLibre 6.20.0, Vitest 5.0.2 und Chromium 141.0.7390.37 mit SwiftShader. Browserdaten sind kontrollierte lokale Fixtures. Keine physische iOS-/Android-, Hardware-GPU-, WebKit-, WidgetKit-, VoiceOver- oder Dynamic-Type-Abnahme. Kein Produktionsdatennachweis aus synthetischen Quellen und keine allgemeine Freigabe sämtlicher App-Ersttipper.

## Erhaltene Fehlerhistorie und Prüfgrenzen

Der erste fokussierte Zoom-Unitgegenlauf erkannte die fehlende Eigenschaft nicht zuverlässig, weil der wertbasierte Matcher einen fehlenden Schlüssel und einen eigenen undefined-Wert gleich behandelte. Eine ausdrückliche Object.hasOwn-Prüfung schließt diese Prüflücke; ursprünglicher Versuch und verschärfte rote/grüne Läufe bleiben erhalten.

Ein vorläufiger Kameramatrix-Harness scheiterte am Worker-Alias. Die Korrektur nutzt die tatsächliche Paketauflösung; Produktcode, Erwartungen und Budgets wurden nicht gelockert.

Der unveränderte vollständige Draft-Preflight bestand Build, alle 17 Regressionen und den Modellkarten-Browserlauf. Der folgende Unified-Pilot scheiterte vor dem Browserstart am hier fehlenden System-Chrome-Kanal. Ausschließlich dieser noch nicht ausgeführte Pilot lief anschließend mit dem bereits vorhandenen Chromium über die vom unveränderten Prüfer vorgesehene CHROMIUM_PATH-Option erfolgreich. Die vier Profile und sämtliche Assertions blieben erhalten; Laufdauer 229,4 Sekunden unter dem ursprünglichen Acht-Minuten-Einzelbudget. Ein vorgeschalteter Wiederaufnahme-Guard wurde an die erwarteten, ausschließlich unter dist liegenden Buildänderungen angepasst; er hatte vor jeglichem Browserstart abgebrochen. Der ursprüngliche Wrapper-FAIL bleibt dokumentiert und wird nicht nachträglich als erfolgreicher Originallauf bezeichnet.

Build-Assets SHA256: 995da229de6cca9a93fae66df976cf7b6fa5e772213e8deebc77fcb0c322a332. Alle 151 Dateien einschließlich Buildidentität wurden vor Wiederherstellung des getrackten dist-Verzeichnisses einzeln hashgeprüft gesichert. Quellcheckout und promovierte Assets bleiben getrennt; dies ist keine Veröffentlichung oder Build-Reuse-Freigabe.

Context7 lieferte aktuelle offizielle MapLibre-Dokumentation, jedoch ausdrücklich keine separat indexierte 6.20.0-Dokumentation. Die entscheidende Optionssemantik wurde deshalb zusätzlich am tatsächlich installierten 6.20.0-Quellcode und im echten Browser verifiziert.

OpenRouter MID wurde für genau einen synthetischen unabhängigen Konzeptreview verwendet: mid-karten136-20261213-map-context-review-01, Route recursive/flint-v1.1:free / recursive/bf16, angeforderte Revision recursive/flint-v1.1-20261202:free, Backend 0.1.0.22/r22. Nach korrigierter rein lokaler Argumentvalidierung erfolgte ein Aufruf. Der Originalauftrag ging von DISPATCH_RESERVED zu OUTCOME_UNKNOWN / BODY_TIMEOUT bei HTTP 200 über. Zwei Readbacks lieferten keinen Text, keine Generation und keinen verifizierten Kostenbeleg. Das zuvor bestätigte Kostenlimit bleibt 0 USD; tatsächliche Ausführung und Kostenbeleg bleiben ungeklärt. Kein Replay, kein Ersatzauftrag, keine Inhaltsfreigabe. Der private Metadatenledger enthält genau einen guarded append mit erhaltener Historie. Unabhängige lokale Reviewer und ausführbare Gegenproben tragen die fachliche Abnahme.

## Koordination und nächste zulässige Integration

Bei der letzten fachlichen Koordination: 36 offene PRs, 1.071 Pfadpositionen. Lead #1181 steht auf 95ecb0688cd8cc86c6818d2c58c5b11f28283abb, Tree e1df8847d5dc60693a0cdd7a6a2fda57800c8de5. #1180 bleibt e5ac25ace8c4f8578763756d4ff46c0c5133f35d; #1150 bleibt ac1abf1f17f923fed81ad062b21685dbe3496e70. Alle drei bleiben Draft auf .606. Das neue Kartenpaket ist zu diesen drei Paketen sowie zum eigenen Kontur-Donor 8dfa63359a5cc69294d9da0e380358d944de334e pfaddisjunkt.

Die beiden gemeinsamen Data-/Lead-Pfade wurden durch den Data-Owner gegen den vorherigen Lead 6e6c tatsächlich konfliktfrei komponiert. Der neue 95ec-Delta enthält nur sechs QA-/Dokupfade und keinen Data-Pfad. Daraus folgt unveränderte Quellenkompatibilität als ausdrücklich gekennzeichnete Null-Delta-Inferenz, keine neue native Gesamtqualifikation.

Ältere Kartendonoren teilen MapLibreCore (#937/#889/#868/#828) beziehungsweise CurrentSurroundings (#937/#889/#868/#832/#828). Deshalb ausschließlich die kleinen aktuellen Hunks übernehmen; niemals einen alten Core oder eine alte Umfeldkomponente vollständig importieren. Die offene #795-Paint-ACK-/Lifecycle-Arbeit, #868-Resize-Konsolidierung, #1043-Rasterwiring und #446-Aviation-Abnahme bleiben getrennte Aufgaben. Der unabhängig bestätigte Resize-Doppelaufruf und Hidden→gleiche-Geometrie-Restfall rechtfertigen späteren gemeinsamen Owner-Intake, keine neue eigenständige Resize-Implementierung in diesem Paket.

Der Leit-Chat/-Work kann dieses Paket im bestehenden Kartenfokus aufnehmen. Vor Intake aktuelle promovierte Stable und Parallelheads frisch verifizieren, selektiv integrieren, gemeinsame Tests am exakten kombinierten Head ausführen und ausschließlich die bestehende geschützte Source-/Merge-/Consumer-/Promotionkette verwenden. Donoren und Owner erst nach belegtem Stable-Transfer berechtigt abschließen. Kein neuer Publisher, Scheduler, Claim oder Release-Target.
