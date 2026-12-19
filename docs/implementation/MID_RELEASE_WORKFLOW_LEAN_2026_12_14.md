# MID Release Konzept 1.53 – umgesetzte Workflow-Verschlankung

Status: gesicherte Quellvorbereitung, keine produktive Aktivierung. Nutzerauftrag
14.12.2026: Datenentkopplung A+C+D und grundlegende Workflow-Verschlankung gemeinsam
fortführen. Grundlage: promovierte `.606`, Main=Stable
`a00739ef38c4b976a2eab23265c60161b4d2a430`. Die unveränderte vorbereitete .607
`7c55962f8bf1446b61873c8bf484521626a10275` ist technische Vorgängerprovenienz,
keine bereits promovierte Basis. Die Branchbezeichnung .609 reserviert keine
Version. Bei tatsächlicher Integration nur das geprüfte Delta auf dem dann
promovierten Stable übernehmen und echtes Target/Spiegel neu qualifizieren.

## Umgesetzte Änderungen

1. Der bestehende Publisher wird durch Source oder A/B geweckt und prüft beide
   Voraussetzungen zunächst nur lesend mit seinem vorhandenen GitHub-Token.
   Derselbe geschützte Checkout und Node-Setup wurden vorgezogen; kein weiterer
   Checkout, Workflow, Job, Scheduler oder Publisher wurde hinzugefügt.
   Der vorhandene Bot-Schreibtoken wird erst nach positiver doppelter Zulassung
   erzeugt. Source-zuerst und A/B-zuerst führen zum selben echten Source-Run.
   Warten ist weder ein Fehler mit verbrauchtem Claim noch eine Freigabe.
2. Der originale gemeinsame Metadata-Planer wird wiederverwendet. Live-Wake,
   vollständige paginierte Datei-/Runinventare, aktuelle geschützte Refs,
   synthetische Eltern/Tree und jeweils neuester Source-/A/B-Versuch sind gebunden.
   Kein Suchen nach einem älteren grünen Versuch. Fremde Id/Path-/Repo-/PR-/Head-
   Zuordnungen, offene oder fehlende Gates und Drift bleiben HOLD. Native
   A/B-Originalarchive und alle auszuführenden Consumer bleiben Aufgabe der
   unveränderten originalen A/B-Zulassung unmittelbar vor dem create-only Claim.
3. Das reine Versionsziel wurde synchron aus Workflow und gemeinsamer A/B-
   Anwendbarkeitsprüfung entfernt. Architektur-/Build-/Transportänderungen
   einschließlich des neuen Rendezvous selbst erfordern weiterhin die komplette
   A/B-Qualifikation. Gewöhnliche Versions-/Produktänderungen benötigen das volle
   Source-Gate und alle Produktgates, aber keine allein vom Target ausgelösten
   25 zusätzlichen A/B-Jobs. Ein tatsächlich vorhandener A/B-Lauf wird weiterhin
   vollständig geprüft und nicht übergangen.
4. Die konkrete ausgewählte Source-ID und ihr Attempt werden vor dem ersten
   Claim erneut in beiden Originalinventaren geprüft. Die signierte native
   Releaseidentität übernimmt diese tatsächliche Source-Identität, auch wenn A/B
   der Weckgrund war. Die bestehende ursprüngliche Source-Beobachtung bereits
   gemergter PRs wird erhalten; ein A/B-Weckereignis ist dort ein No-op.
5. Statusänderungen fremder Unit-/Telemetrieläufe können die bereits erfolgreichen
   beiden Gate-Ereignisse nicht festsetzen. Ihre Mitgliedschaft/Id/Workflow/Head/
   Attempts bleiben über beide Reads gebunden. Änderungen der echten Source-/
   A/B-Zustände bleiben dagegen vollständig entscheidungsrelevant.
6. Der ECMWF-Originaldaten-Canary reagiert nur noch auf seine beiden eigenen
   Workflowspiegel und `tools/ecmwf/**`. Die generische Workflow-Synchronisation
   allein lädt keine unveränderten amtlichen GRIB-Daten mehr. Die 13 bestehenden
   ECMWF-Feld-/Zeit-/NoData-Gegenproben und der echte native Canary bleiben
   erhalten. Kanonische Workflow-Synchronisation bleibt separat Pflicht.

## Vollständige Inventur und Prüfungsebenen

`docs/evidence/mid-workflow-lean-inventory-2026-12-14.json` inventarisiert alle
43 getrackten Workflowquellen mit SHA-256, Triggerblock, Jobs, Rolle und Entscheidung.
Historische GitHub-Serverregistrierungen sind ein anderes Inventar; die Datei
behauptet keine vollständige Liste aktuell aktiver Automations-Watches.

