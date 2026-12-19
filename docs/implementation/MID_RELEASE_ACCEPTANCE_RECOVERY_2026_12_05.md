# MID: belastbare Release-Abnahme und gezielte Wiederaufnahme

Stand: 05.12.2026. Entwurf für geprüfte Integration; kein Ersatz bestehender
Release-, Schutz- oder Wiederverwendungsverträge. Kein Anspruch auf Fehlerfreiheit.
Ziel: belegte Fehlerklassen abfangen, unbekannte Zustände sicher anhalten und
menschlich autorisierte Recovery ohne neue Builds oder Schutzabbau ermöglichen.

## Konkreter .571-Vorfall und unmittelbare Recovery

- Source-PR #1096, HEAD `5fd6b0d9ab0ac3db6845517575b40a426fd80d1f`.
- Native A/B-Qualifikation 47489174312: alle 25 Jobs erfolgreich vor Merge;
  vollständiges Source-Gate 47491352217 erfolgreich.
- Merge `adb74277d08f1150cd05682a26b9918318821fd1`, Paketcommit
  `06c00d0cf60fc411f737ee87a266aa267e967569`.
- Publisher 47492158448 brach mit `MID_INSTALL_DISPATCH_EXISTING_OR_UNKNOWN_RUN`
  nach Claim und vor Dispatch-POST ab. Originalclaim
  `df7dfc2ef28365989f3819170c8fa044433a9435` bleibt unverändert.
- Push-Installer 47492217608 ist vollständig skipped: 14 bekannte Jobs ohne
  Schritte, exakter Workflowblob `e679cb19a517e74ccca7ba57e0008e71b46ba74d`.
  Seine Job-Erstellung nach dem Publisherfehler ist mit verzögerter Sichtbarkeit
  vereinbar. Der historische Zwischenzustand wurde nicht aufgezeichnet; eine
  vollständige historische API-Antwort darf daraus nicht erfunden werden.
- Einmaliger bestehender manueller Notfallpfad: Installer 47493062343 mit
  `expected_package_sha=06c00d0cf60fc411f737ee87a266aa267e967569`.
  Keine Claimlöschung, kein Bot-Replay, keine direkte Stable-Promotion.
  Start ist kein Abnahmenachweis. Tatsächlicher Abschluss, Signatur und Consumer
  müssen anhand ihrer Originaljobs/Artefakte gesondert bestätigt werden.

## Reparatur im vorhandenen Dispatcher

Beide unveränderten Herkunfts-/Ref-Fences müssen weiterhin erfolgreich sein.
Der Aufrufer wartet zusätzlich ausschließlich lesend auf einen exakt erkannten
Bot-Push desselben Pakets, Workflows, Repositories, Actors und Attempts. Der
Workflowblob bleibt unverändert gepinnt. Jeder sichtbare Job muss eindeutige
bekannte Identität und ein leeres Schrittinventar haben. Nur bekannte wartende
Zustände mit `conclusion=null` oder abgeschlossene `skipped`-Jobs sind während
Wartephasen zulässig. Dispatch ist erst bei **beiden** bestätigten abgeschlossenen
Run-Ansichten und allen 14 abgeschlossenen skipped-Jobs zulässig.

Ein gemeinsames Budget von vier Pausen (1, 2, 3, 4 Sekunden) gilt über beide
Fences. Somit höchstens zehn Sekunden zusätzliches Warten; die vorhandene
separate PR-Sichtbarkeitsgrenze bleibt bestehen. Vier weitere Inventarproben
benötigen maximal zwölf GETs (Liste, Run, Jobs), daher Transportgrenze 30→42.
Der unveränderliche Workflowblob wird einmal gelesen. Vor Dispatch werden Main
und Stable erneut geprüft. Bei Erschöpfung: `INERT_VISIBILITY_EXHAUSTED`, kein
POST. Kein Retry von Netzwerkfehlern, Schreibaufrufen oder unbekannten Zuständen.

Claim, POST, Quittung und Readback behalten die bestehende Reihenfolge. Die
Reparatur ändert weder Claimautorität noch Regeln, Tokens, Workflowberechtigungen,
Reviews oder Abnahmeinventare. Bereits konsumierte Claims werden nicht reaktiviert.

## Konsolidierter Spezialchat-Befund RC 1.35

