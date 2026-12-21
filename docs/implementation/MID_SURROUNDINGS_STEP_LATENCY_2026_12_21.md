# Umfeld-Zeitschritte: Abnahme vor Implementierung

Basis: promovierte .653, 7e0f83f095fe2aabe783b0ada399bb6197a1c7ef,
Tree1ca452fd73793cf1d67d85a338bfb49b77d2ef35. Kein eigener
Release-Target/Queue/Ready. P0#1301 hat Vorrang; Design#1300 ist zweiter
Vorbereitungsfokus. Die Produktpfade sind disjunkt.

Abnahmekriterien:

- Dieselben öffentlichen, SHA-/Größen-geprüften Originalfelder mit denselben
  Modellläufen und UTC-Gültigkeiten für Vorher/Nachher und beide Ansichten.
- Identische PNG-Hashes pro Originaltermin; auch NoData/echte Null und
  WMO-Kategorien dürfen sich nicht ändern. Kein Glätten/Interpolieren.
- Aktuelle Auswahl, Ort und frisch qualifizierter Katalog binden jeden Treffer.
  Neuer Katalog/Ort invalidiert Wiederverwendung; keine gecachten Metadaten.
- Maximal vorheriges/aktuelles/nächstes bereits besuchtes Bild im Speicher,
  zusätzlich begrenzt durch das vorhandene24MiB-Bytebudget; keine persistenten
  neuen Caches und keine zusätzlichen spekulativen Netzwerkabrufe.
- Abbruch/Moduswechsel und verspätete Antworten dürfen keinen alten Erfolg
  melden; GPU-Paintbestätigung bleibt unverändert notwendig.
- Expliziter Retry liest einen frischen Katalog und hält die angeforderte UTC;
  kein wiederholter blinder Abruf eines überholten altenRun-Pfads.
- Vergleichbare lokale Chromium-Kohorten mit und ohne CPU4-Drosselung;
  Datenbereitstellung/Bilddecode getrennt von GPU-Paint und Feldmessungen.
  Keine erfundenen P95-/Gerätewerte, unveränderte Pflichtgates/Budgets.

Ausgangsmessung: je6kalte und je3warme Auswahlereignisse pro Ansicht/CPUstufe;
beiCPU4 Umfeld kalt2188,7ms, warm1712,5/1735,4ms; Karten kalt2088,8ms,
warm1032,4/970,4ms (Mediane). LokalesHTTP, reale12UTC-RUC-Originalfelder,
synthetisch kontrollierte Metadatenhülle; kein Produktions-/Endgerätebenchmark.
Öffentlicher alter11UTC-Frameterm wurde auf beiden Datenursprüngen404; aktueller
12UTC-Katalog/13–15UTC-Felder200. Herkunft/Retentionursache nicht bewiesen.

## Lokale Ergebnisse

Finale Änderung: drei bereits besuchte, originale PNGs pro frischem
Katalog/Ort wiederverwenden; 24MiB konservative UTF16-Grenze. Kein Vorabladen.
Der gemeinsame Renderer berechnet Spalten/Zeilen getrennt und bereitet die
unveränderten Farben/Alpha der100zulässigen WMO-Codes einmal vor. Dadurch
entfallen wiederholte Legendensuchen und Farbparsen pro Bildpunkt.
Expliziter Retry liest aktuelle Metadaten und behält die gewählte UTC bei.
Der150ms-Schutz bei nicht vorbereiteten Scrub-Terminen bleibt erhalten.

| Lokale Datenbereitstellung (Median) | Vorher | Nachher | n je Stand |
| --- | ---: | ---: | ---: |
| Umfeld, neue Stunde, CPU1 | 838,5ms | 510,8ms | 6 |
| Umfeld, neue Stunde, CPU4 | 2188,7ms | 1402,8ms | 6 |
| Umfeld, zurück/warm, CPU4 | 1712,5ms | 41,3ms | 3 |
| Umfeld, weiter/warm, CPU4 | 1735,4ms | 27,9ms | 3 |
| Karten, weiter/warm, CPU4 | 970,4ms | 403,3ms | 3 |

