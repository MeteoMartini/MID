# MID – früher Source-Release-Branchfilter (#697)

## Aufgefrischter Vorbereitungsstand vom 03.12.2026

- Geprüfte Basis: mid-stable=main v0.9.85.561, `ca8924e75a2e7d2d004eee369e62f9b9341a8a69`.
- Vorhandener Owner #697; ursprünglicher Kandidat `c56e3ac65883b14bf60e5aa882faccbb3ebe664f` bleibt als Commit-Elternhistorie erhalten. Kein weiterer PR und kein zweiter produktiver Train.
- Stable besitzt bereits Erfolgs-, PR-, Repository- und Branchgrenzen auf Job-Ebene. Der noch fehlende frühe `workflow_run.branches`-Filter wird selektiv ergänzt. Historische vollständige Workflows und veraltete Installer-Aufrufe werden nicht übernommen.

## Verhalten und Schutz

Nur abgeschlossene Läufe des unveränderten `MID ChatGPT/Codex Source-PR Gate` auf `chatgpt/**` oder `codex/**` können den Folgeworkflow anlegen. Copilot-, Replit-, Dependabot- und andere Branches werden früh ausgefiltert. Der Filter ist keine Releasefreigabe. Gleicher Repository-Ursprung, erfolgreicher PR-Run, bestehender SHA-gebundener Reviewguard, atomarer Claim, geschützter Merge, serverseitiges ZIP und Installer mit exaktem `expected_package_sha` bleiben zusätzlich verbindlich. Berechtigungen, Actions-Pins, Concurrency und alle Job-/Step-Bodies bleiben bytegleich zu Stable.

GitHub beschreibt den Filter auf den Branch des auslösenden Workflows: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#limiting-your-workflow-to-run-based-on-branches . Wirksam wird die neue Triggerkonfiguration erst über den bestehenden vollständigen Releasepfad auf dem Default-Branch.

## Qualifizierung und Freigabegrenze

Die bestehende Pflichtregression `scripts/test-github-workflow-bootstrap-08263.mjs` prüft beide Workflow-Spiegel und zwölf gezielte unsichere Mutationen: falsche/fehlende/zu enge Branchfilter, Copilot-Jobfreigabe, fehlendes Success-/PR-/Repository-Gate, abweichender Merge-SHA, fehlender Reviewguard oder Claim und fehlender beziehungsweise nicht SHA-gebundener Installer.

Lokale fokussierte Prüfung und YAML-Parsing werden im PR mit tatsächlicher Laufzeit und Ergebnis protokolliert. Das ersetzt weder die vollständige native Pflichtregression noch Source-/Installer-/Worker-/Pages-/Stable-Gates. Keine Behauptung einer echten negativen GitHub-Ereignisabnahme aus synthetischen Fällen; keine gemessene Minutenersparnis behauptet.

Der Draft reserviert keine Folgeversion und ist nicht Ready. PR #1086 bleibt der aktive .562-Kandidat. Nach dessen Promotion alle Refs, Verträge, Diffs und Paralleländerungen erneut prüfen und dieses Delta gegebenenfalls in den nächsten kohärenten, versionierten Train aufnehmen; neue kombinierte QA ist erforderlich. #697 erst nach tatsächlich nachgewiesener vollständiger Lieferung schließen.
