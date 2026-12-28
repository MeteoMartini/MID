# Bytegetreuer Originalfinalizerlog – Gegenrelease #1523

## Ausgangslage und Ursache

- Main: `e043507bd23d406e434c60f9132b6800a0d70e0a`, Tree `48d39f8d48c94753c9260f3d058839cab74df207`; Parent `ee8209f4f20d2f431ba4f0dc1e77dc2504a55540`, dessen Parent Stable `8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385` ist.
- Vorherige geschützte Source #1517, Head `8eaf91315ea803c8d07cb428d5e304a29b2cd817`; Source52288494522/1, Root52290237972/1 SUCCESS am persönlich übernommenen Root `8b6da63bbb547a4660e4fd741428545db850cc17`.
- [Installer52292225980](https://github.com/MeteoMartini/MID/actions/runs/52292225980) scheitert in allen drei automatischen Versuchen vor Build/Deploy in `Pages-Ausgangsstand vor Installationscommit verifizieren`. Original-Corejobs161718546102/161719017244/161719506194. Die Selbstheilungen52292380006/52292514715 sind erfolgreich ausgeführt, der dritte Observer52292654195 ist terminal SKIPPED. Kein manueller Retry.
- Alle drei Corejobs haben Actions:read. Der Fehler ist ein `CalledProcessError` des erfassten `gh api --method GET .../actions/jobs/161544222258/logs`; stderr wurde in diesem Originalfehler nicht ausgegeben.
- Das [Original-Runnerimage20261129.29](https://github.com/actions/runner-images/blob/ubuntu24/20261129.29/images/ubuntu/Ubuntu2404-Readme.md) enthält GitHubCLI2.106.0. Die [CLI-Dokumentation](https://cli.github.com/manual/gh_api) und die [primäre Sicherheitsbeschreibung](https://github.com/cli/cli/security/advisories/GHSA-45h6-2fh4-pr93) dokumentieren, dass Nicht-JSON-Antworten mit Steuerzeichen auch an einer Pipe verweigert werden. Die lokale ältere CLI2.46 hat dieses Verhalten nicht; die bisherige Prozessgrenzen-QA reichte dafür nicht aus.

## Tatsächliche Reproduktion und minimale Korrektur

Das offizielle [Linux-AMD64-Archiv2.106.0](https://github.com/cli/cli/releases/tag/v2.106.0) wurde vor Ausführung gegen seinen veröffentlichten Digest `a476449fa9625413c54a3734eded62e9e480e49f421ff08e7f3b3879c059a033` geprüft. Der originale Finalizerjob161544222258 aus Lauf52237425263 liefert22944 UTF-8-Bytes mit334 ESC-Zeichen, SHA256 `5e6e42cc47633a6d202f2d73f1159c6d0366a202a3cf341a36f1c29c5f74c5e6`.

Eine kontrollierte HTTP-Liefergrenze auf Loopback stellte ausschließlich diese Originalbytes bereit; keine echten Credentials oder Produktionswrites. Die tatsächliche CLI2.106.0 und danach die tatsächlichen Alt-/Neu-Helfer wurden ausgeführt:

| Ausführung | Ergebnis | Gelieferte Originalbytes |
| --- | --- | --- |
| Ältere lokale CLI2.46 | rc0 | 22944, exakt |
| Runner-CLI2.106.0, bisheriger Helfer | rc1, Escape-Sperre | 0 |
| Runner-CLI2.106.0, korrigierter Helfer, erster frischer Abruf | rc0 | 22944, exakt |
| Runner-CLI2.106.0, korrigierter Helfer, zweiter frischer Abruf | rc0 | 22944, exakt |

Die Korrektur ergänzt nur die vorgesehene `--allow-escape-sequences`-Option am bereits fix ID-gebundenen Originaljobabruf. `capture_output=True`, Timeout30s, Grenze8MB, striktes UTF-8 und alle nachfolgenden Originalparser-/Archiv-/Claim-/öffentlichen Byte-/Recheck-Gates bleiben erhalten. Rohbytes werden ausschließlich im Speicherpuffer verarbeitet, niemals ungefiltert auf ein Terminal geschrieben. Keine globale CLI-/Sicherheitsänderung, kein Cache oder stiller Ersatz aus einer Fixture.

Der vorhandene Frische-/Abruf-Test verwendet nach der realen Charakterisierung kontrollierte CLI-Antworten mit echten Escape-Bytes. Er war vor der Produktivänderung genau an der fehlenden Raw-Erfassung RED und danach GREEN. Python65+8=73 Prüfungen bestehen. Die tatsächliche CLI-/Byteprobe ist lokale Prozess-/HTTP-Evidenz, keine vorgezogene native Installer- oder Releaseabnahme.

## Vollständige verbrauchte Originale und geschützter Anschluss

`tools/ci/fixtures/mid-pages-1517-prebuild-original.json` enthält die drei vollständigen Originalinventare mit45 Jobs. Die Zulassung bindet zusätzlich die geordneten Schrittprofile jedes Versuchs sowie den nativen Source-/Root-/Merge-/Main-/Stable-Zusammenhang und genauelf Kandidatenpfade. Die zwei signierten verbrauchten Claims bleiben unverändert:

- Source: `v2026.12.28.1/f7029d6c2cd3f70d2a895fef1795df77ac4f6ef761dbcf65ceac027febdebaab`, Commit`362ea9e0c0bf02b1d63ab05c268f8f8659598d4d`, Parent`ee8209f4f20d2f431ba4f0dc1e77dc2504a55540`, Blob`f64d210e6c8911826d623308406e9a5b8eab7741`.
- Dispatch: `installer-dispatch/ef46944c811f3d47150bbb47352b175a177ef7e9053c926b46050580f80af8bd`, Commit`eec689b19712508846a045a368c769799644b5c7`, Parent`e043507bd23d406e434c60f9132b6800a0d70e0a`, Blob`63a6893cc0f7ef97cbbb6ca8eb4fcd7cc192cb38`.

Root-Ergebnisartefakt18047943025 hat Digest`f3b1483e06c04ce7dbb0496d97c399d4bc9da7517ded13454c0050947a632eba`; Dispatchartefakt18049205884 hat Digest`1ef20dfb9d51436629f8323d0b0178c19ec5ca75bc318d93ec1ce6f87321fb7d`. Beides belegt den verbrauchten Lauf, keine erneute Autorität.

Vor Ready müssen am endgültigen Head sämtliche bestehenden Vorqualifikationen und die echte Swift-Hostprüfung frisch abgeschlossen sein; dann frisches Source-Gate, persönlich gemergter neuer Rootpin und neue tatsächliche native Environment-Challenge. Rootcontroller, Workflows, Runner-/Testregistrierungen, Budgets, Rulesets, Rechte und Datenautoritäten bleiben unverändert. Target.2 bleibt nur mangels eines fertigen .2Builds/Installers zulässig. Veröffentlicht, Stable/Katalog und Live-/physische Geräteabnahme sind offen. Die separat reproduzierte Rheidt/Bornheim-Boxzuordnung (#523) ist keine Änderung dieses Pakets.