Bestehender Handoff #983/7433351146 wird im gleichen Recovery-Draft übernommen,
kein zweiter PR oder eigener Diagnosebuild. Classifier und kanonischer/mirrored
Self-Heal-Workflow halten vor Logdownload/Retry an, sobald neben dem einzelnen
qualifizierten Fehler irgendeine weitere unqualifizierte Job-conclusion vorliegt.
Nur `success`, `failure` und `skipped` bleiben nach dem bestehenden spezifischen
Cancelled-Guard zulässig. Keine zusätzliche Retryautorität, kein Attempt-CAS.
Die tatsächlichen Bash-/jq-Fragmente werden mit GET-only Mock-CLI geprüft;
bei verweigerten Zusatzstates verbietet eine CLI-Falle den Logdownload. Unknown
und null bleiben bereits in der vorgelagerten Inventarprüfung gesperrt.

## Verbindlicher Ablauf und messbare Abnahmepunkte

| Phase | Vollständiger Beleg | Verhalten bei Abbruch |
| --- | --- | --- |
| Qualifikation | aktuelle Stable/Main-SHAs, Verträge, Parallelbelegung; kombinierter Tree; vollständige Tests und erforderliches natives A/B vor Merge | Draft behalten; konkreten Fehler am selben Kandidaten beheben |
| Source/Merge | erfolgreiches natives Source-Gate am exakten HEAD; kontrollierter Botmerge; atomarer Claim | unbekannte Mutation ausschließlich lesend klären; kein zweiter Merge |
| Paket/Dispatch | exakter Merge→ZIP-Parent, Paket-SHA, geprüfte inerte Push-Inventare, unveränderlicher Claim; genau ein POST | erwartbare GET-Sichtbarkeit begrenzt abwarten; sonst phasengenauen Halt dokumentieren |
| Installer | event-/paketgebundener Snapshot, vollständige Core-/Heavy-/Build-/Audit-/iOS-Jobs | Fehler klassifizieren; gezielte bestehende Recovery nur mit Originalbelegen und geltender Autorisierung |
| Veröffentlichung | Worker-/Pages-Nachweise, Finalizer, Stable-Ref, Tag und Katalog am exakten Installcommit | keine vorgezogene Erfolgsmeldung, keine manuelle Stable-Manipulation |
| Geschützte Abnahme | Originalsignatur und unabhängiger Consumer, exakte A/B- und Installer-Payloadbytes, volle Job-/Attempt-/Artefaktidentität | Signatur/Consumer konkret diagnostizieren; Erfolg des Installers reicht nicht |
| Produktive Wiederverwendung | separat qualifizierter ausführender Consumer plus versionierter Äquivalenzvertrag und native End-to-End-Abnahme | bestehender Vollpfad bleibt aktiv; kein Freischalten durch bloßes Flag |

## Noch zu qualifizierende Weiterentwicklung

1. Vollständiges A/B bei betroffenen Änderungen als **vor Merge erzwungene**
   Voraussetzung in den bestehenden Publisher aufnehmen. Manuelles Draft-Halten
   hat .571 geschützt, ist aber keine dauerhaft implementierte Automatik.
2. Diagnosequittungen vor/nach reservierenden Schritten create-only sichern:
   Phase, exakte Identität, letzter bestätigter GET, Fehlerklasse und eindeutig
   zulässige nächste Aktion; keine Secrets oder ungefilterten Providerantworten.
   Eine vor POST geschriebene Absicht beweist nach einem Crash nicht, dass kein
   POST erfolgte. Unbekannte POST-Ergebnisse bleiben nicht wiederholbar.
3. Wiederaufnahme nur über ausdrücklich qualifizierte, existente Recoverypfade.
   Kein Ablauf darf eine fehlende Antwort als Nichtexekution, einen Claim als
   Erfolg oder einen grünen Test als Deploymentberechtigung interpretieren.
4. Produktiven Build-Consumer erst separat implementieren und adversarial prüfen:
   Signer-Workflow/Job/Attempt, Source-/Tree-/Lock-/Toolchain-/Build-Konfiguration,
   Artefakt-ID/Originaldigest und alle Dateien vor Entpacken prüfen. Keine
   Tests/Regressionsresultate wiederverwenden. Bei belegter Inkompatibilität darf
   nur der vertraglich qualifizierte vollständige Buildpfad greifen; bei
   Herkunfts-/Signaturabweichung harter Halt, kein stilles Erfolgsfallback.
