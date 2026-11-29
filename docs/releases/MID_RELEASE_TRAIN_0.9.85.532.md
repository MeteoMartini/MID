# MID .532 – gemeinsamer Open-Meteo-/ICON-Train (Draft)

Basis Stable .531 `85562f05835b5436dc93d6e0c1721f483e2e70ab`; Installer 46244567714 Attempt 2 success. Exklusiver vorgeschlagener Lead-Intake, kein Ready/Merge/Deploy vor vollständiger Vorqualifikation.

## Provenienz
- #1049 `e712fa6eeaf66cef0f5c59246e9852287f205c37` und #1051 `29334d1fc2af83da62dc56113c572f93625b0201`; beide Originale unverändert bewahren. Exakte gemeinsame Hunks auf der aktuellen Stable-Basis, keine ungeprüfte Übernahme alter Worker. Kern 2f2fd4b0605c6d8d7313de3ecf654f7d8a711442, beide Aggregate bc7b65c7a9e41bb181914cddd62b4d03cb050fa9, vollständiger Rest des Stable-Aggregats unverändert.
- Originale #1049 Tests/Worker-Owner und #1051 Docs/Vitest übernommen, zusätzlicher Cross-Test für suffizierte ICON-Antworten, Massenerhalt, Missing und fremde Feldkennung. 63 isolierte Assertions am tatsächlichen gemeinsamen Worker; keine vollständige Runner-/Originaldaten-/iOS-Abnahme.
- Keine neue Provider-ID, keine zusätzliche Modellstimme, keine Änderung der amtlichen Warnlogik. #405 bleibt als laufender Watch-/Cutover-/Originaldatenauftrag offen. #554 RUC-P3 separat, #1038 gemeinsamer Design-Owner, #983 nachhaltige Mirror-/Recovery-Qualifikation separat, keine Konkurrenz zum RUC-Publisher.

## Abnahme vor Ready
- Frische Main-/Stable-/Head-/Parallel-/Review-Prüfung; kombinierte Draft-/SHA-/gezielte Regressionen auf tatsächlichem HEAD. Keine geerbten QA-Freigaben.
- Vor/nach ICON-Cutover am 30.11. echte Originalantworten, Aliase/native IDs, Gebietsgrenzen, UTC/Units/Lauf/ValidTime, Visibility-NoData; keine Aktivierung unbekannter Native-IDs. Open-Meteo-Deploy der drei Watch-Commits noch nicht verifiziert. Original 3/6h-Akkumulations-/Phasenbelege, geografische KNMI-Windrichtung ohne Doppelrotation, AIFS Probability-Quelle/Intervall/Unabhängigkeit und tatsächliche Consumer-/Fallback-Integrität prüfen. Keine Vermischung mit amtlicher Warnung. Keine empirische Skill- oder Gerätefreigabe behaupten.
- Danach nur bestehender Source-Gate → SHA-Bot → Server-ZIP → Installer → Worker/Pages → Stable/Katalog. Keine direkten Ref-Writes auf Produktion, keine Gate-Ausnahme. Rollback gemäß vorhandenen Verträgen. #1049/#1051 erst nach vollständiger Scope- und Release-Evidenz schließen; #405/#541/#914 bleiben offen.

## Nachprüfung nach erster grüner Draft-QA
- 46248520219 und 46248540851 success auf `41127df4ac8291db7f6e90cfb40526c7383ac78c`; keine offenen Reviewthreads. Neuer Consumer-/Worker-NoData-Guard, vollständige Ersatzquelle zulässig, unvollständige fusionierte Stunde ausgelassen, lokale Basis erhalten. RUC-/EPS-Reconciliation erhält keine unvollständige Anchor-Stunde aus diesem Pfad. 119 isolierte Assertions am tatsächlichen Worker und extrahierten Guard, zusätzliche echte Consumer-/Worker-Vitest-Fälle, neue Runner-Abnahme erforderlich. Keine Änderung der RUC-Publisher/Schutz-/CI-Gates. Originalpayload-/Cutover-/E2E-Abnahme bleibt offen.

## Leit-Ergänzung: Aktuell – Taupunkt
- Nutzerauftrag 29.11.2026: ausschließlich das ≈-Präfix des gemeinsamen Taupunkt-Labels entfernen; berechnet-Kennzeichnung, Detail-/Screenreader-Provenienz, Rundung, Einheit und NoData unverändert. Bestehende Pflichtregression `scripts/test-current-moisture-0985462.mjs` erweitert. Änderungen an `src/App.tsx` in #889 und #1038 liegen in anderen Hunks; bei späterer Integration den neuen Stable-Labelvertrag bewahren. Keine neue Modelllogik, kein weiterer Release-Owner. Neue kombinierte QA erforderlich.
