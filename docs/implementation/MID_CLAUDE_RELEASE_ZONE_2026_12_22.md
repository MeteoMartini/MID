# `claude/*` als dritte Agentenzone der bestehenden Releasekette

Grundlage: Entscheidung des Projekteigentümers vom 22.12.2026 (Claude und ChatGPT gleichberechtigt; Zulassung vorbereiten). Ausgangsstand v0.9.85.657, 966f5a474d8a80183fe10effd44c9fe29490fab2.

## Umfang
- Source-Gate, Release-Bot, Nachfolger-Controller, Claim-, Dispatch-, Beobachtungs- und Attestierungsstufen akzeptieren `claude/*` nach denselben Regeln wie `chatgpt/*` und `codex/*`. Alle übrigen Pflichtgates, Rechte, Tokens und Identitäten bleiben unverändert.
- Draft-QA (`unit-coverage`) und die RUC-Prüfungen, die bisher beide Zonen zuließen, laufen auch für `claude/*`.
- Unverändert: abgeschlossene Vorfallsbindungen, die Git-native Shadow-Qualifikation, reine `chatgpt/*`-Einzelprüfungen sowie `mid-ruc-joint-site-real-pilot.yml`. Dieser Lauf erwartet einen versiegelten RUC-Bau auf der App-Stable, den es seit der Datenproduktion in MID-Data nicht mehr gibt (Fehlschlag 51190178555/1); seine Stilllegung ist ein eigenes Thema.

## Recovery
Die geschützte Recovery läuft vom eigenständigen Ownerroot `chatgpt/v0.9.85.562-protected-recovery`, nicht von Main. Dessen Controller kennt nur `chatgpt/*` und `codex/*`; die gleichlautende Anpassung auf Main ändert daran nichts. Scheitert ein Claude-Release vor dem Merge, ist er bis zu einer eigenen Ownerroot-Qualifikation über eine der beiden bisherigen Zonen neu einzureichen.

## Sperre
Der Publisher liest für `claude/*` vor dem Erzeugen seines Schreibtokens zweimal die live wirksamen Branchregeln. Fehlt eine der vier Regeln `creation`, `update`, `deletion`, `non_fast_forward` aus einem Ruleset dieses Repositorys, endet er mit `HOLD_ZONE_UNPROTECTED`; Lesefehler und Änderungen zwischen beiden Lesungen halten ebenfalls. Die Veröffentlichung dieses Codes öffnet die Zone daher nicht allein.

Die Prüfung liegt vor dem Schreibtoken und wird unmittelbar vor dem Merge nicht wiederholt. Bereits gemergte Releases werden ohne Zonenprüfung nur noch zu Ende beobachtet.

Die Bypass-Akteure eines Rulesets sind mit dem lesenden Token nicht sichtbar. Ihre Richtigkeit prüft der Projekteigentümer beim Anlegen.

## Aktivierung, in dieser Reihenfolge
1. Dieses Paket über eine bereits zugelassene Zone vollständig qualifizieren und regulär veröffentlichen.
2. Der Projekteigentümer legt das Ruleset aus `MID_CLAUDE_RELEASE_ZONE_RULESET.json` an. Bypass haben nur die GitHub-App „Claude“ (1236702) und der Projekteigentümer (75040651).
3. Regeln für einen `claude/*`-Branch zurücklesen. Vor dem Ruleset entstandene `claude/*`-Heads belegen nicht, wer sie geschrieben hat: vor einer Freigabe SHA-genau neu prüfen oder von der aktuellen Stable neu anlegen.
4. Danach einen kleinen Claude-PR durch die vollständige Kette führen. Erst dieser Lauf ist die operative Abnahme.

Ein Lauf mit `HOLD_ZONE_UNPROTECTED` endet grün, ohne zu veröffentlichen, und setzt nach dem Anlegen des Rulesets nicht von selbst fort. Nötig ist ein neues qualifizierendes Source-Ereignis.

## Rückbau
Ruleset deaktivieren oder löschen: neue Claude-Releases halten bei der nächsten Zulassungsprüfung vor dem Merge; ein Lauf, der diese Prüfung schon bestanden hat, läuft weiter. Bereits gemergte Releases laufen unverändert zu Ende.