Jeweils3frische Browserkontexte pro Ansicht/CPUstufe, lokalesHTTP,
Chromium141, identische SHA-geprüfte12UTC-Originale13/14/15UTC.
Die96Auswahlereignisse beider Stände behalten pro Termin denselbenPNG-Hash:
14UTC ab21cc85b6a00a645292087cbda419337593b4f0a8aafcb5d9c939bf223f38f7,
15UTC b2da96feadaf5b5b741c16fd56a61282f5732cb62d8a0f075a8dbe8639634a4b.
PNG-Größen jeweils779038/769122Zeichen; pro URL konservativ etwa1,5MiB
UTF16-Speicher. Höchstens3Bilder, zusätzlich durch24MiB begrenzt.
Keine Feld-/iPhone-/GPU-Paint-P95-Werte aus diesen begrenzten Kohorten.
Eine Zwischenvariante nur mit Geometrie zeigte keinen verlässlichenCPU4-
Vorteil; eine weitere Messung mit paralleler Unitlast wurde abgebrochen und
nicht als Vergleich akzeptiert. Maßgeblich ist die isolierte finale Kohorte.

Reale Hook-Szenarien mit den Originalfeldern: kontrollierte503→expliziterRetry
liest den Katalog erneut(2→3Requests) und behält14UTC; besuchter Termin ohne
erneute Byte-/Inflate-/Feld-/Rasterarbeit; Ortswechsel47→47,1invalidiert den
vorbereiteten Cache und verifiziert das Feld neu. Alle3PASS.
Lokale Unitmatrix1657PASS/5bedingteSkips; sieben neue Tests prüfen alle
100WMO-Codes, Wolken-/NoData-Grenzen, Pixeläquivalenz einschließlich breitem
Raster sowie Cache-Zahl/Bytebudget. Bestehende Temperatur-/PseudoSat-
Regressionen PASS. Die alte Frame-Epoch-Textassertion wurde gezielt durch
den neuen frischenKatalog-/unveränderteUTC-Vertrag ersetzt; vollständige
Retry-Entscheidungsmatrix und fachliche Assertions bleiben erhalten.

## Koordination und Status

Die Nachrevision50807905933/1 der veröffentlichten.653 scheitert unabhängig
an der inzwischen konkret belegten Kontextreihenfolge. LC-P0#1301 bearbeitet
MapLibreCore und hat Vorrang; Design#1300 ist zweiter Vorbereitungsschwerpunkt.
Diese fünf Latenzpfade werden ref-frei in den vorhandenen Kartenfokus
konsolidiert, kein dritter PR/Train. Keine eigene MapLibreCore-Änderung,
kein neuer Target/Ready/Claim/Publisher. Ein bestehender P0-Target bleibt
bei einem späteren koordinierten Intake unverändert.
Frische kombinierte vollständige native Gates vor produktiver Übernahme;
lokal implementiert bedeutet nicht gemergt oder veröffentlicht.
Handoffs:1300-Kommentar7914433813,1301-Kommentar7914639255,
MID-Data21-Kommentar7914434125. Neue Datenautorität bleibt unberührt.

Zusatzabnahme der Kombination mit dem unveränderten P0-Parent
b9208b1752aca9f488b348bcdc6ce103a273300a:
1670lokaleUnitsPASS/5bedingteSkips. Produktblobs entsprechen exakt dieser
Latenzänderung plus den zuvor nativ qualifizierten P0-Produkt-/Unitblobs;
959f→b920ändert ausschließlich Target/Notes (unabhängiger API-Diff gelesen).
Beide TypeScript-Projekte, Produktionsbuild und bestehende Buildbudgets PASS.
Vier lokale vollständige Original-MapLibre-Fälle einschließlich des ursprünglich
fehlgeschlagenen844/light/classic werden separat ausgeführt; ein laufender
Fall ist kein PASS. Frische native kombinierte Vorqualifikation bleibt Pflicht.