| Ebene | Entscheidung und Begründung |
|---|---|
| Vollständiges Source-Gate | Pro unverändertem qualifiziertem Kandidaten regulär einmal; Source wird zur Ereigniszusammenführung nicht erneut ausgeführt. Änderungen oder echte Fehler benötigen weiterhin neue vollständige Qualifikation. |
| A/B, 20 Regressionen plus 5 Producer/Verifier-Jobs | Nur bei positiv relevantem Scope oder tatsächlich beobachtetem Lauf vollständig erforderlich; keine Matrix-, Byte- oder Consumerkürzung. |
| Installer, unabhängige ausführende Consumer | Bestehende signierte Build-Wiederverwendung und Eingabeprüfung erhalten. Kein weiterer Build eingeführt und keine unbewiesene Ergebnisübernahme aktiviert. |
| Draft-/Unit-/Spezial-QA | Bisherige begrenzte Vorqualifikation bleibt; sie ersetzt keine Source-/Produktionsbelege. Doppelzählung ihrer Tests als neue unabhängige Source-Abnahme wird vermieden. |
| Signatur, Herkunft, Claims und Deployment | Zwingend; bestehende einzige Kette, Serialisierung, Claim-CAS und unbekannte Mutationsabwehr bleiben erhalten. |
| Datenbetrieb und Watchdogs | Durch A+C+D getrennt vorbereitet; keine aktive Überwachung deaktiviert und kein neuer Trigger hinzugefügt. |
| Timing, Revision, Wartung | Bestehende event-/zeitgebundene Berichte erhalten. Kein Timingwert erteilt Freigabe; keine Messprüfung in den Produktbuild hinein kopiert. |
| ECMWF-Canary | Nur der sachfremde Sync-Auslöser entfällt; Originaldatenprüfung bei tatsächlicher Fachänderung bleibt. |

Die 10 Source- und 10 Installer-Regressionen werden nicht allein aufgrund gleicher
Dateinamen gestrichen: die Ebenen prüfen unterschiedliche Quell-/Merge-/Build-/
Signaturidentitäten. Ihr vollständiger Ersatz durch eine gemeinsame Quittung
würde eine zusätzliche native Gleichwertigkeitsabnahme erfordern. Hier wird
die bereits vorhandene qualifizierte Build-Reuse-Kette erhalten, statt eine
weitere neue Wiederverwendungsarchitektur oder einen pauschalen Testskip einzuführen.

## Originale Aufwandsmessung und Grenzen

Original-A/B `49227678756/1`, exakter .607-Head: 25/25 native Jobs erfolgreich,
8.614 Sekunden aufsummierte Joblaufzeit = 143 Minuten 34 Sekunden. Original-
Source `49231016123/1`: 14 erfolgreiche und zwei ausdrücklich übersprungene
Jobs; erfolgreiche Joblaufzeit 6.067 Sekunden = 101 Minuten 7 Sekunden.
Diese Summen sind keine Critical-Path-/Queue- oder Rechnungswerte und keine
gemessene Einsparung. Originale Job-IDs/Start/Ende stehen in
`docs/evidence/mid-workflow-lean-original-timings-2026-12-14.json`.

Das Weglassen eines nicht anwendbaren A/B-Laufs vermeidet die 25 Jobs dieser
Workflowform. Die historische Laufzeit ist nur ein einzelner Vergleichspunkt;
der neue lesende Rendezvous hat 14 GETs bei einem Einseiteninventar sowie einen
GET auf den eigenen nativen Publisher und behält den vorhandenen Setupaufwand.
Der zusätzliche letzte Source-Fence nutzt die bestehenden Vor-/Nachinventare
der A/B-Zulassung ohne weitere GETs. Keine behauptete Nettoersparnis vor realem
Nachweis; P50/P95 und normale Produktions-/Konkurrenzabnahme sind n/a.

## Freigabe- und Abnahmegrenzen

Die laufende .607-Recovery `49241767127/1` blieb unverändert. Ihre vollständige
Live-Vorprüfung ist grün; die Übernahme der persönlichen Owner-Approval durch
den Agenten wurde vom automatischen Sicherheitsreview ausdrücklich abgelehnt.
Keine alternative Approval-API, fingierte native Bestätigung, Schutzlockerung
oder indirekte Umgehung wurde verwendet. Main/Stable blieben .606.

