# Niederschlagsmengen: Umsetzung und Horizontabnahme (20.12.2026)

Basis: promovierte v0.9.85.643, `e46ddc9293a06766f54cf05ebf53fac6d7eb0324`, Tree `91ea6a8bbc6816e149f5ae851b38ce9b388f45d9`. Fachauftrag #1147; Design-/Darstellungsarbeit #1274 bleibt beim bestehenden Owner. Dieses Paket korrigiert die gemeinsame Mengenbasis, ohne eine konkurrierende Ansicht oder einen Release-Train zu eröffnen.

## Fachliche Ursache und Änderung

Die bisherige Prüfung `values.length >= 5` konnte fünf Stundenwerte als vollständige zivile 00–06-, 06–12-, 12–18- oder 18–24-Summe akzeptieren. Auch Duplikate konnten Lücken verdecken. Beispiel: sechs originale 0,04-mm-Stunden ergeben 0,24 mm; bei einem fehlenden Wert konnten 0,20 mm und dadurch eine falsche Trockenklassifizierung entstehen.

Ein gemeinsamer Reducer prüft jetzt jedes originale Intervallende, exakte Gitterdeckung, Eindeutigkeit und numerische, nichtnegative Mengen. Die Summe existiert nur bei vollständiger Deckung. Das Ende 06:00 gehört zum vorhergehenden Block, 00:00 zum Vortag. Der zivile erste Block hat in Berlin an Zeitumstellungstagen fünf bzw. sieben reale Stunden; Antarctica/Troll hat vier bzw. acht. Nicht deckbare halbstündige Grenzen werden nicht interpoliert. Fehlende/ungültige Werte bleiben NoData, echte vollständige Nullfenster bleiben null. Native Mitglieder und diagnostische Mean/Spread-Pfade verwenden denselben Reducer; Diagnostik wird dadurch nicht zum nativen Ensemble.

Kalendergrenzen werden pro Antwort/Modell und Datum wiederverwendet, nicht zwischen Antworten. Der abgeleitete Ensemble-Cache erhält einen Semantiksuffix, damit alte Teilfenstersummen nicht weiterverwendet werden. Keine zusätzlichen Endpunkte, Providerfelder, Dependencies oder Requests pro Aktualisierung. Der bestehende Einzelwert-Zulassungsbereich bleibt unverändert; zulässige hohe Werte werden weder geglättet noch ihre Summe gekappt. Eine allgemeine Validierung dieses historischen Zulassungsbereichs ist kein Ergebnis dieses Pakets.

## Horizont- und Phasenabnahme für die gemeinsame Premium-/Profi-Darstellung

Diese Matrix beschreibt die Integrationsabnahme zu #1147, nicht eine Behauptung vollständiger Live-Aktivierung. Beide Ansichten müssen dieselbe Vorhersage verwenden; Profi zeigt zusätzliche Herkunft, Zeitfenster, Modelllauf und Unsicherheitsdetails.

| Horizont | Mengen-/Unsicherheitsregel | Aktueller Integrationsstatus |
| --- | --- | --- |
| Nowcast / erste Stunden | Nur deckungsgleiche, vollständig qualifizierte Radarintervalle beeinflussen Modellmengen; Lücken sind kein Trockenbeleg. | Separater Radar-Donor `d32807518952ea50c823cfc7a372f3069d628b0f`, Integration über Leit-Chat; nicht doppelt implementieren. |
| Bis 24 Stunden | Kanonische Punktmenge primär, Originalakkumulation und lokale Tagesgrenze; Unsicherheit nur mit passender Provenienz. | Dieses Paket behebt Sechsstundenabdeckung. Tages-/APR-Gates und Renderer werden in #1274 vorbereitet. |
| Tag 2–7 | Qualifizierter Kernbereich P25–P75 derselben Größe und desselben Intervalls; Punktmenge bleibt nachvollziehbar. | #1274 enthält APR-/Darstellungsbausteine; ein authentifizierter Live-Produzent ist dort noch nicht nachgewiesen. |
| Tag 8–14 | Qualifizierter äußerer Bereich P10–P90, falls tatsächlich vorhanden; sonst belegten Kernbereich verwenden. Keine pauschale Mengeninflation oder erfundene Bandbreite. | Fehlende Modelllauf-, Gruppen-/Member-Roster- und Antwortbindung bleibt ein Blocker der betroffenen Banddarstellung. |
| Jenseits 14 Tagen | Getrennte Wochen-/Saisonprodukte und deren eigene Unsicherheit; keine scheinpräzise tägliche Regensumme aus Klimatologie ableiten. | Bestehende getrennte Produktlogik erhalten; dieses Paket aktiviert keine neue Quelle. |

