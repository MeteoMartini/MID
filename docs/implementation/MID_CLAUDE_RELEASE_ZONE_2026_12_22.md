# `claude/*` als dritte Agentenzone der bestehenden Releasekette

Grundlage: Entscheidung des Projekteigentümers vom 22.12.2026 (Claude und ChatGPT gleichberechtigt; Zulassung vorbereiten). Ausgangsstand v0.9.85.657, 966f5a474d8a80183fe10effd44c9fe29490fab2.

## Umfang
- Source-Gate, Release-Bot, Nachfolger-Controller, Claim-, Dispatch-, Beobachtungs-, Attestierungs- und Recovery-Stufen akzeptieren `claude/*` nach denselben Regeln wie `chatgpt/*` und `codex/*`. Alle übrigen Pflichtgates, Rechte, Tokens und Identitäten bleiben unverändert.
- Draft-QA (`unit-coverage`) und die RUC-Prüfungen, die bisher beide Zonen zuließen, laufen auch für `claude/*`.
- Unverändert: abgeschlossene Vorfallsbindungen, die Git-native Shadow-Qualifikation reine `chatgpt/*`-Einzelprüfungen sowie `mid-ruc-joint-site-real-pilot.yml`. Dieser Lauf erwartet einen versiegelten RUC-Bau auf der App-Stable, den es seit der Datenproduktion in MID-Data nicht mehr gibt (Fehlschlag 51190178555/1); seine Stilllegung ist ein eigenes Thema.

## Sperre
Der Publisher liest für `claude/*` vor dem Erzeugen seines Schreibtokens zweimal die live wirksamen Branchregeln. Fehlt eine der vier Regeln `creation`, `update`, `deletion`, `non_fast_forward` aus einem Ruleset dieses Repositorys, endet er mit `HOLD_ZONE_UNPROTECTED`; Lesefehler und Änderungen zwischen beiden Lesungen halten ebenfalls. Die Veröffentlichung dieses Codes öffnet die Zone daher nicht allein.

Die Bypass-Akteure eines Rulesets sind mit dem lesenden Token nicht sichtbar. Ihre Richtigkeit prüft der Projekteigentümer beim Anlegen.

## Aktivierung, in dieser Reihenfolge
1. Dieses Paket über eine bereits zugelassene Zone vollständig qualifizieren und regulär veröffentlichen.
2. Der Projekteigentümer legt das Ruleset aus `MID_CLAUDE_RELEASE_ZONE_RULESET.json` an. Bypass haben nur die GitHub-App „Claude“ (1236702) und der Projekteigentümer (75040651).
3. Regeln für einen `claude/*`-Branch zurücklesen. Danach einen kleinen Claude-PR durch die vollständige Kette führen. Erst dieser Lauf ist die operative Abnahme.

## Rückbau
Ruleset deaktivieren oder löschen: neue Claude-Releases halten sofort vor dem Merge. Bereits gemergte Releases laufen unverändert zu Ende.
