# MID Agent-Release-Vertrag · MID 17.7.26

## Ziel

Agentenänderungen werden nicht mehr als manuell hochzuladendes Release-ZIP übergeben. Der Normalweg ist ein Quellcode-PR aus einem `chatgpt/*`- oder `codex/*`-Branch desselben Repositories.

## Verbindlicher Ablauf

1. Agent ändert ausschließlich den Quellstand auf Basis des aktuellen `mid-stable`-Stands.
2. Ein PR gegen `main` startet `MID ChatGPT/Codex Source-PR Gate`.
3. Das Source-Gate prüft Struktur, Lockfile, Abhängigkeiten, vollständigen Produktionsbuild, Regressionen, iOS-Web-Hülle und weiterhin die serverseitige Release-Paketierung als Vorprüfung in beiden Transportmodi. Diese Prüfung wird im nativen Modus nicht übersprungen. Erst nach dem geschützten Merge bindet der Publisher gemäß Schritt 5 den tatsächlichen Quelltransport: Legacy-Release-ZIP oder qualifizierte Git-Tree-Projektion. Die Source-Vorprüfung erzeugt dadurch keinen obligatorischen Quellcode-ZIP-Commit.
4. Nur bei grünem Gate darf `MID Agent Source Release` den PR automatisch per Squash-Merge zusammenführen.
5. Derselbe geschützte Publisher bindet den qualifizierten typisierten Quelltransport gemäß `docs/releases/MID_RELEASE_TRAIN_PREPARATION.md` und startet den bestehenden `install-mid.yml` ausdrücklich. Im qualifizierten `git-tree-v2`-Modus ersetzen exakter Merge-/Tree-SHA und unabhängig verifizierte Projektion den obligatorischen Quellcode-ZIP-Commit; historische Legacy-Paket-/Event-SHAs bleiben ausdrücklich getrennt.
6. Der vorhandene Installer bleibt die Release-Autorität für erneute Verifikation, Worker-Entscheidung, Pages-Deployment und Promotion nach `mid-stable`.
7. Der Browser-/iPhone-ZIP-Upload bleibt ausschließlich Notfall-Fallback.

Der [zentrale Transportvertrag](../releases/MID_RELEASE_TRAIN_PREPARATION.md) entscheidet über die Aktivierung. Der jeweils promovierte zentrale Vertrag und die geprüfte Transportpolicy bestimmen den Betrieb. `git-tree-v2` ist produktiv promoviert; ein unpromovierter Text, Plan oder Probe aktiviert keinen Transport. Legacy-Paket-/Eventidentitäten bleiben ausschließlich für ihre historischen Belege und ausdrücklich zulässige Recovery getrennt; kein impliziter ZIP-Fallback. [Historische Migrationsbelege](../releases/MID_GIT_NATIVE_RELEASE_V2_MIGRATION.md) und vertragliche Recovery bleiben erhalten.

## Fortsetzungsauftrag und Freigabe

Ein MID-Auftrag wie „fortsetzen“, „fahre fort“, „veröffentlichen“ oder „nutze den etablierten Veröffentlichungsweg“ autorisiert Agenten verbindlich, den vorstehenden Normalweg vollständig weiterzuführen: Source-PR, grünes Gate, regulärer geschützter Merge, Installer, Deployment und Stable-Promotion.

Eine erneute Nachfrage beim Beginn eines neuen MID-Chats ist nicht erforderlich. Agenten halten nur bei einem echten Blocker an: einem roten oder noch laufenden Pflichtgate, einem Konflikt, fehlenden Berechtigungen, einer geänderten PR-Spitze, einer sicherheitsrelevanten Auffälligkeit oder einer fachlich nicht ableitbaren Produktentscheidung. Sie umgehen dabei niemals Schutzregeln, force-pushen nicht und promoten `mid-stable` nicht manuell.

Der Status der generischen Repository-Auto-Merge-Funktion ermächtigt keine zusätzliche Mergeinstanz. Auch dann bleibt ausschließlich der bestehende kontrollierte SHA-gebundene MID-Releasebot nach vollständigem Source-Gate zuständig; Installer-/Promotion-Gates und typisierte Transportbindung bleiben unverändert verpflichtend.

## Fehlerbehandlung

`MID Release Self-Heal` darf ausschließlich klar als temporär klassifizierte Infrastruktur-/Netzwerkfehler automatisch erneut ausführen, höchstens bis zum dritten Workflow-Versuch. Dazu zählen insbesondere kurzzeitige Registry-, Netzwerk-, Rate-Limit-, Pages- oder Upstream-Fehler.

Deterministische Code-, Typ-, Build-, Regressionstest-, Sicherheits- und unbekannte Fehler werden nicht automatisch durch CI umgeschrieben. Sie blockieren den Release. Damit verhindert MID, dass ein automatischer Reparaturversuch fachliche oder meteorologische Logik unbeaufsichtigt verändert.

## iPhone-Vertrag

Nach Aktivierung der Workflows ist das Endgerät für den Releasepfad unerheblich. Ein Auftrag aus ChatGPT auf dem iPhone genügt; Build, Prüfung, Paketierung, Merge und Veröffentlichung laufen serverseitig in GitHub Actions. Ein manueller GitHub-Dateiupload ist im Normalbetrieb nicht erforderlich.
