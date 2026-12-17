# MID automatisierte Code-Revision v0.9.19.0 – übernommen in v0.9.19.1

Die auf `mid-stable` veröffentlichte Code-Optimierung bleibt Bestandteil dieses Releases:
CI-Verifikation, tägliche Regression und Sicherheitsprüfung, Produktiv-/API-Vertragsprüfung,
Playwright-/Lighthouse-Revision, Build-Budget und deduplizierte Befundmeldung.

Die fachlichen Änderungen des 24-h-Meteogramms wurden auf diese Stable-Basis portiert.

## Lesende Stable-Revision während eines App-Releases

Die Code-Revision bindet den tatsächlich promovierten `mid-stable`-Commit als
unveränderlichen Prüfstand. Ein laufender App-Release darf auf `main` bereits
einen neueren, noch unveröffentlichten Commit besitzen. Dessen Abweichung ist
keine Voraussetzung für einen rein lesenden Audit der veröffentlichten App.
Die zusätzliche Main-Abfrage und deren Gleichstandsprüfung entfallen deshalb
ausschließlich im Job `revision_source`.

Ein Stable-Push muss weiterhin exakt dem aktuell gelesenen Stable-SHA
entsprechen; ein PR wird auf seinen synthetischen Event-SHA gebunden.
Ungültige oder fehlende SHAs, API-Fehler, fehlgeschlagene Regressionen und
veraltete Stable-Pushes bleiben Fehler. Alle zehn Regressionsshards,
unabhängiger Build, Sicherheits- und Budgetprüfungen bleiben verpflichtend.
Beide Workflowspiegel sind byteidentisch.

Diese Revision erteilt keine Source-, Merge-, Recovery-, Wiederverwendungs-
oder Veröffentlichungsfreigabe. Die Main-/Stable-Driftprüfungen der geschützten
Releasekette, persönliche Recovery-Zulassung und Claims bleiben unverändert.

Anlass: [Revision 50025899176/1](https://github.com/MeteoMartini/MID/actions/runs/50025899176)
stoppte vor der Regressionsmatrix am Main-/Stable-Gleichstand, während .622
noch nicht promoviert war. Die separate Target-Reparatur bleibt in #1223;
dieser kleine Folgepatch verändert dessen owner-gepinnte Identität nicht.
