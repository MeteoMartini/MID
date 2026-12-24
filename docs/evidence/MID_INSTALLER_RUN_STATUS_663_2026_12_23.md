# .663 – Installerstatus beim Jobwechsel (23.12.2026)

## Beobachteter Zustand

- Original-PR #1328, Head `c140632f97bac52b73e815fc42df6cbae2de9236`, Source-Gate `51428199113/1` SUCCESS, Publisher `51432602715/1` SUCCESS, Merge `9ede7c75db14485899e09359d9807bc83b1724df`.
- Installer `51432842116/1`: Build und unabhängige Signatur SUCCESS. Von zehn gleichzeitig gestarteten Prüfjobs scheiterten fünf zwischen 20:40:47 und 20:40:55 UTC an `MID_INSTALLER_REUSE_RUN`, vor jeder Regression. Die anderen fünf bestanden vollständig.
- Self-Heal `51435285162/1`: `multiple-failed-jobs`, keine Wiederholung. Kein Deployment. Stable unverändert `.662` `9e02cb6f74470f80bc0ccf36eaba5f1f4a1dd4dd`.

## Ursache

Durch Ausschluss, **nicht protokolliert**: Alle geprüften Laufmerkmale außer dem Status sind unveränderlich und stimmen in beiden späteren API-Abbildern. Zugelassen waren nur `in_progress` und `completed`. Während viele Folgejobs auf Runner warten, kann GitHub den gesamten Lauf kurz als wartend melden.

## Änderung

- Ein aktiver Lauf ohne Ergebnis darf `queued`, `pending`, `waiting`, `requested` oder `in_progress` sein. Ein abgeschlossener Lauf muss weiterhin `success` sein.
- Der erfolgreiche Buildjob, alle Schritte, Identitäten, Artefakte, Signatur und Bytes werden unverändert geprüft.
- Eigener Grundcode `MID_INSTALLER_REUSE_RUN_STATUS`.
- Profil `runStatus663` bindet #1332, den Originalinstaller mit 23 Jobs, die fünf Fehler vor der Regression, beide signierten Reservierungen und einen eigenen Owner-Pin.

## Grenzen

Kein Installer-Neustart, keine Wiederverwendung von Reservierungen, keine Änderung an Workflows, Rechten oder Rulesets. Persönliche GitHub-Freigabe und sämtliche Pflichtgates bleiben verbindlich.
