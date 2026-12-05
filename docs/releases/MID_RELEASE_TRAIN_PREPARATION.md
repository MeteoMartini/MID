# MID – parallele Vorbereitung von Release-Trains

Diese Arbeitsregel gilt für vom Nutzer autorisierte Folge-Releases. Sie schafft keine neue autonome Aufgabe oder Berechtigung und ersetzt keine bestehenden Verträge.

## Zwei getrennte Arbeitsstände
- Genau ein produktiver Release-Train durchläuft Source-Gate, SHA-Bot-Merge, serverseitiges ZIP, Installer, betroffene Worker/Pages, Stable-Promotion und Katalog.
- Während dessen Laufzeit werden priorisierte Folgepakete auf autorisierten chatgpt/*-/codex/*-Branches vorbereitet: vorhandene Spezial-PRs abgleichen, überlappende Scopes konsolidieren, Herkunfts-SHAs sichern, semantisch integrieren, Regressionen und Reviews bearbeiten, Nutzer-/Technik-Notes und Scope-Abschlussliste fertigstellen.
- Ein Folge-Draft ist nicht mergebar allein weil seine Einzelbausteine grün waren. Bereits kombinierte Prüfungen immer an den exakten HEAD binden. Kein zweiter Ready-Release/Publisher vor vollständiger Vorgängerpromotion.
- Folgepakete nach Priorität, fachlichem Zusammenhang und Risiko schneiden. Kleine vollständige Pakete bevorzugen; offene Abnahme eines unabhängigen Themas darf einen geprüften disjunkten Train nicht unnötig blockieren. Keine Mindestzahl an PRs oder künstliche Bündelung.
- Pro Paket festhalten: Owner-PR, Quellen-/Basis-/HEAD-SHAs, Pfade und Überschneidungen, echte QA-/Review-Belege, ausstehende Geräte-/Originaldatenprüfungen, Release-Notes, Rollback sowie vollständig/teilweise erledigte Issues. Keine historischen grünen Resultate umetikettieren.

## Nach Vorgängerpromotion
1. Main/Stable/Version/Baseline/SoT/Verträge/Rulesets/Rechte sowie parallele PRs frisch prüfen. Bei Drift oder unklarer Provenienz fail closed.
2. Vollständigen neu promoteten Stable-Baum bewahren und nur gesichertes verifiziertes Delta übernehmen. Vor Synchronisation unveröffentlichte Arbeit SHA-verifiziert sichern; kein alter Vollbaum, kein Force-Push.
3. Release-Target an tatsächliche Ausgangs-/Zielversion binden, Notes prüfen; Versionsspiegel ausschließlich im etablierten Installerpfad.
4. Kombinierte QA/Reviews für tatsächlichen neuen HEAD ausführen und dann genau den nächsten Kandidaten regulär Ready markieren. Bestehende Gates bleiben obligatorisch; Vorbereitungsarbeit autorisiert keinen Direktmerge.
5. Vollständige Promotion und Katalog belegen. Erst dann vollständig gelieferte Original-PRs/Issues mit konkretem Release-/Scope-Nachweis schließen; partielle und überholte Scopes ausdrücklich disponieren, Restaufträge erhalten.

## Effiziente Begleitung
Automatische Gates ohne Eingriffsgrund laufen lassen; währenddessen konkret nächste Pakete vorbereiten. Bei Fehler anhand originaler Logs eingreifen. Kein blindes Wiederholen unklarer Aktionen, keine Retry-Schleife, keine Schutz-/Timeout-/Testlockerung zur Beschleunigung. Keine Hintergrundüberwachung, automatische Folgeinferenz oder Zeitplanung behaupten, die nicht tatsächlich eingerichtet wurde.

## Explizite maschinenlesbare Parallelvorbereitung (CD-Abschluss-QA)

Der bestehende read-only Manifest-Preflight unterstützt `candidateMode: parallel-preparation` mit Schema 1, exakten `mainSha`, `stableSha`, `predecessor: {pr, headSha}` und `changes: [{pr, headSha}]`. Nur offene Draft-Nachfolger; Vorgänger ist ein exakter Ready-PR vor Merge oder ein gemergter PR mit begrenzter Stable→Main-First-Parent-Kette während der Veröffentlichung. Zweifache vollständige SHA-gebundene Compare-Inventare und Ref-/PR-Readbacks prüfen Pfadüberschneidungen inklusive Rename-Quellen. Der Modus bleibt rein beratend, `validForIntegrationReview`, `readyAuthorized`, `writeAuthorized` und `releaseAuthorized` sind immer false; keine Versionsreservierung. Nach Promotion frische Stable-Integration und erneute vollständige QA erforderlich. Keine neue Automation, kein zusätzlicher produktiver Train, keine Änderung der bisherigen Freigabepfade. Native exakte Draft-QA vor jeder Aufnahme.

### Live-Übergangssemantik (CD-Abschluss-QA)
Bei einer nachweislich laufenden Vorgänger-Veröffentlichung kann GitHub für einen unveränderten Draft noch die alte PR-Basis liefern. Ausschließlich im beratenden Parallelmodus sind der gepinnte Stable-SHA und die explizit verifizierten First-Parent-Kettenglieder bis Main zulässig; ein fremder SHA, eine geänderte Identität oder ein abweichender Vorgänger-Squash-Tree führen zum HOLD. Konflikte werden auch für Pfad-Präfixe an Segmentgrenzen und beide Rename-Seiten ausgewiesen. Nach Promotion weiterhin vollständige frische Requalifikation, keine Berechtigung aus diesem Ergebnis.


## Verbindlicher Queue-Abschluss und verspätete Vorbereitung

Für bereits autorisierte Folgearbeit muss der bestehende ChatGPT-Koordinator nach jeder frischen Stable-Integration und exakten kombinierten Draft-QA die Queue abgleichen: genau ein fachlich qualifizierter Kandidat auf chatgpt/v<Zielversion>-... oder codex/v<Zielversion>-..., tatsächliches MID_RELEASE_TARGET, nachgewiesene neue Stable-Ancestry, keine offene relevante Reviewblockade oder konkurrierende Source-PR. Erst dann mid-cd-successor ausdrücklich einreihen und PR/Head/Label zurücklesen. Historische Intake-Branches nicht allein mit einem Label als releasefähig ausgeben; bei einem nötigen kanonischen Nachfolger die exakten Original-SHAs/Blobs und QA-Historie erhalten, konsolidierte alte Drafts SHA-gebunden als ersetzt dokumentieren. Keine zweite Implementierung.

Der geschützte Controller unterscheidet nun eine tatsächlich leere Queue von SUCCESSOR_PREPARATION_REQUIRED: Ein eigener Draft mit einem auf die aktuelle Version bezogenen Release-Target nennt PR/Head und fehlende Registrierung, kanonischen Branch oder Zielvertrag. Alte/auswärtige/Ready-Drafts erzeugen keine Aktivierungsberechtigung. Nur nachgewiesenes HTTP404 bedeutet fehlendes Target; 403, Timeout oder beschädigte Git-Bytes bleiben Fehler. Auch vor einem leeren Ergebnis werden die komplette Queue und geschützte Refs erneut geprüft. Ein erfolgreicher Prüfjob mit Wartestatus ist kein erfolgreicher Ready-Versuch.

War der echte Post-Promotion-Lauf bereits leer, ist der sichere Anschluss eine einmalige erneute vollständige Nachabnahme auf derselben unveränderten Stable, kein neuer Build:

1. Den Promoted-Stable-vertrauenswürdigen Controller mit --plan-recheck <qualificationRunId> <stableSha> <version> rein lesend ausführen oder dieselbe exportierte planSuccessorRecheck-Funktion über den bestehenden GitHub-GET-Connector auswerten. Vorherigen Plan niemals nach Drift weiterverwenden. Der Aufruf erzeugt weder Label noch Claim noch Ready.
2. Nur bei SUCCESSOR_EMPTY_PASS_RECHECK_ELIGIBLE und laufendem autorisierten Nutzerauftrag die Originaldaten unmittelbar erneut prüfen und die bestehende GitHub-Job-Rerun-Aktion EINMAL mit dem ausgegebenen jobId aufrufen. Das ist der erste PRODUCER, nicht emptyPassJobId. Alle abhängigen Signatur-/A-B-Verifier und der Controller müssen frisch laufen. Kein neuer Scheduler, keine neue Berechtigung und kein separater Publisher.
3. Native Run-/Attempt-/Job-Readbacks sichern. Bei unklarer Mutation ausschließlich lesen, nie erneut starten. Attempt>1, bestehender Claim, tatsächliche/unklare frühere Aktivierung, manuelle Attestation oder Drift sperren diese automatische Anschlusslane.
4. Erst SUCCESSOR_READY_SOURCE_GATES_REQUIRED, unveränderte native Ready-PR und tatsächlicher neuer vollständiger Source-Gate-Run am exakten Head belegen die Aktivierung. Alle weiteren Gates bleiben zwingend. Erfolgs- und Wartestatus ausdrücklich auseinanderhalten.

Kein dauerhafter Hintergrundprozess wird durch diese Arbeitsregel eingerichtet. Sie schließt die Anschlussarbeit des vorhandenen Koordinators für nutzerautorisierte Trains; laufende eigenständige Watches werden weder ersetzt noch verändert. Operative vollständige automatische Einreihung/Aktivierung bleibt bis einem echten qualifizierten nativen Lauf NOT VERIFIED.

