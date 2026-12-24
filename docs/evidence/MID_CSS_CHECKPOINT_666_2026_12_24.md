# .666 – Stylesheet-Belege beim Neuladen (24.12.2026)

## Beobachteter Zustand

- Original-PR #1339, Head `0ba903c0338c5e916af3af21f7dba29886f42c3d`, Source-Gate `51535495488/1` SUCCESS, Publisher `51539714927/1` SUCCESS, Merge `44a779e28f163aeecdc3f933c6b8705ec745c90e`.
- Installer `51540096024/1`: Build, unabhängige Signatur und alle zehn Quittungen SUCCESS. Neun Prüfjobs bestanden. `core-1/4` meldete einen Fehler unter 275 Tests: `test-favorites-profile-0985242`, `INCOMPLETE_EVIDENCE`, zwei von 98 Stylesheets ohne Originaltext.
- Self-Heal `51542344145/1`: keine Wiederholung. Kein Deployment. Stable unverändert `.665` `1022008a19ea9e1516514a88d65f201a7bb6ed82`.
- Gleiches Fehlerbild zuvor im A/B-Lauf `51364250788/2` (.662).

## Ursache

Lokal mit Chromium 159 reproduziert. Zwei Lücken zwischen Sicherung und Neuladen:

1. Das alte Dokument führt weiter Skripte aus und kann noch ein Stylesheet einfügen.
2. Chromium meldet ein eingefügtes Stylesheet erst mit der nächsten Stilberechnung. Es kann also bei der Sicherung schon vorhanden, aber unbekannt sein.

Mit dem Dokument verschwindet der Originaltext. Dass im CI-Lauf genau diese Lücken auftraten, folgt aus dem gleichen Fehlerbild; einzeln protokolliert ist es nicht.

## Änderung

- `reloadWithCssCheckpoint`: Skripte des alten Dokuments stoppen, eine Stilberechnung erzwingen, wie bisher streng sichern, das Dokument durch eine leere Seite ersetzen, Skripte freigeben, dieselbe Adresse laden. Scheitert ein Schritt, gibt es keine Navigation.
- Der Browsertest fügt vor einem Neuladen selbst 40 späte Stylesheets ein.
- Die Anforderungen an vollständige Belege sind unverändert.

## Nachweis

- Mit eingefügten Stylesheets: bisherige Sicherung 3 von 3 Läufen gescheitert, neue 15 von 15 bestanden (6 davon unter Last). Alle 16 Kombinationen aus Breite und Farbschema bestanden.
- Verworfen nach Messung: `Page.setWebLifecycleState` hält eine sichtbare Seite nicht an; pausierte virtuelle Zeit lässt nachladende Module laufen.

## Grenzen

Kein Installer-Neustart, keine Wiederverwendung von Reservierungen, keine Änderung an App-Code, Workflows, Rechten oder Rulesets. Persönliche GitHub-Freigabe und sämtliche Pflichtgates bleiben verbindlich.