Vor produktiver Nutzung: tatsächliche .607-Promotion, frische Stable-Komposition
mit A+C+D, exakte native Unit-/Draft-/Source- und vollständige Architektur-A/B-
Prüfung dieser Änderung, normale Source→Bot→Installer→betroffene Deployments→
Stable→Katalog-Kette. Danach echte Source-zuerst/A/B-zuerst- und gleichzeitige
Ereignisse, kein vorzeitiger Token/Claim, genau eine signierte Source-/Dispatch-
Identität sowie No-op bei spätem A/B nach Merge nachweisen. Lokale Fixtures
belegen keine native GitHub-Event- oder Produktionsabnahme. Die gewöhnlichen
Owner-/Review-/Security-Gates werden durch diesen Vertrag nicht übersprungen.

Offizielle Dokumentation, 14.12.2026: GitHubs `workflow_run`-Ereignisse wecken bei
mehreren Workflow-Namen nach einem einzelnen Abschluss; die UND-Zulassung muss
der vorhandene Publisher selbst prüfen. Privilegierter Code wird nur aus dem
geschützten Workflow-SHA geladen, niemals aus PR-Artefakten ausgeführt:
https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run

## Unabhängige Reviewkorrekturen

Die unabhängige statische Prüfung der ersten gesicherten Umsetzung fand zwei
wichtige Diagnose-Regressionsfälle: Der neue A/B-Weckgrund wurde vom bisherigen
Review-Halt-Quittungsproduzenten nicht akzeptiert; außerdem verlangte dessen
Verbraucher noch die historische Token-vor-Checkout-Reihenfolge. Beide Fälle
blockierten weiterhin jeden Merge, unterbrachen aber die bisherige Diagnosekette.

Der Quittungsproduzent hält nun den ursprünglichen A/B-Weckgrund unverändert
und liest den separat ausgewählten echten Source-Lauf und dessen Attempt mit
zwei GETs unabhängig zurück. Er prüft deren Repo/PR/Head/Base/Branch/Attempt und
Erfolg, bevor die ursprüngliche ausschließlich diagnostische v1-Quittung mit
der wirklichen Source-Identität entsteht. GITHUB_EVENT_PATH wird nicht verändert
und A/B niemals als Source ausgegeben. Negative und tatsächlich ausführende
Writer-Tests decken den Weg ab. Der native Verbraucher unterstützt die exakten
historischen und aktuellen Schrittprofile und prüft das aktuelle Profil anhand
der tatsächlichen ausgelieferten Workflow-Reihenfolge. Skips, Fehler, falsche
Reihenfolge und fehlende Archivierung bleiben HOLD. Bestehende Akteursbindung
wird erhalten: Abweichende Source-/Publisher-Akteure sind weiterhin nicht
qualifiziert; keine pauschale Lockerung aus der neuen Weckmöglichkeit.

Lokale Qualifikation auf der vollständig gesicherten ersten Umsetzung:
937 Paritätstests, 936 PASS, kein FAIL und ein beabsichtigter historischer SKIP;
171 fokussierte Rendezvous-/Premerge-/Shadow-Fälle PASS, 162 Claim-/Merge-/
Dispatch-/Quittungs-Gegenproben PASS, Sicherheits- und Workflow-Sync-Prüfung PASS,
13 ursprüngliche ECMWF-Fachtests PASS. Die anschließenden Reviewkorrekturen
benötigen ihre eigene genaue finale Test-/SHA-Bindung; die genannten historischen
Ergebnisse werden nicht auf einen geänderten Head umetikettiert. Native
GitHub-/Produktionsabnahme und tatsächliche Einsparungen bleiben offen.

Target-only A/B scope: MID_RELEASE_TARGET.json contains the one-time version
transition; by itself it changes neither executable source, build inputs nor gate
implementation. Its from/to binding is still mandatory in the full Source and
SHA-bound Publisher/Installer. All executable/contract/build inputs retain A/B
trigger coverage. Thus a target-only edit is deliberately excluded from both
workflow path filters and AB_TRIGGER_PATHS; combining it with any such input still
requires the complete original A/B. The earlier blanket protected-path advice is
superseded for this metadata-only path; no gate outcome may be invented from it.

While the candidate remained Draft after its Source cancellation, the exact
bounded historical association repair was integrated into this same candidate:
a prepared descendant Draft may additionally contain an original Source commit,
while the original introducing merged PR and exact merge remain uniquely
identified. Repeated exact live reads, complete bounded Source-to-descendant
ancestry, trusted canonical Draft version/branch and unchanged original
head/base/merge/time are mandatory. Ready/foreign/closed/ambiguous/truncated or
drifting associations still HOLD. This changes neither original Source authority
nor claims and never permits a replay of the failed .607 postqualification.
The focused 43 association cases pass. New complete native qualification remains
required before normal Source entry. This avoids deferring a known read-only
association defect into the next promoted successor controller.
