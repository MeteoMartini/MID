## Wiederholung nach einem Installerfehler (ab .667)

Die Selbstheilung wiederholt den Installer höchstens einmal und nur vollständig, wenn derselbe Git-Tree sein Source-Gate bestanden hat und keine Auslieferung begonnen hat. Ein zweiter Fehler bleibt HOLD. Von Hand wird weiterhin kein Installer gestartet oder wiederholt; vor einem HOLD-Befund das Ergebnis der Selbstheilung abwarten. Regeln und Belege: `docs/evidence/MID_INSTALLER_PROVEN_RERUN_2026_12_24.md`.

## 2026.12.26.2 – Recovery nach abgewiesenem Reservierungsnamen

Release-Bot `51950062208/1` stoppte für #1455 vor dem Anlegen der Merge-Reservierung, weil der Transport nur Versionen `0.x` zuließ. Main blieb gleich Stable, es gibt weder Reservierung noch Merge. #1456 ist ausschließlich an diesen Vorfall gebunden (`claimName2`, 14 Pfade). Belege und Grenzen: `docs/evidence/MID_CLAIM_NAME_2026_12_26_2.md`. Persönliche native Freigabe sowie frische Source-, A/B-, Signer-, Consumer-, Worker-, Pages-, Stable- und Kataloggates bleiben verbindlich. Lehre: Bei einem neuen Versionsformat auch jede Pfad-Zulassung im Transport mit dem neuen Format prüfen, nicht nur die Namensbildung.

## .694 – Recovery nach nicht anerkanntem öffentlichen Ausgangsstand

Installer `51845376442` für Main `4ac7b1a887f1f8ef41bbb76d46c607a9a32feb08` scheiterte in beiden Versuchen (Original und einmalige Selbstheilung) vor dem Build an der Prüfung des veröffentlichten Stands .693. #1428 ist ausschließlich an diesen Vorfall gebunden (`pagesBaseline694`, zwölf Pfade). Belege und Grenzen: `docs/evidence/MID_PAGES_BASELINE_694_2026_12_25.md`. Persönliche native Freigabe sowie frische Source-, A/B-, Signer-, Consumer-, Worker-, Pages-, Stable- und Kataloggates bleiben verbindlich. Lehre: Nach einem Katalogfehler erst prüfen, ob der Installer den veröffentlichten Stand als Ausgangsstand anerkennt; vorher keinen Nachfolger auf Ready setzen.

## .666 – Recovery nach verlorenen Stylesheet-Belegen im Favoritentest

Installer `51540096024/1` für Main `44a779e28f163aeecdc3f933c6b8705ec745c90e` scheiterte nach zehn bestandenen Signaturprüfungen an genau einem Core-Regressionstest. #1344 ist ausschließlich an diesen Vorfall gebunden (`cssCheckpoint666`, zwölf Pfade). Belege und Grenzen: `docs/evidence/MID_CSS_CHECKPOINT_666_2026_12_24.md`. Persönliche native Freigabe sowie frische Source-, A/B-, Signer-, Consumer-, Worker-, Pages-, Stable- und Kataloggates bleiben verbindlich.

## .663 – Recovery nach Statuswechsel während der Prüfjobs

Installer `51432842116/1` für Main `9ede7c75db14485899e09359d9807bc83b1724df` stoppte in fünf Prüfjobs vor jeder Regression. #1332 ist ausschließlich an diesen Vorfall gebunden (`runStatus663`, zehn Pfade). Belege und Grenzen: `docs/evidence/MID_INSTALLER_RUN_STATUS_663_2026_12_23.md`. Persönliche native Freigabe sowie frische Source-, A/B-, Signer-, Consumer-, Worker-, Pages-, Stable- und Kataloggates bleiben verbindlich.

## .662 – Recovery nach nie gestartetem Installer

Publisher `51356698382/1` hat #1317 auf Main `c9742032fe8ef5dec80fa10d2db574eb0494802f` gemergt und die Installer-Reservierung angelegt, den Installer aber nicht gestartet. Stable bleibt `1a8f81887b015f5d399fc46e2cc618f71b98bbc4`. #1323 ist ausschließlich an diesen Vorfall gebunden: beide signierten Reservierungen, genau ein Publisherjob, zweimal gelesenes leeres Installerinventar, eigener `dispatchHold662`-Ownerpin mit zwölf Pfaden. Belege und Grenzen: `docs/evidence/MID_INSTALLER_DISPATCH_HOLD_662_2026_12_23.md`.

Ein leeres Installerinventar allein berechtigt weiterhin zu keinem Neustart. Persönliche native Freigabe sowie frische Source-, A/B-, Signer-, Consumer-, Worker-, Pages-, Stable- und Kataloggates bleiben verbindlich.

## .649 – eigenständige Inventar-Recovery vor Regression

Originalinstaller50693372451/1 bleibt FAILURE, kein Replay und kein Erstatten von Claims. PR1286 bindet genauMain6e4f302faa1b72a4b18b33bce1e81b8c86209871/Stablea289e2e0c6e4335bb7e5005fc40af9225b458995, OriginalPR1285/Head5101cbc89b6a6b560bce5141201e4058afb5665a, Publisher50693222961/1, Source50691835401/1 und vollständige23terminaleJobs. EinzigerFehlerCore2Job156426148131 vorConsumerquittung/Regression; unabhängigerSignerundneunandereGruppenSUCCESS, sämtlicheDeployment-/Stable-/KatalogjobsSKIP. OriginaleAPIantwortunbekannt,keinREAD_RETRYimFehlerlog,keinebewieseneUrsachenheilung.

Eigenerinventory649Ownerpin bindet frischenHead/Tree undgenauelfPfade, beideverifiziertenunverändertenOriginalclaims undzweiunabhängigevollständigeBeobachtungen. Historische623/634ProfileundRootfreigabenbleibeneigenständig. BestehendeGET-only-Inventarproben werdenaufbegrenzteZähldifferenzenbeiderRichtungenergänzt, höchstensdreiProben/1s/3s, keineMischung/Normalisierung. UnveränderteStrict-Inventar-/Signatur-/Originalbyte-/ChronologiegateserfordernvollständigeAntwort; ungültigeIDs/Duplikate/Grenzüberschreitungen/fremdeEndpunktekeinRetry. PersönlicheexakteGitHub-EnvironmentfreigabeundneuevollständigeNativeDraft/Source/A-B/Signer/zehnConsumer/Produktion/Worker/Pages/Stable/KataloggatesvorAktivierungverbindlich. KeineRechte-/Kosten-/Publisher-/Datenautoritätsänderung,einApptrain.

## .634 – vorbereitete eigenständige Inventar-Recovery

Der ursprüngliche Installer50343795849/1 bleibt unverändert FAILURE; kein Replay und kein Erstatten verbrauchter Claims. PR1258 ergänzt feste Diagnosecodes und die eigenständig ownergebundene .634-Zulassung. Exakter Originalfehler Core3job155303946691 vor Consumerquittung und Regression; Signer und neun andere Consumer erfolgreich, alle Deployments übersprungen. Das verworfene API-Payload und die konkrete Ursache sind unbekannt. Keine zusätzlichen API-Retries, Gate-Ausnahmen oder Ursachenheilung behaupten.

Die historische .623-Zulassung bleibt separat erhalten. .634 prüft in zwei vollständigen Beobachtungen tatsächliche Main7fd5371b4c363fd1238b46fb357f511c05dc1d0f/Stable84d74c579c46a5733d7bf568a040bfd9335ac3f0, ursprünglichen PR1256/Head2e39b5df964d5415c4491915ec4cb46d6781eb64, Installer/Publisher/SourceAttempt1, vollständige23Jobs und unveränderte signierte Originalclaims. Eigenständiger inventory634-Ownerpin bindet PR1258, neuen Head/Tree und genau zehn Pfade; der historische Root3653db02335cc084b1bdc8ed254eab7b4e206c9d wird abgewiesen. Die unveränderten promovierten A/B-Ausführungsjobs sind anhand ihres tatsächlichen .633-Suffixdigests qualifiziert, nicht durch Gate-Entfernung.

Vor Aktivierung bleiben unabhängige Owner-Root-Prüfung, erforderliche persönliche native Freigabe, vollständige frische Source-/Review-/A/B-/Signer-/zehnConsumer-/Regressions-/Worker-/Pages-/Daten-/Stable-/Kataloggates verbindlich. Dokumentation, lokale Tests und ein Pin-Entwurf erteilen keine Autorität. Kein zweiter Release-Train.

# MID – parallele Vorbereitung von Release-Trains

## Präzise Originaldaten-Zulassung und schlanker Revisionsabschluss

Nach qualifizierter Promotion des Source-Planers verwenden Source-Core und die
separate schreibgeschützte Native-Admission denselben Entscheidungsweg für
Original-DWD-Daten. Beide vergleichen den exakten synthetischen Merge mit
seinem SHA-geprüften ersten Elterncommit, verifizieren auch den PR-HEAD
und werten das vollständige NUL-getrennte Raw-Git-Pfadinventar ohne
Rename-Heuristik aus. Fehler, unlesbare Inventare und fehlende Identitäten
sind HOLD, nie eine Nichtanwendbarkeit. Vor Abfrage des Planers erzwingen
Änderungen am Planer, seinen Tests oder den Source-Gate-Spiegeln beide
Originalproben (auch bei seiner Erstzulassung).
Ausschließlich eine Änderung der vorhandenen regulären Datei
`tools/ruc/cloudflare_schedule_watchdog/README.md` von Modus 100644 zu 100644
ohne Löschung, Anlage, Typwechsel oder Umbenennung ist unter den bisherigen
RUC-Pfaden als rein dokumentarisch ausgenommen. Andere RUC-Pfade sowie
relevante Decoder-, Abhängigkeits-, Test- und Gate-Pfade bleiben verpflichtend.
Der rein dokumentarische MID-Data-Betriebsvertrag ist, wie im früheren
Pfadfilter, für sich kein wissenschaftlicher Laufzeitinput; seine separaten
Publisher-/Consumer-/Provenienzprüfungen bleiben verpflichtend. Die
ausführbaren Publisher-/Schemaverträge und der wissenschaftliche DWD-Vertrag
triggern weiterhin beide Originalproben. Ein Fixture des vollständigen
historischen PR-#1203-Pfadinventars prüft die tatsächlich beabsichtigte
sachfremde Nichtanwendbarkeit und deren Aufhebung durch kritische Änderungen.
Beide getrennten Drei-Lauf-Prüfungen samt Komposit-, Codec- und Konturprüfung
bleiben bei Anwendbarkeit vollständig erhalten. Die übrigen Source-Tests,
aggregierten Checks und alle nachgeschalteten Freigaben bleiben unverändert.