5. Nachfolger genau einmal nach belegtem Abschluss des Vorgängers aktivieren.
   Bestehenden Train und Koordinator nutzen; keine zweite Release-Automation.

## Tests und Ausstiegskriterien

Die fokussierte Dispatcher-Suite umfasst ursprüngliche Claim-/POST-/Quittungs-/
Recovery-Negativfälle sowie Sichtbarkeitsverzögerungen vor und nach Claim für
Listenstatus, Detailstatus, partielle Inventare und wartende Jobs. Zusätzliche
Prüfungen: Budgeterschöpfung, fremder Actor/Head/Attempt/Workflow, ausgeführte
Schritte, doppelte Jobidentität, ein während des Wartens auftauchender Dispatch,
Ref-Drift und gemeinsame Maximalbudgets über echten Response-Streaming-Transport.

Lokale Tests sind keine native GitHub- oder produktive Recovery-Abnahme.
Vor Integration: aktuelle promovierte Stable-Basis erneut prüfen, Delta dort
übernehmen, Draft-/Source-QA und bestehende vollständige Releasekette durchlaufen.
Danach den ersten automatischen Dispatch einschließlich Originalquittung,
Signatur und Consumer nachlesen. Erst dann ist die Reparatur produktiv belegt.

Lokaler kombinierter Stand vor Integration: 412/412 fokussierte Node24-Tests,
343/343 Release-Plan-Tests; unter Node22.23.5 Dispatcher und tatsächliche
Self-Heal-Shellblöcke zusammen 76/76. Kanonischer/aktiver Workflowsync geprüft.
Die ursprüngliche native Draft-QA am ersten HEAD enthält den Dispatcherfix;
der spätere kombinierte RC-1.35-Intake benötigt seine eigene native Draft-QA.

## Zweiter realer .571-Befund: Source-Run-Zuordnung

.571 ist produktiv: Installer47493062343 success; Main/Stable/Latest/Tag zeigen
auf `028effe84635782681601f07f91204f3927c9a27`. Geschützter Signer47494287767
hielt jedoch vor dem Signieren mit `missing, ambiguous or late Source success`.
Am unveränderten PR-HEAD sind Source47489545004 und47491352217 erfolgreich;
das zwischenzeitliche Draft/Ready-Halten bis zur vollständigen A/B-Abnahme
hat zwei zulässige Source-Ausführungen erzeugt. Beide liegen vor dem Merge.

Die Reparatur wählt bei mehreren Erfolgen **keinen** neuesten/grünen Lauf.
Sie liest die weiterhin exakt gepinnten aktiven Claim-Schutzregeln, den globalen
Paket-Dispatchclaim und den Source-Mergeclaim. Beide müssen vom tatsächlichen
Release-Bot signiert, Git-Objekt-/Bytes-/kanonisch verifiziert und auf den
exakten Parent, PR, Source-HEAD, Basis und Paketcommit gebunden sein. Der
Dispatchowner bindet Publisher/Attempt/Source-Run; der Mergeowner muss denselben
Publisher/Attempt nennen. Original-Publisherworkflow, Repository, geschützte
Basis und gesamte Chronologie werden geprüft. Die reservierende Source-
Ausführung muss vor dem Sourceclaim abgeschlossen sein. Beide Vorher-/Nachher-
Snapshots müssen denselben Herkunftsbeleg liefern. Fehlende/abweichende Claims
bleiben ein Halt. Der bisher eindeutige historische Fall bleibt unverändert.

Read-only Replay der echten .571-Originalmetadaten bestätigt genau Source
47491352217, Publisher47492158448/1, Sourceclaim
`f6a19e27978352d8b69f859634eb1e9a416459d3` und Dispatchclaim
`df7dfc2ef28365989f3819170c8fa044433a9435`. Die durch den Connector dekodierten
Claimbytes wurden erneut kodiert und unabhängig gegen ihre echten Git-Blob-
Hashes geprüft. Dieser Replay ist **keine native Signatur-/Consumerabnahme**.
Die Änderung darf erst nach neuer nativer A/B-/Source-/Release-Qualifikation
zum geschützten Signierercode werden. .571-Signer nicht blind wiederholen:
sein ursprünglicher unveränderlicher Checkout enthält die Reparatur noch nicht.

## Aktueller kombinierter .572-Kandidat nach Kartenfehler

