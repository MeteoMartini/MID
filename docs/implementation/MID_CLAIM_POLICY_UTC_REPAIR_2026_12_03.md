# Claim-Policy: originale UTC-Zeitstempel

## Reproduzierter Fehler

Stable/Main .561 `ca8924e75a2e7d2d004eee369e62f9b9341a8a69`, Kandidat #1086 `8bd94dc577363d940ae698b00d94d504d4dec4f2`. Source47049407983 und A/B47040542431 Attempt3 erfolgreich; Bot47050853318 scheitert vor Writes mit MID_SOURCE_CLAIM_MID_CLAIM_POLICY_UNVERIFIED.

Direkte öffentliche GETs mit API-Version2026-03-10 auf die Rulesets28565059/28564924 liefern Zeitstempel in UTC mit Z. Der über den Connector erstellte geschützte Snapshot enthält dieselben vier Zeitpunkte mit +01:00. Der unveränderte claimPolicyMatchesSnapshot-Prüfer verwirft die Originalantworten. Eine fehlende App-Administration ist daraus nicht ableitbar.

## Minimale Korrektur

Nur die vier Zeitstempel im Snapshot werden auf die originalen UTC-Zeichenfolgen gesetzt. Vorherige und neue Werte bezeichnen auf Millisekundenebene exakt denselben Zeitpunkt. IDs, Namen, Targets, Source, Enforcement, Conditions, Rules und sämtliche vom Besitzer verifizierten Bypass-Akteure bleiben unverändert. Der Laufzeitprüfer vergleicht nach der LC172-Gegenprüfung ausschließlich strikt gültige RFC3339-Zeitwerte mit exakt drei Millisekundenstellen als identische Instants. Alle übrigen Felder bleiben strikt; keine Policy-/Rechteänderung und keine Claim-Erzeugung.

Die versionierte Fixture enthält die direkte öffentliche API-Antwort ohne Bypass-Akteure. Die zwei neuen Regressionen verlangen kanonische Snapshot-Zeitstempel, akzeptieren die Originaldaten und verwerfen Millisekundenänderungen und eine vorhandene leere Akteurliste. Die LC172-Ergänzung akzeptiert eine streng gültige lokalisierte Darstellung ausschließlich bei identischem Instant. Alle bisherigen Tests bleiben unverändert.

## Nachweise und Einbaugrenze

Lokal Node24.22.3:24/24 Claim-Tests PASS,0FAIL,0SKIP. Vorherige Laufzeitprüfung derselben Originaldaten:false; nach Snapshotkorrektur:true. Keine native Node22-/App-/Merge-/Installerabnahme daraus ableiten. Neue kombinierte native QA erforderlich.

Der bestehende Source-Bot lädt Code und Snapshot aus github.workflow_sha auf geschütztem Main. Eine Korrektur im Draft allein behebt daher noch nicht den laufenden geschützten Prüfer. Die Bootstrap-Lücke ist ausdrücklich offen; kein Direktwrite auf Main/Stable, keine manuelle Claim-Vorerzeugung, kein generischer Merge, kein Ruleset-Bypass und kein blinder Retry. Ein zulässiger geschützter Wartungspfad muss geklärt sein, bevor der Bot erneut aktiviert wird. #526/#983 bleiben offen.


## LC 1.72 und dauerhaft unabhängige Wiederherstellung

Die spätere LC172-Gegenprüfung7371123663 wurde berücksichtigt: A/B47056005225 ist CANCELLED, beide Seeds an der10-Minuten-Grenze während APT abgebrochen, nachfolgende Jobs SKIPPED. Das ist kein Codefehlernachweis und kein PASS. Der neue Zeitprüfer verwirft ungültige Kalenderdaten, unbekannte Zeitzonen, ungültige Offsets, Sekunden-/Präzisionsverluste und abweichende Millisekunden. Lokal122/122 kombinierte Tests PASS,0SKIP unterNode24; neuer nativer Nachweis erforderlich.

Ein dauerhaft sicherer Wiederherstellungspfad ist ein P0-Teilumfang desselben Owners1086, kein zweiter Publisher. Er benötigt einen vorher geschützten, vom normalen Claim-Prüfer unabhängigen Vertrauensanker: geschützten Main-Workflow und native geschützte Environment-Freigabe durch den Repository-Verantwortlichen. Ein bloßer workflow_dispatch, ein frei gesetztes Boolean oder ein neuer Codepfad im defekten Prüfer ist keine unabhängige Autorisierung. Eine nicht konfigurierte beziehungsweise nicht beweisbare Environment muss vor Token-Minting/Writes blockieren.

Der künftige eng begrenzte Wartungscontroller muss vor der ersten Änderung vollständige Basis-/HEAD-/Tree-SHAs, Repository-/App-Identität, aktuelle Schutzregeln, genaue Pfad-Allowlist, getesteten Reparaturumfang, native Freigabe und unveränderte Main-/Stable-Refs unabhängig prüfen. Er darf keine allgemeinen Befehle, frei wählbare Ziele, Secrets oder unbeschränkte Patches übernehmen. Create-only Reservation samt frischem Readback erfolgt mit eigenem kleinen geprüften Adapter innerhalb des bestehenden unveränderlichen Claim-Namespace, ohne Import des zu reparierenden Claim-Moduls. Existierende/unklare Reservierung oder Transportantwort beendet den Ablauf; keine Wiederholung oder Aufweichung. Nur der bestehende Release-App-Akteur; keine neue Rolle oder verbreiterten Schlüssel. Unabhängige Negativtests müssen Replay, Drift, Fremdrepos, fehlende Freigaben, zusätzliche Pfade und verlorene Antworten abweisen.

Nach Einbau genau des freigegebenen Reparaturdeltas muss ein unveränderlicher Auditbeleg den tatsächlichen Vorher-/Nachher-SHA und die Eigentümerfreigabe nachweisen. ZIP/Installer/Worker/Pages/Stable/Katalog bleiben dem etablierten Releasepfad vorbehalten. Keine Produktionswiederverwendung aus einer Wartungsfreigabe ableiten.

**Noch nicht implementierte oder produktiv qualifizierte Autorität:** Der vorhandene Main-Stand enthält diesen unabhängigen Wartungscontroller nicht. Ihn lediglich diesem Draft hinzuzufügen löst seinen ersten geschützten Einbau nicht. Seine Provisionierung und die erste Snapshot-Reparatur brauchen einen bereits autorisierten geschützten Operator-/Wartungskanal; der verfügbare Connector kann sich nicht als Release-App ausgeben. Ein temporäres Ausschalten des Produktionsschutzes wäre keine Umsetzung dieses Vertrags und wurde nicht vorgenommen. Der Erst-Bootstrap bleibt deshalb ein expliziter offener Einbauschritt, nicht ein behaupteter Workflow-Erfolg.
