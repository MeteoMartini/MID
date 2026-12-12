# MID Vertragsregistry

Die normativen MID-Verträge bleiben weiterhin die versionierten Markdown-Dateien im Repository-Root. `contracts/index.json` ist ab v0.9.85.127 die maschinenlesbare Registry dieser Verträge; sie ersetzt keinen Vertragstext.

`contracts/registry.schema.json` beschreibt die Registry-Struktur. `scripts/test-contract-registry-0985127.mjs` stellt sicher, dass jeder Root-Vertrag genau einmal registriert ist und dass Registry- und Releaseversion zusammenpassen.

Neue dauerhafte Verträge werden atomar als Markdown-Vertrag, Registry-Eintrag und – soweit fachlich erforderlich – Regression/Baseline-Erweiterung gepflegt.


## Gemeinsame Release-Geltung

`docs/releases/MID_RELEASE_TRAIN_PREPARATION.md` ist für diesen Einstieg verbindlich. Maßgeblich ist nur die tatsächlich promovierte Fassung; Rollen, Handoffgrenzen sowie sämtliche Fach-, Kosten-, Sicherheits- und Qualitätsgates bleiben erhalten. Historische ZIP-Belege sind keine aktuelle Transportvorgabe und erzeugen keine Ready-/Claim-/Releasebefugnis.

`releaseGovernance` bindet alle aktiven registrierten Fachverträge an genau einen zentralen Releasevertrag und inventarisiert die aktiven Agenten-/Projekt-Einstiege. Die vorhandene Registry-Prüfung validiert deren Existenz und tatsächlichen Verweis. Die Fachverträge werden nicht durch kopierte Releaseabsätze vervielfacht. Historische Release-/QA-Berichte bleiben Originale; deren damalige ZIP-Angaben definieren keinen aktuellen Ablauf.

Im Datenformat `mid.contract-registry.v1` ist `releaseGovernance` eine additive, optionale Erweiterung, damit historische v1-Registries weiterhin gegen das Schema validieren. Für die aktuelle MID-Release-Registry bleibt die vollständige Governance durch `scripts/test-contract-registry-0985127.mjs` verpflichtend; die Formatkompatibilität schwächt dieses operative Gate nicht. Wenn vorhanden, verlangt das Schema die kanonische Richtlinie und eindeutige, relative Einstiegspfade ohne Traversierung, URL-Metazeichen oder Steuerzeichen.
