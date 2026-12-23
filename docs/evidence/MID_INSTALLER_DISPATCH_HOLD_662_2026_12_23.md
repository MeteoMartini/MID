# .662 – Installer-Reservierung gesetzt, Installer nie gestartet (23.12.2026)

## Beobachteter Zustand

- Original-PR #1317, Head `f64229848f904de7f4ba5a9ac10ce1c7e3532ba5`, Source-Gate `51353336133/1` SUCCESS.
- Publisher `51356698382/1`, Job `158666006778`: Merge `c9742032fe8ef5dec80fa10d2db574eb0494802f` (Tree `a04836584f6c156626f903ed4635b7f46b4dcc2d`) um 14:32:07 UTC, danach um 14:32:27 UTC `MID_NATIVE_DISPATCH_CLAIM_HOLD`.
- Installer-Reservierung `refs/tags/mid-cd-claims/installer-dispatch/8a76efe807397d4e0a0dbaa4357b88ea30f24d490cd4144fbaaf0f159b0a8401` → Commit `7731ac85fa2e258cbe48cfebbc9d653e53426f11`, Signatur gültig, Owner `installer-dispatch:51356698382:1:51353336133`.
- Installerläufe für diese Merge-SHA: 0. Stable unverändert `.661` `1a8f81887b015f5d399fc46e2cc618f71b98bbc4`. Kein Deployment.

## Ursache

Die Reservierung wurde angelegt, aber nicht als erworben bestätigt. Der konkrete Grund ist **nicht belegt**: Der Dispatcher protokollierte den internen Grundcode nicht. Wahrscheinlich ist das einmalige Rücklesen unmittelbar nach dem Anlegen; eine unklare Antwort auf das Anlegen selbst ist nicht ausgeschlossen.

## Änderung

- Nach exakt bestätigtem Anlegen (HTTP 201 mit passender Ref und SHA) sind höchstens zwei weitere GET-Rücklesungen nach 1 s und 3 s erlaubt. Anlegen bleibt einmalig. Abweichende Ref/SHA bleibt sofort HOLD, ebenso ein unklares Anlegen.
- Der Dispatcher protokolliert bei HOLD einen festen Grundcode ohne Antwort- oder Zugangsdaten.
- Profil `dispatchHold662` bindet PR #1323, Original-PR, beide signierten Reservierungen, den einzigen Publisherjob, das leere Installerinventar und einen eigenen Owner-Pin. Als Vorgänger dient das Original-Source-Gate; ein Installerlauf wird nicht vorgetäuscht.

## Grenzen

Verbrauchte Reservierungen werden weder erstattet noch wiederverwendet. Kein Publisher-Neustart, kein manueller Installerstart, keine Änderung an Workflows, Rechten oder Rulesets. Die Änderung heilt nur die wahrscheinliche Ursache. Persönliche GitHub-Environmentfreigabe und sämtliche Pflichtgates bleiben verbindlich.
