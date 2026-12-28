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
