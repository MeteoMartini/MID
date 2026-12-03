# Claim-Policy: originale UTC-Zeitstempel

## Reproduzierter Fehler

Stable/Main .561 `ca8924e75a2e7d2d004eee369e62f9b9341a8a69`, Kandidat #1086 `8bd94dc577363d940ae698b00d94d504d4dec4f2`. Source47049407983 und A/B47040542431 Attempt3 erfolgreich; Bot47050853318 scheitert vor Writes mit MID_SOURCE_CLAIM_MID_CLAIM_POLICY_UNVERIFIED.

Direkte öffentliche GETs mit API-Version2026-03-10 auf die Rulesets28565059/28564924 liefern Zeitstempel in UTC mit Z. Der über den Connector erstellte geschützte Snapshot enthält dieselben vier Zeitpunkte mit +01:00. Der unveränderte claimPolicyMatchesSnapshot-Prüfer verwirft die Originalantworten. Eine fehlende App-Administration ist daraus nicht ableitbar.

## Minimale Korrektur

Nur die vier Zeitstempel im Snapshot werden auf die originalen UTC-Zeichenfolgen gesetzt. Vorherige und neue Werte bezeichnen auf Millisekundenebene exakt denselben Zeitpunkt. IDs, Namen, Targets, Source, Enforcement, Conditions, Rules und sämtliche vom Besitzer verifizierten Bypass-Akteure bleiben unverändert. Kein Austausch des Laufzeitprüfers, keine tolerantere Datumsprüfung, keine Policy-/Rechteänderung und keine Claim-Erzeugung.

Die versionierte Fixture enthält die direkte öffentliche API-Antwort ohne Bypass-Akteure. Die zwei neuen Regressionen verlangen kanonische Snapshot-Zeitstempel, akzeptieren die Originaldaten und verwerfen Millisekundenänderungen, eine wieder lokalisierte Darstellung und eine vorhandene leere Akteurliste. Alle bisherigen Tests bleiben unverändert.

## Nachweise und Einbaugrenze

Lokal Node24.22.3:24/24 Claim-Tests PASS,0FAIL,0SKIP. Vorherige Laufzeitprüfung derselben Originaldaten:false; nach Snapshotkorrektur:true. Keine native Node22-/App-/Merge-/Installerabnahme daraus ableiten. Neue kombinierte native QA erforderlich.

Der bestehende Source-Bot lädt Code und Snapshot aus github.workflow_sha auf geschütztem Main. Eine Korrektur im Draft allein behebt daher noch nicht den laufenden geschützten Prüfer. Die Bootstrap-Lücke ist ausdrücklich offen; kein Direktwrite auf Main/Stable, keine manuelle Claim-Vorerzeugung, kein generischer Merge, kein Ruleset-Bypass und kein blinder Retry. Ein zulässiger geschützter Wartungspfad muss geklärt sein, bevor der Bot erneut aktiviert wird. #526/#983 bleiben offen.