Gesamtniederschlag in mm Wasseräquivalent enthält flüssige und feste Phasen und darf nicht als reine Regenmenge beschriftet werden. Flüssiger Regen bleibt mm, Neuschnee cm je ausgewiesenem Akkumulationsintervall, vorhandene Schneehöhe ein zeitpunktbezogener Mess-/Modellwert in cm mit Quelle/Zeit/Höhe. Keine Addition von mm und cm, keine Multiplikation der erwarteten Menge mit PoP, keine Gleichsetzung von Neuschnee und Schneedecke. Provider-abgeleiteter Neuschnee ist keine unabhängige Messung und kein selbst validiertes physikalisches Schneemodell.

## Prüfung und Integrationsgrenzen

32 Tests bündeln den tatsächlichen Parser und Probability-Consumer aus `src/weather.ts`: Lücken, Duplikate, Off-grid, Typfehler, Null, hohe zugelassene Werte, Endstempel, Tag 1/7/14, DST und Mean/Spread. Gegen die unveränderte Stable-Basis schlagen 21 dieser Tests fehl und 11 bestehen; mit der Korrektur bestehen alle 32. Vollständige lokale Unit-Suite: 1467 bestanden, 5 bestehende Skips. TypeScript und Vite-Build bestanden. Die bestehenden DWD-/Multiparameter-/MapLibre-Regressionen behalten ihre fachlichen Assertions und prüfen jetzt den tatsächlichen Parser statt einer extrahierten Teilfunktion mit Zeitstubs. Der Nullability-Test benötigt wie im npm-Lauf `node_modules/.bin` im PATH; sein isolierter PATH-Fehler wurde ohne Teständerung behoben.

Das Paket belegt Datenintegrität, keine empirische Steigerung von Forecast Skill, keine neue Kalibrierung, WMO-Zertifizierung oder native Geräte-/VoiceOver-QA. Pflichtgates des integrierten Release bleiben erforderlich. OpenRouter-Auftrag `mid-meteo116-sixhour-horizon-review-20261220-01`: PRE_DISPATCH_REJECTED / ACCOUNT_BUSY, null externe Aufrufe, keine externe Reviewantwort.

Bei Integration in #1274 nur den zusätzlichen Sechsstunden-/Cache-Diff übernehmen. Dessen neuere Tagesabdeckung, APR-Provenienz und Renderer erhalten. `src/weather.ts` anschließend aus den dann aktuellen Fragmenten regenerieren; keinen alten Gesamt-Export über die Design-Arbeit kopieren. Nach neuer Stable erneut qualifizieren, bevor Leit-Integration/Queue aktiviert werden. App-/Datenpublikation bleiben unabhängig.

## Primärquellen

- [Open-Meteo Ensemble API](https://open-meteo.com/en/docs/ensemble-api): vorausgehende Stundenakkumulation, Gesamtniederschlag/Regen in mm, Neuschnee in cm, Schneehöhe als Instantanwert in m.
- [Open-Meteo Modellaktualisierungen](https://open-meteo.com/en/docs/model-updates): verteilte Server sind eventual consistent; Metadaten allein beweisen nicht den Lauf einer konkreten Antwort.
- [Open-Meteo Single Runs](https://open-meteo.com/en/docs/single-runs-api): explizite Run-Selektion für reproduzierbare Modelllaufbindung. Hieraus folgt keine automatische Qualifikation der MID-Live-Antworten.

Die Perzentilwahl ist MID-Produktpolitik gemäß #1147 und keine allgemeine WMO-Vorgabe. Verbindlich bleiben die promovierten Forecast-, Akkumulations-, Präzisions-, Provenienz- und Release-Verträge.