Native A/B47495051067 auf f3963c8c4f09a129a91af703e70bcc27e8b6f2bf:
23 Jobs erfolgreich, B-map2 fehlgeschlagen, Gesamtvergleich übersprungen.
Originalfehler: 1440/light/classic, 07:00 UTC statt angeforderter 06:43 UTC.
Keine Teilattempt-Freigabe oder reine Retry-Maskierung.

Auf unveränderter .571-Appbasis belegt echter Node22.23.5/Chromium141-
React-Committrace im verzögerten 844/dark/classic-Profil: manueller gewünschter
Termin bleibt im Katalog enthalten, trotzdem liest frames[index] nach einer
Einfügung kurz den neu eingefügten Vorgänger. Der passive Indexabgleich und
onTimeChange laufen erst danach. Das ist der unabhängig durch LC186 lokalisierte
reale Risikopfad; nicht als exakt identische Reproduktion des ursprünglichen
Desktop-Endzustands ausgeben, der lokal im ersten Zweiprofil-Lauf bestand.

Korrektur: useCompositeTimelineSelection hält die explizite UTC als Zustand.
Render und Layercallback erhalten synchron den daraus abgeleiteten aktuellen
Katalogindex. Native Selectwerte sind UTC-Sekunden; Range/Home/End/Prev/Next
arbeiten mit dem daraus abgeleiteten Index. Live folgt weiter dem bestätigten
Liveindex. Ein entfernter Termin bleibt als ursprünglicher Wunsch unterscheidbar;
bei vorhandenen Daten wird der bisherige nächste bestätigte Termin ausdrücklich
als Ersatz benannt, bei leerem Katalog keine bestätigte Quellzeit erfunden.
Zeitzonenkennzeichnung bleibt im UTC-Select und im Ersatzhinweis explizit.

Echte React-Harness-Prüfung umfasst Einfügung vor/nach expliziter Auswahl,
gleichzeitige Auswahl und Katalogwechsel ohne falschen UTC-Zwischencommit,
erneute Auswahl bei verschobenem Index, entfernte/zurückkehrende Quellzeiten,
leeren Katalog, Home/End und Live. Alle ursprünglichen Gültigkeitsassertionen
bleiben erhalten; Index-/UTC-Abgleich im Test wurde an den absichtlich stabilen
Select-Wertvertrag angepasst. Bestehende C21-Guardassertion prüft jetzt die
UTC-Adressierung, der echte Browser verifiziert weiterhin physische Gültigkeit,
Range-/Select-Index und sichtbares time/dateTime.

Lokaler gepinnter Chromium-Headless-Shell-Pilot: 390/light/next,
844/dark/classic,1440/light/classic 3/3 erfolgreich. Vollständiger betroffener
Karten-Shard2/3: alle8 Profile erfolgreich. Keine reale iOS-/VoiceOver-Abnahme.

LC186-Originalkandidat50e6e3613b3ed41e117004bb6197122bb56b7a0a auf f396
selektiv übernommen: sechs gebundene Dispatchphasen und HALT, getrennte private
create-only/fsync-Dateien und eng gepinnter Artifactupload; originale Quittung
und Mutationseinschränkungen unverändert. Native Node24/Node22-Suite98/98,
Source-Vertrag257/257 lokal erfolgreich. Diagnosen beweisen keine Nichtexekution
und vergeben keine Recoveryautorität; Runnerabbrüche können Upload verhindern.

RC135/LC186-Scopebaustein und Policygrenze übernommen: ein gemeinsamer vollständiger
Pfad-/Rename-/Copy-Prüfpunkt, zwanzig exakte A/B-Triggerpfade in Parser und beiden
Workflowspiegeln. Die zusätzlichen neun Pfade betreffen die eigene A/B-/Signer-/
Publisher-Vertrauenskette. Normale Appänderungen bleiben außerhalb dieser engen
Pflicht; beobachtete A/B-Runs dürfen trotzdem nie ignoriert werden. Dies ersetzt
noch keinen ausführenden Vor-Merge-Admission-Guard: dessen qualifizierte Einbindung
vor dem ersten Mergeclaim bleibt aus Abschnitt „Weiterentwicklung“ offen.

RC135-Manifesttypbefund übernommen: keine implizite Stringkonvertierung von
JSON-Arrays für SHA-/Hash-/Versionsfelder. Tests berechnen für negative Fälle
alle Inventar-/Identitätsdigests konsistent neu; Ablehnung beruht auf dem Typ.
Keine zusätzliche Wiederverwendungsberechtigung daraus ableiten.
