# Vor-Merge-Abnahme vor der ersten Source-Reservierung

## Stand und Zuständigkeit

Isolierte Fortsetzung des vorhandenen #526/#983-Umbaus auf dem geprüften
Source-HEAD `ce780cc4831c811028a2bf4ba6b71714df820da3` von #1098.
Ursprüngliche Vorbereitung erfolgte auf `.571`, Main/Stable
`028effe84635782681601f07f91204f3927c9a27`. Inzwischen ist `.572`
`43b22c3f9dca35478e48d87cfa7bcb2db9811ffa` vollständig promoviert und mit
Signer47533368406 samt beiden unabhängigen Consumern erfolgreich abgenommen.
Die acht qualifizierten Executorpfade wurden selektiv in den frischen
`codex/v0.9.85.573-signed-installer-reuse` übernommen; alte Versions-/Buildoutputs
und das ursprüngliche Target wurden nicht übernommen.
Dieser Baustein ändert den laufenden `.572`-Kandidaten nicht und startet keinen
zweiten Release, Poller, Publisher oder Retry. Vor späterer Integration ist die
tatsächlich promovierte Stable-Basis erneut zu prüfen. Das geerbte `.572`-Target
ist keine neue Versionsreservierung und darf nicht als Nachfolger aktiviert werden.

## Tatsächlich implementiert

`premerge-ab-admission.mjs` prüft lesend den offenen gleichnamigen eigenen PR,
geschütztes identisches Main/Stable, exakten synthetischen Merge samt Eltern und
Tree, vollständige Dateiseiten und das vollständige native Head-Runinventar.
`inspectABTriggerFiles` bleibt die gemeinsame Scope-Engine; beide Workflowspiegel
enthalten zusätzlich den neuen Admission-Code und dessen Testdatei.

Ein betroffener oder bereits beobachteter A/B-Lauf muss vollständig erfolgreich
sein: eindeutiger neuester Lauf, genau ein Attempt, alle 25 Solljobs, echte
Regression-/Build-/Transferstufen, vollständige unverfallene Originalartefakte.
Ein beobachteter Lauf darf auch bei disjunkten Dateipfaden nicht ignoriert werden.
Nur vollständig inventarisierte nicht betroffene Änderungen ohne beobachteten
A/B-Lauf erhalten einen gesonderten Nichtanwendbarkeitsnachweis.

Der bisherige Byte-/Ausführungsverifizierer aus `collectProtectedAB` ist als
`collectVerifiedABPayload` gemeinsam nutzbar. Es gibt keine zweite Interpretation
von Manifesten, Slotreceipts, unabhängigen Git-Testplänen, Archivgrenzen oder
Payloadbytes. Der Vor-Merge-Pfad liest Producerdateien als gepinnte Gitobjekte des
geprüften Kandidaten; er führt keinen Kandidatencode mit dem Publisher-Token aus.
Der nachgelagerte geschützte Signer behält seine bisherige geschützte lokale
Producer-Bindung und den zusätzlichen Vergleich mit dem promovierten Installer.
Lauf/Attempt/Jobs/Artefakte sowie PR/Refs/Dateien/Workflow werden erneut gelesen.

`mid-source-claim.mjs` ruft diese Abnahme vor dem ersten `acquireAtomicClaim` auf.
Danach folgen ein frischer bestehender Merge-/Ref-Fence, genau eine bestehende
create-only Reservierung und der bereits vorhandene abschließende Ref-Fence.
Die als echte Funktion getestete Reihenfolge stoppt bei Pending, fehlenden oder
falschen Bytes, Scope-/Refdrift und unbekannter Reservierungsantwort. Keine
Claimlöschung/-erstattung, kein Retry und kein Merge- oder Dispatch-Ersatzpfad.
Der Native Adapter akzeptiert nur den bestehenden geschützten Publisher-Host,
dessen exakten Checkout und gebundene PR-/Workflow-/Run-/Attempt-Identitäten;
sein API-Transport ist ausschließlich `gh api -X GET`.

## Grenzen und Bootstrap

GitHub bietet keine gemeinsame Transaktion über alle lesenden Endpunkte und die
create-only Reservierung. Wiederholte Beobachtung, unveränderliche Git-/Artefakt-
IDs und die bestehenden abschließenden Fences begrenzen dieses Fenster; es wird
keine unmögliche globale API-Atomarität versprochen. Ein nach Reservierung
erkannter Drift bleibt ein terminaler Halt mit unverändertem Claim.

Der Publisher lädt bestehenden geschützten Main-Code. Der erstmalige Transport
dieser Änderung kann sich deshalb noch nicht selbst durch seinen neuen Native
Adapter absichern. Dafür ist vor dem einzigen Ready-Ereignis dieselbe vollständige
lesende Originalnachweisprüfung durchzuführen; erst nach qualifizierter Promotion
gilt der neue Executor für nachfolgende Releases. Keine alte Workflowrevision
blind erneut starten und kein automatisches Draft/Ready-Pendeln.

