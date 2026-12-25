# .694 – öffentlicher Ausgangsstand .693 nach abgelehntem Pages-Versuch (25.12.2026)

## Beobachteter Zustand

- .693 (#1425): Installer `51839804932/1`. Alle Prüfungen, Worker, Pages und Stable-Promotion erfolgreich, Stable `cc04f95f2e7d88a5f8e767547bb0b1a2ec5259e0`. Nur der Katalogjob endete mit `PAGES_DEPLOYMENT_NOT_GREEN`.
- .694 (#1427): Head `fd5190d98bbcf033865e85f83e91edb6ca6bcec5`, Source-Gate `51843748143/1` und Publisher `51845220361/1` SUCCESS, Merge `4ac7b1a887f1f8ef41bbb76d46c607a9a32feb08`.
- Installer `51845376442`: Versuch 1 und die einmalige Selbstheilung (Versuch 2) scheiterten beide an „Pages-Ausgangsstand vor Installationscommit verifizieren“. Kein Build, keine Signatur, kein Deployment. Live bleibt .693.

## Ursache

GitHub Pages lehnte bei .693 den Deployment-Versuch 2 ab („Deployment failed, try again later“), Versuch 3 gelang. Der Schritt hat `continue-on-error`; die API meldet ihn deshalb als `success`, während „Erfolgreichen Pages-Versuch markieren“ `skipped` ist. Katalog- und Ausgangsstandsprüfung lehnen diese Kombination als mehrdeutig ab. Tests verlangen das.

Fehleinschätzung des Leit-Chats: Nach dem Katalogfehler wurde geprüft, ob ein Nachfolger ohne Katalog zulässig ist, nicht aber die zweite Prüfung im Installer. .694 hätte erst danach auf Ready gehen dürfen.

## Änderung

- `verified_mid693_pages_baseline.py` erkennt genau diesen einen Lauf an: Lauf, Stable, Quellstand, Workflow-Blob, alle 23 Jobs mit Nummer und Ergebnis, die Belegschritte und Archiv `17869937490` samt Digest. Vorbild ist die Festschreibung von .593.
- Es gilt nur, solange GitHub den Job von Versuch 3 als aktives Deployment nennt.
- Die allgemeine Regel bleibt unverändert; ein Test belegt, dass sie den Lauf weiterhin ablehnt.

## Nachweis

- Prüfung am echten GitHub-Stand: aktives Deployment `8849707901`, Archiv `17869937490`.
- 159 öffentliche Dateien auf `www.midwx.app` waren bytegleich mit diesem Archiv (25.12.2026, 21:00 UTC).

## Grenzen

- Der Vorgang kann sich wiederholen (1 von 70 geprüften Installerläufen). Dauerhafte Lösung: ein ausdrücklicher Fehlschlagbeleg im Installer (#526, Aufgabe MID Release).
- Kein Neustart, keine Wiederverwendung von Reservierungen, kein nachträglicher Katalog für .693. Keine Änderung an App, Workflows, Rechten oder Rulesets. Persönliche GitHub-Freigabe und sämtliche Pflichtgates bleiben verbindlich.