Der CI-Revisionsabschluss (Job `ci` der regulären Code-Revision) akzeptiert
weiterhin ausschließlich erfolgreiche SHA-gebundene Source-Auflösung und
sämtliche zehn Pflichtshards. Da die dort nachgelagerten unabhängigen
Build-, Worker-Syntax-, Dependency- und Budgetprüfungen keine Browser-
oder Python-RUC-Testlaufzeit benutzen, wird nur deren erneutes Setup in
diesem Abschlussjob entfernt. Alle Testlaufzeiten in den ausführenden
Shards, Nightly, Performance und Spezialprüfungen bleiben unangetastet.
Keine Umschaltung auf Attestierungs-Reconciliation und kein Test-Reuse
ohne gesonderte echte native A/B- und Vertrauensketten-Abnahme.

Vergleichsevidenz: Source 49475470496/1 (846 s und 811 s für die zwei
Originalproben bei einer reinen Watchdog-README-Änderung); Revision
49422119189/1 (separates Browser-/Python-Setup im Abschluss). Diese
Bruttozeiten sind Referenzwerte, keine gemessenen Nettoeinsparungen.
Vergleich nach Promotion kohortengleich und getrennt nach Runner-, Queue-,
Setup-, Test- und Critical-Path-Zeit; fehlende Werte bleiben n/a.

## Änderungsgebundene A/B-Qualifikation und ereignisgesteuerte Zulassung

Die gemeinsame Source-/A/B-Zulassung ist Teil des bestehenden seriellen Publishers,
kein zusätzlicher Publisher, Scheduler oder Releasepfad. Nach qualifizierter
Promotion dieser Änderung dürfen sowohl das erfolgreiche originale Source-Gate
als auch die erfolgreiche erforderliche A/B-Qualifikation denselben Publisher
wecken. Er liest vor dem Bot-Token zweimal die exakten PR-/SHA-/Tree-/Ref-/Run-
Inventare. Solange eine Voraussetzung läuft oder fehlt, entstehen weder ein
Schreibtoken noch Claim, Merge oder Dispatch. Das zweite Abschlussereignis kann
fortsetzen, ohne Source erneut auszuführen. Ein A/B-Ereignis übernimmt niemals
die Source-Run-ID; Source und Attempt bleiben bis zur signierten Releaseidentität
getrennt gebunden und werden vor dem ersten Claim erneut aktuell geprüft.

`MID_RELEASE_TARGET.json` allein ist kein Architektur-/Build-/Transporteingriff.
Seine Änderung löst deshalb nicht die vollständige A/B-Matrix aus. Das Target
wird weiterhin durch die unveränderten Versions-, Source-, Transport- und
Installerverträge geprüft. Das gemeinsame vollständige Pfadinventar in
`protected-build-ab.mjs` und beiden Workflowspiegeln bleibt maßgeblich; entfernte,
umbenannte oder kopierte Vertrauenskettpfade erfordern weiterhin A/B. Fehlende
oder widersprüchliche Inventare sind keine Nichtanwendbarkeit. Ein bereits
vorhandener A/B-Lauf darf auch bei anderem Scope nicht ignoriert werden.

Alle originalen Source-, Review-, Sicherheits-, Signatur-, Artefakt-, Consumer-,
Claim-, Deployment-, Stable- und Kataloggates sowie erforderliche vollständige
A/B-Ausführungen bleiben erhalten. Die ursprüngliche Source-Recovery-Beobachtung
bereits gemergter PRs bleibt eigenständig; A/B-Ereignisse starten sie nicht.
Der bestehende create-only Claim und die serialisierte Publishergruppe schützen
weiterhin vor Doppelstarts. Unabhängige Unit-/Telemetrieabschlüsse ändern keine
Source-/A/B-Zulassung; deren Inventarmitgliedschaft und Attempts bleiben gebunden.

Im geschützten Postqualifikationsjob `attest_source` dürfen die zwei bereits
unabhängigen rein lesenden Source- und A/B-Beobachter für `workflow_run`
gleichzeitig ausgeführt werden. Die exakten Host-/SHA-/Run-/Attempt- und
Artefaktidentitäten, zwei getrennten Subject-Dateien und vollständigen
unabhängigen Consumer bleiben unverändert. Der Source-Schritt wartet beide
Prozesse ab und meldet Source-Fehler als Fehler; er speichert die getrennte
A/B-Ausgabe und den Prozessstatus ausschließlich über den aktuellen
Step-Output. Der nach Source-Signatur und -Upload bestehende A/B-Schritt
akzeptiert nur Erfolg und genau eine vollständige `available=true/false`-Zeile
im separaten temporären Output. Bei A/B-Fehler bleibt der nachweislich gültige
Source-Beleg erhalten; A/B-Signatur und abhängige Jobs bleiben gesperrt.
Historische Schrittnamen, Reihenfolge und erforderliche Outcomes für die
Recheck-Provenienz bleiben erhalten. Manuelle Source-Beobachtung startet
keinen A/B-Beobachter. Kein Cache, keine Wiederverwendung einer alten
Qualifikation, keine zusätzliche Berechtigung und kein neuer Publisher.
Vor operativer Abnahme echte native Source-/A/B-/Signer-/Consumer-/Claim-Gates
und natürliche Zeitmessung einschließlich API-Fehlern und Runneraufwand.
Die bereits unabhängigen GET-Gruppen des geschützten A/B-Beobachters und
-Verbrauchers verwenden einen asynchronen Transport mit höchstens vier
laufenden GitHub-GETs pro Prozess, identischen GET-Pfaden, Zeit-/Bytegrenzen
und unveränderter Fail-closed-Fehlerbehandlung. Frische Grenzbeobachtungen,
Artefaktdownloads, Sigstore-Verifikation und alle Identitätsprüfungen bleiben
unverändert; insbesondere kein Cache, Retry oder Zusammenlegen von Attempts.

Auch die geschützte Nachfolger-Queue-Ermittlung darf unveränderliche Target-GETs
in begrenzten Vierergruppen überlappen. Alle GETs eines begonnenen Batches
werden vollständig abgewartet; bei einem unaufgelösten Fehler wird die
Ermittlung abgebrochen, keine weitere Gruppe begonnen und kein partieller
Erfolg gemeldet. Die Produktion nutzt tatsächlich asynchrone GETs mit
unverändertem Repository-/Token-Scope, Timeout und Byte-Limit. Nur ein natives
passendes HTTP404-Signal in beiden Kanälen gilt als fehlendes Target. Die
vollständigen erneuten Ref-/Queue-/PR-/Ancestry-Readbacks, Claim- und einmalige
Ready-Prozedur sowie der bestehende Producer-Recheck bleiben unverändert.
Keine Wiederverwendung einer Freigabe und kein Controller-only-Recheck.

Die A/B-Pflichtmatrix bleibt bei zwei Armen und je zehn Slots, ohne andere
Runner-Klasse, Testauslassung, Retry oder weitere Builds. Die bisherige
achtfache Parallelitätsgrenze darf auf zwölf Standardrunner angehoben werden,
sofern native Pflichtgates und natürliche Queue-/Runner-Messungen die
Änderung bestätigen. Öffentliche Repositories mit Standardrunnern bleiben
kostenfrei; zwölf liegt unter der dokumentierten kleinsten regulären
Kontingentgrenze von zwanzig parallelen Jobs und belässt nominell acht
Slots für unabhängige Arbeiten, garantiert aber keine Kontoverfügbarkeit.
Original-A/B 50140734893/1, zwanzig Joblogs: 1215,390 s Matrix-Wandzeit;
Replay derselben Laufzeiten ohne Queue-Latenz: 1189,725 s bei 8, 870,608 s bei 12.
Das ist eine Simulation, kein gemessener Nettovorteil. Bei nicht belegtem
Nutzen oder Daten-/App-Queue-Verdrängung erneut risikogerecht kalibrieren.

Vor Promotion gilt die bisher promovierte Fassung. Historische und noch aktive
Recovery-Identitäten behalten ihre jeweils exakten ursprünglichen Pins;
Vorbereitungskandidaten ändern diese nicht. Historische Implementierungs- und
Messgrenzen sowie die ursprüngliche Inventur:
`docs/implementation/MID_RELEASE_WORKFLOW_LEAN_2026_12_14.md`.

Diese Arbeitsregel gilt für vom Nutzer autorisierte Folge-Releases. Sie schafft keine neue autonome Aufgabe oder Berechtigung und ersetzt keine bestehenden Verträge.

