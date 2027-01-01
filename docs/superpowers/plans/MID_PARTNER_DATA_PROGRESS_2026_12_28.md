# Partnerdaten: Ausführung ab LC 2.56

Plan: `MID_PARTNER_DATA_2026_12_28.md`; Spezifikation unter
`../specs/MID_PARTNER_DATA_2026_12_28.md`. Historische Statusabsätze in diesen
unveränderten Originalunterlagen sind durch diesen Ausführungsstand ergänzt.

## Task 0: vollständig auf aktueller Basis aufgenommen

- LC-Claim [#1505/8163421103](https://github.com/MeteoMartini/MID/issues/1505#issuecomment-8163421103).
- Basis Stable/Main `57bc54abe0d80b55c4af5c1caf6a80b52061a14a`, Tree
  `d34da5b1c11bed19ce1648fa60fae03523939b1f`, Version `2026.12.28.4`.
- Gesicherter Donor #1506 `f6521818701b653686c4510c324b5976f4fb058c` /
  `7e4c1cc4338004f5c29bf9f3befa6e738d2235b0` auf neue Basis selektiv übertragen.
  Zwei alte Vollaggregate und das alte generierte Produkt wurden nicht kopiert.
  Alle Aggregate aus aktuellen Shards erzeugt; Worker bytegleich.
- Eigenständiger zweiter Vorbereitungsschwerpunkt, erster #1534 (#1522);
  kein Target, Queue, Ready, Versionsreservierung oder Deployment.
- Baseline vor Übernahme grün. Danach 22 kanonische Produkt- und 25
  vollständige Workerprüfungen erfolgreich (Node 24.24.0).

## Task 1: Eingabe- und Katalogzulassung implementiert, Produkt noch gesperrt

- RED: vorhandener vollständiger Worker liefert für unbekannte API999
  fälschlich HTTP200; neue Probe fordert HTTP400.
- GREEN: insgesamt 51 Workerassertions sowie 22 Produktassertions erfolgreich;
  TypeScript, Worker-Syntax und Aggregateparität erfolgreich.
- Perioden sind inklusive und maximal 31 Tage lang; der Vorlauf ist davon
  unabhängig. Unbekannte APIversionen, doppelte Parameter, ungültige Daten,
  Koordinaten und Zeitzonen werden vor jeder Provideranfrage abgewiesen.
- Das bisherige `date`-Profil bleibt ausdrücklich separat. Echte Nullgrad-
  Koordinaten und Höhe 0 werden nicht als Missing behandelt.
- Katalog nennt den neuen Zeitraumumfang `unavailable`; der validierte
  Zeitraum liefert HTTP503 `PRODUCT_NOT_QUALIFIED` ohne Provideranfrage.
  Es wird keine bereits qualifizierte Horizontadaption vorgetäuscht.
- Unabhängiger Reviewbefund zur versehentlich übertragenen Legacy-Jahresgrenze
  behoben: Termin 2201-02-08 zuerst RED400, danach GREEN503 (gültig zugelassen,
  Produkt weiter gesperrt), ohne Provideranfrage. Nur das alte `date`-Profil
  behält seinen bisherigen Bereich 1900–2200; neue ISO-Perioden übernehmen ihn
  nicht. Die 31-Tage-Grenze bleibt ausschließlich eine Periodenlängengrenze.

Ruling: Bis Task2–6 erfolgreich sind, bleibt das Zeitraumprodukt ausdrücklich
unverfügbar; eine syntaktisch zulässige Anfrage ist keine meteorologische
Produktfreigabe. Ein versehentlich als fertig betrachteter Teilstand wäre
sonst für Partner irreführend. Dieser Draft darf nicht veröffentlicht werden.

Ruling: Der aktuelle gemeinsame Oberflächen-Ortsvertrag akzeptiert endliche
Höhen ohne universellen numerischen Bereich. Die Eingabevalidierung übernimmt
diese Semantik, erfindet aber weder NHN-Bezug noch globale Höhenkorrektur.
Quellnative räumliche Zulassung und tatsächlich verwendete Höhen bleiben Teil
der offenen Tasks2–4; keine unqualifizierte Extremhöhenzusage.

## Offene Aufgaben und Prüfgrenzen

Tasks2–6 sind weiterhin offen: echte kanonische operationelle/EC46-/Saison-
Anbindung mit Zielort-Analysetag, feldtreue Tages-/Zeitraumprojektion, getrennte
Referenz-/Produktwiederverwendung, tatsächliche Worker-CPU/Quota/Providerrechte,
Schema/Handbuch, unveränderte Zoch-/SSB-Consumer und vollständige MID-/Livekette.
Legacy-Factory pro Cachemiss, Medium-/Saisonstubs und UTC-only-Provenienz sind
bekannte Donorgrenzen und noch kein vollständiges Partnerprodukt.

OpenRouter-Anfrage `mid-lc256-partner-admission-20261228-v1`, Backend r38:
drei serverseitig begrenzte kostenlose Routen jeweils HTTP429 mit positiver
Nichtausführungsdiagnose vor Generation; keine Antwort, kein angenommener
externer Review, keine Inferenzwiederholung. Copilot-PR-Review ist derzeit
wegen tatsächlicher Quote nicht verfügbar. Native Pflichtgates ersetzen diese
fehlenden externen Ergebnisse nicht; interne unabhängige Prüfung separat.

MID-Data bleibt unverändert bei Main
`511508ab45f71b8f2a400ff753170bdb38a05808`, Tree
`94858e46260ae173925f06979b9f386aee8acef8`, Wissenschafts-Pin
`5a3325b650a976b4b28e74a76196dca6ea522a0a` /
`2a1d25816d46f1013c6dbca0b4ed4388d49d53c6`.
