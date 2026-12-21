# DE2612.4 · R4 UTCI-Erklärung für Touch und Tastatur

## Requalifikation auf tatsächlicher Stable .649

Am 21.12.2026 frisch verifiziert: Main=mid-stable=Tag0.9.85.649 `056ecd78308acbc338a41e3d8c6bb4931aa457d8`, Tree `a4cdb42c5e1968afebb46678e9422fd1982d016f`. Recovery50736783417/1, vollständiger Installer50739091275/1 mit unabhängigem Signer, zehn Produktionsgruppen, Worker/Pages, Stable/Katalog und tatsächliche Revisions-CI50741007083/1 erfolgreich. Katalog490778128 veröffentlicht06:12:24Z. Datenmain weiterhin `b802f605d45a1bc8bc43e89c83025b433f999e41`.

Der unveränderte gesicherte Originalhead47e2f31967c15699b568a624df1dbc947230221f wurde remote zurückgelesen; genau sein siebenpfadiges Delta wurde auf den vollständigen neuen Stable-Baum übernommen. Die vier vorhandenen betroffenen Einzelquellen sind zwischen .648 und .649 identisch; kein alter Vollbaum und keine Versions-/Daten-/Recoveryübernahme. Parallele offene PR-Inventare frisch abgeglichen: nur historische CSS-Aggregatdonoren überschneiden sich, kein aktiver Ready-Kandidat.

Zusätzlich wird der neue Touch-/Tastaturweg in der vorhandenen C21-Matrix mit der tatsächlichen Current-Sektion geprüft: echte Mindestfläche, identischer Erklärungstext im Bodyportal, Enter/Escape und Fokus-Rückgabe. Alle 36 bisherigen Viewport-/Theme-/Schriftprofile und bisherigen Assertions bleiben erhalten; kein zusätzlicher Browserjob oder Plannerwechsel. Der separate Drei-Zustands-Prüfer vergleicht jetzt zur exakten .649-Basis ohne maschinenabhängigen Zertifikatspfad. Native exakte Draft-/Source-/Produktionsabnahme bleibt erforderlich; historische .648-Ergebnisse werden nicht als neue Ergebnisse umetikettiert.

Einmaliges .649→.650-Releaseziel samt katalogfähigen Notizen vorbereitet. Der Branchname reserviert keine Version; Draft, Implementierung, Merge und qualifizierte Veröffentlichung bleiben getrennte Zustände. Geschützte Einreihung/Aktivierung nur nach exakter Draft-QA und über bestehende Leitkoordination; keine konkurrierende produktive Kette.

## Historische .648-Vorbereitung und Prüfnachweise

Basis: promovierte .648 a289e2e0c6e4335bb7e5005fc40af9225b458995 / Tree3ec26193ff7fb3f157528e59984055b1b2d27ca9. Main6e4f302faa1b72a4b18b33bce1e81b8c86209871 / Tree45e6bf904d43e60125349ff5597977495ec80c9a enthält #1285, ist noch keine neue Stable. Betroffene R4-Produktpfade sind zwischen diesen beiden Bäumen bytegleich. MID-Data b802f605d45a1bc8bc43e89c83025b433f999e41 unverändert; keine Datenqualifikation behauptet.

## Problem, Änderung und Abnahme

Die bisherige Erklärung ist nur als nativer title vorhanden. Das ist keine pauschale WCAG-Verletzung: native Browser-Tooltips sind in SC1.4.13 ausgenommen. Für die MID-Touchbedienung fehlt aber eine bewusst bedienbare Erklärung. Die vorhandene AppInfoHint-/AppPortalPopover-Kette liefert nun einen benannten44px-Button, Body-Portal, Escape, Außeninteraktion, sichtbares Schließen und Fokus-Rückgabe. Derselbe Erklärungstext bleibt im title erhalten; UTCI, neutraler Providerfallback, Missing, Kategorien, Rundung und Winduntergrenzenhinweis sind unverändert. Kein neuer Overlay- oder Datenpfad.

Die Beschriftungszeile im bestehenden Current-CSS nimmt den realen Touchknopf auf. Das CSS-Aggregat wird regulär generiert. Der zusätzliche Platzbedarf der bedienbaren Zeile ist eine bewusste Ergonomieentscheidung, keine behauptete Dichte- oder Laufzeitverbesserung. Keine neue globale Gestaltungsschicht.

Abnahme: tatsächlicher44x44px-Trigger, benannte Dialoge, Pointer/Enter/Escape/Außenklick und Fokus-Rückgabe; gleiche sichtbare Zahl und Beschreibung wie vorher; kein Seitenoverflow bei320/390/768/844quer/1440, Light/Dark, Standard/Profi sowie200%Text bei390. Kontrollierte Daten; tatsächliche Komponente, gemeinsame Portalprimitive und Produktions-CSS im Hero-Container. Keine vollständige App-, WebKit-, Geräte-, WidgetKit- oder VoiceOver-Abnahme.

## Referenzen und Gültigkeit

Eine Originalquelle mit eindeutigem Titel/Version „MID Design Evolution1.0“ ist in der aktuellen Repository- und Saved-Files-Suche nicht belegt; Herkunft/Originalversion daher n/a. Fuzzytreffer auf1.13–1.16 sind kein1.0-Original. Die versionierten Repository-Originale WE1.1–1.3 sind getrennte historische Orientierung; die aktuelle Nutzerentscheidung (7d Originalkurve oben,14d Ensemble oben, optionale Einzeldiagramme) und promovierte Verträge haben Vorrang. Kein Import alter ZIPs oder ungeprüfter Entwürfe.

Primärreferenz: https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus — keine pauschale WCAG-Zertifizierung aus diesem Paket.

## Koordination und Grenzen

Enger Teil von R4 im vorhandenen Designfokus. NO_QUEUE/NO_READY, keine Versionsreservierung und kein weiterer App-Release-Train. Recovery #1286 und die produktive Veröffentlichung bleiben bei LC2.52. Vor Intake auf tatsächlicher neuer Stable requalifizieren. R4 insgesamt sowie R5–R11 und vollständiges Ab jetzt bleiben offen.

Lokale Types,1637 Unit-PASS/5 bedingte Skips, originale Current-Temperatur-/Cache-/Missing-Regression, Produktionsbuild, unveränderte Budgets und historischer CSS-Guard bestanden. Der Nodeadapter des bestehenden Fachtests kennt lediglich den zusätzlichen importierten Präsentationsbaustein; alle Zahlen-, Kategorie-, Neutralitäts- und Missing-Assertions bleiben erhalten. 72 Browserzustände bestanden:60 Basisfälle und12 echte200%-Textfälle, beide Detailgrade; Quellhead und Browserversion in der gesicherten Übergabe. Frühe Fixture-Fehler und defekter System-Chromiumwrapper bleiben als Diagnosehistorie erhalten.

OpenRouter: ein begrenzter öffentlicher Reviewauftrag mid-de26124-utci-touch-review-20261221-01, HTTP429/OUTCOME_UNKNOWN; keine externe Antwort, kein Review-/Kostenbeleg und kein Inferenz-Replay. Native Prüfung bleibt unabhängig. Veröffentlichung, P50/P95 und Produktionswirkung dieses Pakets n/a.