Git-native Release-Pipeline v2: [Abnahme- und Migrationsevidenz #526](MID_GIT_NATIVE_RELEASE_V2_MIGRATION.md). Der folgende gemeinsame Transportvertrag gilt für alle aktiven Verweise; seine Vorbereitung ist keine Aktivierungsautorität. Keine neue produktive Kette und keine zusätzliche Ready-Berechtigung.

## Gemeinsamer Transportvertrag und kontrollierter Cutover

Der bestehende Publisher und Installer bilden weiterhin genau eine geschützte Releasekette. Seit der produktiven nativen Promotion v0.9.85.604 ist `git-tree-v2` der promovierte operative Transport. Produktiv promovierte Basis v0.9.85.604 `ebbfab5b0250b9fb517bc51dd83ca962036c5d12`; nativer Merge/Event `a6a066b08b4d4ef31b8c51bc920ae450b4fd0a85`; Original-Installer [49013593931/1](https://github.com/MeteoMartini/MID/actions/runs/49013593931), erfolgreiche Signer-/zehn Consumer-/Regressions-/Worker-/Pages-/Daten-Gates sowie Stable-/Katalogabschluss anhand der ursprünglichen Jobinventare beobachtet. Die separate Original-Postqualifikation [49015476813/1](https://github.com/MeteoMartini/MID/actions/runs/49015476813) scheiterte bereits im lesenden Source-Schritt an der veralteten Installer-Anzeigenamenerwartung; A/B-Nachbeobachtung sowie abhängige Verifier und Nachfolgercontroller wurden übersprungen. Dieser fehlgeschlagene Originalstand bleibt erhalten. Dieser .604-Fehllauf beweist weder vollständige Postqualifikation noch automatische Ready-/Claim-Abnahme; die eigenständige spätere .605-Abnahme ist separat belegt. Historische Legacy-Paketidentitäten und ihre erforderliche Recovery bleiben separat lesbar; kein impliziter Fallback und keine zweite Veröffentlichung.

Der vorhandene geschützte Publisher liest `tools/ci/release-transport-policy.json` aus dem exakten Merge mit Schema `mid.release-transport-policy.v1`; der promovierte Wert ist `transport=git-tree-v2`. Policy- oder Dokumentänderungen ersetzen keine Qualifikation. Der Dispatch-Fence prüft die registrierte aktive native Installer-Workflow-Blob-ID. Die drei bereits qualifizierten Installer-Spiegel bleiben bytegleich. `source_transport` und die typisierte `release_identity` trennen `expected_event_sha` im nativen Modus von `expected_package_sha` im historischen Legacy-Modus. Kein stiller Austausch beider Eingaben.

Für den qualifizierten `git-tree-v2`-Modus gilt: Event-SHA ist die tatsächliche Merge-SHA; Merge-Tree, Projektion `mid.prebuild-source.v1`, kanonisches Quellinventar und dessen Digest werden unabhängig gegen originale Git-Objekte geprüft. Der obligatorische Quellcode-ZIP-Commit entfällt. `legacy-zip-v1` behält getrennte Package-/Event-SHA und Archivdigest. Native Merge-SHA niemals als Legacy-Package-SHA ausgeben, keinen impliziten Fallback, keine automatische zweite Veröffentlichung.

Vor nativer Aktivierung sind die vollständigen erforderlichen Q1–Q4-, Produktionsprofil-, Signatur-, Consumer-, Claim-, Recovery-, Publisher-Fencing-, A/B- und Pflichtgate-Nachweise am tatsächlichen Kandidaten zu belegen. Dieselben geschützten Trust Zones, Rechte, Source-/Review-/Installer-/Worker-/Pages-/Daten-/Stable-/Katalog- und Nachfolgergates bleiben zwingend. Erfolgreiche Schemavergleiche, Fixtures, Shadow-Proben oder Dokumentänderungen sind keine Aktivierungsnachweise.

Der gemeinsame Cutover integriert Runtime, installierte Workflowspiegel, aktive Verträge, Registry, Versionsspiegel und aktuelle Projektverweise konsistent in derselben qualifizierten Releasekette. Bestehende Automationsprompts werden nach verifizierter Promotion an genau diesen promovierten Stand gebunden und zurückgelesen; keine neue Automation und keine konkurrierende Veröffentlichung. Nachweis der tatsächlichen Stable-Promotion, des Release-Katalogs und des automatisierten Nachfolgeranschlusses ist Teil des Abschlusses.

Historische ZIP-, Signatur-, Claim-, Receipt- und Run-Evidenz sowie Logoarchive und `MID-worker.zip` als unabhängiges Backup/Audit bleiben erhalten. Legacy-Lesbarkeit und vertraglich erforderliche Recovery werden explizit geprüft. Bei unbekannter Claim-/Merge-/Dispatchwirkung ausschließlich ursprüngliche Zustände lesen und die vertragliche Recovery anwenden; Transportwechsel oder abwesende Runs erstatten keinen verbrauchten Claim.

Die explizite native Recovery-Beobachtung erfolgt über `tools/ci/native-installer-observation.mjs` mit exakter v2-Identität, ursprünglichem Receipt und unverändertem Merge-Checkout. Sie prüft ausschließlich lesend die originalen signierten Source-/Dispatch-Claims, vollständige Git-Projektion, Installer-Inventar und wiederholte Ref-/Policy-Bindung. `OBSERVED_NATIVE_INSTALLER_TRACK_ONLY` und eine beobachtete promovierte Ref sind weder Signatur-/Produktions-/Katalogabnahme noch Wiederholungsberechtigung. Fehlende, widersprüchliche oder driftende Originalevidenz bleibt HOLD. Legacy-Beobachtung behält ihren eigenen typisierten Pfad; keine Package-Aliasierung und kein neuer Dispatch aus einem Recovery-Ergebnis.

## Zwei getrennte Arbeitsstände
- Genau ein produktiver Release-Train durchläuft Source-Gate, SHA-Bot-Merge, qualifizierten typisierten Quelltransport, bestehenden Installer, betroffene Worker/Pages, Stable-Promotion und Katalog.
- Während dessen Laufzeit werden priorisierte Folgepakete auf autorisierten chatgpt/*-/codex/*-/claude/*-Branches vorbereitet: vorhandene Spezial-PRs abgleichen, überlappende Scopes konsolidieren, Herkunfts-SHAs sichern, semantisch integrieren, Regressionen und Reviews bearbeiten, Nutzer-/Technik-Notes und Scope-Abschlussliste fertigstellen.
- Ein Folge-Draft ist nicht mergebar allein weil seine Einzelbausteine grün waren. Bereits kombinierte Prüfungen immer an den exakten HEAD binden. Kein zweiter Ready-Release/Publisher vor vollständiger Vorgängerpromotion.
- Folgepakete nach Priorität, fachlichem Zusammenhang und Risiko schneiden. Kleine vollständige Pakete bevorzugen; offene Abnahme eines unabhängigen Themas darf einen geprüften disjunkten Train nicht unnötig blockieren. Keine Mindestzahl an PRs oder künstliche Bündelung.
- Pro Paket festhalten: Owner-PR, Quellen-/Basis-/HEAD-SHAs, Pfade und Überschneidungen, echte QA-/Review-Belege, ausstehende Geräte-/Originaldatenprüfungen, Release-Notes, Rollback sowie vollständig/teilweise erledigte Issues. Keine historischen grünen Resultate umetikettieren.

## Nach Vorgängerpromotion
1. Main/Stable/Version/Baseline/SoT/Verträge/Rulesets/Rechte sowie parallele PRs frisch prüfen. Bei Drift oder unklarer Provenienz fail closed.
2. Vollständigen neu promoteten Stable-Baum bewahren und nur gesichertes verifiziertes Delta übernehmen. Vor Synchronisation unveröffentlichte Arbeit SHA-verifiziert sichern; kein alter Vollbaum, kein Force-Push.
3. Release-Target an tatsächliche Ausgangs-/Zielversion binden, Notes prüfen; Versionsspiegel ausschließlich im etablierten Installerpfad.
4. Kombinierte QA/Reviews für tatsächlichen neuen HEAD ausführen und dann genau den nächsten Kandidaten regulär Ready markieren. Bestehende Gates bleiben obligatorisch; Vorbereitungsarbeit autorisiert keinen Direktmerge.
5. Vollständige Promotion und Katalog belegen. Erst dann vollständig gelieferte Original-PRs/Issues mit konkretem Release-/Scope-Nachweis schließen; partielle und überholte Scopes ausdrücklich disponieren, Restaufträge erhalten.

## Effiziente Begleitung
Automatische Gates ohne Eingriffsgrund laufen lassen; währenddessen konkret nächste Pakete vorbereiten. Bei Fehler anhand originaler Logs eingreifen. Kein blindes Wiederholen unklarer Aktionen, keine Retry-Schleife, keine Schutz-/Timeout-/Testlockerung zur Beschleunigung. Keine Hintergrundüberwachung, automatische Folgeinferenz oder Zeitplanung behaupten, die nicht tatsächlich eingerichtet wurde.

PR-Beschreibung einschließlich Abschlussverweisen, Titel und Labels vor der
abschließenden kombinierten Qualifikation fertigstellen. Während der laufenden
Merge-Abnahme keine PR-Metadaten nachpflegen: Auch eine Textkorrektur kann
einen neuen headgebundenen Intake-Lauf erzeugen und damit das unverändert
vollständig gebundene A/B-Laufinventar verändern. Der Drift-Guard bleibt dann
HOLD; ein geskipptes neues Ergebnis ist keine Ausnahme. Originalvorfall und
zulässige Fortsetzung: `docs/evidence/MID_REVISION_STABLE_IDENTITY_2026_12_28.md`.

## Explizite maschinenlesbare Parallelvorbereitung (CD-Abschluss-QA)

Der bestehende read-only Manifest-Preflight unterstützt `candidateMode: parallel-preparation` mit Schema 1, exakten `mainSha`, `stableSha`, `predecessor: {pr, headSha}` und `changes: [{pr, headSha}]`. Nur offene Draft-Nachfolger; Vorgänger ist ein exakter Ready-PR vor Merge oder ein gemergter PR mit begrenzter Stable→Main-First-Parent-Kette während der Veröffentlichung. Zweifache vollständige SHA-gebundene Compare-Inventare und Ref-/PR-Readbacks prüfen Pfadüberschneidungen inklusive Rename-Quellen. Der Modus bleibt rein beratend, `validForIntegrationReview`, `readyAuthorized`, `writeAuthorized` und `releaseAuthorized` sind immer false; keine Versionsreservierung. Nach Promotion frische Stable-Integration und erneute vollständige QA erforderlich. Keine neue Automation, kein zusätzlicher produktiver Train, keine Änderung der bisherigen Freigabepfade. Native exakte Draft-QA vor jeder Aufnahme.

### Live-Übergangssemantik (CD-Abschluss-QA)
Bei einer nachweislich laufenden Vorgänger-Veröffentlichung kann GitHub für einen unveränderten Draft noch die alte PR-Basis liefern. Ausschließlich im beratenden Parallelmodus sind der gepinnte Stable-SHA und die explizit verifizierten First-Parent-Kettenglieder bis Main zulässig; ein fremder SHA, eine geänderte Identität oder ein abweichender Vorgänger-Squash-Tree führen zum HOLD. Konflikte werden auch für Pfad-Präfixe an Segmentgrenzen und beide Rename-Seiten ausgewiesen. Nach Promotion weiterhin vollständige frische Requalifikation, keine Berechtigung aus diesem Ergebnis.


## Verbindlicher Queue-Abschluss und verspätete Vorbereitung

Für bereits autorisierte Folgearbeit muss der bestehende ChatGPT-Koordinator nach jeder frischen Stable-Integration und exakten kombinierten Draft-QA die Queue abgleichen: genau ein fachlich qualifizierter Kandidat auf chatgpt/v<Zielversion>-... oder codex/v<Zielversion>-..., tatsächliches MID_RELEASE_TARGET, nachgewiesene neue Stable-Ancestry, keine offene relevante Reviewblockade oder konkurrierende Source-PR. Erst dann mid-cd-successor ausdrücklich einreihen und PR/Head/Label zurücklesen. Historische Intake-Branches nicht allein mit einem Label als releasefähig ausgeben; bei einem nötigen kanonischen Nachfolger die exakten Original-SHAs/Blobs und QA-Historie erhalten, konsolidierte alte Drafts SHA-gebunden als ersetzt dokumentieren. Keine zweite Implementierung.

Der geschützte Controller unterscheidet nun eine tatsächlich leere Queue von SUCCESSOR_PREPARATION_REQUIRED: Ein eigener Draft mit einem auf die aktuelle Version bezogenen Release-Target nennt PR/Head und fehlende Registrierung, kanonischen Branch oder Zielvertrag. Alte/auswärtige/Ready-Drafts erzeugen keine Aktivierungsberechtigung. Nur nachgewiesenes HTTP404 bedeutet fehlendes Target; 403, Timeout oder beschädigte Git-Bytes bleiben Fehler. Auch vor einem leeren Ergebnis werden die komplette Queue und geschützte Refs erneut geprüft. Ein erfolgreicher Prüfjob mit Wartestatus ist kein erfolgreicher Ready-Versuch.

War der echte Post-Promotion-Lauf bereits leer, ist der sichere Anschluss eine einmalige erneute vollständige Nachabnahme auf derselben unveränderten Stable, kein neuer Build:

1. Den Promoted-Stable-vertrauenswürdigen Controller mit --plan-recheck <qualificationRunId> <stableSha> <version> rein lesend ausführen oder dieselbe exportierte planSuccessorRecheck-Funktion über den bestehenden GitHub-GET-Connector auswerten. Vorherigen Plan niemals nach Drift weiterverwenden. Der Aufruf erzeugt weder Label noch Claim noch Ready.
2. Nur bei SUCCESSOR_EMPTY_PASS_RECHECK_ELIGIBLE und laufendem autorisierten Nutzerauftrag die Originaldaten unmittelbar erneut prüfen und die bestehende GitHub-Job-Rerun-Aktion EINMAL mit dem ausgegebenen jobId aufrufen. Das ist der erste PRODUCER, nicht emptyPassJobId. Alle abhängigen Signatur-/A-B-Verifier und der Controller müssen frisch laufen. Kein neuer Scheduler, keine neue Berechtigung und kein separater Publisher.
3. Native Run-/Attempt-/Job-Readbacks sichern. Bei unklarer Mutation ausschließlich lesen, nie erneut starten. Attempt>1, bestehender Claim, tatsächliche/unklare frühere Aktivierung, manuelle Attestation oder Drift sperren diese automatische Anschlusslane.
4. Erst SUCCESSOR_READY_SOURCE_GATES_REQUIRED, unveränderte native Ready-PR und tatsächlicher neuer vollständiger Source-Gate-Run am exakten Head belegen die Aktivierung. Alle weiteren Gates bleiben zwingend. Erfolgs- und Wartestatus ausdrücklich auseinanderhalten.

Kein dauerhafter Hintergrundprozess wird durch diese Arbeitsregel eingerichtet. Sie schließt die Anschlussarbeit des vorhandenen Koordinators für nutzerautorisierte Trains; laufende eigenständige Watches werden weder ersetzt noch verändert. Operative vollständige automatische Einreihung/Aktivierung bleibt bis einem echten qualifizierten nativen Lauf NOT VERIFIED.

## MID Adaptive Release Pipeline – verbindliche Zielarchitektur (08.12.2026)

Genau ein produktiver Train; währenddessen maximal zwei pfaddisjunkte Vorbereitungsschwerpunkte als Arbeitsziel, keine zusätzliche Ready-Berechtigung. Die bestehende read-only Priorisierung des Backlogs und die fachlich geprüfte Reihenfolge im Manifest bestimmen den Fokus: P0 zuerst, kompatible P1/P2 nach Nutzen, Alter und tatsächlichem Aufwand. Keine automatische Produktentscheidung aus Titeln, kein künstliches Warten auf die Bündelgröße. `preparationFocus.reviewFirst` empfiehlt höchstens zwei SHA-gepinnte, gegenüber dem Vorgänger und untereinander pfaddisjunkte Drafts in Manifest-Reihenfolge; `deferred` nennt Vorgänger-/Pfadkonflikt oder Kapazität. Beide Rename-Seiten und Pfadpräfixe bleiben berücksichtigt. Der kombinierte Plan bleibt bei Konflikten gesperrt. Der Fokus ist keine Integrations-, Claim-, Ready-, Write- oder Release-Autorisierung, kein Freibrief für semantische Konflikte und keine neue Versionsreservierung. Nach Promotion frische Stable-Ancestry, exakte kombinierte Draft-QA und bestehende Queue-/Recheck-Regeln verpflichtend.

Die vorhandenen Timing-/Backlog-Reports werden genutzt, um Kandidatenbereitschaft, Promotion, Nachfolgerentscheidung, exakten Source-Start und Veröffentlichung zu unterscheiden. Fehlende belastbare Zeitstempel bleiben n/a. Ziel ist eine P95-Anschlusszeit unter fünf Minuten für bereits exakt qualifizierte und zulässige Nachfolger, nicht eine neue Gate-Frist; Messung an mindestens zehn natürlichen vergleichbaren Releases, Fehler/Retry/Runner-Aufwand getrennt. Zusätzliche Source-Build-Wiederverwendung nur bei nachweislichem Nettovorteil und voller Gate-Parität. Keine neue Workflow-/Bot-/Scheduler-Infrastruktur.

### Vertragsgeltung, automatisierter Betrieb und Abschluss
Diese zentrale Arbeitsregel ist über AGENTS.md, MID_CHATGPT_GITHUB_CONTRACT.md und die Vertragsregistry für alle aktiven Fach-/Plattform-/Kostenverträge verbindlich. Fachlich einschlägige strengere Regeln behalten Vorrang; ungelöster Widerspruch, unklare Rechte oder Provenienz => HOLD. Ein Planergebnis, Label, KPI oder Dokument allein ermächtigt keine Mutation. Automatisierung nutzt ausschließlich die vorhandene Leit-Integration und geschützte GitHub-Ereignis-/Claim-/Recheck-Kette. Während HOLD bleibt der vorhandene stündliche Koordinator lesend/offline; andere autorisierte Vorbereitung unterliegt ihren eigenen bestehenden Grenzen. Keine neue Aufgabe, keine parallele Schreibkette, keine pauschale Ausnahme.
- Komponentenabnahme: exakte Source-/Test-/Dokumentblobs, native vollständige Pflicht- und Gegenproben, normale Source→Bot→qualifizierter Quelltransport→Installer→betroffene Worker/Pages→Stable→Katalog-Kette und unveränderte Vertrags-/Ruleset-Geltung belegen. Erst dann die jeweilige Funktion auf promovierter Basis operativ einsetzen; keine zusätzliche Wartefrist für unabhängige qualifizierte Releases.
- Operative Architekturabnahme: reale exakte Nachfolger-Einreihung, Claim, Ready-Readback und Source-Start, gültige native Signatur-/Consumer-/Provenienz- und Produktgates, belegte Doppelstart-/Drift-/unbekannte Mutation-Abwehr; tatsächliche Durchsatz-/kritischer-Pfad-/Runnerzeitmessung mit Fehlern und Retries getrennt. Mindestens zehn natürliche vergleichbare Releases, kein künstlicher Statistikrelease. Bei unvollständiger Evidenz kein Abschluss-PASS, bestehender Owner #526 bleibt offen. SLO ist Messziel, keine Autorisierung oder Timeoutregel. Technische Ressourcenbudgets nach dokumentiertem Nutzen und Nettoaufwand kalibrieren; Geldlimits und Review-/Security-/Fachgates nicht automatisch ändern.
- Bei vollständiger Abnahme dieselbe vorhandene Automation dauerhaft nach jeweils promovierter Architektur ausführen lassen; kein neuer Scheduler. Unvollständige Teilabnahmen und Restscopes im bestehenden #526 und gegebenenfalls #983/#541 dokumentieren. Versions-/Source-of-Truth-/Release-Notes und Katalog gemäß tatsächlichem Integrationsrelease fortschreiben, keine historische Version als neue Abnahme ausgeben.

## Eng begrenzte native Predeploy-Recovery für #1165

Die ausdrücklich autorisierte Gegenrelease-Recovery nach dem fehlgeschlagenen nativen Installer `48964386335/1` unterscheidet die tatsächliche PR-/Merge-Basis `9fb791352e7b11f89d243f644c3fce8c457f9cf9` von der zuletzt promovierten Stable `.603` `b8d6fc27364fdc86dbec6d560ab727e1ff4394f0`. Keine dieser Identitäten ersetzt die andere. Dieser Abschnitt ist keine allgemeine Drift-, Ready-, Merge- oder Redispatch-Freigabe; er ist ausschließlich an #1165 und dessen qualifizierte `.604`-Gegenrelease gebunden.

Der bestehende geschützte Wartungs-Root prüft einen unabhängig festgeschriebenen vollständigen Datei-/Blob-/Tree-/HEAD-Pin, die unveränderten ursprünglichen Claims und sämtliche ursprünglichen Installerjob-Zustände sowie die vollständigen aktuellen Source-, Review- und A/B-Belege. Vor Ausführung eines PR-Prüfers im lesenden A/B-Einstieg werden die lokalen Kandidatenbytes gegen das unabhängig ownergeschützte Pin-Manifest geprüft. Sämtliche ursprünglichen Build-, Vergleichs-, zwanzig Regressions- und Abschlussjobs bleiben erforderlich. Eine lesende QA-Zulassung ist keine Schreib-, Merge-, Claim- oder Release-Autorität.

Eine tatsächliche native Wartungsfreigabe bindet Owner, Environment, Root-Commit und kanonischen Manifestdigest an denselben Versuch1. Nur die bestehende, seriell geschützte Release-App darf danach die einmalige Recovery-Reservation und einen getrennten kanonischen Source-Claim mit explizitem Owner-Typ `native-recovery-source` erstellen, SHA-gebunden mergen und für die neue Merge-Identität genau einen nativen Installer über den expliziten Owner-Typ `native-recovery-dispatch` starten. Der gehaltene ursprüngliche Publisher wird dabei nicht erneut gestartet. Keine Rückgabe oder Wiederverwendung einer verbrauchten ursprünglichen Reservation, kein zweiter POST für dieselbe Identität und kein Legacy-Fallback.

Das optionale typisierte Feld `transport.recovery` bindet die promovierte `stableSha`, den ursprünglichen `predecessorRunId`, den tatsächlich freigegebenen `rootRunId`/`rootSha` und den belegten vor dem Claim gehaltenen `failedBotRunId`. `baseSha` und `workflowSha` behalten ihre tatsächliche PR-/Workflow-Bedeutung. Produzenten und unabhängige Verbraucher prüfen zusätzlich zur unveränderten Signatur-/Claim-Provenienz die native Root-Freigabe, Root-Schutzregeln, expliziten Owner-Typen und tatsächliche Chronologie. Gewöhnliche Release-Identitäten ohne dieses Feld bleiben unverändert streng.

Die Gegenrelease benötigt den vollständigen nativen Installer einschließlich neuer unabhängiger Signierung, aller zehn Consumer, sämtlicher vorgeschriebener Regressionen, betroffener Worker-/Pages-/Daten-Gates, Stable-Promotion und Katalog. Eine gespeicherte Root-/Dispatchquittung ist ausdrücklich kein Produktions- oder Cutoverabschluss. Historische Legacy-Recovery und alle Originalbelege bleiben erhalten. Operative Automationsumstellung und native Nachfolgerabnahme erfolgen erst nach tatsächlich nachgewiesener nativer Promotion.


## Verbindliche Regelgeltung und kontinuierliche Betriebsabnahme

Dieser Vertrag ist die einzige gemeinsame Ablaufautorität für alle aktiven Fachverträge in `contracts/index.json` und die dort unter `releaseGovernance.entryPoints` erfassten Regeln, Projekt-/Agenteneinstiege und Handoff-Anweisungen. Es gilt stets die tatsächlich promovierte Fassung. Fachliche, Sicherheits-, Rechte-, Kosten- und Qualitätsregeln behalten Vorrang; ein ungelöster Widerspruch bleibt HOLD. Historische ZIP-/Recovery-/QA-Belege bleiben unverändert und gelten nicht als heutige Betriebsanweisung. Weder ein Dokument, Label noch Messbericht ermächtigt eine Veröffentlichung.

Der reguläre Weg bleibt Source-Gate → SHA-gebundener Botmerge → verifizierte Git-Tree-Projektion → autorisierter Installer mit unabhängiger Signierung und ausführenden Consumern/Regressionen → betroffene Worker-/Pages-/Datengates → Stable-Promotion → Katalog → eigenständige Postqualifikation. Legacy-ZIP-Identitäten bleiben getrennt; keine automatische Rückfallkette. Build-/Backup-/Consumerarchive sind nicht der abgeschaffte obligatorische Quellcode-ZIP-Commit.

Produktions-/Postgatebeleg .605: Main/Stable/Tag a5d9d4606a8ee954ce418fd4ba75f737d088ad2e, Installer 49027218452/1 und Postqualification 49028753683/1 erfolgreich. Deren Controller meldet NO_QUEUED_SUCCESSOR; das ist kein tatsächlicher automatischer Ready-Claim. Originale und offene Architekturgrenzen: #526, insbesondere Kommentar 7660453783. Ein eingefrorener Abnahmebeleg ersetzt nie den frischen Stable-/Policy-/Runabgleich.

Bei jedem natürlichen Release ist genau ein fachlich qualifizierter kanonischer Nachfolger nach den obigen Queue-/Claim-/Aktivierungs-/Recheck-Regeln anzuschließen. Echte Automatikabnahme benötigt die unveränderlichen Queue-/Claim-/Controllerbelege, SUCCESSOR_READY_SOURCE_GATES_REQUIRED, exakten Ready-Readback und tatsächlich neuen Source-Start am selben HEAD. Manueller OwnerReady und leere Queue zählen nicht. Kein Recheck außerhalb der bereits definierten einmaligen Empty-pass-Lane, kein neuer Publisher oder Scheduler.

Die vorhandenen Timing-/Backlogberichte werden nach natürlichen Releases inkrementell und SHA-/Run-/Attempt-gebunden ausgewertet. Kandidatbereit-Zeit, Vorgängerpromotion/Katalog, Controller/Claim/Ready, Source-Queue/Start/Ende, Installer-/Consumer-/Deployment-/Promotions-/Postzeiten getrennt führen. Anschlusszeit von vollständiger Vorgängerpromotion/Katalog bis neuem Source-Start messen; Kandidatenbereitschaft nach Promotion als Vorbereitungsverzug separat ausweisen. Postgates und Controller nicht aus der tatsächlichen kritischen Wartezeit herausrechnen. Queue, Ausführung, Critical Path, Retry-/Fehlversuche und Runneraufwand getrennt ausweisen; fehlende Werte n/a.

Mindestens zehn natürliche vergleichbare Releases nach Transport, Lane, Scope/Gates und Runtimebedingungen klassifizieren. P50/P95 mit Stichprobengröße, Zeitraum, Quantildefinition und Originalbelegen ausweisen; vor hinreichender Kohorte nur vorläufige Werte, kein Langzeit-PASS. Recovery-/Fehl-/Retryläufe separat sichtbar halten, keine künstlichen Messreleases oder Zusatzbuilds. Vergleich zum Legacy-Verfahren nur bei belegter Vergleichbarkeit. #526 bleibt bis tatsächlicher Automatikabnahme, Messkohorte und allen weiteren Restscopes offen; unabhängige qualifizierte Produktreleases dürfen weiterlaufen.

Bestehende Automationsaufträge sind nach jeder qualifizierten Promotion mit genau diesem Stand abzugleichen und exakt zurückzulesen. Keine neue Frequenz, Trigger, Rollen, Modelle, Umgebung, Kosten oder Rechte aus einer Vertragsfortschreibung. Die laufende Leit-Integration bleibt die einzige Koordination.


## Independent public data publication (A + C + D, 13 December 2026)

The independent data-only publication contract is defined in `MID_INDEPENDENT_DATA_PLANE_CONTRACT.md`. Its current operating and reference-audit procedure is `docs/implementation/MID_INDEPENDENT_DATA_OPERATIONS_2026_12_15.md`; historical staging evidence never overrides the promoted authority or live deployment state. Only after its native acceptance and promoted activation may independent RUC data use the separate `MeteoMartini/MID-Data` Pages target/lease, version `ruc-schema-v1` and immutable snapshot/pointer protocol. This mode supersedes the app-shell assembly, idle-Main and shared `mid-pages` requirements for data publication only; it creates no second application release train. Default/legacy and shadow mode retain existing app-site data preservation. No schema label, documentation update or configuration flag alone proves cutover, grants new access, or relaxes scientific, security, cost or release gates.

## Eng begrenzte native Browser-Predeploy-Gegenrelease .616 (PR #1207)

Der Originalinstaller 49515866348/1 ist für die nicht promovierte Main-Identität 08d036d9181660527096d81b0b5ec61491e495d5 am verpflichtenden Browser-Systemsetup gescheitert. Stable bleibt 377b6e473eb8f705292a1cec4048cfa436224362 (.615). Der unveränderte Self-heal klassifizierte unknown und wiederholte nichts. Nur der bestehende ownergeschützte Wartungs-Root darf nach tatsächlicher neuer PR-/HEAD-/Tree-/Blob-/Review-/Source-/A/B-Qualifikation und persönlicher Environment-Freigabe eine getrennte Gegenrelease für #1207 zulassen. Der ursprüngliche Merge, beide Claims, Dispatch, vollständige job-/step-gebundene Evidence und alle historischen Profile bleiben unverändert. Kein Ref-Rollback, kein verbrauchter Claim, kein neuer produktiver Train, kein neuer Publisher.

Die ausschließlich in diesem Kandidaten geprüfte exakte Browser-Installer-Profilregistrierung behält den ursprünglichen vollständigen Jobgraphen, die Originalsignierung, alle zehn unabhängigen Consumer und sämtlichen vier Browser-Testwrapper bei. Die separate lesende native A/B-Vorabnahme führt nach independent owner pin auf dem tatsächlichen PR-Runner die Image-Attestierung, unveränderlichen Digest, echte Chromium- und WebKit-Starts auf schreibgeschütztem Quellstand und privater Kopie durch; sie ersetzt keine vollständige A/B-Matrix oder produktive Consumer-/Regressionsprüfung. Fehlende Systemabhängigkeiten im attestierten Image bleiben HOLD, keine unprivilegierte APT-Installation als Fallback. Nach tatsächlicher Installer- und Worker-/Pages-/Daten-Gate-Abnahme erst Stable/Katalog promoten. Die ursprüngliche Versionszielidentität .615→.616 ist unveröffentlicht; Draft reserviert keine Version.


## Eng begrenzte native Signer-Predeploy-Gegenrelease .616

Der unabhängig signierende Installer 49575470231/1 scheiterte auf Main `ac7368c82179ddd42027bf787d0705c14f22fe48` / Tree `020149374ad1e650c68f67e9a63f93a8bbabefd0` nach dem erfolgreichen Root 49569459829/1 für #1207. Stable .615 `377b6e473eb8f705292a1cec4048cfa436224362` bleibt unverändert. Die tatsächliche unabhängige Signatur und alle späteren Jobs blieben aus; die konsumierten Recovery-, Source- und Installer-Dispatch-Claims bleiben historisch unverändert. Das vollständige originale Snapshot-Archiv 16896454147 ist 41953332 Byte groß, 10292 Byte über der früheren Web-ZIP-Grenze. Das separate 128-MiB-Fenster gilt nur für den vollständigen Snapshot, mit exakt metadatenbegrenztem GET und unveränderter Datei-/TAR-/Digest-/Identitätsprüfung. Alle anderen Web-/A/B-/Security-/Release-Gates bleiben unverändert.

Ausschließlich der bestehende unabhängig ownergeschützte Root kann einen neuen konkreten PR aus der exakt festgelegten Integrationszone `codex/v0.9.85.616-native-signer-predeploy-recovery` durch vollständigen PR-/HEAD-/Tree-/Blob-Pin und eigenständige Source-, A/B-, Review- und persönliche Environment-Freigabe autorisieren. Der Kandidat selbst, generische Drift-Ausnahme, frühere Owner-Freigabe, lokale Tests oder das read-only historische Beobachtungsergebnis gewähren keine Schreib-, Merge-, Claim-, Wiederholungs- oder Release-Autorität. Eine tatsächliche neue Recovery hat neue Claims und eine neue native Signatur; es wird genau der bestehende produktive .616-Train fortgeführt. Keine zweite Versionsreservierung, kein blindes Retry. Native CI, unabhängige Consumer, Worker/Pages-/Daten-Gates, Stable-Promotion und Katalog bleiben vollständig erforderlich.

Die protected A/B-Prüfung liest zwei vollständige frische Signer-/Kandidaten-Grenzbeobachtungen vor und nach Payload-Abnahme (31 GETs je Grenze, keine Cache-Wiederverwendung veränderlicher Fakten). Die Einzelbeobachtung ist ausdrücklich keine Qualifikation. Die reale Browser-Isolationsprobe wird auch auf dem exakt gepinnten Signer-Gegenrelease-Pfad verlangt; Pflicht-Ausführungsjobs bleiben unverändert.


## Exakte .623-Inventar-Gegenrelease

Der ursprüngliche native Installer `50091752239/1` auf Main `8d6421155ac2abccd4d91b953c5f69eede736a46` / Tree `206bcfef53b80ef7c349c48f5f2e2762cbe0bcbd` scheiterte in den beiden ursprünglichen Core-Consumern `154440755495` und `154440755583` vor deren Regressionen an `MID_INSTALLER_REUSE_INVENTORY`. Stable bleibt die promovierte .622 `4da0832f6d341a9bf1cdba8609dcf317a4027bcc`. Build/Signer und die acht anderen Consumer, sämtliche ursprünglichen Claims, Logs und Artefakte bleiben erhalten. Die ursprünglichen API-Antworten wurden nicht gespeichert; zeitweilige Count-/Zeileninkonsistenz wird nicht als bewiesener Incident-Ursprung ausgegeben.

Die enge Reparatur liest ausschließlich gültig typisierte Zeilendefizite an denselben fest gebundenen Jobs-/Artefakt-GET-Adressen maximal zweimal zusätzlich (1s/3s). Nach drei Antworten bleibt eine unvollständige Antwort unvollständig; die strengen Originalprüfer entscheiden weiter. Duplikate, ungültige IDs/Zählungen, Überschuss, fremde Endpunkte und Integritätsfehler erhalten keine Defizit-Ausnahme. Signatur, Digests, Chronologie, Provenienz, Payload, alle Regressionen und Deploymentgates bleiben erforderlich.

Ausschließlich der bestehende ownergeschützte Wartungsroot darf die exakt auf #1231, Head/Tree/alle Dateiblobs, tatsächliche Main-/Stable-Basis, Originalrun und beide ursprünglichen Claims gebundene Gegenrelease zulassen. Persönliche native Environment-Freigabe, frische Source-Gates, vollständige unabhängige A/B-Abnahme und anschließend neuer unabhängiger Installer mit Signierung/zehn Consumern/Worker-/Pages-/Stable-/Kataloggates bleiben zwingend. Keine Wiederverwendung einer alten Freigabe, Reservation oder Dispatchmutation. Dieser Absatz schafft keine generische Recovery-, Retry- oder Autoritätsausnahme.

### Technische Lastverteilung der Kartenpflichtprüfungen (Vorbereitung)
Source `50157415163/1` meldete alle acht regulären Fälle in Gruppe 2 und 2/2 Tests erfolgreich nach 779,9 s, wurde jedoch am unveränderten 780-s-Schrittbudget als fehlgeschlagen gewertet; die anderen Gruppen benötigten 437,0/458,3 s. A/B `50151281686/1` meldete 25/25 grün, aber B3 benötigte 710,9 s. Dies ist kein Source-PASS und keine Timeout-Ausnahme. Zwei vollständige serielle Desktopfälle (1024/light/classic aus Gruppe 2, 1440/dark/classic aus Gruppe 3) werden in Gruppe 1 verschoben: 9/7/8 statt 7/8/9. Sämtliche 24 regulären Fälle, acht Surroundings, die separate vollständige 20-Zyklen-Probe, bestehende GPU-Parallelität, drei Shards und alle Budgets, Artefakt-/Attempt-/Gate-Prüfungen bleiben unverändert. Originalfälle und Fehler bleiben als Evidenz erhalten. Eine additive Laufzeitprojektion ist keine natürliche Messung; Nettovorteil und Stabilität müssen an der exakten neuen Kombination durch alle nativen Pflichtgates und natürliche Kohorten bestätigt werden. Keine zusätzliche Retry-Autorität.

**Nachqualifikation derselben .626-Vorbereitung:** A/B 50167539313/1: alle sechs Kartenjobs PASS, Suite A1/A2/A3 694.9/377.7/375.8 s, B1/B2/B3 834.4/307.0/384.2 s. Der einzelne vollständige 1440/dark/classic Fall wird von Gruppe1 zurück nach Gruppe3 verschoben (140.6/164.9 s); 1024/light/classic bleibt in1. Neue Verteilung 8/7/9, additive Projektion A1/A3 554.3/516.4 s, B1/B3 669.5/549.1 s, keine natürliche Messung oder Erfolgsgarantie. Unveränderte vollständige Coverage, GPU-Parallelität, 20-Zyklen-Probe und Zeitbudgets. Original A/native-map Job154708929080 wurde nach Start der Pflichtregression 22:09:04Z um22:32:01Z abgebrochen, während B/native-map 338.2 s PASS meldete; Ursache mangels gestufter Live-Ausgabe nicht belegt. Native-Map führt exakt seine sieben bisherigen Imports in gleicher Reihenfolge und mit gleicher CI-Bedingung aus, liefert nur START/PASS-Zeitmarken; der geschützte Regression-Runner bleibt byteidentisch zur promovierten Basis. Keine Fehlerunterdrückung, Wiederholung, neue Autorität oder Budgetänderung; vollständige frische kombinierte Qualifikation am neuen Head erforderlich.


### Verbindliche frühe Planner-Kompatibilität vor A/B und Source

Die unabhängige geschützte A/B-Zulassung (`deriveExecutionExpectations`) bindet die fünf Planner-/Observer-Module bytegenau an den promovierten Workflow-Checkout. Vor neuer Draft-/A/B-Qualifikation und jeder Ready-Aktivierung müssen vorbereitende Änderungen an diesen Pfaden deshalb gegen tatsächliche Stable geprüft werden: `scripts/regression-suite.mjs`, `scripts/regression-shards.mjs`, `scripts/regression-execution.mjs`, `scripts/run-regressions.mjs`, `scripts/lib/regression-execution-observation.mjs`. Abweichungen sind HOLD für die normale Lane und erfordern einen getrennt autorisierten, unabhängigen Bootstrap-/Wartungspfad; kein Selbstvertrauen des Kandidaten, keine Gate-Ausnahme. Diagnose vom Original-Publisher 50183114671/1 (#5203) am Head f403e4f8f744494672a39cc5609c793de61256ae: Stable-Runner-Blob 3ef54876f7664f023510abbe67174b99c83c8b95, Kandidat/Synthetic 812c6bf56d6242d97fb6d2632f5334aa13f261a4. Diese Abweichung ist deterministisch unzulässig; der generische Originalfehler bleibt als solcher dokumentiert. Ein korrigierter neuer Head muss alle erforderlichen Gates frisch bestehen; kein Retry oder Erstatten früherer Claims. Die Regel begründet keine neue Ready-, Merge-, Recovery- oder Release-Autorität.

### Diagnostik des bestehenden Source-Publishers

Die bestehende lesende Fan-in-Vorprüfung unterscheidet den exakt identifizierten noch nicht freigegebenen Draft als `HOLD_DRAFT` von ungültigen PR-Identitäten (`HOLD_PR`) und weiterhin von fehlenden, laufenden oder fehlgeschlagenen Source-/A/B-Gates. Alle identischen Sperren und die zweimalige unabhängige Beobachtung bleiben erhalten. Ihre vorhandene Actions-Zusammenfassung zeigt ausschließlich feste Zustände und stellt klar, dass ein grüner Beobachtungslauf keine Veröffentlichung belegt. Auch eine bestandene Vorprüfung erteilt keine Claim-, Merge-, Dispatch-, Retry- oder Releasefreigabe. Keine Rohfehler oder ungeprüften API-/PR-Texte werden in die Zusammenfassung übernommen; ungültige oder widersprüchliche Ergebnisobjekte werden dort als `HOLD_UNVERIFIED` dargestellt. Die Ausgabe erfolgt vor den unveränderten Ready-Outputs und erzeugt weder einen weiteren Job noch einen Trigger oder Rechte.

Die geschützte Source-Claim-Orchestrierung protokolliert ausschließlich feste, aus dem vertrauenswürdigen Checkout stammende START/PASS-Prüfstufen für Eingangsfence, A/B-Zulassung (initiales Inventar, Versuchsinventar, Originalpayload, erneuter Versuch und Abschlussinventar), Preclaim-Fence, Reservation und Postclaim-Fence. Ein generischer Fehler bleibt ein HOLD/Fehler; die letzte begonnene und abgeschlossene Stufe ist nur diagnostische Evidenz. Es werden keine Rohfehler, HTTP-Antworten, Tokens oder Artefaktinhalte protokolliert. Eine begonnene Reservation ohne PASS beweist ausdrücklich weder Abwesenheit noch Erfolg eines Claims; nur originale Ref-/Claim-Beobachtung entscheidet über die Wirkung. Alle unveränderten Identitäts-, Provenienz- und A/B-Prüfungen laufen in gleicher Reihenfolge, die einzelne Reservation und beide Fences bleiben erhalten. Keine neue Retry-, Merge-, Recovery- oder Freigabeautorität, keine Änderung von Rulesets oder Berechtigungen. Vor produktiver Übernahme sind frische Pflichtgates am tatsächlichen integrierten Nachfolgehead erforderlich.


### .634: Vollständigen Kartenfall auf gemessen freie Gruppe verlagern

Original-Source50333893552/1 am Head5d5aa84c21f8ae315f443855721badf176e95db9 scheiterte vor Merge: Job155268448648 erreichte2026-12-18T16:19:03Z das unveränderte13-Minuten-Schrittbudget. Acht von neun regulären Fällen waren PASS; der um16:16:32Z begonnene1440/dark/classic-Fall blieb unvollständig. Gruppe2 (155268448783) schloss sieben reguläre Fälle um16:13:31Z ab, Gruppe1 (155268448399) acht reguläre plus separate Memory-Probe um16:14:23Z. Genau der vollständige1440/dark/classic-Fall wechselt3→2:8/8/8 statt8/7/9. Die älteren .626-Messungen bleiben historische Evidenz; diese neue Verteilung muss frisch qualifiziert werden. Additive Laufzeitprojektionen sind kein gemessener Nettovorteil und keine Erfolgsgarantie.

Alle24 regulären Kartenfälle, acht Umfeldfälle, separate vollständige20-Zyklen-Probe, bestehende GPU-Parallelität, drei Gruppen, Browser-Verifier, fünf Stable-Planner und sämtliche Assertions/Budgets bleiben unverändert. Die Korrektur vor Merge nutzt denselben Ready-PR mit neuem Fast-forward-Head und normalen vollständigen Source-/erforderlichen A/B-Gates. Keine erneute Queue-, Claim-, Producer-, Ready- oder Retry-Autorität; Originalfehler und konsumierter ursprünglicher Claim bleiben erhalten.


### .638: Ganze Desktop-/Mobilpaare nach aktueller Source-Messung tauschen

Original-Source `50506867763/1` am Head `3e45934349183424430cab911ea00aa0bc5ac3ce`, synthetischer Merge `7710673660573b48e565e2abbdc5f70d2c25d6c9`, blieb vor Merge rot: Gruppe 2 (Job `155842271548`) erreichte nach sieben vollständigen PASS-Fällen beim letzten `1440/dark/classic`-Fall das unveränderte 780-s-Schrittbudget. Die vollständigen Gruppen 1 (`155842271560`, einschließlich separater Speicherprobe) und 3 (`155842271760`) benötigten rund 660 s bzw. 438 s. Das ist keine fachliche Abnahme des unvollständigen Falls und kein Source-PASS.

Die vollständigen `1024/dark/next` und `1024/dark/classic` wechseln 2→3 (126,4 + 135,3 s seriell); die vollständigen `390/dark/next` und `390/dark/classic` wechseln 3→2 (60,7 s als bestehendes Zweierbatch). 8/8/8 Kartenfälle bleiben erhalten, die acht Umfeldfälle verteilen sich 3/3/2. Die reine Fallzeit-Arithmetik verschiebt etwa 201 s von Gruppe 2 nach 3; Browserstarts, Umfeldprobe, gemeinsame Runnerlast und Laufstreuung sind darin nicht prognostiziert. Dies ist weder eine natürliche Nettomessung noch ein P50/P95-Nachweis. Frische vollständige Source-/A-B-/Installer-Abnahme und spätere vergleichbare natürliche Kohorten entscheiden.

Alle 24 regulären Fälle, acht Umfeldfälle, vollständige separate 20-Zyklen-Probe in Gruppe 1, GPU-Parallelität (mobil 2, Desktop 1), drei Jobs, fünf geschützte Planner, Browser-Verifier, Assertions und Zeitbudgets bleiben erhalten. Nur die drei bestehenden Partitionsprüfungen folgen der neuen exakten Zuordnung; Inventar-, Negativ-, Snapshot- und Gateprüfungen bleiben verpflichtend. Derselbe bestehende Ready-PR erhält einen Fast-forward mit echten Änderungen; keine neue Queue-/Ready-/Claim-/Produceraktion, kein Retry des alten Heads und keine Änderung von Workflowspiegeln, Regeln, Rechten oder Datenautoritäten.


### .639: Vollständigen Desktopfall aus überlanger Gruppe verlagern

Original-Source `50552294192/1` am Head `6de423377b681e97edc8ad37c693e9602c6eb274`, synthetischer Merge `177d7b79b574fd36e9e28a8273e928f5c1535947`, ist FAILURE. Kartenjob `155983877512` (3/3) meldete zwar alle acht regulären Fälle PASS, überschritt aber das unveränderte 780-s-Schrittbudget (23:13:01Z bis Abbruch 23:26:10Z). Dies bleibt kein Source-PASS. Gruppen1/2 schlossen um23:20:59Z/23:20:39Z ab; Gruppe1 führte auch die vollständige20-Zyklen-Probe aus.

Genau der vollständige1440/dark/next-Fall (158,8s im Original) wechselt3→1:9/8/7 statt8/8/8. Reine additive Projektion etwa638/465/630s ohne Garantie oder gemessenen Nettovorteil. Alle24 regulären Fälle, acht Umfeldfälle, vollständige separate20-Zyklen-Probe in1/3, GPU-Parallelität, dreiJobs, fünfgeschütztePlanner, Browser-Verifier, Assertions und alleZeitbudgets bleiben erhalten. Nur die drei bestehenden Partitionsverträge werden auf die exakte Zuordnung aktualisiert.

Derselbe bestehende Ready-PR#1268 erhält einen Fast-forward mit echter Korrektur. Keine neue Queue-/Ready-/Claim-/Produceraktion oder Wiederholung des alten Heads. Frische vollständige Source-/erforderliche A/B-/Signer-/Consumer-/Originaldaten-/Deploy-/Stable-/Kataloggates bleiben erforderlich. Kein Workflow-, Ruleset-, Rechte- oder Datenautoritätswechsel.


### .639: Vollständige Speicherprobe bei der Lastverteilung berücksichtigen

Source `50553942834/1` am Head `868eaa666db4638c7e63ac7aae528098c57a26a7` bleibt FAILURE: Gruppe1/Job155989055037 meldete alle neun regulären Fälle PASS, begann die vollständige20-Zyklen-Probe um23:41:57Z und erreichte um23:43:25Z das unveränderte780-s-Budget. Die vollständige A/B50553942885/1 bestand25/25, ersetzt aber keinen Source-PASS. Die reine frühere Fallzeitarithmetik war keine verlässliche Obergrenze für diese Source-Ausführung.

Der volle1440/dark/next-Fall (150,3s in diesem Source) wechselt1→2. Gruppe2 schloss um23:37:50Z nach ungefähr460s ab; Gruppe3 um23:40:06Z nach ungefähr600s. Neue Verteilung8/9/7; die vollständige Speicherprobe bleibt in1/3. Bei identischen Fallzeiten entspräche Gruppe2 ungefähr610s; reale neue Source-/A-B-/Installer-Messungen entscheiden, kein garantierter Nettovorteil. Keine Zeitgrenze wird erhöht.

Alle24 regulären Fälle, acht Umfeldfälle, vollständige separate20-Zyklen-Probe, GPU-Parallelität, dreiJobs, fünfgeschütztePlanner, Browser-Verifier und Assertions bleiben erhalten. Nur die exakten bestehenden Partitionsverträge werden nachgezogen. Derselbe Ready-PR1268 erhält einen Fast-forward mit echter Korrektur; keine Queue-/Ready-/Claim-/Produceraktion oder Originalretry. Vollständige neue Pflichtgates bleiben erforderlich; Workflows, Spiegel, Rulesets, Rechte und Datenautoritäten unverändert.


## 2026.12.28.2 – vorfallsgebundene Finalizer-Gegenrelease (Vorbereitung)

Originalinstaller `52237425263/1` scheiterte ausschließlich im Finalizer nach erfolgreicher Ref-Promotion; Katalog blieb übersprungen. Die heutige Installed-/Main-/Stable-Identität `8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385`, der ursprüngliche Merge-/Installer-Head `1312e2ab79352195700b28b01fcc636b00f60f2b` und die ursprüngliche Base-/Publisher-Identität `ee4f96f7bc670527192136fffd8174615533ed6d` bleiben getrennt. #1513 erhält genau diese neue, unabhängige Zulassung mit vollständigen 23 Originaljobs, zehn erfolgreichen Signatur-/Quittungs-/Regressionsconsumern, erfolgreichem Promotion-Schritt und fehlgeschlagenem exaktem Finalizer-Schritt. Alle anderen Incidents behalten ihre bisherigen Stopphasen.

Der geschützte Owner-Rootpin muss den endgültigen Head/Tree und genau 24 Dateiblobs binden. Die zwei zusätzlichen Widget-Testpfade trennen ausschließlich den exakt qualifizierten A/B-Core4-Container ohne Swift vom verpflichtenden nativen Host. Vor Ready ist am exakten Head ein tatsächlicher Host-Compilerlauf mit Legacy-RED und Current-GREEN nachzuweisen; Source/Installer müssen dieselbe native Prüfung weiterhin ausführen. Alle JS-/Wire-/Fusionsprüfungen bleiben auch in beiden A/B-Armen verpflichtend; unbekannte Container und Compilerfehler bleiben rot. A/B-Workflows, Planner, Fallzahlen und Budgets bleiben unverändert. Root-Merge und persönliche native Environment-Freigabe bleiben ausschließlich Nutzeraktionen. Alte Rootfreigaben und Claims werden nicht übertragen. Frische vollständige Source-, A/B-, Signer-, Consumer-, Worker-, Pages-, Stable- und Kataloggates sowie der vorhandene create-only Reservierungs-/Dispatchpfad bleiben erforderlich. Kein manueller Finalizer, Status-/Tag-Backfill, Retry des Originalinstallers oder paralleler Publisher. Vorfallsbelege und Grenzen: `docs/evidence/MID_FINALIZER_READBACK_2026_12_28.md`.


## 2026.12.28.2 – Pages-Provenienz nach konsumierter #1513-Recovery

#1513 wurde über Root52263692366/1 auf Main`ee8209f4f20d2f431ba4f0dc1e77dc2504a55540` gemergt. Installer52273261914 scheiterte in allen drei automatischen Versuchen vor Build/Deploy bei der Pages-Basisprüfung. Originale erfolgreiche Pages-Veröffentlichung52237425263/1 und Stable`8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385` bleiben getrennt von diesem fehlgeschlagenen Main. #1517 qualifiziert ausschließlich diese bekannte, nach Promotion im Finalizer fehlgeschlagene Pages-Basis: exakte23 Jobs/Schritte, zwei signierte Claims, Workflowblob, Originalfinalizerlog, unablaufenes Archiv samt Digest und verpflichtende öffentliche Byteprüfung. Alle Beobachtungen einschließlich direkter Job-Log-Abfrage werden nach der Byteprüfung erneut gelesen. Kein allgemeines Akzeptieren fehlgeschlagener Installer.

Der neue vorfallsgebundene native Pfad bindet alle45 Jobs der drei verbrauchten Versuche, den ursprünglichen erfolgreichen Rootpublisher und genau16 Kandidatenblobs. Historische Pins, Controller, Reservierung, Dispatch, Pflichtgates, Workflows und Rechte bleiben unverändert. Target2026.12.28.2 bleibt zulässig: kein abgeschlossener Build/Installer dieses Targets, package2026.12.28.1. Geschützter neuer Rootpin, persönlicher Rootmerge und neue exakte native Environment-Freigabe bleiben erforderlich. Kein Retry alter Läufe und keine Übertragung verbrauchter Freigaben. Belege: `docs/evidence/MID_PAGES_FINALIZER_BASELINE_2026_12_28.md`.

Der vorhandene Draftmapper wählt bei Änderungen der drei nativen Zulassungsmodule sowie Swift-Runtime/Widgettreiber den bestehenden registrierten Widgettest auf dem Host. Der neue16-Pfad-Kandidat muss dessen echten Compilerlauf mit Legacy-RED/Current-GREEN vor Ready frisch nachweisen; Containererfolge und frühereHeads ersetzen ihn nicht. Keine neue Workflow-/Runner-/Testregistrierung oder Lockerung.


## Originalfinalizerlog im geschlossenen Speicherpuffer – #1523 (28.12.2026)

Der geschützte Rootlauf52290237972/1 hat #1517 auf Main`e043507bd23d406e434c60f9132b6800a0d70e0a` gemergt und Installer52292225980 einmalig nativ gestartet. Alle drei automatischen Versuche scheiterten vor Build/Deploy am direkten Originaljob-Logabruf. Mit der exakt verwendeten GitHubCLI2.106.0 und den unveränderten Originalbytes ist die Nicht-JSON-Escape-Sperre reproduziert. Der bestehende Abruf erhält ausschließlich für diesen fix gebundenen Originaljob die vorgesehene Raw-Option; stdout bleibt vollständig erfasst und wird niemals als Terminalausgabe verwendet. ID-Bindung, Bytegrenze, striktes UTF-8, Originalparser, Rechecks und alle übrigen Provenienzgates bleiben unverändert.

Die neue exakte Vorfallszulassung bindet #1523, alle45 Originaljobs samt vollständigen geordneten Schritten, die beiden verbrauchten signierten Claims und die tatsächliche Zwei-Kanten-Lineage Stable8eb5… → vorheriger Main ee8209… → fehlgeschlagener Main e043… . Historische Profile bleiben unverändert. Genauelf Sourcepfade benötigen einen neuen persönlich übernommenen Owner-Rootpin und eine neue tatsächliche native Environment-Freigabe. Target2026.12.28.2 bleibt nur aufgrund der drei belegten Stopps vor fertigem Build/Deploy und package2026.12.28.1 zulässig. Keine alte Reservation/Freigabe übertragen, kein manueller Installer-/Publisherretry. Frische vollständige Swift-Host-, Browser-, Source-, A/B-, Signer-, Consumer-, Worker-, Pages-, Stable- und Kataloggates sowie Live-Abnahme bleiben bindend. Belege: `docs/evidence/MID_PAGES_LOG_CAPTURE_2026_12_28.md`.


Nach unabhängiger I1-Prüfung bleibt #1523/#1525 HOLD bis zur nachgebesserten exakten Qualifikation: das nominelle473/475-Fenster war für zulässige Warteabrufe zu eng. Der bestehende Collector erzwingt nun für genau #1523 zwei vollständige frische24-Read-Beobachtungen an seiner äußeren Grenze; historische Doppelprüfungen bleiben unverändert. Alle drei Vorprüfungen binden dieselbe A/B-Inventur. Der vorhandene Rootcontroller reserviert das vollständige Restfenster vor Mutation. Kontrollierter echter Gesamtpfad329 nominal bzw.439 mit allen Warteabrufen und sieben Vorgängern, unveränderte475-Grenze; kein Cache, neue Rechte oder Gateauslassung. Neue persönliche Rootübernahme bleibt ausschließlich Rebase and merge / Rebase ausführen und Zusammenführen. Nachweise und Grenzen im vorgenannten Evidenzdokument.

## 2026.12.28.2 – getrennte App-/Datenbelege in Pages-Recovery #1526

Originalinstaller52316322000 bleibt nach drei automatisch ausgelösten Versuchen FAILURE vor Build/Deploy; kein manueller Retry. Das authentifizierte bereits unabhängige App-Archiv enthält vertragsgemäß keinen RUC-Namensraum. Der Installer verlangt bei bestehender qualifizierter Datenautorität weiterhin alle Webbelege bytegleich zum Original, weist Appdaten ab und erhält Legacy- sowie separate Datengates. Exakte elf Kandidatenpfade, drei ursprüngliche Mergeedges, vollständige45 Originaljobs/Schrittprofile, unveränderte verbrauchte signierte Claims, persönlich neuer Owner-Rootpin und neue native Freigabe bleiben erforderlich. Die bestehende äußere A/B-Paarung prüft je25 vollständige frische Reads, kein Cache; kompletter kontrollierter Controllerpfad335 nominal/445 mit allen Warteabrufen und sieben alten Läufen innerhalb unveränderter475-Grenze. Keine neue Datenautorität, Workflow-, Rights- oder Budgetlockerung. Belege/Grenzen: `docs/evidence/MID_PAGES_WEB_PROOF_2026_12_28.md`. Alle nativen Source-/A-B-/Signer-/Consumer-/Worker-/Pages-/Daten-/Stable-/Katalog-/Livegates bleiben offen bis zu ihren Originalergebnissen.

## 2026.12.29.4 – begrenzte Worker-Override-Recovery #1562

Der nach Installationscommit fehlgeschlagene Originalinstaller 52486456776/1 von #1556 blieb im exakt belegten 0%-Worker-Smoke-Test stehen; der Vorgänger wurde automatisch auf 100% zurückgeschaltet. Keine erneute manuelle Installation. Der versionierte #1562 übernimmt den bereits vorbereiteten #1561 und die exakt typisierte Native-Zulassung. Die geschützte Stable liegt weiterhin auf 2026.12.29.2, während Main 2026.12.29.3 bereits installiert, aber nicht promoviert ist. Die vollständige 23-Job-/Schrittinventur, Self-Heal ohne Retry, getrennte SHA-Epochen und verbrauchte Claims bilden die Originalgrenze. Zwei unabhängige 25-Read-Beobachtungen an der äußeren A/B-Grenze bleiben verpflichtend und begrenzen das bestehende Rootbudget; genau 25 Dateiblobs, neuer persönlicher Owner-Pin und neue Environment-Freigabe. Kein neuer Publisher, keine Rechteerweiterung, keine parallele Veröffentlichung und kein Verzicht auf Browser-, Native-, Signer-, Consumer-, Worker-, Pages-, Daten-, Stable- und Kataloggates. Target ist ausschließlich ein Draftkandidat; keine Reservierung. Details und offene Grenzen: `docs/evidence/MID_WORKER_OVERRIDE_RECOVERY_2026_12_29.md`.
