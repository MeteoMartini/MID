# setup-node 7.2.0: vollständiger vorbereiteter Nachfolger zu #1111

## Quelle, Grenze und Reihenfolge

Die tatsächliche Integrationsbasis ist die veröffentlichte **.606**
`a00739ef38c4b976a2eab23265c60161b4d2a430`, Tree
`329adafbc393a4126127f1234fb41ba133728b07`. Die Vorregistrierung des nativen
Installerprofils `276f70cdf8e02c58b58a34c70200ca8b162cfeaf` ist damit promoviert:
siehe [geschützter Dispatcher auf .606](https://github.com/MeteoMartini/MID/blob/a00739ef38c4b976a2eab23265c60161b4d2a430/tools/ci/mid-installer-dispatch.mjs),
[.606-Notes](../releases/MID_RELEASE_NOTES_0.9.85.606.json) und
[veröffentlichte .606](https://github.com/MeteoMartini/MID/releases/tag/v0.9.85.606).
Die aktiven Installerworkflows der .606 behalten noch das vorherige Profil
`be39a205c29eef23481544b38c9b2534be924955`; der gesonderte Nachfolger aktiviert
erst nach seiner eigenen vollständigen Gate-Abnahme das bereits registrierte Profil.

Das lokale `MID_RELEASE_TARGET.json` beschreibt den Kandidaten **.606 → .607**.
Target und Draft reservieren keine Version und autorisieren weder Queue, Ready,
Claim, Merge noch Veröffentlichung. #1111 bleibt bis zum tatsächlich belegten
Stable-Transfer seines vollständigen Umfangs offen. Source-Versionsspiegel
bleiben .606 bis zum autorisierten Installer.

Historischer Ausgang der lokalen Vorbereitung war Integrationscommit
`acaea34584b942ca3b751e82a0c7620241677651` auf .605
`a5d9d4606a8ee954ce418fd4ba75f737d088ad2e`. Die unten dokumentierten lokalen
Vorprüfungen gehören zu diesem ursprünglichen Donor. Sie werden nicht als
neue .607-Produktionsabnahme ausgegeben.

## Exakter Pin und fachlicher Nutzen

Primärquellen aus der vorherigen unabhängigen Prüfung:

- [Offizielles Release v7.2.0](https://github.com/actions/setup-node/releases/tag/v7.2.0)
  vom 02.12.2026, direkter Commit
  `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`.
- [Vollständiger Vergleich zu 7.1.0](https://github.com/actions/setup-node/compare/949feb2413d6458794dcd2491c4babbbce0c15c1...8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce),
  sechs Commits vorwärts ohne Rückstand.

Die Änderung verbessert den Manifestabruf bei GitHub-API-Rate-Limits, korrigiert
die GitHub-/Mirror-Tokenzuordnung und vermeidet Prereleases bei allgemeinen
Versionsaliasen. Alpha-Fallback bleibt opt-in und standardmäßig deaktiviert.
MID verwendet weiterhin den exakten Node-Pin `22.23.5`; die Action selbst
bleibt auf Node 24. Weder neue Mirror-/Token-Inputs noch Cache-, Versions-,
Trigger-, Job-, Berechtigungs- oder Runnerregeln werden eingeführt. Ein
gemessener MID-Laufzeit-, P50-/P95- oder Sicherheitsgewinn ist nicht belegt.

## Vollständiger konsistenter Umfang

| Bereich | Änderung |
| --- | --- |
| 27 aktive `.github/workflows` | Exakter setup-node-SHA und Versionskommentar; Source-/A/B-Workflow ergänzen im kombinierten Nachfolger außerdem den gesondert geprüften Browserbeleg-Upload |
| 27 kanonische `ci/github/workflows` | Derselbe Pinwechsel; vollständige Bytegleichheit zu aktiven Spiegeln |
| `workflow-patches/install-mid.yml`, `workflow-patches/deploy.yml` | Bestehende Spiegel desselben kanonischen Inhalts |
| `ci/github/staged/native-install-mid.yml` | Dieselben sechs Installer-Pinwechsel |
| `scripts/sync-github-workflows.mjs` | Neuer fester Soll-SHA und Kommentar; bestehender Sync-Umfang unverändert |
| Sechs bestehende Pin-/Workflowregressionen | Exakt neuer Sollpin; zusätzliche globale Node-Pin- und Sync-Idempotenzprüfung |
| Dependency-Policy | Vorangestellter aktueller Kandidatenvertrag; historische Abschnitte unverändert |

Die sechs bestehenden Regressionen sind
`test-approved-dependency-upgrades-09570.mjs`,
`test-build-parity-0985377.mjs`,
`test-chatgpt-github-write-contract-098510.mjs`,
`test-dependency-actions-maintenance-096673.mjs`,
`test-github-actions-v7-sync-09570.mjs` und
`test-widget-export-automation-0985178.mjs`, jeweils unter `scripts/`.
Kein Gate, negativer Fall oder Grenzwert wird entfernt oder gelockert.

Für das ursprüngliche Infrastruktur-Donordelta bestanden die 57 Workflow-/
Referenzänderungen ausschließlich aus dem vollständigen Action-Pinwechsel mit
Versionskommentar; dessen Rücktransformation wurde bytegenau geprüft. Im
kombinierten Nachfolger ergänzen `build-parity-qualification.yml` und
`chatgpt-pr-gate.yml` samt kanonischen Spiegeln zusätzlich gepinnte Uploads der
vollständigen ShortTerm-Browserbelege. Diese vier Workflowänderungen sind keine
Pin-only-Änderungen und werden separat abgenommen. Die bestehenden Jobs,
Berechtigungen, Zeitlimits und Budgets bleiben erhalten; die vier Installer-
Referenzen behalten exakt das unten benannte vorregistrierte Profil.

Die vier Installer-Referenzen müssen identisch den bereits separat
vorregistrierten Git-Blob `276f70cdf8e02c58b58a34c70200ca8b162cfeaf` ergeben.
Sechs inverse Pinwechsel stellen exakt den alten nativen Blob
`be39a205c29eef23481544b38c9b2534be924955` wieder her. Historische native und
Legacy-Registrierungen, die unabhängigen Recovery-Grenzen sowie insbesondere
`tests/fixtures/github/build-parity-pre-image-242ae83.yml` bleiben unverändert.
Es gibt keine neue Profilfreigabe in diesem Delta.

## Vorhandener geschützter Zulassungsweg

Der reguläre Nachfolgercontroller in
`tools/ci/activate-release-successor.mjs` bleibt vollständig unverändert.
`inspectReleaseSuccessor` prüft genau einen eingereihten eigenen Draft,
geschützte und identische aktuelle Main-/Stable-Refs, exakte Base/Head-Identität,
kanonischen nächsten Versionsbranch, vollständiges passendes Release-Target,
vollständige vorwärtsgerichtete Ancestry und Datei-Inventare sowie wiederholte
Queue-/PR-/Ref-Readbacks. Diese Zulassung verlangt keine Bytegleichheit der
Kandidatenworkflows mit Stable und erlaubt dadurch einen regulären fachlich
qualifizierten Workflow-Nachfolger.

`ci/github/workflows/attested-source-qualification.yml` aktiviert diesen
Controller ausschließlich nach dem erfolgreichen ursprünglichen Installer-
`workflow_run` und den bestehenden unabhängigen Source-/Signatur-/A-B-Prüfungen.
Er lädt den geschützten promovierten Controller, prüft die tatsächliche Promotion
und Claim-Policy erneut, erwirbt genau einen unveränderlichen Nachfolgerclaim,
prüft nochmals denselben Kandidaten und führt höchstens eine Ready-Anforderung
mit exaktem Readback aus. Das Ergebnis verlangt anschließend vollständige neue
Source-Gates; es gewährt selbst keine Merge- oder Releaseberechtigung.

Für den natürlichen Anschluss muss der Koordinator nach der tatsächlichen
Vorgängerpromotion rechtzeitig die frische Stable-Integration, den tatsächlichen
Zielvertrag, kombinierte exakte Draft-QA und Reviews abschließen und genau einen
zulässigen Draft einreihen, bevor der ursprüngliche Controller seine Queue liest.
Keine frühzeitige Queue-Aufnahme aus einem nur lokal vorbereiteten Baum und
keine Umdeutung alter grüner Prüfungen.

Der getrennte Owner-Kommentar-Host in
`tools/ci/successor-recheck-native.mjs` prüft zusätzlich dieselben
`release-timing-audit.yml`-Bytes an Stable und Kandidat. Diese vollständige
Pinumstellung verändert die Datei und muss dort unverändert mit
`MID_NATIVE_RECHECK_WORKFLOW_BLOB` abgewiesen werden. Kein Entfernen dieses
Schutzes, kein alternativer Kommentar und kein isolierter Retry des mutierenden
Nachfolgerjobs. Falls der ursprüngliche Controller bereits leer beziehungsweise
wartend abgeschlossen ist, ist ausschließlich das vorhandene explizite
Late-Preparation-Verfahren aus `MID_RELEASE_TRAIN_PREPARATION.md` neu zu prüfen:
promovierten GET-only-Planner, echte Originalevidenz, unveränderte Stable,
Attempt 1, zweifach belegte Claim-Abwesenheit und den ersten Producer samt allen
abhängigen Verifiern. Diese Vorbereitung führt keine solche Aktion aus und
behauptet keine bereits zulässige Wiederholung.

## Risiken und noch erforderliche Abnahme

- Vorregistrierung ist auf der oben belegten .606 promoviert. Wird diese Basis
  unklar oder der Installer später anders verändert, gilt HOLD; der geschützte
  Publisher darf unbekannte Bytes weiterhin ablehnen. Nicht gleichzeitig Registrierung und Aktivierung als
  Ersatz für die zweistufige Vertrauenskette behandeln.
- Alle pinberührten Workflowbytes ändern sich. Source, A/B, Installer, Signer,
  Consumer, Worker-/Pages-/Daten- und Postqualifikation müssen die neue Action
  tatsächlich am exakten neuen HEAD ausführen. Lokale Quell-/Fixturetests sind
  kein GitHub-Action- oder Produktionsnachweis.
- Der A/B-Trigger bleibt anwendbar, unter anderem durch die Installer-,
  Publisher-, Attestierungs- und A/B-Workflowpfade. Keine Nichtanwendbarkeit aus
  dem kleinen semantischen Pinwechsel ableiten.
- Alte Dependency-/Release-Notizen und Preimage-Fixtures enthalten bewusst den
  alten Pin; ein globaler Austausch würde historische Nachweise beschädigen.
- Der Infrastruktur-Donor ändert keinen App-/Worker-Quellcode oder Lockfile.
  Die getrennten fachlichen Änderungen im kombinierten PR sind eigenständig
  qualifiziert und ausdrücklich Teil seiner Worker-/Produktgates. Die installierte
  Node-Version bleibt unverändert. Laufzeit-, Geräte- und Online-Gates
  bleiben getrennt von lokalen statischen/Fixture-Nachweisen ausgewiesen.
- Rücknahme vor Merge: Draft halten. Nach Merge ausschließlich vertragliche
  Recovery oder qualifizierter Gegenrelease; kein Ref-Reset oder erneuter
  unklarer Dispatch.

Vorgeschlagene spätere Nutzer-Notiz ohne Versionsreservierung: „Die technische
Vorbereitung von Updates verarbeitet temporäre GitHub-Begrenzungen zuverlässiger.
Das etablierte Prüf- und Veröffentlichungsverfahren bleibt erhalten.“

## Historische lokale Prüfevidenz der ursprünglichen Vorbereitung

Laufzeit: Node `24.24.0`, Python `3.12.16`, offline gecachtes Vitest `5.0.2`.
Der in MID vorgeschriebene tatsächliche Node-`22.23.5`-/GitHub-Actions-Lauf bleibt
Bestandteil der nachfolgenden nativen QA; kein lokaler Versionswechsel.

| Prüfung | Beobachtetes Ergebnis |
| --- | --- |
| Die sechs geänderten Pin-/Workflowregressionen gemeinsam mit Claim-, nativer Installer-, Preflight-, Nachfolger- und Recheck-Prüfung | 1.125 bestanden, 0 Fehler, 1 unverändert übersprungene historische opt-in Liveplan-Diagnose; 152,176 Sekunden |
| Python Pages-/Katalog-/Profilregression | 57 bestanden, einschließlich neuer und historischer Profilmatrizen |
| Sieben betroffene Workflow-Vitest-Dateien | 47 bestanden, 1 geerbter Reporterformatfehler im PR-Intake-Wrapper |
| Expliziter Workflow-Sync | Kein Update; gesamtes Kandidatendelta bytegleich vor/nach Sync |
| Tatsächliche vorherige/nachfolgende Timing-Workflowbytes mit synthetischen GET-Adaptern | Normaler Controller prüft den exakt eingereihten Kandidaten; Kommentar-Host verweigert korrekt `MID_NATIVE_RECHECK_WORKFLOW_BLOB` |
| Workflow-Rücktransformation, vier Installer-Referenzen, historische Fixtures und Whitespace | Exakte Pin-only-Änderung und unveränderte Schutz-/Historienbytes |

Der Vitest-Fehler stammt aus dem unveränderten Basis-Wrapper
`tests/unit/mid-pr-intake.test.ts`: Er erwartet TAP-Zeilen `# fail 0` und
`# pass 20`, während der lokale Node-24-Standardreporter `ℹ fail 0` und
`ℹ pass 20` ausgibt. Alle 20 darin ausgeführten Intake-Tests bestehen.
Der Koordinator behebt die Reporterwahl separat im Vorgänger; diese Vorbereitung
verändert weder den Wrapper noch seine Assertions. Nach Übernahme auf die
tatsächlich promovierte Basis muss die kombinierte gezielte Vitest-Abnahme
erneut grün nachgewiesen werden. Der beobachtete rote Wrapper wird nicht als
bestanden umgedeutet.

Die übersprungene Node-Diagnose ist unverändert ausschließlich für den
historischen PR-/Branchlauf `codex/v0.9.85.544-pinned-plan-serial-qa` aktiviert.
Kein regulärer Test wurde für diese Aktualisierung deaktiviert.

Die natürliche Controllerprobe verwendet ausschließlich synthetische
Refs/PR-Antworten und echte lokale Workflowbytes, ohne Netzwerk oder Mutation.
Sie belegt einen Codepfad und den erhaltenen negativen Host-Schutz, keine
tatsächliche Queue-, Claim-, Ready- oder Source-Abnahme.
