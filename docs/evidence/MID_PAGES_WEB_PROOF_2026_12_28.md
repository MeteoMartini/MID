# Getrennte App-/Datenbelege – Pages-Recovery #1526

## Original und Ursache

Main `a9a198a92b26805a2a0a9db2a6ba6a344ee03097`, Tree `9ce08d1aed6a3f017da0d166308c083769d21bdb`, stammt aus der geschützten Übernahme von #1523 durch [Root52314472699/1](https://github.com/MeteoMartini/MID/actions/runs/52314472699) am persönlich gemergten Root `31e084e20891530c8802b0a55bb00f2a57334185`. Der Originalcontroller benötigte329 Requests bei unveränderter475-Grenze. Source52312224971/1 und die persönliche native Environmentfreigabe sind Originalbelege, keine wiederverwendbare Autorität.

[Installer52316322000](https://github.com/MeteoMartini/MID/actions/runs/52316322000) blieb in allen drei automatisch ausgelösten Versuchen vor Build/Deploy rot: Core161799605749,161800325450,161800811071 jeweils `ValueError: public proof files missing from Pages archive`. Selbstheilungen52316469182 und52316675815 wurden ausgeführt, der abschließende Observer52316857448 ist SKIPPED. Kein manueller Installer-/Publisherretry. Die vorherige CLI-Logerfassung funktioniert nun; der Fehler liegt erst im nachfolgenden Archivbeleg.

Das authentifizierte Originalartefakt18026404521 heißt `github-pages-52237425263-2`:6973715ZIPbytes, SHA256 `c4a435923355ab578ef7fceaf4abb7ff86214c4b73caecb18f8351a1ab0b4e09`. Es enthält genau `artifact.tar` mit12820480Bytes/172Mitgliedern. Webidentität, version.json und index.html sind vorhanden; ein RUC-Namensraum fehlt vollständig. Die Buildidentität bindet Version2026.12.28.1, Source `1312e2ab79352195700b28b01fcc636b00f60f2b`,166Assets und Assets-SHA256 `3760fd837cb7a37291db32045b3cc7feb71907648e0fc14333f5fefe60962244`.

Die ursprüngliche Source hatte die unabhängige Datenautorität bereits aktiviert: `contracts/ruc-data-publisher.json`, Blob `d172338989e7fc452f8dbc8e237b170d6ebfb010`, activationQualified=true. Der promovierte unabhängige Datenvertrag verlangt in diesem Modus ein App-Artefakt ohne RUC. Die zusätzliche Pflicht `ruc/latest.json` im App-Archiv widersprach dieser Trennung; der öffentlich separat geroutete Datenkatalog ist kein Mitglied des App-Archivs.

## Begrenzte Korrektur und tatsächlicher Abrufpfad

Nur `active_pages` wählt über die bestehende `independent_authority()` und deren unveränderte registrierte Installerprofile den App-Modus. Der öffentliche Prüfhelfer verlangt diese qualifizierte Autorität erneut, alle drei Webbelege bytegleich zum digestgeprüften Original und ausdrücklich keinen App-RUC-Namensraum. Der Standard für historische RUC-/Legacy-Aufrufer bleibt vier Pflichtdateien plus zwei optionale Belege; Legacy-RUC-Bytes und Abwesenheitsprüfung bleiben unverändert. Separate Full-/Fast-/Issuer-/Reader-/Route-/Profilgates werden weder ersetzt noch gelockert. Kein neuer Datenpin oder Workflow.

TDD reproduzierte den tatsächlichen fehlenden Archivbeleg am vollständigen Originalresolver zunächst RED, danach GREEN. Die gezielte Pythonauswahl besteht84 Prüfungen: Resolver68, historischer .693-Beleg und unabhängiger Endpunkt. Fehlende, veränderte oder HTTP403-Webdateien werden für alle drei Pflichtdateien abgewiesen; beide Scratchpfade, fehlende Zulassung und verbotene Appdaten sind geprüft. Ein erster zusätzlicher Aufruf benannte ein im Partial-Snapshot nicht vorhandenes Testmodul und ist ausdrücklich FAILED; er wird nicht als bestandene Prüfung angerechnet.

Ein lokaler End-to-End-Nachweis nutzt die tatsächliche offizielle CLI2.106.0, beide tatsächlichen Helferstände, den Originalfinalizerlog22944Bytes/SHA256 `5e6e42cc47633a6d202f2d73f1159c6d0366a202a3cf341a36f1c29c5f74c5e6`, das vollständige Original-ZIP und den tatsächlichen öffentlichen curl-Abruf. Die Loopbackgrenze liefert ausschließlich kontrollierte GitHub-Metadaten/Originalbytes; die Deployment-ID1 ist dort ausdrücklich ein synthetischer Wrapper. Es gibt keine echten Credentials oder Mutationen.

| tatsächliche Ausführung | GitHub-HTTPreads | Originalarchiv | frische Originalfinalizerlogs | Ergebnis |
| --- | ---: | ---: | ---: | --- |
| Alter Helfer / CLI2.106 |23|1|1|Originalfehler vor öffentlichem Bytevergleich|
| Neuer Helfer / CLI2.106 |38|1|2|öffentliche Webbytes und vollständiger abschließender Originalbelegrecheck bestanden|

Die drei öffentlichen Webdateien lieferten mit dem tatsächlichen curl-Aufruf jeweils HTTP200 und exakt die Originalbytes: mid-build-identity.json SHA256 `ffa7e5a378f66366da5049c8a44e2c8ecc024f6266d13e0796c3f3c9834a5002`, version.json `370d708fc5d5c2b28af803cf39d2517ae1b9eaf88a506de4f8b184bffc083cf4`, index.html `d0bfcc0b233a1fdbf5513f4b91dcc7f1f6a7be524e1ca92e9b7655d268201a58`. Ein vorheriger urllib-Diagnoseabruf erhielt403 für Webdateien; er ist keine bestandene Prüfung und wurde nicht anstelle des tatsächlichen curl-Helfers verwendet. Skript SHA256 `75a2b4c8276125dfc7cfa3efe3c1beca225c9eccd751e47c28382fdb3ffedbcd`, Originalausgabe `f0a0a6d8d1f69bbeee910fbfe8498667c017ee1c2386fdb565c6d22dac38facb`.

## Unveränderliche neue Recovery-Zulassung

Die Originalfixture `tools/ci/fixtures/mid-pages-1523-prebuild-original.json` enthält alle45 verschiedenen Originaljobs der drei vollständigen Versuche. Geordnete vollständige Schrittprofile werden unabhängig gebunden: `f6a04da482361b185c6d7fa896de355a21c2e4adb0066cddd113378f952ff8d2`, `ae0b62365fd6d71fa490d3ddb0ba9c98cd18c2bc0cd3040c4e22146e640e308a`, `03b786b465d20aa21c97c87d843476b84db97f1688c77730c29a9e07a6f8ffbd`.

Die drei tatsächlichen Mergeedges a9a198… → e043507… → ee8209… → Stable8eb5… bleiben getrennt. Nur dieser feste neue Vorfall prüft den zusätzlichen Originalvorfahren; historische Fälle bleiben unverändert. Die zwei verbrauchten signierten Claims werden nicht erstattet:

- Source `v2026.12.28.1/cb3907dee6ffb2a10700a342e52ec2e06b875e466823482c289ab2d0b7e16563`: Commit `4a865ecf2f2888c86c9b442db941374d4af09356`, Parent e043507…, Blob `55a4ec567171a02cbab244c5ad6901e6cde32f02`.
- Dispatch `installer-dispatch/1790f647b3804710a0b094db74a2fc0273db045ab744617e570a87a51349a997`: Commit `8b4ecb44d5790ee8996b2e24425c0a2fc563ada6`, Parent a9a198…, Blob `11464c39de8b8e7231ddfff74f3d3631b13a4704`.

Wartungsartefakt18057783093 hat SHA256 `961eab86c4c3a6b69b8f24805090db0944605573525a58b8237dce16eba9aede`; natives Dispatchartefakt18058462142 `89df616d2d391b2485dcadeb992dc6247cbd44e0817ad70a99a27d87332501ee`. Der tatsächliche native Dispatch bindet den ursprünglichen Installer52316322000 und Source52312224971, keine erneute Freigabe.

Die Source-Zulassung besteht lokal555 Prüfungen, der Root269. Die bestehende vollständige Faktenroutine wird für die äußere A/B-Start-/Finish-Paarung wiederverwendet: eigener Vorfall1526, eigenes Schema, je25 vollständige frische Reads statt24 wegen des zusätzlichen Vorfahren. Historische1523-Grenzen bleiben24+24. Alle drei Vorprüfungen binden dieselbe A/B-Lauf-/Attemptinventur. Die Rootgrenze475 bleibt unverändert; jede Mutation muss weiterhin das gesamte verbleibende Budget reservieren.

Der tatsächliche lokale Controllerpfad verwendet Client/recover/alle drei preflights/Rootcollector/Sourcebeobachtung und nativen Dispatcher. Die bestehenden rein lesenden A/B-Prüfer bleiben bytegleich; ihr Nutzbyteprüfer ist an seiner separat qualifizierten Testgrenze ersetzt und führt seinen einen gezählten Root-GET aus. Gitprojektion, Archive und getrennter Claimtransport sind kontrollierte Grenzen; dies ist keine Produktionsmutation oder vorgezogene native Signatur-/Consumerabnahme.

| kontrollierter vollständiger Pfad | Rootrequests | Vorprüfungen | Ergebnis |
| --- | ---: | --- | --- |
| sofortige Metadaten, keine Vorgänger |335|89/89/89|genau ein Merge, ein Dispatch, ein Sourceclaim und ein Dispatchclaim|
| alle zulässigen Warteabrufe und sieben alte A/B-Läufe |445|123/123/123|ebenfalls genau ein Merge/Dispatch;30 Requests frei|
|37 zusätzliche bereits verbrauchte Requests |126|erste89|HOLD vor erstem Write/Sourceclaim|
|achter alter A/B-Lauf |48|vor vollständiger Erstprüfung|HOLD vor erstem Write|
|Main-Drift nach Reservation |103|erste89|kein Sourceclaim, Merge oder Dispatch|
|A/B-Attemptdrift nach Reservation |145|erste89|kein Sourceclaim, Merge oder Dispatch|

Gesamtpfadskript SHA256 `16b0934334b9c3d2abeb8534fd5c3a4daf9d52f5fe0b86eeb5678829f9a036d1`, Originalausgabe `3c6cde242196a392b0dba20e121ab0cf405f68fc6bc740286637f710f2c4c6c3`.

## Noch erforderliche Abnahme

Source #1526 bleibt Draft/HOLD bis zur endgültigen unabhängigen Prüfung, SHA-/Tree-Pin und vollständigen nativen Draft-/Swift-Host-/Browser-/A/B-/Sourcegates. Der neue Root muss persönlich durch den Nutzer mit Rebase and merge übernommen werden; anschließend neue tatsächliche native Environment-Challenge. Alte Genehmigungen/Claims bleiben verbraucht. Installer, Signer, zehn Consumer, Regressionen, Worker/Pages/Daten/Stable/Katalog und öffentliche Live-Abnahme bleiben vollständig erforderlich. Kein weiterer Ready-Kandidat vor tatsächlicher Promotion und Katalog. Target2026.12.28.2 bleibt ausschließlich mangels fertigen Builds/Installationscommits. Rheidt/Bornheim-Zuordnung #523 sowie physische Geräte-/WidgetKit-/VoiceOver-QA sind separat offen.
