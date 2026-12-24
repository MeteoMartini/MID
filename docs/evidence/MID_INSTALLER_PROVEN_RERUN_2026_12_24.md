# Vollständige Wiederholung bei belegtem Quellstand (24.12.2026)

## Befund

Von den letzten 59 abgeschlossenen Installerläufen scheiterten 9, alle vor der Auslieferung. Keiner wurde automatisch wiederholt; jeder führte zu einem Gegenrelease oder einer Recovery.

| Installer | PR | Fehler |
|---|---|---|
| 49515866348 | #1205 | Browserlaufzeit nicht vorbereitet |
| 49575470231 | #1207 | Artefakt nicht lesbar |
| 50003224528 | #1222 | Eingaben nicht erfasst |
| 50091752239 | #1229 | Artefaktinventar unvollständig |
| 50343795849 | #1256 | Artefaktinventar unvollständig |
| 50693372451 | #1285 | Artefaktinventar unvollständig |
| 50875951403 | #1306 | Kartentest im Installer |
| 51432842116 | #1328 | Laufstatus beim Jobwechsel |
| 51540096024 | #1339 | Stylesheet-Belege beim Neuladen |

Gründe, warum die Selbstheilung nicht griff:

1. `gh run view --log-failed` kennzeichnet inzwischen jede Zeile mit `UNKNOWN STEP`; die Protokollprüfung lehnt das ab (nachgestellt mit 51540096024).
2. Mehrere gescheiterte Jobs oder unbekannte Fehlertexte schließen eine Wiederholung aus.
3. Eine Teilwiederholung könnte nicht gelingen: Signierte Belege sind an genau einen Versuch gebunden.

## Regel

`tools/ci/release-self-heal-proof.mjs` erlaubt genau eine vollständige Wiederholung, wenn alle Punkte belegt sind:

- erster Versuch des geschützten Installers für das aktuelle Main, vollständiges Jobinventar, keine abgebrochenen oder abgelaufenen Jobs,
- alle zehn Auslieferungsjobs übersprungen und ohne Schritte,
- Main ist ein Merge direkt auf Stable aus genau einem PR des eigenen Repositorys,
- der Git-Tree des PR-Heads ist identisch mit dem von Main,
- das neueste Source-Gate, das diesen Head geprüft hat, ist erfolgreich.

Build, Signatur, Quittungen und sämtliche Pflichtprüfungen laufen im zweiten Versuch neu. Scheitert er, gilt HOLD. Der Entscheider läuft aus Stable, ohne Token und ohne Schreibzugriff; fehlende Belege führen zu keiner Wiederholung. Rechte, Rulesets und Prüfumfang sind unverändert.

## Nachweis

- Rückrechnung mit den echten GitHub-Daten (nur GET): 9 von 9 Abbrüchen erfüllen die Regel. Gegenprobe mit einem erfolgreichen Installer: keine Wiederholung.
- 35 Ablehnungsfälle als Tests.

## Grenzen

Nicht jeder dieser Läufe wäre im zweiten Versuch sicher grün gewesen. Recovery-Merges behalten ihre persönliche Freigabe und werden nicht wiederholt. Die Wiederholung im echten Betrieb ist noch nicht belegt.
