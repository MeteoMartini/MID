# Revisionscheckout und auslösendes Main-Event (#1522)

## Originalbefund

Der nächtliche Lauf [52287223859/1](https://github.com/MeteoMartini/MID/actions/runs/52287223859/attempts/1)
vom 28.12.2026 startete als `schedule` auf Main
`ee8209f4f20d2f431ba4f0dc1e77dc2504a55540`. Sein Resolverjob
`161701628848` wählte vertragsgemäß den veröffentlichten Stable
`8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385`. Alle zehn Matrixteile
stoppten vor ihren Regressionen in `test-regression-sharding-0985171.mjs`.
Corejob `161701720491` belegt die Assertion
`Non-PR browser checkout must equal the event commit` im gemeinsamen
`readShortTermBrowserIdentity` (ursprünglich Zeile 66).

Der spätere grüne Stable-Pushlauf `52371837890/1` prüft den Gleichheitsfall;
er belegt für sich keine Behebung des Main/Stable-Divergenzfalls.

## Begrenzte Korrektur

Nur der vorhandene rein lesende `revision_regressions`-Job darf für
`schedule` oder `workflow_dispatch` (`ci`, `nightly`, `all`) seinen bereits
vom Resolver gelieferten `MID_EXPECTED_SOURCE_SHA` konsumieren. Git-HEAD
muss exakt diesem SHA entsprechen. Repository/ID, begrenzt gelesenes
Originalevent, native Ref, exakter Workflowref/-SHA, Run/Attempt und das
bestehende qualifizierte Laufzeitprofil werden geprüft. Der Report erhält
weiterhin den tatsächlichen auslösenden Main-SHA getrennt vom Checkout;
zusätzliche Revisionsmetadaten bezeichnen ausschließlich lokale Konsistenz.
Signaturprüfung, Wiederverwendung und Releasefreigabe bleiben ausdrücklich
false. Beliebige `HEAD_SHA`-Hinweise und Installeridentitäten ersetzen
keinen Revisionsnachweis; PR-, Push- und Installerpfade bleiben unverändert.

Keine Workflow-/Image-/Planer-/Budget-/Datenautoritätsänderung. Insbesondere
bleiben die fünf geschützten Planner und Claudes #1395-Pfade bytegleich.

## Prüfnachweis und offene Abnahme

Auf Basis Stable `57bc54abe0d80b55c4af5c1caf6a80b52061a14a` /
Tree `d34da5b1c11bed19ce1648fa60fae03523939b1f`, Node `24.24.0`:

- RED: neues echtes Git-Fixture mit älterem Checkout und jüngerem Main-Event
  reproduziert vor der Korrektur exakt die ursprüngliche Assertion.
- GREEN: vollständiger bestehender Sharding-Test; zwei neue gültige
  Revisionskontexte, 14 neue Negativkontexte, insgesamt 35 ungültige
  Identitätskontexte, sieben begrenzte Dateifälle und elf manipulierte
  Reportkörper geprüft. Keine neue Testdatei oder Testauslassung.
- Bestehende Revisionsmatrixprüfung mit zehn Shell-Resolverfällen und
  32 CI-/Nightly-Fan-in-Fällen sowie 22 Runtimeprüfungen erfolgreich.
- Bestehende ShortTerm-/ForecastCockpit-SSR: 200 Assertions erfolgreich.
- Produktionsbuild erfolgreich. Lokaler tatsächlicher Chromiumstart scheitert:
  `/usr/bin/chromium` ist nur der Wrapper; `/usr/lib/chromium/chromium`
  fehlt. Dies ist kein Browser-PASS.

Frische vollständige native Browserrevision, anwendbare vollständige A/B-
Matrix, Source, unabhängiger Signer/Consumer, Installer, Worker/Pages,
Stable und Katalog bleiben vor Veröffentlichung erforderlich. Ein echter
nativer Nachtlauf bei Main/Stable-Divergenz ist noch nicht beobachtet;
lokale Fixtures sind keine solche Betriebsabnahme. Physische Geräte,
WidgetKit und VoiceOver sind durch diese CI-Korrektur nicht abgenommen.

## Vor-Merge-Stopp durch Metadatenänderung während der Abnahme

Der erste Source-Head `c9fa65afefb85ee03911216829ac7a5ec7e71d5d` /
Tree `c411992a71fa3337d33763a788b246862d8edca2` bestand die vollständige
Browserrevision `52379670817/1`, Unit/Draft `52379668627/1`, alle 25 Jobs der
vollständigen A/B-Qualifikation `52379668780/1` und das formale Source-Gate
`52384308631/1`. Der Bot `52385515410/1`, Originaljob `162036610279`,
stoppte am 28.12.2026 um 21:07:41Z mit `MID_PREMERGE_AB_FINAL_DRIFT`.
Der unveränderte Guard hat vor der Source-Reservierung korrekt angehalten.

Das erste originale Fan-in-Inventar um 21:06:21Z enthält elf Läufe. Zwischen
initialer A/B-Inventarprüfung (21:06:42Z) und abschließender Prüfung
(21:07:41Z) korrigierte LC2.56 den PR-Text, um ein vorzeitiges automatisches
Schließen des Issues beim Merge zu verhindern. Daraus entstand der neue
headgebundene Intake-Lauf `52385763543` um 21:07:20Z. Der bestehende
`runInventory` bindet auch IDs solcher geskippten Intake-Läufe; das zusätzliche
Original erklärt damit die Inventarabweichung. Die vollständigen privaten
ersten/letzten Rohantworten des Validators wurden im Originaljob nicht
gespeichert; es wird kein davon unabhängiger zusätzlicher Payloadvergleich
behauptet. Die ursprünglichen Zeitmarken und der rote Lauf bleiben erhalten.

Die PR-Textänderung während der laufenden Abnahme war vermeidbar. Die
Auto-Close-Formulierung ist bereits entfernt. Die ergänzte Bedienregel im
bestehenden Release-Runbook verlangt, PR-Metadaten vor der abschließenden
Qualifikation fertigzustellen und während der Merge-Abnahme einzufrieren.
Der Guard, seine vollständige Inventarbindung, fünf geschützte Planner und
alle Sicherheits-/Test-/Zeitbudgets bleiben unverändert.

Bei der unabhängigen Nachlese: Main und Stable unverändert `57bc54…`, PR
offen/ungemergt; der aus promoviertem `claimIdentity` exakt berechnete
Source-Claim `refs/tags/mid-cd-claims/v2026.12.28.4/`
`e9c5881f79b0dc2ab76f8cc695de4beaad18a77f48cfde5cc21d9b32adbac70a`
liefert tatsächlich HTTP404. Der frühere Ready-Claim bleibt verbraucht.
Kein Installer wurde aus diesem fehlgeschlagenen Botlauf gestartet.

Fortsetzung ausschließlich im selben bereits Ready gesetzten PR mit einem
Fast-forward, der diese konkrete operative Korrektur enthält, und frischen
vollständigen Source-/A/B-/Signer-/Consumer-/Produktionsgates. Keine neue
Queue-/Ready-/Produceraktion, kein Retry des alten Source-/Publisherlaufs,
keine Claim-Erstattung, kein Recovery-Root und keine Freigabeübertragung.