Signatur- und A/B-Admission sind keine Erlaubnis zur produktiven Wiederverwendung.
Der Bericht hält `reuseAuthorized:false` und `releaseAuthorized:false`.
Ein tatsächlich ausführender separater Consumer mit qualifizierter Producer-,
Eingabe-, Signatur-, Zeit- und Bytebindung bleibt vor produktivem Reuse nötig.
Source-, Installer-, Worker-, Pages-, Stable- und Katalog-Gates bleiben vollständig.

## Bisher tatsächlich geprüft

- 58 native isolierte Admission-/Reservierungsfälle erfolgreich: vollständige
  Scopeinventare, Umbenennen/Löschen, Fork/Head/Base/Tree/Ref-/Workflowdrift,
  unvollständige oder fremde Läufe, Zeit-/PR-Assoziation, Readbackdrift,
  No-Claim-bei-Hold, genau eine Reservierung, terminale Unknown-/Nach-Claim-Fehler.
- Gemeinsame Paritätssuite nach allen Erweiterungen: Node22.23.5 498 PASS,
  ein bestehender Skip, kein Fehler; neue Fälle separat 58/58 PASS.
- Bestehende Source-Vertragsregression 257/257 und Workflowbootstrap erfolgreich.
- Echter noch laufender A/B `47527633011` auf #1098 wird vom neuen Adapter
  mit `MID_PROTECTED_AB_LATEST_RUN_NOT_SUCCESS` vor jeglichem Archivdownload
  abgewiesen. Das ist ein lesender lokaler Originalmetadaten-Preflight,
  keine native Publisherausführung oder produktive Abnahme.

## Positiver Originalnachweis vor dem einzigen Ready-Ereignis

Am 05.12.2026 vor Ready um 14:25 UTC tatsächlich zusätzlich ausgeführt:
vollständiger `collectPremergeABAdmission` mit echten Originalmetadaten des
abgeschlossenen nativen A/B47527633011/Attempt1 (25/25 SUCCESS) und allen
22 originalen Archiven, 7.737.693Bytes. API-Originaldigests/-größen, 151 echte
Payloaddateien, 20Slotreceipts/2212Skriptausführungen sowie unabhängig aus echten
Gitobjekten abgeleitete Testpläne und Producerdateien erfolgreich verifiziert.
Synthetischer Merge527005f22b3a4a28684dc3885a57a3a8351f570b,
Treeccba09aee75eea6d7b2f5b719858cc843fd3ac6e. Payload15936360666,
7.407.106Bytes, SHA25605fa734ace339a646d918e4b2719593ab14b658a174cf9e9205f4cdaa61869b6.
Bericht mid.premerge-ab-admission.v1, exactPayloadBytesVerified=true,
releaseAuthorized=false, reuseAuthorized=false. Frische externe Live-Readbacks
der PR-/Main-/Stable-/Run-/Draft-/SHA-Identitäten vor Ready erfolgreich;
der lokale Adapter nutzte gesicherte Originalantworten, keine laufende native
Publisherausführung. Diese Evidenz ist von synthetischen Testfixtures getrennt.

Kombinierte finale Node22-Paritätssuite 498PASS/1bestehenderSkip/0FAIL;
Native Claim-/Merge-/Shellfälle 137/137. Der vorhandene `.572`-Kandidat bleibt
unverändert, Ready genau einmal, vollständiger Source47530451462 gestartet.
Frischer Stable-Intake, vollständige native Nachfolgerabnahme und produktive
Aktivierung dieses Executors stehen weiter aus. Keine Signatur-/Reusefreigabe
oder bereits durch diesen neuen Native Adapter geschützter Merge behauptet.

## Zusätzliche Bindung an die wirkliche Zielversion

Der Vor-Merge-Pfad liest Paketversion und gegebenenfalls das exakt inventarisierte
`MID_RELEASE_TARGET.json` aus den unveränderlichen Kandidaten-Gitobjekten.
Der bestehende `validateReleaseTarget` bleibt maßgeblich; primitive Versionsstrings,
regulärer Target-Blob, tatsächliche Zielversion und vorhandener Prepared-Input
müssen passen. Zwanzig lediglich untereinander konsistente Manifeste mit einer
falschen Releaseversion reichen nicht. Der originale Nach-Promotion-Pfad bleibt
an seine bisherige geschützte lokale Version und den echten Installer gebunden.

Neue Versionstyp-/Target-Gegenproben: 59/59 native neue Fälle;
kombinierte Node22.23.5-Parität jetzt 499PASS/1bestehenderSkip/0FAIL.
Erneuter voller Originalarchive-Preflight auf `.572` bestätigt die aus echten
Gitobjekten abgeleitete Version0.9.85.572, alle22Archive/2212Ausführungen und
denselben unveränderten Tree. Keine zusätzliche CI-Auslösung oder Ready-Mutation.
Zusätzlich fünf negative Mutationen echter abgeschlossener Originalmetadaten
beziehungsweise einer privaten Archivkopie geprüft: gemischter Attempt, fehlender
Job, übersprungene Regression und abgelaufenes Artefakt werden vor Archivdownload
abgewiesen; um ein Bit beschädigtes Originalarchiv vor Git-/Payloadverarbeitung.
Keine Claims, Refs oder Originalnachweise wurden dabei geändert.
