# Build-Werkzeuge und Node 24 in den restlichen Prüfungen · 01.01.2027

- **Vite: 8.4.6** (Rolldown 1.6.0, 16 Plattformbindungen), `@vitejs/plugin-react`: 6.4.0, Lucide React: 1.96.0 als Lockauflösung bei unverändertem Manifestbereich.
- Quelle: Dependabot #1512 `fe86972b4`. Alle Fassungen waren am 01.01.2027 mindestens acht Tage veröffentlicht. Geändert sind nur diese Familien und ihre transitiven Pakete; die SRI-Sollwerte der Prüfungen stammen aus den Lockeinträgen.
- Node.js 24.24.0 LTS jetzt auch in den acht Prüf- und Datenworkflows, die noch 22.23.5 nutzten (#1065, #1460, #1475). Ausnahme: Der A/B-Vergleich bleibt auf 22.23.5, weil sein signiertes Systemabbild diese Fassung enthält.
- Kein gemessener Leistungsgewinn. Rückweg: vor Merge Entwurf halten, danach qualifiziertes Gegenrelease.

# Gebündelte Bibliotheksupdates · Kandidat .685, 25.12.2026

- **MapLibre GL JS: 6.23.1** / MapLibre GL JS 6.23.1 (Style-Spec 27.7.0), **Vite: 8.4.5** (Rolldown 1.5.1, 16 Plattformbindungen), **TypeScript: 7.1.2** / TypeScript 7.1.2, **PostCSS: 8.5.35**, **Lucide React: 1.95.0** und `@types/react` 19.3.4 als Lockauflösung bei unverändertem Manifestbereich.
- Quelle: Dependabot #1309 `568e37a6d2526e9740458563d5d01c38083fc2a1` / Entwurf #1318. Abweichend davon MapLibre 6.23.1 statt 6.23.0 und Vite 8.4.5 statt 8.4.4 (jeweils spätere Fehlerkorrekturen, mindestens drei Tage veröffentlicht).
- Nutzen laut Anbieter: MapLibre 6.23.0 gibt GPU-Speicher und beendete Worker beim Entfernen von Karten frei und nutzt beim Herauszoomen vorhandene Kacheln weiter. Kein gemessener MID-Leistungsgewinn und kein Gerätenachweis. Quellen: https://github.com/maplibre/maplibre-gl-js/releases/tag/v6.23.0 ; https://github.com/maplibre/maplibre-gl-js/releases/tag/v6.23.1
- Lockfile durch npm 10 erzeugt; geändert sind nur diese Familien und ihre transitiven Pakete. Die SRI-Sollwerte der Prüfungen stammen aus diesen Lockeinträgen. React-, Capacitor- und Recharts-Familie, Security-Overrides und Budgets unverändert.
- Rückweg: vor Merge Entwurf halten, danach qualifiziertes Gegenrelease.

# CodeQL 4.39.7 · begrenzte Security-Vorbereitung auf .654, 21.12.2026

### Reguläre Integration CodeQL4.39.7 in .656

Der vollständig qualifizierte Donor#1305/6477ec31e56e7a49b99b91d2c041f6146624af3b wird unverändert im Pin-/Sync-/Testumfang auf echter Stable .655 fb649932b5598e84f420f1a77642c7b15fd99c88 integriert; Ziel655→656 mit eigenen Releasehinweisen. Frische kombinierte Draft-/Review-/Source- und vollständige Produktionsgates zwingend. Der reguläre bestehende Source-Einstieg bleibt nach den promovierten Einstiegsverträgen erhalten. Der fehlgeschlagene .655-Postqualification-Ursprung wird nicht wiederholt; automatischer Anschluss und dessen Abnahme bleiben unter#526 offen. Keine neue Kosten-/Rechte-/Autoritätsfreigabe. Die folgenden Vorbereitungsabschnitte sind historische Donorevidenz.

### Aktuelle CodeQL-Requalifikation · 21.12.2026

Vorbereitung #1305 wird auf tatsächlicher .655 fb649932b5598e84f420f1a77642c7b15fd99c88 / Tree91cbf068811fe0affb816746c0eb93a413ef40a2 erhalten. Beide offiziellen 4.39.7-Pins, Spiegel, Generator und bestehende Gegenprüfungen bleiben kohärent; vollständiger Stable-Baum erhalten. Native neue Head-Abnahme offen. NO TARGET / NO QUEUE / NO READY: ursprüngliche Postqualification50853030364/1 scheiterte im lesenden Producer mit HTTP409, daher keine Empty-pass-Anschlussautorität. #526 führt die abgegrenzte Recovery. Folgende .654-Vorbereitung bleibt historische Ursprungsevidenz.

- **CodeQL: 4.39.7**: offizielles Release behandelt GHSA-r4rr-x8p7-qv2x und verwendet standardmäßig CodeQL-Bundle 2.27.7 mit GHSA-xxjw-29hm-5vc9. Quelle: https://github.com/github/codeql-action/releases/tag/v4.39.7 . Kein Nachweis einer konkreten MID-Tokenexposition oder eines gemessenen Laufzeitgewinns.
- Offizielles annotiertes Tag faf3e3d1797bc5b1e86869552ce4a683cbc8d678 verweist auf Commit 536ab0cf61cdc964bbc218ac93b5274e7c297b2c; Tag unsigned, keine Signaturbehauptung. Vorhandene Donoren #1291/769f8fd29d063d3809db1eae41838d7d4f8de8eb und #1292/01bf2186a4aa5884be4262b510702d0d26c08635 pinnen denselben Originalcommit.
- init/analyze, kanonischer und aktiver Spiegel, Sync-Generator und vorhandene Pin-/Regenerations-/Maintenance-Erwartungen wechseln gemeinsam. Beide bisherigen Query-/Buildmode-/Runner-/Rechte-/Triggerverträge, sämtliche übrigen Actions und alle Releasegates bleiben erhalten.
- Promovierte Ausgangsbasis .654 fc4e18a20cdc28ec8cb3fb8c2c042aa53add6be6 / Tree29427736f0146bb3597ba282bbb2ca0ece89491c. Keine Dependency-/Lockfile-, Appcode-, Datenautoritäts-, Budget- oder Versionsspiegeländerung. DRAFT / NO_TARGET / NO_QUEUE / NO_READY. .655/#1303 läuft zuerst im einzigen produktiven Source-Train; nach tatsächlicher Promotion vollständigen neuen Stable-Baum bewahren und nur dieses geprüfte Delta requalifizieren.
- Historische Abschnitte unten bleiben historische Evidenz. Donoren erst nach tatsächlichem Stabletransfer und erfolgreichem produktivem CodeQL-Lauf schließen. Handoff: docs/implementation/MID_CODEQL_4397_PREPARATION_2026_12_21.md.

# Selektiver Dependency-Kandidat #1266 · 19.12.2026

- Lokale Vorqualifikation dieses Guard-/Budgetdeltas: npm ci, Typen/Vite, Audit0Funde, Vitest1379PASS/5SKIP, 14 bestehende Dependency-/Policyprüfungen und 22 Originalprüfer-/Mutationsläufe erfolgreich. Erster vollständiger Featurelauf meldete Core+6842B; dokumentierte Neuverteilung Core/Worker bei engeren Familiengrenzen, nun alle drei Budgetprüfungen samt Missing/Split/Grenze+1-Negativfällen erfolgreich. Browsermatrix und native Draft-Gates bleiben separat offen.
- **MapLibre GL JS: 6.22.0** / MapLibre GL JS 6.22.0; zugehörige Style-Spec 27.4.0. **Vite: 8.4.2**, Rolldown 1.4.0 mit allen 16 Plattformbindungen, Oxc-Typen 0.161.0. **Lucide React: 1.89.0** als exakte Lockauflösung bei unverändert erlaubtem Manifestbereich `^1.87.0`. Plugin-react 6.3.1 und dessen Pluginutils 1.1.1 bleiben erhalten.
- Ausgangsbasis tatsächliche Stable .637 `1aa1172609f2f64f288621a5d0d795c48b3a195b` / Tree `c478873d40c7f89353cc9d06d5598642433c7502`. Vorhandener Dependency-Head `1607255be5f7d38d9493e2fc3cae3b93de6315eb` / Tree `db3c1d0afb17ff0c59792a09ad85645ad829402c`; genau 22 Nichtroot-Paketrecords aus #1183. Alte .606-Versionsrücksetzung und Semver-Downgrade nicht übernommen. Security-Overrides, React-/Capacitor-/TypeScript-Familien und übrige Lockrecords bleiben erhalten.
- Nutzen laut Original-Releases: MapLibre v6.22.0 reduziert Hillshade-/Terrain-GPU-Speicher und behebt Apple-GPU-Farbgrenzen, Nähte und Clipping; Vite v8.4.2 vermeidet native Transform-Sourcemaps bei deaktivierten Build-Sourcemaps und aktualisiert Rolldown; Lucide 1.89.0 enthält Iconkorrekturen. Quellen: https://github.com/maplibre/maplibre-gl-js/releases/tag/v6.22.0 ; https://github.com/vitejs/vite/releases/tag/v8.4.2 ; https://github.com/lucide-icons/lucide/releases/tag/1.89.0 . Kein gemessener MID-Leistungsgewinn oder Geräte-PASS aus diesen Anbieterangaben.
- Die vorhandenen exakten Versions-, SRI-, Registry-, Peer-, Engine-, Worker-/Runtime-/Export-/Compiler- und Policyprüfungen werden gemeinsam auf diesen Zielgraphen fortgeschrieben. Statische SRI-Sollwerte stammen bytegenau aus dessen Original-Lockrecords, keine berechnete Selbstfreigabe zur Testlaufzeit. Node-Anforderungen Vite/Rolldown `^20.19.0 || >=22.12.0` passen deklarativ zur bestehenden MID-Runtime; Context7 zeigt ergänzende Vite-8-Dokumentation, keine versionsgenaue 8.4.2-Abnahme.
- DRAFT / NO_TARGET / NO_QUEUE / NO_READY. Native Draft-, Browser-, Produktionsbuild-, unveränderte Budget-, vollständige Source-/A-B-/Installer-/Signer-/Consumer-/Worker-/Pages-/Stable-/Katalog-Abnahme bleiben erforderlich. #1267 ist der einzige aktive App-Train; nach dessen tatsächlicher Promotion auf neuer Stable requalifizieren. #1183 erst nach nachgewiesenem Stabletransfer schließen. Historische Pins und Originalfehlversuche unten bleiben Evidenz.

## Semver-Sicherheit · gemeinsamer .621-Kandidat, 17.12.2026

- GHSA-rfgr-cjwv-66j6 betrifft Range-Parsing bei nicht vertrauenswürdigen Eingaben. Das im Capacitor-CLI-Unterbaum gebundene Semver7.8.5 wird per npm-generiertem Lockfile auf7.8.6 aktualisiert; keine Behauptung einer konkret ausnutzbaren MID-App-Schnittstelle.
- Keine neue Override-Regel, keine Änderung von Capacitor8.6.3, kein Major-Update. Alle anderen Paketdatensätze identisch; npm ci und bestehende CLI-/tar-/PostCSS-Verträge sowie tatsächliche Versionsbereichsauflösung lokal bestanden. Aktueller Audit danach0Befunde; native kombinierte und unabhängige Build-/Source-/Originaldaten-/Deploymentgates bleiben erforderlich.
- Primärquelle: https://github.com/advisories/GHSA-rfgr-cjwv-66j6 . Dieser Scope ist Teil von #1065/#1219, kein weiterer Release-Train.

# CodeQL v4.39.6 – kohärenter QA-Kandidat auf .620, 17.12.2026

- **CodeQL: 4.39.6**: offizielles annotiertes Tagobjekt `ffc7fcb0bf2af26a8781c331b5da2f3c9cbe7a2e` → Commit `819595899d1cfe1cc8699600736abce75d59edb3`. Das Tag ist unsigned. Upstream nennt keine nutzerseitigen Änderungen; kein neuer Security-Fix oder Performancegewinn behauptet.
- `init` und `analyze`, aktive/kanonische Workflowspiegel, Sync-Generator und sämtliche registrierten Pin-/Policy-/Regenerationsregressionen werden gemeinsam qualifiziert. Queries, Runner, Rechte, Installergrenzen und historische Evidenz bleiben erhalten.
- Konsolidierter Draft #1218 übernimmt #1187/#1188. Donoren erst nach echtem Stable-Transfer schließen. Dies ist vorbereitete QA; aktuelle produktive Stable behält 4.39.5 bis regulärer geschützter Integration. Die nachfolgenden versionsbezogenen Pins sind historische Evidenz.

# setup-node 7.2.0 · vorbereiteter Workflow-Nachfolger (#1111, 12.12.2026)

- **setup-node 7.2.0**: offizielles Release vom 02.12.2026, vollständiger Commit `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`. Primärquellen: https://github.com/actions/setup-node/releases/tag/v7.2.0 und https://github.com/actions/setup-node/compare/949feb2413d6458794dcd2491c4babbbce0c15c1...8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce . Der verifizierte Tag-/Quellvergleich belegt den Pin, keine ausgeführte MID-Action oder Produktionsfreigabe.
- Konkreter Nutzen: begrenzter Raw-Manifest-Fallback bei GitHub-API-Rate-Limits, korrigierte GitHub-/Mirror-Tokenzuordnung und Ausschluss von Prereleases bei allgemeinen Versionsaliasen. Alpha-Fallback bleibt standardmäßig deaktiviert. Action-Major 7 und Action-Runtime Node 24 bleiben erhalten; MID installiert weiterhin exakt Node `22.23.5`. Keine neue Mirror-/Tokenkonfiguration, keine App-Abhängigkeit, Lockfile- oder Cache-Policy-Änderung und kein behaupteter Zeitgewinn.
- Alle aktiven und kanonischen Workflowpins, vorhandene `workflow-patches`-Spiegel, die gestagte native Installer-Referenz, der explizite Sync-Generator und die strikten Sollpin-Regressionen wechseln gemeinsam. Historische Pins, Preimage-Fixtures, alte Profilregistrierungen und Releasebelege bleiben unverändert. Der native Installer muss exakt dem vorregistrierten Blob `276f70cdf8e02c58b58a34c70200ca8b162cfeaf` entsprechen.
- Aktivierung erst auf tatsächlich promovierter Basis mit dieser exakten Profilregistrierung. Diese lokale Vorbereitung reserviert keine Nachfolgeversion. Nach Promotion frische Stable-Ancestry, kombinierte exakte Draft-/Review-/Source-/A-B-/Installer-/Signer-/Consumer-/Worker-/Pages-/Daten-/Stable-/Katalog-Abnahme; #1111 bleibt bis belegtem tatsächlichem Stable-Transfer offen. Der bestehende Recheck-Workflow-Byteschutz und alle Claim-/Berechtigungsgrenzen bleiben erhalten. Nachweis und Queue-Zulassungsweg: `docs/implementation/MID_SETUP_NODE_720_SUCCESSOR_2026_12_12.md`.

# MapLibre GL JS 6.20.0 · prospective diagnostic Draft (07.12.2026)

MapLibre GL JS: 6.20.0. Selective intake of #1110 donor `f94696da824f964e11629a9839056beb66520b69` onto released .582 `22a9bc8b3d767736a9627283a562d64383859e3a`: exactly 12 non-root lock changes (8 version changes, 3 additions, 1 removal), one dependency pin/root range; no other semantic lock change, no overrides or version-mirror changes. Original donor SRI pins are checked; separate registry/license/peer review and native npm ci/audit, TypeScript, map/worker/export/browser and all release gates required. Upstream https://github.com/maplibre/maplibre-gl-js/releases/tag/v6.20.0 includes click, attribution/TileJSON and shader changes; not proof of actual MID exploitability, iOS device acceptance or speed. Initial native measurement 47773397637/job146474870179: only Core and Worker raw budgets exceeded; all global/startup budgets pass. Prospective measured calibration Core 1,119,000 B, Worker 559,000 B with new aggregate MapLibre raw/gzip/Brotli guard, no other cap changed; see docs/implementation/MID_ADAPTIVE_PERFORMANCE_BUDGETS_2026_12_02.md. Native runtime/audit and final combined QA still required. Do not copy the donor's .580 version or full lockfile. No release target/reservation; requalify after .583 promotion.

# Lucide React 1.87.0 · v0.9.85.581 (QA candidate, 06.12.2026)

- Lucide React: 1.87.0. Isolated #1107 donor `a74354b844d95c8e8272a78b471c73e8eea6812a` on released Stable `fb4aaa929914d9e6c2b5079672ed2c352aad3671`. Exactly one non-root lock node and its root range (^1.40.0 → ^1.87.0). Original registry metadata HTTP 200, Firecrawl maxAge0 scrape 01a24d8e-11d4-773c-9c27-18a64a3b72d5: exact tarball URL/SRI, ISC, unchanged React peer range, new optional @types/react peer, no runtime dependency additions, sideEffects=false. This is registry metadata qualification, not an installed tarball or independently verified signature. React/DOM/is 19.3.1, Vite 8.4.1/plugin-react 6.3.1, all security floors and MapLibre 6.7.0 unchanged.
- Official upstream https://github.com/lucide-icons/lucide/releases/tag/1.87.0 lists consistent send/navigation/mouse-pointer designs, optimized SVG paths and merged icon duplicates. This is not a measured MID performance improvement. Require actual npm ci, exact pins/SRI/peer checks, TypeScript (used icon exports), full native production build and unchanged aggregate/start/feature budgets, responsive/accessible navigation, warning/map/icon and web/iOS shell regressions. Real physical iOS/VoiceOver or p75 performance not implied by browser tests. Retain all existing icon semantics and accessibility labels; if a regression or real budget conflict occurs, fix or qualify adaptive recalibration under AGENTS.md rather than blindly widening limits. No financial or security budget change. MapLibre remains separate in #1065/#1107; no whole-lock import. Before merge hold Draft on failing qualification; after promotion only a qualified counter-release.

# Vite 8.4.1 / React-Plugin 6.3.1 · v0.9.85.580 (QA candidate, 06.12.2026)

- Isolierter Buildwerkzeug-Scope aus Dependabot #1107, HEAD `a74354b844d95c8e8272a78b471c73e8eea6812a`, auf veröffentlichtem Stable `44dfea1ff8ab664e612cae838c71f42ae31c134f`. Vite: 8.4.1; `@vitejs/plugin-react`: 6.3.1; transitiv `@rolldown/pluginutils` 1.1.1. Exakt drei dev-Lockknoten und zwei Rootpins; keine neue vollständige npm-Auflösung behauptet. Registry-Tarball-URLs und SRI jedes Knotens unabhängig über HTTP200 abgeglichen (Firecrawl maxAge0: 01a24d2e-c8ef-722c-92aa-c444be42ae17, 01a24d2e-c938-74e4-927d-9daa983434d5, 01a24d2e-c932-765a-a4fc-6e4edb07aa65). Keine Tarball-Installation oder Signaturprüfung daraus ableiten.
- Offizielle Releases https://github.com/vitejs/vite/releases/tag/v8.4.1 und https://github.com/vitejs/vite-plugin-react/releases/tag/plugin-react%406.3.1 vom 02.12.2026: CSS-Modulgrößen für Rolldown, Environment-Merge, Fallback bei fehlendem WASM-SIMD und Korrektur des React-Refresh-Dev-Moduls bei erweitertem FS-Strict-Modus. Kein Wechsel der MID-Konfiguration, keine neue API und keine behauptete Runtime-/Sicherheits-/Laufzeitverbesserung. Vite-Peer ^8, Node ^20.19 || >=22.12; bereits gepinnte Rolldown1.3.4 und PostCSS8.5.34 erfüllen neue deklarierte Anforderungen. Alle übrigen Lockknoten, Security-Overrides, React19.3.1, MapLibre6.7.0 und Lucide1.40.0 unverändert. Historische Pins unten bleiben als Nachweise erhalten.
- Bestehende exakte Pin-/SRI-Regressionen auf die qualifizierte Sollfamilie migrieren; Pluginutils-/Peer-/Rolldown-/PostCSS-Bindungen zusätzlich explizit prüfen. Native npm ci, audit:all, TypeScript, kombinierter Produktionsbuild, unveränderte Gesamt-/Start-/Feature-Budgets, Browser-/Responsive-/Widget-/Map- und Installer-/Stable-Gates auf exaktem neuen HEAD erforderlich. MapLibre und Lucide bleiben unabhängige Restupdates in #1107/#1065. Keine Budgetanhebung und keine physische iOS-/VoiceOver-Abnahme behauptet. Rollback vor Merge: Draft halten; nach Promotion qualifizierter Gegenrelease.

# React integration on v0.9.85.578 · isolated QA candidate

- Fresh .578 source `503d283588176dc1ca0d6dcd83793f01795cee88`; preparation donor `6fb14d2b981a03c4d79d4046830b5adec3f6d8eb` and original dependency donor `a21d40ec03da46721e2b23346f629f01cf397ce3`. Existing .578 cleanup security floors and RC138/139 diagnostics preserved. Only six React/type/Scheduler nodes plus five root ranges changed; no new API; the bounded aggregate React budget recalibration is documented in docs/implementation/MID_ADAPTIVE_PERFORMANCE_BUDGETS_2026_12_02.md. All other limits remain unchanged. Full native QA and promotion are required before these prospective pins become the released contract.

# Cleanup dependency security · v0.9.85.578 (QA candidate, 06.12.2026)

- #1065: Capacitor CLI ^6.0.1 rimraf → 6.1.4; its declared glob ^14.0.3 → 14.0.7; glob-declared minimatch ^11.0.5 → 11.0.10 and path-scurry ^3.0.0 → 3.0.0; minimatch requires @isaacs/nonrecursive-glob-match ^1.1.0 → 1.1.0. Existing brace-expansion5.0.12, minipass7.1.3, nested lru-cache11.5.2, package-json-from-dist1.0.1 retained. No override or production dependency changed. All five nodes dev-only; supported Node22/24. Five-node curated seed from exact original npm registry URLs/SRI/metadata, not a claimed online npm resolution or verified tarball signature. Registry original HTTP200 (Firecrawl maxAge0): rimraf 01a24bfc-2ca6-7159-ba3f-dd3161dcdb6f; glob 01a24bfc-2ce3-74b2-8614-719eca1bfd5b; minimatch 01a24bfc-2d7e-74fc-9663-b54926c6cb8d; path-scurry 01a24bfc-2e0f-7467-bcff-ccd00328bee3; @isaacs/nonrecursive-glob-match 01a24bfc-2d9e-709e-b587-21c3855ca808.
- Advisories https://github.com/advisories/GHSA-qxr8-q827-836c, https://github.com/advisories/GHSA-c6wh-w8c3-cv3g, https://github.com/advisories/GHSA-3g3m-2fjr-6pw4, https://github.com/advisories/GHSA-g3hv-75wg-m249, https://github.com/advisories/GHSA-c859-jr93-m5j4. Require native npm ci, audit, cleanup/CLI/platform and full Source/Installer QA. Local registry DNS EAI_AGAIN, no local install or audit success claimed. Existing cross-spawn7.1.2 and all root pins retained.
- Native first-head Targeted 47667850104/job146139825440: both previous moderate findings absent, one new LOW GHSA-3924-r96c-gp9w remained on minimatch11.0.8; 321 timing tests PASS. Official fix 11.0.10, original registry HTTP200 Firecrawl 01a24c00-4ced-75b9-8e94-1ee9ff074cb9, identical dependencies/engines/license/funding; exact URL/SRI updated. Prior head 860ccde7a300f90b70cc01d191fcd2c04fc377d3 preserved as parent; full fresh native QA required. https://github.com/advisories/GHSA-3924-r96c-gp9w
# React client family 19.3.1 · prospective isolated qualification (#1080, 06.12.2026)

- Preparation only, no release reservation, ref, CI result or approval. Basis .577 `bda081b767552056b1505f91257d42ad59a5135b`, donor `a21d40ec03da46721e2b23346f629f01cf397ce3`. React / React DOM / react-is: 19.3.1; `@types/react`: 19.3.3, `@types/react-dom`: 19.3.0; scheduler 0.28.0. All five root ranges updated together, six exact donor nodes independently matched with original npm registry URLs/SRI; csstype3.2.3 unchanged. No npm resolution or signature verification claimed. Recharts3.11.3, Vite8.4.0, plugin-react6.3.0, Lucide1.40.0, MapLibre6.7.0 and all other locks retained. This prospective pin supersedes the older React-pin text only after real qualification and promotion.
- Original official release https://react.dev/blog/2026/09/09/react-19-3 and https://github.com/react/react/releases/tag/v19.3.1 . ViewTransition/Fragment Ref APIs are not introduced into MID by this dependency-only change. Server Components fixes are not represented as a proven client vulnerability in MID. Previous combined React/MapLibre candidate on .331 failed hard feature-chunk budgets (#474, historical). Isolate React now; unchanged raw/gzip/Brotli, startup, chart/React/total asset and all functional/visual/meteorological/TypeScript/Capacitor gates. Do not inflate budgets or claim performance gains from metadata. Native npm ci, audit, TypeScript, actual build, chart/tooltip/refs/responsive/browser/MapLibre/iOS/Source/Installer QA on fresh promoted base required; no physical device acceptance implied.
- The in-flight .578 candidate changes lockfile, policy check and this document; do not copy this older whole tree or lock after promotion. Apply the six selected donor nodes + root ranges to fresh .578 preserving its security floor, import only compatible exact original guards, repeat QA. No version target added. MapLibre and Lucide remain separate.

## 2026-12-06 — Candidate: isolated Capacitor filesystem/geolocation patches (#1080)

- Preparation only, not a released version. Base `80e6a0e89a76ab99d735157a93fa2a99db171835`; donor `a21d40ec03da46721e2b23346f629f01cf397ce3`.
- Filesystem 8.1.5 → 8.1.6 and geolocation 8.2.5 → 8.2.6 only. Preserve Capacitor core/iOS/CLI 8.6.3, synapse 1.0.4, cross-spawn 7.1.2, and all unrelated lock nodes. Curated lock seed uses the donor's exact resolved URLs and integrity entries, not a claimed npm regeneration. Both donor nodes have identical non-version/non-integrity/non-resolved metadata to base.
- Prior original registry/upstream evidence: #1080 comment 7420735417. Upstream changes were scoped to Android Gradle dependencies and release metadata; not proof of actual native execution or tarball signature. Require fresh npm ci, exact lock checks, dependency policy, native plugin/API regressions, platform build and normal source/release gates on the promoted successor base. Do not merge the stale grouped Dependabot PR. React/MapLibre/Lucide and typings remain separately qualified.

# cross-spawn 7.1.2 · v0.9.85.570 (QA candidate, 04.12.2026)

- Source47435759877/Job145400421199 blockiert korrekt bei GHSA-w3gc-668g-rf8f (HIGH, Windows Command Injection), cross-spawn7.1.0. Upstream-Patch7.1.1 behebt die Lücke;7.1.2 erhält den Fix und korrigiert die seit7.1.0 fehlerhafte Auflösung von Windows-Batch-Dateien in PATH (Gradle-Kompatibilität). Quellen: https://github.com/advisories/GHSA-w3gc-668g-rf8f und https://github.com/moxystudio/node-cross-spawn/releases/tag/v7.1.2 .
- Ausschließlich transitiver Lockknoten im vorhandenen @ionic/utils-subprocess ^7.0.3-Pfad, unveränderte Dependencies/Engines/Lizenz und kein Override. npm-generierter Originalknoten, Registry-SRI verifiziert; unabhängige npm11-Reklassifizierung/Reihenfolge anderer Knoten nicht übernommen. Bestehende exakte Pin-Regression auf korrigierten Patch angehoben; Policy schützt sämtliche cross-spawn7.x-Knoten vor Rückfall unter7.1.2. Historische7.1.0-Einträge weiter unten sind keine aktuelle Sicherheitsfreigabe.
- Native npm-ci, Vollaudit, Policy-/Regressions-/Build-/Capacitor-QA und vollständiger Source-/Installer-Pfad erforderlich; Linux-Smoke ist keine Windows-/Xcode-/physische Geräteabnahme. Moderate glob/minimatch-Befunde bleiben separat #1065; keine Audit-Ausnahme oder genereller Fix.

# PostCSS 8.5.34 / source-map-js 1.3.0 · v0.9.85.557 (QA candidate, 02.12.2026)

- Isolierte zwei Original-Lockknoten aus #1080 HEAD `a21d40ec03da46721e2b23346f629f01cf397ce3` auf vollständig promotierter .556 `c7460a6d147fd0e9415f118c321f98126cfaf69b`; exakter PostCSS-Rootpin 8.5.34. Offizielle PostCSS-Änderungen: https://github.com/postcss/postcss/blob/8.5.34/CHANGELOG.md ; source-map-js v1.3.0: https://github.com/7rulnik/source-map-js/tree/v1.3.0 . Langwert-Parser, Tab-Caret und Typkorrekturen; source-map-js ^1.2.4 wird durch 1.3.0 erfüllt. Alle übrigen Paket-/Security-Pins und Budgets unverändert. Historische 8.5.33/1.2.2-Belege bleiben historisch; keine Absenkung des Security-Floors.
- Kuratierter Original-Lockfile-Seed, keine neue npm-Auflösung behauptet; Registry-DNS lokal nicht verfügbar. Native npm-ci, blocking audit:all, exakte SRI-Pinprüfungen, bestehende CSS-Parser-Tests plus Langwert-Fixture, tatsächlicher frischer Build und alle Budgets, bestehende Toolchain-Draft-/Source-/Installer-Gates erforderlich. Keine Laufzeit- oder iOS-Geräteabnahme behauptet. Glob/minimatch bleiben als separate Security-Tranche in #1065 offen.

# Vite 8.4.0 / React-Plugin 6.3.0 / Rolldown 1.3.4 · v0.9.85.556 (QA-Draft, 02.12.2026)

- Isolierter Buildwerkzeug-Scope aus dem aktuellen Dependabot #1080. Exakte Basis .555 `146d513eb6799480893b690719cc91f7c0ac3a42`; Original-HEAD `a21d40ec03da46721e2b23346f629f01cf397ce3`. Die vorherige #985-Inventur wurde durch #1080 abgelöst. Vite 8.4.0 unterstützt Fehler-Recovery für CSS-Preloads, weniger unnötige CSS-Ausgabe und Build-Importanalyse-Arbeit. React-Plugin 6.3.0 verlangt Vite ^8; Node-Engines ^20.19 || >=22.12; CI Node 22.23.5 liegt darin. Rolldown 1.3.4 und 16 Plattformbindungen, Oxc types 0.160.0, optionaler Windows-Prozessstart-Knoten. Oxc-/LightningCSS-/codeSplitting-Vertrag unverändert.
- Kuratierter Lockfile-Seed aus exakt 21 originalen #1080-Paketknoten und zwei Rootpins; keine vollständige npm-Neuauflösung behauptet. Alle anderen Knoten/Overrides unverändert, insbesondere PostCSS 8.5.33, source-map-js 1.2.2, React, MapLibre, Recharts, Lucide, Capacitor, tar, cross-spawn, picomatch. Registry-SRI aus Original-Lock; unabhängige Registry-Abfrage lokal wegen DNS nicht möglich. Vor Ready echte npm-ci/Policy-/Audit-/Build-/Browser- und Budget-QA auf exaktem neuen HEAD; kein Freigabestatus aus dieser Vorbereitung ableiten.
- Adaptive Performance-Verträge von .555 unverändert; tatsächliche Roh-/gzip-/Brotli- und Start-/Gesamt-/Feature-Budgets messen. Keine behauptete Laufzeitersparnis vor Messung. Referenz: docs/implementation/MID_VITE_8_4_0_2026_12_02.md. Historische frühere Vite-Pins weiter unten sind keine aktiven Zielwerte.

# Recharts 3.11.3 · v0.9.85.555 (QA-Draft, 02.12.2026)

- Ursprünglicher #985 schlug 3.11.1 vor. Offizielle aktuelle Patchfolge 3.11.1–3.11.3 geprüft: Null-/Nichtendlich-Koordinaten, Tooltip-/Brush-Interaktion, Responsive-Messung, Touch und Tastatur. 3.11.3 ist laut offiziellem GitHub-Release vom 29.11. die aktuelle stabile Patchversion; React 19.2.8/DOM/is und Typepakete bleiben unverändert.
- Recharts 3.11.3 und victory-vendor 38.1.1: exakte npm-Registry-URLs und Integrities bestätigt; 14 D3-/Typ-Dependency-Ranges des Vendors unverändert. Einziger clsx-Referent war Recharts; der nun unbenötigte Knoten entfällt. Ausschließlich Rootpin und diese drei Lock-Knoten geändert, alle anderen Pakete/Overrides erhalten.
- Reproduzierbarer Offline-Lock-Abgleich auf exakten .554-Blobkopien: npm 10.9.2, Node 22.16.0, aus öffentlich gelesenen Registry-Metadaten vorbefüllter Lock; `npm install --package-lock-only --offline --ignore-scripts --no-audit --fund=false` erfolgreich, Ergebnis bytegleich zum Seed. Kein online neu aufgelöster Paketgraph, keine tatsächliche Tarball-Installation oder Audit aus diesem Lauf ableiten. Native npm-ci, aktuelle Audits, Typ-/Diagramm-/Tooltip-/Export-/Responsive-/Browser- und Review-QA bleiben Voraussetzung vor Ready; vollständiger Source-/Installer-Pfad unverändert.
- Vorherige Recharts-Pins in historischen Dokumentationsabschnitten sind keine aktuelle Zielversion. Keine React-, Vite-, MapLibre-, Design- oder Meteorologiemigration in diesem Paket.

# Capacitor 8.6.3 / Geolocation 8.2.5 · v0.9.85.554 (QA-Kandidat, 02.12.2026)

- Capacitor Core / iOS / CLI 8.6.3 bilden eine gemeinsam aktualisierte Familie; Geolocation 8.2.5 akzeptiert weiterhin Core >=8.0.0. Exakte Registry-Pins, frisch auf .553 npm-generiertes Lockfile und echte CLI-generierte App-SPM-Referenz müssen übereinstimmen.
- @capacitor/cli 8.6.3 -> xcode 4.0.0: kein UUID-Knoten mehr. Das bisherige UUID/Xcode-Problem ist hier durch die reguläre Upstream-Auflösung beseitigt; kein inkompatibles UUID-Override. Die folgenden 8.5.3/UUID-Einträge sind historische Nachweise.
- Tar8.0.2 bleibt ausschließlich unter dem vorhandenen CLI-Override qualifiziert, weil CLI8.6.3 weiterhin Tar^7.5.3 anfordert. cross-spawn7.1.0, picomatch-Override, PostCSS8.5.33 und sämtliche übrigen Abhängigkeiten bleiben erhalten.
- Native Proxy-Härtung und Geolocation-iOS-QoS-Patch; aktuelle Kopplungspins und bisherige JSX/Permission/Share-Cleanup-Tests erhalten bzw. auf neue Versionsfamilie migrieren. CLI-SPM-Regeneration gegen echte App-Konfiguration/PBXproj, xcode4-Parser/Identifier und Tar-Template-Kompatibilität regressionsgeschützt. Physische iOS-/Xcode-/VoiceOver-Abnahme folgt daraus nicht. Vollständige aktuelle Source-/Installer-/Stable-Gates bleiben nötig.
- Nachweis: docs/implementation/MID_CAPACITOR_8_6_3_2026_12_02.md. #985 bleibt für weitere Kandidaten offen.

# PostCSS 8.5.33 · v0.9.85.553 (QA-Kandidat, 02.12.2026)

- Isolierter kompatibler Patch8.5.31→8.5.33 aus#985: konkrete URL-/SourceMap-/Finally-Parserkorrekturen. Exakter npm-Pin und tatsächlich neu erzeugtes Lockfile; nur PostCSS-Knoten/Rootpin geändert. Kein Graph-/Frameworkwechsel. Node22/24 innerhalb unveränderter Engine.
- Alte PostCSS8.5.31-Einträge unten sind historische Evidenz. Sicherheitsuntergrenzen nanoid/source-map-js und bestehende Tar-/cross-spawn-/picomatch-Korrekturen bleiben. Konkrete neue Parserregressionen im bestehenden Wartungsgate; frische vollständige Source-/Installer-/Stable-QA vor Freigabe. Nachweis: docs/implementation/MID_POSTCSS_8_5_33_2026_12_02.md.

# MID Dependency Upgrade Policy

## Setup Python 7.1.0 · v0.9.85.552 (QA-Draft, 01.12.2026)

- **setup-python 7.1.0**: offizielles Release vom 22.10.2026, direktes Tag auf Commit `6d4fd22b20465ccc0f7354476588e8df7c9ca0e0`, GitHub-Commit-Signatur als valid verifiziert. Ursprung #837 bleibt bis belegter Promotion offen.
- Unveränderte Action-Major-Reihe und Node24-Runtime; Python 3.12, pip-Caches, übrige Actions, Trigger, RUC-Schedules, Berechtigungen und native Gate-Pflicht bleiben unverändert. Neue optionale mirror/mirror-token-Inputs werden nicht verwendet; keine neue Quelle und kein Secret. Upstream: https://github.com/actions/setup-python/releases/tag/v7.1.0 (Cache-/Dependency-Updates und Audit-Korrekturen).
- Kanonische Quellen und zu prüfende aktive und Legacy-Spiegel auf exakt gleiche, aus #837 stammende Pin-only-Blobs gebracht; registrierte Pin-Regressionen gemeinsam migriert. Der historische v5→v7.0.0-Sync-Ausnahmevertrag bleibt eng und unverändert. Vor Ready native `npm run sync:github-workflows`-Idempotenzprüfung und exakte Draft-/Review-QA erforderlich. Vollständige Source-/Installer-/Stable-Gates unverändert. Die nachfolgenden v7.0.0-Pins sind historische Nachweise, nicht die Zielversion.

## Aktueller CodeQL-Pin · v0.9.85.542 (Source-PR-Kandidat, 01.12.2026)

- **CodeQL: 4.39.5**. Offizielles annotiertes Tagobjekt `e274593ecfcbcdc39c8f034978d84614cebcb71d` löst auf Commit `915412ff23e8b7659517e607487dbeae018f2934` auf. Das Tag ist unsigned; keine Signaturattestierung behauptet. GitHubs Release aktualisiert das Standard-CodeQL-Bundle auf 2.27.6. `init` und `analyze`, beide Workflowspiegel und der explizite Sync-Generator verwenden denselben vollständigen SHA. Ursprung #1057 bleibt bis verifizierter Stable-Promotion offen.
- Nutzen: aktueller Sicherheitsanalyse-Bundle im vorhandenen JavaScript-/TypeScript-Scan. Unveränderte Action-Major-Reihe und Node24-Action-Runtime; MID Node22, Queries, Trigger, Berechtigungen und Build-Modus bleiben erhalten. Keine Änderung von App-Abhängigkeiten, Lockfile oder cross-spawn-7.1.0-Sicherheitskorrektur.
- Die nachfolgenden CodeQL-Angaben sind historisch, keine aktuelle Freigabe. Bestehende Pin-, Spiegel-, Regenerations- und Installergrenzen-Tests werden mit gleicher Schutzwirkung migriert. Neuer exakter HEAD benötigt kombinierte Draft-/Review-/Source-/Installer-/Stable-QA; ein erfolgreicher MID-Build ist keine ausgeführte CodeQL-Analyse.


## Aktueller CodeQL-Pin · v0.9.85.475 (Source-PR-Kandidat, 14.11.2026)

- **CodeQL: 4.39.3**. Offizielles GitHub-Tag `github/codeql-action/v4.39.3` wurde durch das annotierte Tagobjekt `f3bbb05694c2f74569081c28664c0866d64dec21` auf den festgeschriebenen Commit `33d7b85da1a04171e211befe2c739303b9a4c066` aufgelöst. `init` und `analyze` verwenden identisch diesen SHA in kanonischem und installiertem Revisionsworkflow; der Workflow-Sync-Generator pinnt denselben Wert. Keine neuen Berechtigungen oder Queries.
- Vorherige Einträge und SHA-Angaben der v4.38.2-/v4.39.1-Verträge bleiben **historisch dokumentiert**, sind jedoch keine aktuelle Freigabe. Bestehende Tests der Action-Pins werden auf die neue freigegebene Version migriert; die negative Regression gegen Rückfall auf v4.39.1 bleibt separat verpflichtend.
- Der Kandidat ist noch nicht veröffentlicht. Vollständiges Source-/Core-/Heavy-/CodeQL-/Bot-/Installer-/Stable-Gate sowie Versions-/iOS-Paketspiegel sind weiterhin verpflichtend.

Stand: MID 18.2.9 Wartungsreview 25.10.2026 / Ziel v0.9.85.332

Der Stable-Channel übernimmt Abhängigkeits- und Toolchain-Sprünge nur als zusammenhängend geprüfte Verträge. Für v0.9.85.332 gilt:

- React / React DOM / react-is: 19.2.8 – ausschließlich als gemeinsame React-19-Familie.
- `@types/react`: 19.2.18 und `@types/react-dom`: 19.2.5 passend zur React-19-Familie.
- Recharts: 3.10.1; Diagramm-, Tooltip-, Export- und Responsive-Verträge bleiben erhalten.
- TypeScript: 7.0.2; App- und Node-Typecheck bleiben artefaktfrei.
- TypeScript-Strada-Test-API: Alias `typescript-strada` auf 6.0.3, ausschließlich für bestehende Regressionen mit der von TypeScript 7 entfernten JavaScript-Compiler-API; niemals für App-/Node-Typecheck.
- esbuild: 0.28.2, ausschließlich als direkte Testabhängigkeit für isolierte TypeScript-Fachmodul-Regressionen; nicht als Vite-Minifier oder Produktionsbundler.
- Vite: 8.4.0.
- `@vitejs/plugin-react`: 6.3.0, nur zusammen mit Vite 8; dieser Vertrag koppelt @vitejs/plugin-react 6 ausdrücklich an Vite 8.
- Vite-8-Buildkern: Oxc für JavaScript-Minifizierung, Lightning CSS für CSS-Minifizierung und Rolldown `output.codeSplitting` für die auditierte React-/Charts-Vendor-Aufteilung. Der veraltete esbuild-Minify- und Rollup-`manualChunks`-Pfad ist nicht mehr Bestandteil des Stable-Vertrags.
- Lucide React: 1.40.0.
- MapLibre GL JS: 6.7.0.
- Capacitor Core / iOS / CLI: 8.5.3.
- Capacitor Core / iOS / CLI 8.5.3 ist seit .331 veröffentlicht; Core, CLI und iOS bleiben synchron.
- GitHub Actions: checkout 7.0.1 (`3d3c42e5aac5ba805825da76410c181273ba90b1`), setup-node 7.1.0 (`949feb2413d6458794dcd2491c4babbbce0c15c1`), setup-python 7.0.0 (`5fda3b95a4ea91299a34e894583c3862153e4b97`), upload-artifact 7.0.2 (`cf430e030ddbb5b0abf93d22962f4752f3646cd9`), download-artifact 8.0.1 (`3e5f45b2cfb9172054b4087a40e8e0b5a5461e7c`) und deploy-pages 5.0.1 (`368f82528645a54fb793d4d04e342629a3f51346`), jeweils SHA-gepinnt.
- CodeQL: 4.38.2 (`2892aa5e19bbd11bc0cff5427e3b750a04d9e3c2`), SHA-gepinnt und für `init`/`analyze` zwingend identisch.
- Workflow-Aktivierung: Der Release-Installer verändert `.github` nicht selbst. Die kanonischen Quellen unter `ci/github` und `workflow-patches` sowie `npm run sync:github-workflows` halten die administrativ zu aktivierenden Pins synchron.

## Kopplungsverträge

React 19 wird nicht paketweise übernommen: `react`, `react-dom`, `react-is` und die beiden React-Typepakete bleiben gemeinsam auf der qualifizierten 19.2-Reihe. Recharts 3.10.1 und die Redux-Helfer müssen React 19 weiterhin über ihre Peer-Verträge zulassen.

Vite 8 und `@vitejs/plugin-react` 6 bilden ebenfalls einen gemeinsamen Vertrag. Plugin-react 6 verlangt Vite 8; Vite 8 verwendet Rolldown/Oxc und Lightning CSS. MID nutzt deshalb keine deprecated `build.minify: 'esbuild'`, `build.cssMinify: 'esbuild'` oder `build.rollupOptions.output.manualChunks`-Konfiguration mehr.

TypeScript 7.0.2 bleibt von dieser Folgemigration fachlich unabhängig. Der historische TypeScript-7-Meilenstein wurde zunächst ohne React-/Vite-Major-Sprung qualifiziert; v0.9.83.0 ändert daran weder Compilerstand noch Strada-Alias. Das verhindert, dass ein Fehler des neuen Bundler-/React-Vertrags fälschlich als TypeScript-Migration kaschiert wird.

## Sicherheits- und Wartungsregeln

Sicherheits-Patches innerhalb kompatibler Transitivreihen werden im Stable-Channel angehoben, sobald Dependency-Audit und Regressionen grün bleiben. Mindestvertrag: `nanoid >=3.3.18` im 3.x-Pfad sowie `protocol-buffers-schema >=3.6.1`.

Recharts-Minor-/Patch-Upgrades bleiben an vollständigen Build sowie Ensemble-/Tooltip-/Export-/Responsive-Regressionen gebunden. Weitere React-, Vite- oder plugin-react-Majors benötigen erneut einen eigenen Kompatibilitätsmeilenstein; partielle Major-Migrationen sind unzulässig.

MapLibre GL JS 6.7.0 bleibt der qualifizierte Kartenstand. Die Karten-, Radar-, Komposit-, GeoJSON-, Worker- und Lazy-Load-Verträge dürfen durch Toolchain-Wartung nicht verändert werden.

## Vite-Qualifikation .332 und zurückgestellte Kandidaten

Ausgangsbasis ist der veröffentlichte Stable-Commit .331. Vite wird isoliert von 8.2.4 auf 8.3.5 aktualisiert; das kompatible plugin-react 6.1.2, React 19.2.8 und MapLibre 6.7.0 bleiben unverändert. React/React DOM/react-is 19.3.1 mit React-Typen 19.3.0 sowie MapLibre GL JS 6.15.0 wurden gemeinsam mit der vollständigen lokalen Regression geprüft, überschritten aber die bestehenden harten Feature-Chunk-Budgets. React 19.3.1 und MapLibre GL JS 6.15.0 bleiben deshalb zurückgestellt; die Budgets wurden nicht angehoben. Pako bleibt 2.2.0; PostCSS 8.5.31 und Capacitor 8.5.3 bleiben unverändert.

Die Installationswarnung `uuid@7.0.3` stammt ausschließlich aus dem Dev-/iOS-Werkzeugpfad `@capacitor/cli 8.5.3 -> xcode 3.0.1 -> uuid ^7.0.3`. MID erzwingt kein inkompatibles UUID-Override; der Pfad wird bei einem kompatiblen Upstream-Update erneut bewertet.


## Wartungsreview 23.09.2026

Der veröffentlichte Stable-Vertrag bleibt für diesen fachlichen Härtungsrelease bewusst reproduzierbar gepinnt. Aktuell geprüft wurden folgende Upstream-Kandidaten:

- MapLibre GL JS 6.11.1 statt 6.7.0: sinnvoller nächster isolierter Karten-/Radar-Meilenstein. Die Aktualisierung verändert transitive Kartenpakete und benötigt daher ein neu erzeugtes Lockfile sowie vollständige Worker-, GeoJSON-, Radar-, Komposit- und mobile Langzeittests.
- Capacitor Core / iOS / CLI 8.5.2 statt 8.5.1: sinnvoller isolierter iOS-Lifecycle-/Safe-Area-Patchkandidat. Er wird nur gemeinsam für Core, iOS und CLI übernommen.
- Vite 8.3.0 statt 8.2.2: sinnvoller nachgelagerter Build-Performance-Patchkandidat. Vite und plugin-react bleiben ein gekoppelter Buildvertrag.
- React 19.3.0 ist ein separater Kompatibilitätsmeilenstein und ausdrücklich **kein** Patch dieses Releases. React, React DOM, react-is, Typen und Recharts werden erst gemeinsam nach eigenem UI-/Tooltip-/Ref-/Responsive-Gate aktualisiert.

Für v0.9.85.95 gilt: keine package.json-only-Aktualisierung und kein manuell erfundener Lockfile-Hash. Ohne reproduzierbar neu erzeugtes npm-Lockfile bleibt der bereits grüne Stable-Pin bestehen. Damit hat Reproduzierbarkeit Vorrang vor einem nominell neueren Paketstand.


## Wartungsreview 30.09.2026 · v0.9.85.128

- `brace-expansion` wird innerhalb des von `minimatch` bereits erlaubten 5.x-Pfads ausschließlich im Lockfile von 5.0.9 auf 5.0.12 angehoben, um die aktuellen High-Severity-DoS-Advisories zu schließen. Der Produktions-Abhängigkeitsvertrag wird dadurch nicht erweitert.
- Der bekannte `uuid@7.0.3`-Befund bleibt auf den Dev-/iOS-Werkzeugpfad über `xcode` begrenzt. Ein inkompatibles Override oder `npm audit fix --force` bleibt unzulässig; der Pfad wird mit einem kompatiblen Capacitor-/xcode-Update qualifiziert.
- `actions/download-artifact` wird im bestehenden RUC-Publishpfad auf v8.0.1 und den vollständigen Commit-SHA gepinnt. Die strengere Digest-Prüfung bleibt aktiv; ein Hash-Mismatch soll den Workflow fail-closed stoppen.
- Der alte gruppierte Dependabot-PR für React/MapLibre/Vite/Capacitor wird nicht als Paket übernommen. Die in diesem Vertrag festgelegten isolierten Kompatibilitätsmeilensteine bleiben maßgeblich.

## Wartungsfreigabe 05.10.2026 · v0.9.85.169

Capacitor Core/iOS/CLI 8.5.2, Share 8.0.2 und jsfive 0.4.2 sind gemeinsam mit Lockfile und nativen Referenzen geprüft. Die früher gelistete Capacitor-Patch-Empfehlung ist damit umgesetzt. Framework-/Karten-Major- und größere Minorupdates bleiben eigenständige Prüfvorhaben. Produktionsaudit: 0 bekannte Befunde; drei moderate Dev-/iOS-Werkzeugbefunde bleiben upstream, ohne inkompatible Overrides.

## v0.9.85.170 · CSS-Aggregate-Parser

PostCSS 8.5.28 (bereits transitiv durch Vite vorhanden) wird direkt und exakt als Entwicklungsabhängigkeit für die auditierte CSS-Kaskadenkonsolidierung deklariert. Keine Änderung an Produktionsabhängigkeiten oder Framework-Versionen.

## v0.9.85.253 · Advisory-Verfügbarkeit explizit ausweisen

Der bestehende Sonderfall eines reinen externen Advisory-Doppel-Ausfalls bleibt deferred (Exit 0 nach validiertem installiertem Produktionsbaum); er ist **keine Sicherheitsfreigabe**. `artifacts/dependency-audit.json`, die maschinenlesbare Logzeile und die GitHub-Step-Zusammenfassung müssen `state: unknown`, Lockfile-SHA-256, Prüfzeit, beide Providerfehler und `recheckRequired: true` ausweisen. Bei erfolgreicher vollständiger Quelle ist der Zustand `checked`, bei HIGH/CRITICAL `blocked` mit Exit 1. Unvollständige oder ungültige Quellantworten zählen als Quellenfehler. Bestehende Upgrade-Policy, unabhängiger vollständiger `audit:all` und Release-Gates bleiben verbindlich; kein Advisory-Ausfall darf als nachgewiesene Befundfreiheit beschrieben werden. Nachprüfung über den bestehenden regelmäßigen Dependency-/Revisionsaudit; bei einer erfolglosen Nachprüfung bleibt die Sicherheitsbewertung offen.

### HIGH-Patch im CSS-Buildpfad

`postcss 8.5.28 -> source-map-js ^1.2.1` wird ohne Override und ohne PostCSS-/Vite-Migration auf den kompatiblen Lockfile-Patch **1.2.2** angehoben. GHSA-68fv-2mgg-jv7q / CVE-2026-93749 betrifft indexed source-map section offsets bis 1.2.1. Die Upgrade-Policy verbietet künftig betroffene source-map-js-Versionen im 1.x-Pfad. Vollständiger npm-Audit, Rebuild, CSS-Kaskaden-/Bundle-/Regressionen sind erforderlich. Die drei moderaten Capacitor/xcode/uuid-Dev-Befunde bleiben getrennt upstream; kein force-fix, kein Capacitor-Downgrade.

## Isolierte Qualifikation 25.10.2026 · PostCSS 8.5.31

Ausgangsbasis ist der veröffentlichte Stable-Stand .328 (`7b7d94447d584dc7b7ee4bad7549150ad19c916c`). PostCSS bleibt eine exakte direkte Entwicklungsabhängigkeit und wird separat auf 8.5.31 aktualisiert. Die verifizierte Registry-Metadaten-SRI für das Release stimmt mit dem Lockfile überein. PostCSS 8.5.31 verlangt `nanoid ^3.3.20` und `source-map-js ^1.2.2`; Lockfile-Auflösung ist `nanoid 3.3.20`, `source-map-js 1.2.2`. Keine Overrides, kein `npm audit fix --force`, keine React-/Vite-/plugin-react-/Capacitor-/MapLibre-/Pako-Änderung. Der freigegebene .328-Produktions-CSS-Hash ist die bytegenaue Vergleichsbasis; CSS-Kaskaden-, Theme-, Widget-, Export- und Bundleverträge bleiben bestehen.

## Sicherheitswartung 21.10.2026 · v0.9.85.306

Vite8.2.2 wird innerhalb derselben8.2-Reihe auf8.2.4 aktualisiert. Die offiziellen Advisories GHSA-587h-7wmj-h5pm (HIGH), GHSA-698v-4r3x-3vcv und GHSA-r825-w8mm-5pxw betreffen den gebündelten launch-editor bis2.14.1; für Vite8.2 ist8.2.4 als korrigierter Patch benannt. Kein Override/force-fix und kein Framework-/Bundler-Majorwechsel. plugin-react6.1.1, Node22.16 und bestehende Oxc-/Rolldown-/Lightning-CSS-Konfiguration bleiben. npm erzeugt das Lockfile aus dem Registry-Paket neu; keine manuell erdachten Integritätswerte. Der bekannte moderate Capacitor/xcode/uuid-Pfad bleibt separat und wird nicht inkompatibel überschrieben. Vollständiger Audit, Types, Build, CSS-/Karten-/Export-/iOS- und Release-Gates bleiben erforderlich.

## Native Plugin-Patchqualifikation 29.10.2026 · v0.9.85.362

Selektiver zusammenhängender Teil aus #474 auf freigegebenem Stable .361 `3b158eaf9634faa70c5c290da2171248dbf923bc`: App 8.1.2, Browser 8.0.5, Filesystem 8.1.5, Geolocation 8.2.4, Share 8.0.3, StatusBar 8.0.4. Exakte npm-Pins, regulär neu aufgelöstes Lockfile; keine Overrides. Die sechs Plugins akzeptieren Capacitor Core >=8.0.0; Core/iOS/CLI bleiben synchron auf 8.5.3, SplashScreen 8.0.2. Filesystem 8.1.4 enthält die Directory-Pfadbegrenzung, 8.1.5 die nachfolgende Temporary-Korrektur; MID teilt weiterhin ausschließlich eine bereinigte Datei unter Directory.Cache mit Cleanup. Native Plugin-APIs und SPM-Abhängigkeiten werden nach Sync geprüft; physisches Xcode-/WKWebView-/VoiceOver- und Android-Geräteverhalten ist kein aus Node- oder Webtests ableitbarer Nachweis.

React 19.3.1 und MapLibre GL JS 6.15.0 bleiben deshalb zurückgestellt; ihre bereits nachgewiesenen Budgetverletzungen werden nicht durch dieses Paket gelockert. Auch Lucide bleibt 1.40.0. #474 bleibt für diese offenen Kandidaten bestehen. Alle bestehenden Source-, Core-, Heavy-, Budget-, Audit-, Installer- und Worker/Pages-Gates bleiben erforderlich.


## Isolierte CodeQL-v4.39.1-QA · 11.11.2026 (noch kein Stable-Release)

- **CodeQL: 4.39.1**: Die bisherigen v4.38.2-Einträge im historischen .332-Vertrag oben bleiben als damals gültige Angaben erhalten. Der aktuelle QA-Draft #759 qualifiziert die gepinnten Actions `init` und `analyze` gemeinsam unter `9b3254085494b55a0f7c4c2b3d2d52cc712ce370` (offizielles, SHA-verifiziertes Ziel des annotierten Tags `v4.39.1`).
- Das bestehende explizite `scripts/sync-github-workflows.mjs` verwendet denselben Pin und dieselbe Versionskommentierung wie aktiver und kanonischer `mid-code-revision.yml`-Workflow; Core-Regressionsprüfungen überwachen die Synchronisierung, vollständigen SHA-Pins und das Ausbleiben unbeabsichtigter Installer- oder Privilegänderungen.
- Diese QA ist **keine Freigabe**, kein CI-/CodeQL-Alert-Nachweis für `main` und kein Update der X/Y/Z/W-Version. Selektiver Import erst nach vollständiger exact-HEAD-Regression, unabhängiger Review-Triage und über den etablierten versionierten MID-Source→Bot→ZIP→Installer→Worker/Pages→Stable-Pfad. Ohne verifizierten Release behalten produktive Stable-Pins ihren bisherigen Status.


## .656: geprüfte native Plist-Kompatibilität nach GHSA-rwwr-mcmf-whxp

Das am 21.12.2026 aktualisierte GitHub-Advisory markiert `plist <5.0.1`. Source50896160990/1 hielt deshalb in `audit:all` vor dem Produktionsbuild. Der direkte Wechsel auf5.2.2 wurde unter Node22.23.5 verworfen: `<data>` wird als Uint8Array zurückgegeben; native-run benötigt die bisherige Buffer-/Base64-Schnittstelle. Auch der aktuelle Expo-Fork ist wegen seiner abweichenden CommonJS-Exports kein direkter Ersatz.

Die einzige lokale Dependency ist deshalb das private, im normalen Git-Sourceinventar enthaltene Paket `tools/native-plist-compat` (`@mid/plist-compat`1.0.0). Es delegiert an den originalen, SHA512-gepinnten Registry-Parser `plist`6.0.0 unter dem eindeutigen Namen `plist-upstream`. Der offizielle `operations.createData`-Hook stellt Buffer direkt bei der Erzeugung wieder her; `bigint:false` erhält die bisherige Zahlenschnittstelle. Es gibt keinen eigenen Parser, keine Änderung installierter Fremddateien und keinen Install-Hook. Alle Parserprüfungen bleiben upstream erhalten. Der bereits qualifizierte XML-Unterbau0.9.12 bleibt unverändert erhalten; ein Zwischenstand mit dem vom Hersteller als kritisch veraltet markierten0.9.10 wurde verworfen.

Root-Dependency und Override verweisen auf denselben exakten Git-Sourcepfad. Die Policy verwirft weitere lokale Links, andere Pfade, ungepinnte Originalparser, Legacy-Plist-Knoten und abweichende XML-Stände. CommonJS-Auflösung aller drei tatsächlichen Consumer, verschachtelte Buffer/Base64-/Datentypen, beide originalen iOS-Plists, simple-plist-Dateiinteroperabilität und ungültige Eingaben werden im vorhandenen Dependency-Regressionstest geprüft. Native Geräte-/Xcode-Buildabnahme wird daraus nicht abgeleitet. Capacitor Core/iOS/CLI8.6.3 sowie alle Produktionsabhängigkeiten bleiben erhalten.

`npm audit --audit-level=high` bleibt unverändert verpflichtend; es gibt keine Advisory-Ausnahme, Unterdrückung, Schwellenänderung oder `audit fix --force`. Änderungen an Package/Lock/Policy/Tests erfordern neue exakte Owner-Pins und vollständige NativeDraft-/A-B-/Source-/Signer-/Consumer-/Produktionsgates. Historische Erfolge gelten weiter nur für ihre ursprünglichen Heads.

Originalquellen: https://github.com/advisories/GHSA-rwwr-mcmf-whxp ; https://github.com/TooTallNate/plist.js/blob/plist@6.0.0/CHANGELOG.md ; https://github.com/TooTallNate/plist.js/blob/plist@6.0.0/src/operations.ts .

## 2026.12.26: Node-24-Runtime für App-Release und allgemeine CI (Teilpaket #1065)

Aus #1475 (Head `ecaf2ad4b01a732d19543ab1b874494bde77ad86`, Ursprung #1460) werden auf Stable 2026.12.26.6 ausschließlich die 16 aktiven allgemeinen App-/Release-/CI-Workflow-Paare, die Installer-/Deploy-Spiegel und zugehörigen exakten Runtime-/Vertragsprüfungen übernommen. Die Workflow-Diffs ändern nur Node-Pins von 22.23.5 auf 24.24.0. Der bereits registrierte Installer-Blob `6f77e77abc21cdae52cba4e5836bb6e524c80a02` hat genau sechs geänderte Node-Pins; das signierte Browserabbild bleibt auf Node 22. Die bisherigen Source-/DWD-Originaldaten-, unabhängigen A/B-, Signer-, Consumer-, Worker-, Pages- und Stable-Gates sind unverändert verpflichtend; die neuen Hashes binden die geänderten exakten Workflows. NativeDraft-/A/B-/Source-/Produktionsbelege sind für den konkreten neuen Head neu zu erbringen, nicht aus alten Heads abzuleiten.

Die 12 dedizierten wissenschaftlichen Workflows (D2-Site-Union, ICON-Originals, Native-D2-Full-Domain, P0–P4, RUC-EPS-Advertised-Index, RUC-Fast-P2345, RUC-Healthgate, RUC-Joint-Site, RUC-P1P5, RUC-Prepared-Snapshot, RUC-Preprocess, RUC-Telemetrie) und ihre Spiegel bleiben auf ihrem bisherigen Pin. Die gesonderten Originaldatenbefunde der Joint-Site- und ICON-Piloten werden dadurch weder behoben noch umgangen; sie sind im eigenen Fachpaket zu klären. Der bereits deaktivierte Legacy-App-Publisher bleibt deaktiviert. Keine Änderung an MID-Data, Science-Pin, Wetterlogik oder Produktabhängigkeiten. #1065, #1460 und #1475 bleiben bis zum belegten vollständigen Transfer bzw. fachlichen Abschluss offen.

### 30.12.2026 UTC: P0 tar-Sicherheitskorrektur im bestehenden LC-Train #1582

- Original Source 52632743771/1, Job 162874930352, Schritt 7: vollständiger `audit:all` blockiert wegen HIGH-Befund bei tar <=8.1.5. Eng begrenztes Update des vorhandenen Capacitor-CLI-Overrides 8.0.2 auf 8.2.3; Capacitor 8.6.3, keine neue Override-Regel, keine zusätzliche Abhängigkeit, Node >=22, BlueOak-1.0.0. Original-Registry https://registry.npmjs.org/tar/8.2.3, Tarball https://registry.npmjs.org/tar/-/tar-8.2.3.tgz, SHA1 54d6fde0312d65bab87a56acc68620af89559e4d, SRI sha512-we+Kl9CewW7UKfWyucbG0RaTM19pAroyV7nb1+/nW39rv04rj3Re08IAdsSACxGDbQLWbwTDuToWT0nWVJHBeQ==; upstream https://github.com/isaacs/node-tar/releases/tag/v8.2.3, #1582/8209070848. Keine belegte MID-App-Ausnutzbarkeit behauptet.
- Lokaler RED der aktualisierten Versionssollwerte am Original-Manifest, danach statischer GREEN. Node 24.24.0 / npm 11.21.3: `npm install --package-lock-only --offline --ignore-scripts --no-audit --fund=false --legacy-peer-deps` auf exakten Original-Blobkopien mit Registry-Seed erfolgreich, normalisierte Ausgangsbasis 2086a7e058224a743203544dac4ce6c11690ba9f, normalisierter Kandidat 5b669eca492baca689cfee85388d4b50cd84fdf1 bei zweiter Auflösung byteidentisch. Einziger semantischer Unterschied der erzeugten Paketknoten ist tar; dessen version/resolved/integrity wurden in das ansonsten bytegleiche Originallock übernommen, damit keine sachfremden npm-Normalisierungen an Root-/devOptional-Metadaten entstehen. Kandidatenlock 0273b78a437cc0f34f43cbb0fa3632d32c98c937. Originalpaketinstallation wegen lokal fehlendem Registry-DNS hier nicht verifiziert; keine lokale Audit-/Tarball-/native Abnahme behauptet.
- Bestehende exakte Pinassertionen angepasst; tatsächliche acht CLI-Archive-/SPM-/Fehler-/API-Prüfungen bleiben unverändert verpflichtend, keine Gate-/Budgetlockerung. Native Draft-Preflight muss reproduzierbares npm ci mit SRI, audit:all, Policy, echten CLI-Tests, frischen Produktionsbuild und Budgets auf exaktem Kandidaten nachweisen. Nur der bestehende Ready-PR #1582 kann danach durch Fast-forward mit voller erneuter Source-/A/B-/Signer-/Consumer-/Originaldaten-/Deploy-/Stable-/Katalogkette weitergeführt werden; keine Queue-/Claim-/Ready-Wiederholung, kein neuer Publisher, kein Targetwechsel. Vor Promotion keine Freigabe und keine Live-/Geräteabnahme.
