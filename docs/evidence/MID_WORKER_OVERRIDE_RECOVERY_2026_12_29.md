# Worker-Override-Recovery #1562 (Donor #1561)

Status: Draft-Qualifikation; keine Freigabe, Reservierung, Publisher-/Installer-Wiederholung oder Stable-Promotion.

## Unveränderliche Originalbelege

- Stable 2026.12.29.2: `9d448182ca9955185a61f81fc93667bdb1fba93e`, Tree `196785772f86d4b415c4e168ae6d5cfd35cddc2a`.
- Installiertes, nicht promoviertes Main 2026.12.29.3: `676821ff6e99d68fda9bf629757ab59150d72c30`, Tree `f0cfe4f5e272329c96368314b061068dcbd171cb`; erster Parent Originalmerge `a7395af2bd90bdead69d4a61738a989dd235423a`, Tree `11039d1529291f1a51c61dad4ce057682a2ddfed`, Parent Stable.
- [Original-PR #1556](https://github.com/MeteoMartini/MID/pull/1556), Source [52485162460/1](https://github.com/MeteoMartini/MID/actions/runs/52485162460), Publisher [52486306021/1](https://github.com/MeteoMartini/MID/actions/runs/52486306021), Installer [52486456776/1](https://github.com/MeteoMartini/MID/actions/runs/52486456776).
- 23 Installerjobs: 14 grün, Workerjob [162379458850](https://github.com/MeteoMartini/MID/actions/runs/52486456776/job/162379458850) rot, acht nachfolgende Jobs übersprungen. Zehn erfolgreiche Signatur-/Quittungsconsumer. Vollständige geordnete Projektion SHA256 `ceac170306c5c2240c86742d979516335ebf624605a1930070abdde64c054b36`.
- Originaljob: 09:10:15.5524677Z Kandidatenversion e439db76-271d-4cde-888d-f7975a585f89 mit 0%, Vorgänger 9c45b9fe-72ab-453a-b438-359db3e96a88 mit 100%; 09:10:39.3752755Z health meldete 2026.12.28.4 statt 2026.12.29.3; 09:10:42.6063331Z automatischer Rückschaltabschluss Vorgänger 100%. Promotion und Nachkontrolle übersprungen.
- [Self-Heal 52488416342/1](https://github.com/MeteoMartini/MID/actions/runs/52488416342): Job 162380155473, Schritt 6 übersprungen, SHA256 `b6d05d9123b879d89d2a625521e7a09cff8b07f5725147e40708af7d757e5968`, Originalnotice: Installer source/event/branch/SHA does not match protected current main; no retry.
- Lesende authentifizierte Cloudflare-Beobachtung: sechs Override-Anfragen liefen auf Vorgänger-UUID, keine auf Kandidat, Rückschaltung 100%. Kein Beleg dafür, wann der Kandidat routbar geworden wäre.
- Native Originalfixture: `tools/ci/fixtures/mid-worker-1556-postinstall-original.json`. Die beiden verbrauchten signierten Claims sind in exakt gebundenen Zulassungskonstanten festgehalten. Kein neues Claim ohne geschützten Controller.

## Änderung und Abnahme

Donor #1561 wurde unverändert am Head f23e0b7d756831b2dc964ea2bdf9fbd8028c9d47 / Tree 09cb1e7eee6f7a5fc0a81658e02bc756a6c638de in den versionierten, zunächst nicht aktiven #1562 übernommen; der geschützte Root akzeptiert nur versionierte Integrationsbranches. Kein Guard wird gelockert. Die 60s-Grenze ist eine konservative Obergrenze für sichere zusätzliche Leseversuche, keine gemessene garantierte Cloudflare-Konvergenz. Fremdversionen, ungültige Daten oder andere Fehler erhalten keine zusätzlichen Vorgängerversuche. Kein zusätzlicher Deploy. Historische Gates bleiben bestehen.

Vor Veröffentlichung sind endgültiger Kandidatenhead/Tree und exakt 25 Dateiblobs durch neuen persönlichen Root-Pin zu binden, alle nativen und Browser-Gates frisch auszuführen und die persönliche Environment-Freigabe an den tatsächlichen Rootlauf und Challenge zu binden. A/B liest zwei unabhängige vollständige 25-Read-Originalbeobachtungen; alle bisherigen Schutzprüfungen bleiben. Source-, Signer-, Consumer-, Worker-, Pages-, Daten-, Stable- und Kataloggates sowie Live-Abnahme bleiben Pflicht. Donoren erst nach belegtem Transfer schließen. Die beobachteten ursprünglichen Schritte und die anschließenden lokalen Negativtests ersetzen nicht die neue Produktionsqualifikation.
