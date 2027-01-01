import test from 'node:test';

// A post-install Finalizer stop has three different immutable source epochs.
const f28={"pr":1513,"version":"2026.12.28.2","baseVersion":"2026.12.28.1","main":"8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385","tree":"08b0c8d4985355befe5d7f8e0d7afbf3bc98f2bc","stable":"8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385","stableTree":"08b0c8d4985355befe5d7f8e0d7afbf3bc98f2bc","originalPr":1511,"originalHead":"79bb82bc40be064bd3905ac7803afa1732ac8f59","originalBase":"ee4f96f7bc670527192136fffd8174615533ed6d","originalMerge":"1312e2ab79352195700b28b01fcc636b00f60f2b","installerHead":"1312e2ab79352195700b28b01fcc636b00f60f2b","publisherHead":"ee4f96f7bc670527192136fffd8174615533ed6d","installer":52237425263,"publisher":52237216707,"source":52236120261,"branch":"codex/v2026.12.28.2-finalizer-readback-recovery","rootBranch":"chatgpt/v0.9.85.562-protected-recovery","previousRoot":"2c9a4b570be3a80d620abacce285381d47389f18","postInstalled":true};
const paths28=["scripts/lib/native-widget-swift-runtime.mjs","scripts/test-local-site-profile-apple-widgets-0870.mjs",".github/workflows/install-mid.yml","ci/github/staged/browser-isolated-install-mid.yml","ci/github/staged/native-install-mid.yml","ci/github/workflows/install-mid.yml","docs/evidence/MID_FINALIZER_READBACK_2026_12_28.md","scripts/test-stable-quality-status-retry-095573.mjs","tools/ci/installer-browser-isolation.test.mjs","tools/ci/installer-profile-preflight.test.mjs","tools/ci/mid-installer-dispatch.mjs","tools/cloudflare/worker_version_readiness.test.mjs","tools/ruc/install_fast_pages.py","tools/ruc/resolve_fast_pages_base.py","tools/ruc/test_resolve_fast_pages_base.py","workflow-patches/install-mid.yml","tools/ci/native-inventory-recovery.mjs","tools/ci/native-inventory-recovery.test.mjs","tools/ci/native-repair-admission.mjs","tools/ci/native-recovery-authority.mjs","tools/ci/native-recovery-authority.test.mjs","docs/releases/MID_RELEASE_TRAIN_PREPARATION.md","MID_RELEASE_TARGET.json","docs/releases/MID_RELEASE_NOTES_2026.12.28.2.json"];
const jobs28=[{"id":161538872293,"name":"Release-ZIP prüfen und immutable Snapshot vorbereiten","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"ZIP-Push ohne vollständigen Installer-Dispatch abweisen","status":"completed","conclusion":"skipped"},{"number":3,"name":"Ereignis-SHA gegen aktuelles main verifizieren","status":"completed","conclusion":"success"},{"number":4,"name":"Bot-Installer gegen eventgebundene ZIP-Commit-SHA prüfen","status":"completed","conclusion":"skipped"},{"number":5,"name":"Repository laden","status":"completed","conclusion":"success"},{"number":6,"name":"Verifizierte Git-Tree-Projektion materialisieren","status":"completed","conclusion":"success"},{"number":7,"name":"Release-ZIP sicher entpacken","status":"completed","conclusion":"skipped"},{"number":8,"name":"Alte MID-Version vollständig ersetzen","status":"completed","conclusion":"success"},{"number":9,"name":"SHA-gebundenen Snapshot packen","status":"completed","conclusion":"success"},{"number":10,"name":"Unveränderlichen Snapshot übertragen","status":"completed","conclusion":"success"},{"number":20,"name":"Post Repository laden","status":"completed","conclusion":"success"},{"number":21,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539045643,"name":"Release-Core, Build, Audit und iOS prüfen","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Pages-Ausgangsstand vor Installationscommit verifizieren","status":"completed","conclusion":"success"},{"number":7,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":8,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":9,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":10,"name":"Produktionsabhängigkeiten auf hohe Risiken prüfen","status":"completed","conclusion":"success"},{"number":11,"name":"Python für die RUC-Kernregressionen einrichten","status":"completed","conclusion":"success"},{"number":12,"name":"Vorhandene RUC-Testabhängigkeiten installieren","status":"completed","conclusion":"success"},{"number":13,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":14,"name":"Kanonische Installer-Eingaben vor dem Build erfassen","status":"completed","conclusion":"success"},{"number":15,"name":"Unveränderliche Eingabeaufzeichnung übertragen","status":"completed","conclusion":"success"},{"number":16,"name":"Produktionsbuild und Worker-Syntax verifizieren","status":"completed","conclusion":"success"},{"number":17,"name":"Echte Installer-Buildbytes versiegeln","status":"completed","conclusion":"success"},{"number":18,"name":"Unveränderlichen Buildbeleg übertragen","status":"completed","conclusion":"success"},{"number":19,"name":"Unveränderlichen Webpayload übertragen","status":"completed","conclusion":"success"},{"number":20,"name":"Geprüften Web-Build in die Capacitor-iOS-Hülle übernehmen","status":"completed","conclusion":"success"},{"number":21,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":22,"name":"SHA-gebundenen Snapshot packen","status":"completed","conclusion":"success"},{"number":23,"name":"Unveränderlichen Snapshot übertragen","status":"completed","conclusion":"success"},{"number":44,"name":"Post Python für die RUC-Kernregressionen einrichten","status":"completed","conclusion":"success"},{"number":45,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":46,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":47,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539551540,"name":"Installer-Build unabhängig prüfen und signieren","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Exakten geschützten Installer-Verifier laden","status":"completed","conclusion":"success"},{"number":3,"name":"Gepinntes Node für den isolierten Signierer bereitstellen","status":"completed","conclusion":"success"},{"number":4,"name":"Installer-Originaldaten unabhängig prüfen","status":"completed","conclusion":"success"},{"number":5,"name":"Nur verifizierten Installer-Build signieren","status":"completed","conclusion":"success"},{"number":6,"name":"Signierten Installer-Buildbeleg übertragen","status":"completed","conclusion":"success"},{"number":11,"name":"Post Gepinntes Node für den isolierten Signierer bereitstellen","status":"completed","conclusion":"success"},{"number":12,"name":"Post Exakten geschützten Installer-Verifier laden","status":"completed","conclusion":"success"},{"number":13,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539809526,"name":"Release-Core-Regression · core-2/4","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":9,"name":"Python für die RUC-Kernregressionen einrichten","status":"completed","conclusion":"success"},{"number":10,"name":"Vorhandene RUC-Testabhängigkeiten installieren","status":"completed","conclusion":"success"},{"number":11,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":12,"name":"Signierten Installer-Build vor Regressionen unabhängig prüfen","status":"completed","conclusion":"success"},{"number":13,"name":"Unveränderliche Consumerquittung übertragen","status":"completed","conclusion":"success"},{"number":14,"name":"Disjunkten Core-Regressionsanteil ohne Testsprung prüfen","status":"completed","conclusion":"success"},{"number":15,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":28,"name":"Post Python für die RUC-Kernregressionen einrichten","status":"completed","conclusion":"success"},{"number":29,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":30,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":31,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539809595,"name":"Release-Core-Regression · core-1/4","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":9,"name":"Python für die RUC-Kernregressionen einrichten","status":"completed","conclusion":"success"},{"number":10,"name":"Vorhandene RUC-Testabhängigkeiten installieren","status":"completed","conclusion":"success"},{"number":11,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":12,"name":"Signierten Installer-Build vor Regressionen unabhängig prüfen","status":"completed","conclusion":"success"},{"number":13,"name":"Unveränderliche Consumerquittung übertragen","status":"completed","conclusion":"success"},{"number":14,"name":"Disjunkten Core-Regressionsanteil ohne Testsprung prüfen","status":"completed","conclusion":"success"},{"number":15,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":28,"name":"Post Python für die RUC-Kernregressionen einrichten","status":"completed","conclusion":"success"},{"number":29,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":30,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":31,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539809636,"name":"Release-Heavy · heavy-unified-map · 2/3","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":9,"name":"Verpflichtende Browserlaufzeiten separat vorbereiten","status":"completed","conclusion":"skipped"},{"number":10,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":11,"name":"Signierten Installer-Build vor Regressionen unabhängig prüfen","status":"completed","conclusion":"success"},{"number":12,"name":"Unveränderliche Consumerquittung übertragen","status":"completed","conclusion":"success"},{"number":13,"name":"Vollständigen Heavy-Anteil des gleichen Releases prüfen","status":"completed","conclusion":"success"},{"number":14,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":27,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":28,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":29,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539809648,"name":"Release-Heavy · heavy-native-map ·","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":9,"name":"Verpflichtende Browserlaufzeiten separat vorbereiten","status":"completed","conclusion":"skipped"},{"number":10,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":11,"name":"Signierten Installer-Build vor Regressionen unabhängig prüfen","status":"completed","conclusion":"success"},{"number":12,"name":"Unveränderliche Consumerquittung übertragen","status":"completed","conclusion":"success"},{"number":13,"name":"Vollständigen Heavy-Anteil des gleichen Releases prüfen","status":"completed","conclusion":"success"},{"number":14,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":27,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":28,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":29,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539809651,"name":"Release-Core-Regression · core-4/4","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":9,"name":"Python für die RUC-Kernregressionen einrichten","status":"completed","conclusion":"success"},{"number":10,"name":"Vorhandene RUC-Testabhängigkeiten installieren","status":"completed","conclusion":"success"},{"number":11,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":12,"name":"Signierten Installer-Build vor Regressionen unabhängig prüfen","status":"completed","conclusion":"success"},{"number":13,"name":"Unveränderliche Consumerquittung übertragen","status":"completed","conclusion":"success"},{"number":14,"name":"Disjunkten Core-Regressionsanteil ohne Testsprung prüfen","status":"completed","conclusion":"success"},{"number":15,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":28,"name":"Post Python für die RUC-Kernregressionen einrichten","status":"completed","conclusion":"success"},{"number":29,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":30,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":31,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539809664,"name":"Release-Heavy · heavy-unified-map · 3/3","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":9,"name":"Verpflichtende Browserlaufzeiten separat vorbereiten","status":"completed","conclusion":"skipped"},{"number":10,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":11,"name":"Signierten Installer-Build vor Regressionen unabhängig prüfen","status":"completed","conclusion":"success"},{"number":12,"name":"Unveränderliche Consumerquittung übertragen","status":"completed","conclusion":"success"},{"number":13,"name":"Vollständigen Heavy-Anteil des gleichen Releases prüfen","status":"completed","conclusion":"success"},{"number":14,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":27,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":28,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":29,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539809716,"name":"Release-Heavy · heavy-unified-map · 1/3","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":9,"name":"Verpflichtende Browserlaufzeiten separat vorbereiten","status":"completed","conclusion":"skipped"},{"number":10,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":11,"name":"Signierten Installer-Build vor Regressionen unabhängig prüfen","status":"completed","conclusion":"success"},{"number":12,"name":"Unveränderliche Consumerquittung übertragen","status":"completed","conclusion":"success"},{"number":13,"name":"Vollständigen Heavy-Anteil des gleichen Releases prüfen","status":"completed","conclusion":"success"},{"number":14,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":27,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":28,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":29,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539809718,"name":"Release-Heavy · heavy-mountain-visual ·","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":9,"name":"Verpflichtende Browserlaufzeiten separat vorbereiten","status":"completed","conclusion":"skipped"},{"number":10,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":11,"name":"Signierten Installer-Build vor Regressionen unabhängig prüfen","status":"completed","conclusion":"success"},{"number":12,"name":"Unveränderliche Consumerquittung übertragen","status":"completed","conclusion":"success"},{"number":13,"name":"Vollständigen Heavy-Anteil des gleichen Releases prüfen","status":"completed","conclusion":"success"},{"number":14,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":27,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":28,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":29,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539809721,"name":"Release-Heavy · heavy-browser-state ·","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":9,"name":"Verpflichtende Browserlaufzeiten separat vorbereiten","status":"completed","conclusion":"success"},{"number":10,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":11,"name":"Signierten Installer-Build vor Regressionen unabhängig prüfen","status":"completed","conclusion":"success"},{"number":12,"name":"Unveränderliche Consumerquittung übertragen","status":"completed","conclusion":"success"},{"number":13,"name":"Vollständigen Heavy-Anteil des gleichen Releases prüfen","status":"completed","conclusion":"success"},{"number":14,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":27,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":28,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":29,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161539809766,"name":"Release-Core-Regression · core-3/4","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Lockfile und npm-Registry prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Abhängigkeiten reproduzierbar installieren","status":"completed","conclusion":"success"},{"number":9,"name":"Python für die RUC-Kernregressionen einrichten","status":"completed","conclusion":"success"},{"number":10,"name":"Vorhandene RUC-Testabhängigkeiten installieren","status":"completed","conclusion":"success"},{"number":11,"name":"Gemeinsame MID-Build-Eingaben laden","status":"completed","conclusion":"success"},{"number":12,"name":"Signierten Installer-Build vor Regressionen unabhängig prüfen","status":"completed","conclusion":"success"},{"number":13,"name":"Unveränderliche Consumerquittung übertragen","status":"completed","conclusion":"success"},{"number":14,"name":"Disjunkten Core-Regressionsanteil ohne Testsprung prüfen","status":"completed","conclusion":"success"},{"number":15,"name":"Laufzeitbericht ohne Freigabewirkung speichern","status":"completed","conclusion":"success"},{"number":28,"name":"Post Python für die RUC-Kernregressionen einrichten","status":"completed","conclusion":"success"},{"number":29,"name":"Post Node.js 22 mit npm-Cache einrichten","status":"completed","conclusion":"success"},{"number":30,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":31,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161543418598,"name":"Vollständig geprüften Release sammeln und committen","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderliche Produzenten-Artefakt-ID prüfen","status":"completed","conclusion":"success"},{"number":4,"name":"Snapshot dieses Laufs laden","status":"completed","conclusion":"success"},{"number":5,"name":"Event, Manifest, Archiv und alle Dateien verifizieren","status":"completed","conclusion":"success"},{"number":6,"name":"Node.js 22 einrichten","status":"completed","conclusion":"success"},{"number":7,"name":"Release- und Worker-Änderungsmetadaten ermitteln","status":"completed","conclusion":"success"},{"number":8,"name":"Fachliche Worker-Änderung gegen letzte stabile Basis ermitteln","status":"completed","conclusion":"success"},{"number":9,"name":"MID Release Bot Token für main erzeugen","status":"completed","conclusion":"success"},{"number":10,"name":"Geprüfte native Releaseidentität im Installationsstand sichern","status":"completed","conclusion":"success"},{"number":11,"name":"Neue MID-Version committen","status":"completed","conclusion":"success"},{"number":20,"name":"Post MID Release Bot Token für main erzeugen","status":"completed","conclusion":"success"},{"number":21,"name":"Post Node.js 22 einrichten","status":"completed","conclusion":"success"},{"number":22,"name":"Post Eventgebundenen Quellstand laden","status":"completed","conclusion":"success"},{"number":23,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161543659239,"name":"Geprüften MID-Worker sicher automatisch veröffentlichen","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Worker-Deploybedarf anzeigen","status":"completed","conclusion":"success"},{"number":3,"name":"Unveränderten Worker ohne Cloudflare-Zugriff bestätigen","status":"completed","conclusion":"skipped"},{"number":4,"name":"Einmalige Auto-Deploy-Konfiguration prüfen","status":"completed","conclusion":"success"},{"number":5,"name":"Geprüften Release-Commit laden","status":"completed","conclusion":"success"},{"number":6,"name":"Remote-Konfiguration und vorherige aktive Version fail-closed spiegeln","status":"completed","conclusion":"success"},{"number":7,"name":"Gespiegelte Worker-Konfiguration ohne Geheimnisse prüfen","status":"completed","conclusion":"success"},{"number":8,"name":"Unverändertes main vor Worker-Upload verifizieren","status":"completed","conclusion":"success"},{"number":9,"name":"Neue Worker-Version nur hochladen, noch nicht live schalten","status":"completed","conclusion":"success"},{"number":10,"name":"Hochgeladene Worker-Version sicher bestimmen","status":"completed","conclusion":"success"},{"number":11,"name":"Exakte hochgeladene Worker-Version vor erstem Deployment lesend bestätigen","status":"completed","conclusion":"success"},{"number":12,"name":"Neue Version mit 0 Prozent neben dem bisherigen Worker bereitstellen","status":"completed","conclusion":"success"},{"number":13,"name":"Neue 0-Prozent-Version über Cloudflare-Versionsoverride testen","status":"completed","conclusion":"success"},{"number":14,"name":"Unverändertes main unmittelbar vor Worker-Live-Promotion prüfen","status":"completed","conclusion":"success"},{"number":15,"name":"Geprüfte Worker-Version auf 100 Prozent promoten","status":"completed","conclusion":"success"},{"number":16,"name":"Produktiven Worker nach Promotion erneut prüfen","status":"completed","conclusion":"success"},{"number":17,"name":"Bestehenden www-CNAME für Same-Origin sicher über Cloudflare proxien","status":"completed","conclusion":"success"},{"number":18,"name":"Same-Origin-Route für produktives Web fail-closed verifizieren","status":"completed","conclusion":"success"},{"number":19,"name":"Same-Origin-Datendienst vor Pages und Stable prüfen","status":"completed","conclusion":"success"},{"number":20,"name":"Neue unabhängige Datenroutes vor Worker-Rollback zurücknehmen","status":"completed","conclusion":"skipped"},{"number":21,"name":"Bei fehlgeschlagenem Smoke automatisch auf vorherige Version zurückschalten","status":"completed","conclusion":"skipped"},{"number":42,"name":"Post Geprüften Release-Commit laden","status":"completed","conclusion":"success"},{"number":43,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161543980728,"name":"Pages-Retry abkühlen · 1","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Backoff vor zweitem Pages-Versuch","status":"completed","conclusion":"success"},{"number":3,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161543982464,"name":"GitHub-Pages-Artefakt parallel vorbereiten","conclusion":"skipped","steps":[]},{"id":161543982927,"name":"MID auf GitHub Pages veröffentlichen · Versuch 1","conclusion":"skipped","steps":[]},{"id":161544013214,"name":"MID auf GitHub Pages veröffentlichen · Versuch 2","conclusion":"success","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"Vorhandenes Pages-Artefakt übernehmen oder Neuaufbau planen","status":"completed","conclusion":"success"},{"number":3,"name":"Geprüften Release-Baum nur bei fehlendem Artefakt neu laden","status":"completed","conclusion":"success"},{"number":4,"name":"RUC-Snapshot nur bei fehlendem Artefakt erneut herstellen","status":"completed","conclusion":"success"},{"number":5,"name":"Frischen Fast-Snapshot aus dem aktiven Pages-Artefakt erhalten","status":"completed","conclusion":"success"},{"number":6,"name":"Pages-Artefakt nur bei Bedarf hochladen · Versuch 2","status":"completed","conclusion":"success"},{"number":7,"name":"Pages-Artefaktstatus festhalten · Versuch 2","status":"completed","conclusion":"success"},{"number":8,"name":"RUC-Snapshot unmittelbar vor Deployment erneut prüfen","status":"completed","conclusion":"success"},{"number":9,"name":"Aktiven Fast-Stand unmittelbar vor Installer-Deploy bestätigen","status":"completed","conclusion":"success"},{"number":10,"name":"Unverändertes main unmittelbar vor Pages-Versuch 2 prüfen","status":"completed","conclusion":"success"},{"number":11,"name":"GitHub-Pages-Deployment · Versuch 2","status":"completed","conclusion":"success"},{"number":12,"name":"Erfolgreichen Pages-Versuch markieren","status":"completed","conclusion":"success"},{"number":13,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161544222258,"name":"Erfolgreichen Pages-/Worker-Release finalisieren","conclusion":"failure","steps":[{"number":1,"name":"Set up job","status":"completed","conclusion":"success"},{"number":2,"name":"MID Release Bot Token für Stable-Promotion erzeugen","status":"completed","conclusion":"success"},{"number":3,"name":"Release-SHA und Fast-Forward-Voraussetzung per GitHub-API verifizieren","status":"completed","conclusion":"success"},{"number":4,"name":"Release-Kandidatenstatus vor Stable-Promotion setzen","status":"completed","conclusion":"success"},{"number":5,"name":"Geprüften Release ausschließlich per API-Fast-Forward nach mid-stable promoten","status":"completed","conclusion":"success"},{"number":6,"name":"Finalen Stable-SHA verifizieren und Qualitätsstatus setzen","status":"completed","conclusion":"failure"},{"number":12,"name":"Post MID Release Bot Token für Stable-Promotion erzeugen","status":"completed","conclusion":"success"},{"number":13,"name":"Complete job","status":"completed","conclusion":"success"}]},{"id":161544223504,"name":"Pages-Retry abkühlen · 2","conclusion":"skipped","steps":[]},{"id":161544224310,"name":"MID auf GitHub Pages veröffentlichen · Versuch 3","conclusion":"skipped","steps":[]},{"id":161544319365,"name":"SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren","conclusion":"skipped","steps":[]}];
const claims28=[["refs/tags/mid-cd-claims/v2026.12.27.8/f9f2ac8ad1a5af60e3106cb67323923242559e9f731634d9bf55af1ec54fd39c","5e2370730fb2e69faab3d01583fb35c963800a95","ee4f96f7bc670527192136fffd8174615533ed6d","b93c8bede603dd7b1dbe83524f34c90db3503efe"],["refs/tags/mid-cd-claims/installer-dispatch/48e080fe13981264d42f5b1e4bab0787ed574973c2fbfa0b542e3b524cfd4fcb","4e560b71809b8811c60b1414d1f1903076f22dee","1312e2ab79352195700b28b01fcc636b00f60f2b","bbd3f0263c3a4345b4993df82879464c15e5a75a"]];
function fixture28(){
 const f=fixture(f28,paths28,[],claims28);
 const key='contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha;
 f.setPin=p=>f.data[key]=content({finalizerReadback:p},'tools/recovery/worker-candidate-pins.json');f.setPin(f.pin);
 f.data['git/commits/'+f28.main].parents=[{sha:f28.originalMerge}];
 f.data['git/commits/'+f28.originalMerge]={sha:f28.originalMerge,parents:[{sha:f28.originalBase}],tree:{sha:'6e5ab6fd767bbc32b9352cc55450b28bc08db7e4'}};
 f.data['pulls/'+f28.originalPr].merge_commit_sha=f28.originalMerge;f.data['pulls/'+f28.originalPr].base.sha=f28.originalBase;
 f.data['actions/runs/'+f28.installer].head_sha=f28.installerHead;
 f.data['actions/runs/'+f28.publisher].head_sha=f28.publisherHead;
 const rows=jobs28.map(j=>({...structuredClone(j),run_id:f28.installer,run_attempt:1,head_sha:f28.installerHead,status:'completed'}));
 f.data['actions/runs/'+f28.installer+'/attempts/1/jobs?per_page=100']={total_count:rows.length,jobs:rows};
 return {...f,rows,finalizer:rows.find(j=>j.id===161544222258)};
}
test('post-installed finalizer case binds installed, merge and original publisher separately; no authority',async()=>{
 const f=fixture28(),r=await qualifyInventoryRecovery(f.options);assert.equal(r.main,f28.main);assert.equal(r.stable,f28.main);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(r.qualificationOnly,true);
});
for(const [name,mutate] of [
 ['old root',f=>f.data['branches/'+f28.rootBranch].commit.sha=f28.previousRoot],['missing owner pin',f=>f.setPin(undefined)],
 ['Main drift',f=>f.data['branches/main'].commit.sha=head],['Stable drift',f=>f.data['branches/mid-stable'].commit.sha=head],
 ['wrong installed parent',f=>f.data['git/commits/'+f28.main].parents[0].sha=head],['wrong original merge parent',f=>f.data['git/commits/'+f28.originalMerge].parents[0].sha=head],
 ['wrong original merge',f=>f.data['pulls/'+f28.originalPr].merge_commit_sha=f28.main],
 ['installed SHA used as installer head',f=>f.data['actions/runs/'+f28.installer].head_sha=f28.main],
 ['current Stable used as publisher head',f=>f.data['actions/runs/'+f28.publisher].head_sha=f28.main],
 ['retried installer',f=>f.data['actions/runs/'+f28.installer].run_attempt=2],['successful installer',f=>f.data['actions/runs/'+f28.installer].conclusion='success'],
 ['missing original job',f=>f.rows.pop()],['duplicate original job',f=>f.rows[1]=f.rows[0]],
 ['skipped original consumer',f=>f.rows.find(j=>j.name==='Release-Core-Regression · core-2/4').conclusion='skipped'],
 ['failed original signer',f=>f.rows.find(j=>j.name==='Installer-Build unabhängig prüfen und signieren').conclusion='failure'],
 ['promotion did not pass',f=>f.finalizer.steps.find(s=>s.number===5).conclusion='skipped'],
 ['different Finalizer failure',f=>f.finalizer.steps.find(s=>s.number===6).name='other'],
 ['successful Finalizer',f=>f.finalizer.conclusion='success'],['published catalogue',f=>f.rows.find(j=>j.id===161544319365).conclusion='success'],
 ['unsigned original claim',f=>f.data['commits/'+claims28[0][1]].commit.verification.verified=false],
 ['foreign dispatch claim',f=>f.data['git/ref/'+claims28[1][0].slice(5)].object.sha=head],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['wrong owner head',f=>{f.pin.headSha=tree;f.setPin(f.pin);}]
])test('post-installed finalizer rejects '+name,async()=>{const f=fixture28();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {qualifyNativeRepair} from './native-repair-admission.mjs';
import {createHash} from 'node:crypto';
import {inventoryIncident as i,inventoryRecoveryPaths as paths,inventoryOriginalJobs,readInventoryRecoveryPin,qualifyInventoryRecovery} from './native-inventory-recovery.mjs';
const repo={id:1305110795,full_name:'MeteoMartini/MID'},head='a'.repeat(40),tree='b'.repeat(40),synthetic='c'.repeat(40),rootSha='d'.repeat(40),blob='e'.repeat(40);
const legacyIncident=i,legacyPaths=paths,legacyJobs=inventoryOriginalJobs;
const pages1517Original=JSON.parse(readFileSync(new URL('./fixtures/mid-pages-1513-prebuild-original.json',import.meta.url),'utf8'));
const pages1523Original=JSON.parse(readFileSync(new URL('./fixtures/mid-pages-1517-prebuild-original.json',import.meta.url),'utf8'));
const pages1526Original=JSON.parse(readFileSync(new URL('./fixtures/mid-pages-1523-prebuild-original.json',import.meta.url),'utf8'));
function prebuildFixture(original,pinKey){
 const {incident,paths,claims,attempts}=original;
 const f=fixture(incident,paths,attempts[2].jobs,claims);
 f.data['actions/runs/'+incident.installer]=structuredClone(original.run);
 f.data['actions/runs/'+incident.publisher]={id:incident.publisher,path:incident.publisherPath,head_sha:incident.publisherHead,event:incident.publisherEvent,conclusion:'success',status:'completed',run_attempt:1,repository:repo,head_repository:repo};
 for(const [n,inventory] of attempts.entries())f.data['actions/runs/'+incident.installer+'/attempts/'+(n+1)+'/jobs?per_page=100']=structuredClone(inventory);
 if(incident.originalBase){
  f.data['git/commits/'+incident.main].parents=[{sha:incident.originalBase}];
  f.data['git/commits/'+incident.originalBase]={sha:incident.originalBase,tree:{sha:incident.originalBaseTree},parents:[{sha:incident.stable}]};
  f.data['pulls/'+incident.originalPr].base.sha=incident.originalBase;
 }
 for(const [sha,tree,parent] of incident.originalLineage??[])f.data['git/commits/'+sha]={sha,tree:{sha:tree},parents:[{sha:parent}]};
 f.setPin=p=>f.data['contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha]=content({[pinKey]:p},'tools/recovery/worker-candidate-pins.json');f.setPin(f.pin);
 return f;
}
function fixture1517(){return prebuildFixture(pages1517Original,'pagesFinalizerBaseline')}
function fixture1523(){return prebuildFixture(pages1523Original,'pagesLogCapture')}
function fixture1526(){return prebuildFixture(pages1526Original,'pagesWebProof')}
test('1517 exact native git-tree prebuild incident observes all three original failed attempts without release authority',async()=>{
 const r=await qualifyInventoryRecovery(fixture1517().options);
 assert.equal(r.main,pages1517Original.incident.main);assert.equal(r.stable,pages1517Original.incident.stable);
 assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
test('1517 enters through the existing native repair dispatch only',async()=>{
 const r=await qualifyNativeRepair(fixture1517().options);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);
});
for(const [label,make,original] of [['1517',fixture1517,pages1517Original],['1523',fixture1523,pages1523Original]])for(const attempt of [1,2,3])for(const field of ['missing','id','run_attempt','head_sha','conclusion','failure-phase','extra-failure','deployed','drift'])test(label+' denies attempt '+attempt+' '+field,async()=>{
 const f=make(),key='actions/runs/'+original.incident.installer+'/attempts/'+attempt+'/jobs?per_page=100',inventory=f.data[key],failed=inventory.jobs.find(j=>j.conclusion==='failure');
 if(field==='missing'){inventory.jobs.pop();inventory.total_count--;}
 if(field==='id')inventory.jobs[0].id++;
 if(field==='run_attempt')inventory.jobs[0].run_attempt++;
 if(field==='head_sha')inventory.jobs[0].head_sha=head;
 if(field==='conclusion')failed.conclusion='success';
 if(field==='failure-phase')failed.steps.find(s=>s.conclusion==='failure').name='different';
 if(field==='extra-failure')failed.steps[0].conclusion='failure';
 if(field==='deployed')inventory.jobs.find(j=>j.name==='Geprüften MID-Worker sicher automatisch veröffentlichen').conclusion='success';
 if(field==='drift'){const get=f.options.get;let reads=0;f.options.get=async p=>{const value=await get(p);if(p===key&&++reads===2)value.jobs[0].id++;return value;};}
 await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);
});
function content(value,path){const b=Buffer.from(JSON.stringify(value));return{type:'file',path,size:b.length,encoding:'base64',sha:createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),content:b.toString('base64')};}
function fixture(i=legacyIncident,paths=legacyPaths,inventoryOriginalJobs=legacyJobs,profileClaims){
 const pin={schema:'mid.worker-recovery-candidate.v1',pr:i.pr,baseSha:i.main,stableSha:i.stable,headSha:head,treeSha:tree,files:paths.map(path=>({path,sha:blob}))};
 const jobs=inventoryOriginalJobs.map(j=>({...j,status:'completed',run_id:i.installer,run_attempt:1,head_sha:i.main,steps:j.conclusion==='failure'?[{number:12,name:'Signierten Installer-Build vor Regressionen unabhängig prüfen',status:'completed',conclusion:'failure'},{number:13,name:'Regressionen ausführen',status:'completed',conclusion:'skipped'}]:[]}));
 const downstream=['Vollständig geprüften Release sammeln und committen','Geprüften MID-Worker sicher automatisch veröffentlichen','GitHub-Pages-Artefakt parallel vorbereiten','MID auf GitHub Pages veröffentlichen · Versuch 1','Pages-Retry abkühlen · 1','MID auf GitHub Pages veröffentlichen · Versuch 2','Pages-Retry abkühlen · 2','MID auf GitHub Pages veröffentlichen · Versuch 3','Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren'];
 jobs.push(...downstream.map((name,n)=>({id:9000+n,name,status:'completed',conclusion:'skipped',steps:[],run_id:i.installer,run_attempt:1,head_sha:i.main})));
 const run=(id,path,sha,event,conclusion)=>({id,path,head_sha:sha,event,conclusion,status:'completed',run_attempt:1,repository:repo,head_repository:repo});
 const data={
 'branches/main':{name:'main',protected:true,commit:{sha:i.main}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:i.stable}},
 ['pulls/'+i.pr]:{number:i.pr,state:'open',merged:false,draft:true,head:{sha:head,ref:i.branch,repo},base:{sha:i.main,ref:'main',repo},merge_commit_sha:synthetic,commits:1,changed_files:paths.length},
 ['git/commits/'+head]:{sha:head,tree:{sha:tree},parents:[{sha:i.main}]},['git/commits/'+synthetic]:{sha:synthetic,tree:{sha:tree},parents:[{sha:i.main},{sha:head}]},['git/commits/'+i.main]:{sha:i.main,tree:{sha:i.tree},parents:[{sha:i.stable}]},
 ['pulls/'+i.originalPr]:{number:i.originalPr,merged:true,merge_commit_sha:i.main,head:{sha:i.originalHead,repo},base:{sha:i.stable,repo},merged_by:{id:333327823}},
 ['pulls/'+i.pr+'/files?per_page=100']:pin.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'})),
 ['compare/'+i.main+'...'+head+'?per_page=100&page=1']:{status:'ahead',base_commit:{sha:i.main},merge_base_commit:{sha:i.main},behind_by:0,ahead_by:1,total_commits:1,commits:[{sha:head,parents:[{sha:i.main}]}],files:pin.files.map(f=>({filename:f.path}))},
 ['actions/runs/'+i.installer]:run(i.installer,'.github/workflows/install-mid.yml',i.main,'workflow_dispatch','failure'),
 ['actions/runs/'+i.installer+'/attempts/1/jobs?per_page=100']:{total_count:23,jobs},
 ['actions/runs/'+i.publisher]:run(i.publisher,'.github/workflows/agent-source-release.yml',i.stable,'workflow_run','success'),
 ['actions/runs/'+i.source]:run(i.source,'.github/workflows/chatgpt-pr-gate.yml',i.originalHead,'pull_request','success'),
 ['branches/'+i.rootBranch]:{name:i.rootBranch,protected:true,commit:{sha:rootSha}},
 'rulesets/28641040':{id:28641040,name:'MID Protected Recovery Root',target:'branch',source:repo.full_name,source_type:'Repository',enforcement:'active',conditions:{ref_name:{exclude:[],include:['refs/heads/'+i.rootBranch]}},rules:[{type:'update'},{type:'deletion'},{type:'non_fast_forward'}],bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}]},
 ['contents/MID_RELEASE_TARGET.json?ref='+head]:content({fromVersion:i.baseVersion,toVersion:i.version,requireSourceOfTruth:true},'MID_RELEASE_TARGET.json')
 };
 const key='contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha;
 const setPin=p=>data[key]=content({[i.version==='2026.12.26.2'?'claimName2':i.version==='0.9.85.694'?'pagesBaseline694':i.version==='0.9.85.666'?'cssCheckpoint666':i.version==='0.9.85.663'?'runStatus663':i.version==='0.9.85.662'?'dispatchHold662':i.pr===1308?'mapBudget656':i.pr===1286?'inventory649':i.pr===1258?'inventory634':'inventory623']:p},'tools/recovery/worker-candidate-pins.json');setPin(pin);
 const claims=profileClaims??[["refs/tags/mid-cd-claims/v0.9.85.622/e704d173af633ce0464935a3e9f0d7a3b6dac53ac3e6a28a016b338161a938b0","e0d21587403f10ed9f67d288a398708a15cd129f","4da0832f6d341a9bf1cdba8609dcf317a4027bcc","1ebd8290ff6b18d8e7dcd8872662ec2ca0b98272"],["refs/tags/mid-cd-claims/installer-dispatch/dae25b1ca023be3ca849c00739aa64b8e521fce9e2af59f48f43702c0edbe221","649bab3e1b3f4a740f8dd2776907d9c5b123c2de","8d6421155ac2abccd4d91b953c5f69eede736a46","53dda63950427c8ac2648e1ffe8dd9519be8c0e9"]];
 for(const [ref,commit,parent,b]of claims){data['git/ref/'+ref.slice(5)]={ref,object:{type:'commit',sha:commit}};data['commits/'+commit]={sha:commit,parents:[{sha:parent}],author:{id:333327823,type:'Bot',login:'mid-release-bot-meteomartini[bot]'},commit:{verification:{verified:true,reason:'valid'}},files:[{filename:'.mid/cd-claim.json',sha:b}]};}
 let count=0;const get=async p=>{count++;assert.ok(Object.hasOwn(data,p),'Unexpected GET '+p);return structuredClone(data[p]);};
 return {data,jobs,pin,setPin,claims,options:{get,head,synthetic,prNumber:i.pr,event:'pull_request'},count:()=>count};
}
test('exact .623 predeploy inventory incident requires independent owner pins and two complete original observations',async()=>{
 const f=fixture(),r=await qualifyInventoryRecovery(f.options);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);
});
for(const [name,mutate]of [
 ['main drift',f=>f.data['branches/main'].commit.sha=head],['unprotected stable',f=>f.data['branches/mid-stable'].protected=false],
 ['foreign candidate',f=>f.data['pulls/'+i.pr].head.repo={id:7,full_name:'foreign/MID'}],['wrong branch',f=>f.data['pulls/'+i.pr].head.ref='chatgpt/unrelated'],
 ['changed synthetic tree',f=>f.data['git/commits/'+synthetic].tree.sha=head],['wrong original merge parent',f=>f.data['git/commits/'+i.main].parents[0].sha=head],
 ['old root',f=>f.data['branches/'+i.rootBranch].commit.sha=i.previousRoot],['disabled root',f=>f.data['rulesets/28641040'].enforcement='disabled'],['App root bypass',f=>f.data['rulesets/28641040'].bypass_actors.push({actor_id:5059236,actor_type:'Integration',bypass_mode:'always'})],
 ['missing file',f=>f.data['pulls/'+i.pr+'/files?per_page=100'].pop()],['different pinned blob',f=>f.data['pulls/'+i.pr+'/files?per_page=100'][0].sha=head],
 ['wrong owner head',f=>{f.pin.headSha=tree;f.setPin(f.pin);}],['extra owner path',f=>{f.pin.files.push({path:'unrelated',sha:blob});f.setPin(f.pin);}],
 ['renamed source',f=>f.data['pulls/'+i.pr+'/files?per_page=100'][0].previous_filename='other'],
 ['retried original installer',f=>f.data['actions/runs/'+i.installer].run_attempt=2],['successful original installer',f=>f.data['actions/runs/'+i.installer].conclusion='success'],
 ['incomplete original jobs',f=>f.data['actions/runs/'+i.installer+'/attempts/1/jobs?per_page=100'].total_count=24],
 ['different failed consumer',f=>f.jobs.find(j=>j.id===154440755495).name='other'],['failed signer',f=>f.jobs.find(j=>j.id===154440491185).conclusion='failure'],
 ['other regression failed',f=>f.jobs.find(j=>j.id===154440755668).conclusion='failure'],['different failure phase',f=>f.jobs.find(j=>j.id===154440755495).steps[0].name='Regressionen ausführen'],
 ['tests started after failure',f=>f.jobs.find(j=>j.id===154440755495).steps[1].conclusion='success'],['deployment started',f=>f.jobs.at(-1).conclusion='success'],
 ['deployment partial steps',f=>f.jobs.at(-1).steps.push({name:'attempt',conclusion:'skipped'})],
 ['malformed target',f=>f.data['contents/MID_RELEASE_TARGET.json?ref='+head]=content({schema:1,fromVersion:i.baseVersion,toVersion:i.version,requireSourceOfTruth:true},'MID_RELEASE_TARGET.json')],
 ['old Source failure',f=>f.data['actions/runs/'+i.source].conclusion='failure'],['changed source claim',f=>f.data['git/ref/'+f.claims[0][0].slice(5)].object.sha=head],
 ['unsigned dispatch claim',f=>f.data['commits/'+f.claims[1][1]].commit.verification.verified=false]
])test('inventory recovery denies '+name,async()=>{const f=fixture();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('second observation catches mutable ref drift; foreign invocation has zero GETs',async()=>{
 const f=fixture(),get=f.options.get;let reads=0;f.options.get=p=>{if(p==='branches/main'&&++reads===2)f.data[p].commit.sha=head;return get(p);};await assert.rejects(qualifyInventoryRecovery(f.options),/DRIFT|REFS/);
 for(const patch of [{prNumber:1232},{event:'workflow_dispatch'},{head:'bad'}]){const x=fixture();await assert.rejects(qualifyInventoryRecovery({...x.options,...patch}));assert.equal(x.count(),0);}
});

test('read-only GitHub ruleset response may omit write-protected bypass actors, while visible contradictory actors still fail',async()=>{
 const f=fixture();delete f.data['rulesets/28641040'].bypass_actors;
 const observed=await qualifyInventoryRecovery(f.options);assert.equal(observed.qualificationOnly,true);assert.equal(observed.releaseAuthorized,false);assert.equal(observed.writeAuthorized,false);
 for(const actors of [null,[],[{actor_id:5059236,actor_type:'Integration',bypass_mode:'always'}]]){
  const bad=fixture();bad.data['rulesets/28641040'].bypass_actors=actors;await assert.rejects(qualifyInventoryRecovery(bad.options),/ROOT_POLICY/);
 }
});

import {inventory634Incident as i634,inventory634Paths as paths634,inventory634OriginalJobs as jobs634,inventory634Claims as claims634} from './native-inventory-recovery.mjs';
function fixture634(){const f=fixture(i634,paths634,jobs634,claims634);const j=f.jobs.find(j=>j.conclusion==='failure');j.steps=[{number:12,name:'Signierten Installer-Build vor Regressionen unabhängig prüfen',status:'completed',conclusion:'failure'},{number:13,name:'Unveränderliche Consumerquittung übertragen',status:'completed',conclusion:'skipped'},{number:14,name:'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen',status:'completed',conclusion:'skipped'}];return f;}
test('exact .634 qualification double-reads the new incident without granting writes or release',async()=>{const f=fixture634(),r=await qualifyInventoryRecovery(f.options);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);});
for(const [name,mutate] of [
 ['main drift',f=>f.data['branches/main'].commit.sha=head],
 ['old .623 root',f=>f.data['branches/'+i634.rootBranch].commit.sha=i634.previousRoot],
 ['missing owner pin',f=>f.setPin(undefined)],
 ['old pin namespace',f=>{f.data['contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha]=content({inventory623:f.pin},'tools/recovery/worker-candidate-pins.json');}],
 ['wrong head pin',f=>{f.pin.headSha=tree;f.setPin(f.pin);}],
 ['extra file pin',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['incomplete original jobs',f=>f.jobs.pop()],
 ['original attempt replay',f=>f.data['actions/runs/'+i634.installer].run_attempt=2],
 ['failed signer',f=>f.jobs.find(j=>j.id===155303685784).conclusion='failure'],
 ['different consumer',f=>f.jobs.find(j=>j.id===155303946691).name='Release-Core-Regression · core-1/4'],
 ['regression started',f=>f.jobs.find(j=>j.id===155303946691).steps[2].conclusion='success'],
 ['receipt started',f=>f.jobs.find(j=>j.id===155303946691).steps[1].conclusion='success'],
 ['missing regression evidence',f=>f.jobs.find(j=>j.id===155303946691).steps.pop()],
 ['deployment started',f=>f.jobs.at(-1).conclusion='success'],
 ['foreign candidate',f=>f.data['pulls/'+i634.pr].head.repo={id:1,full_name:'foreign/MID'}],
 ['renamed candidate',f=>f.data['pulls/'+i634.pr].head.ref='codex/unrelated'],
 ['original Source changed',f=>f.data['actions/runs/'+i634.source].conclusion='failure'],
 ['original claim changed',f=>f.data['git/ref/'+claims634[0][0].slice(5)].object.sha=head],
 ['unsigned dispatch',f=>f.data['commits/'+claims634[1][1]].commit.verification.verified=false]
])test('.634 qualification rejects '+name,async()=>{const f=fixture634();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('.634 rejects drift between observations and manual/foreign invocation before reads',async()=>{const f=fixture634(),get=f.options.get;let reads=0;f.options.get=p=>{if(p==='branches/main'&&++reads===2)f.data[p].commit.sha=head;return get(p);};await assert.rejects(qualifyInventoryRecovery(f.options),/REFS|DRIFT/);for(const patch of [{prNumber:1259},{event:'workflow_dispatch'},{head:'bad'}]){const x=fixture634();await assert.rejects(qualifyInventoryRecovery({...x.options,...patch}));assert.equal(x.count(),0);}});

import {inventory649Incident as i649,inventory649Paths as paths649,inventory649OriginalJobs as jobs649,inventory649Claims as claims649} from './native-inventory-recovery.mjs';
function fixture649(){const f=fixture(i649,paths649,jobs649,claims649);const j=f.jobs.find(j=>j.conclusion==='failure');j.steps=[{number:12,name:'Signierten Installer-Build vor Regressionen unabhängig prüfen',status:'completed',conclusion:'failure'},{number:13,name:'Unveränderliche Consumerquittung übertragen',status:'completed',conclusion:'skipped'},{number:14,name:'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen',status:'completed',conclusion:'skipped'}];return f;}
test('exact .649 qualification double-reads the new incident without granting writes or release',async()=>{const f=fixture649(),r=await qualifyInventoryRecovery(f.options);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);});
for(const [name,mutate] of [
 ['main drift',f=>f.data['branches/main'].commit.sha=head],
 ['old .623 root',f=>f.data['branches/'+i649.rootBranch].commit.sha=i649.previousRoot],
 ['missing owner pin',f=>f.setPin(undefined)],
 ['old pin namespace',f=>{f.data['contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha]=content({inventory623:f.pin},'tools/recovery/worker-candidate-pins.json');}],
 ['wrong head pin',f=>{f.pin.headSha=tree;f.setPin(f.pin);}],
 ['extra file pin',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['incomplete original jobs',f=>f.jobs.pop()],
 ['original attempt replay',f=>f.data['actions/runs/'+i649.installer].run_attempt=2],
 ['failed signer',f=>f.jobs.find(j=>j.id===156426025989).conclusion='failure'],
 ['different consumer',f=>f.jobs.find(j=>j.id===156426148131).name='Release-Core-Regression · core-1/4'],
 ['regression started',f=>f.jobs.find(j=>j.id===156426148131).steps[2].conclusion='success'],
 ['receipt started',f=>f.jobs.find(j=>j.id===156426148131).steps[1].conclusion='success'],
 ['missing regression evidence',f=>f.jobs.find(j=>j.id===156426148131).steps.pop()],
 ['deployment started',f=>f.jobs.at(-1).conclusion='success'],
 ['foreign candidate',f=>f.data['pulls/'+i649.pr].head.repo={id:1,full_name:'foreign/MID'}],
 ['renamed candidate',f=>f.data['pulls/'+i649.pr].head.ref='codex/unrelated'],
 ['original Source changed',f=>f.data['actions/runs/'+i649.source].conclusion='failure'],
 ['original claim changed',f=>f.data['git/ref/'+claims649[0][0].slice(5)].object.sha=head],
 ['unsigned dispatch',f=>f.data['commits/'+claims649[1][1]].commit.verification.verified=false]
])test('.649 qualification rejects '+name,async()=>{const f=fixture649();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('.649 rejects drift between observations and manual/foreign invocation before reads',async()=>{const f=fixture649(),get=f.options.get;let reads=0;f.options.get=p=>{if(p==='branches/main'&&++reads===2)f.data[p].commit.sha=head;return get(p);};await assert.rejects(qualifyInventoryRecovery(f.options),/REFS|DRIFT/);for(const patch of [{prNumber:1287},{event:'workflow_dispatch'},{head:'bad'}]){const x=fixture649();await assert.rejects(qualifyInventoryRecovery({...x.options,...patch}));assert.equal(x.count(),0);}});

import {mapBudget656Incident as i656,mapBudget656Paths as paths656,mapBudget656OriginalJobs as jobs656,mapBudget656Claims as claims656} from './native-inventory-recovery.mjs';
function fixture656(){
 const f=fixture(i656,paths656,jobs656,claims656);
 for(const j of f.jobs.filter(j=>/^(?:Release-Core-Regression|Release-Heavy) ·/.test(j.name))){
  j.steps=[{number:11,name:'Signierten Installer-Build vor Regressionen unabhängig prüfen',status:'completed',conclusion:'success'},
   {number:12,name:'Unveränderliche Consumerquittung übertragen',status:'completed',conclusion:'success'},
   {number:13,name:j.id===157036114733?'Vollständigen Heavy-Anteil des gleichen Releases prüfen':'Originale Regressionen ausführen',status:'completed',conclusion:j.conclusion}];
 }
 return f;
}
test('.656 map-budget incident double-reads the owner pin, all 23 original jobs and both signed consumed claims without write authority',async()=>{
 const f=fixture656(),r=await qualifyInventoryRecovery(f.options);
 assert.equal(r.main,i656.main);assert.equal(r.stable,i656.stable);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);
});
for(const [name,mutate] of [
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],
 ['unqualified root',f=>f.data['branches/'+i656.rootBranch].commit.sha=i656.previousRoot],
 ['missing owner pin',f=>f.setPin(undefined)],
 ['wrong pinned head',f=>{f.pin.headSha=tree;f.setPin(f.pin);}],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['missing original job',f=>f.jobs.pop()],
 ['retried original Installer',f=>f.data['actions/runs/'+i656.installer].run_attempt=2],
 ['failed signer',f=>f.jobs.find(j=>j.id===157035886497).conclusion='failure'],
 ['different failed shard',f=>f.jobs.find(j=>j.id===157036114733).name='Release-Heavy · heavy-unified-map · 2/3'],
 ['second regression failure',f=>f.jobs.find(j=>j.id===157036114804).conclusion='failure'],
 ['failed signature consumer',f=>f.jobs.find(j=>j.id===157036114733).steps[0].conclusion='failure'],
 ['skipped receipt',f=>f.jobs.find(j=>j.id===157036114693).steps[1].conclusion='skipped'],
 ['missing receipt',f=>f.jobs.find(j=>j.id===157036114733).steps.splice(1,1)],
 ['different failure phase',f=>f.jobs.find(j=>j.id===157036114733).steps[2].name='other'],
 ['started downstream',f=>f.jobs.at(-1).conclusion='success'],
 ['foreign Source',f=>f.data['actions/runs/'+i656.source].head_repository={id:1}],
 ['unsigned old dispatch',f=>f.data['commits/'+claims656[1][1]].commit.verification.verified=false],
 ['different blob',f=>f.data['pulls/'+i656.pr+'/files?per_page=100'][0].sha=head]
])test('.656 map-budget admission rejects '+name,async()=>{const f=fixture656();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('.656 map-budget admission rejects second-read drift and unrelated PRs before any write',async()=>{
 const f=fixture656(),get=f.options.get;let reads=0;f.options.get=p=>{if(p==='branches/main'&&++reads===2)f.data[p].commit.sha=head;return get(p);};await assert.rejects(qualifyInventoryRecovery(f.options),/REFS|DRIFT/);
 const x=fixture656();await assert.rejects(qualifyInventoryRecovery({...x.options,prNumber:1309}));assert.equal(x.count(),0);
});

import {dispatchHold662Incident as i662,dispatchHold662Paths as paths662,dispatchHold662Claims as claims662} from './native-inventory-recovery.mjs';
const inventory662='actions/workflows/install-mid.yml/runs?head_sha='+i662.main+'&per_page=100';
const jobs662='actions/runs/'+i662.publisher+'/attempts/1/jobs?per_page=100';
function fixture662(){
 const f=fixture(i662,paths662,[],claims662);
 delete f.data['actions/runs/'+i662.installer];delete f.data['actions/runs/'+i662.installer+'/attempts/1/jobs?per_page=100'];
 f.data['actions/runs/'+i662.publisher].conclusion='failure';
 f.data[inventory662]={total_count:0,workflow_runs:[]};
 const step=(number,name,conclusion)=>({number,name,status:'completed',conclusion});
 f.data[jobs662]={total_count:1,jobs:[{id:158666006778,name:'PR mergen, Release-ZIP erzeugen und Installer starten',run_id:i662.publisher,run_attempt:1,head_sha:i662.stable,status:'completed',conclusion:'failure',steps:[
  step(7,'Geprüften Agent-PR automatisch zusammenführen','success'),step(12,'Mergegebundenen Quelltransport auswählen','success'),
  step(13,'Release-ZIP aus dem aktuellen main-Quellstand erzeugen und committen','skipped'),step(15,'Bewährten MID-Installer explizit starten','failure'),step(16,'Validierte Installerquittung sichern','success')]}]};
 return f;
}
test('.662 dispatch hold double-reads owner pin, both signed claims and the proven absence of any installer without write authority',async()=>{
 const f=fixture662(),r=await qualifyInventoryRecovery(f.options);
 assert.equal(i662.installer,null);assert.equal(r.main,i662.main);assert.equal(r.stable,i662.stable);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);
});
const only662=f=>f.data[jobs662].jobs[0];
for(const [name,mutate] of [
 ['any existing installer run',f=>f.data[inventory662]={total_count:1,workflow_runs:[{id:9}]}],
 ['hidden installer inventory',f=>f.data[inventory662]={total_count:1,workflow_runs:[]}],
 ['missing installer inventory',f=>f.data[inventory662]={}],
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],['moved Main',f=>f.data['branches/main'].commit.sha=head],
 ['previous root',f=>f.data['branches/'+i662.rootBranch].commit.sha=i662.previousRoot],
 ['missing owner pin',f=>f.setPin(undefined)],['wrong pinned head',f=>{f.pin.headSha=tree;f.setPin(f.pin);}],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['successful publisher',f=>f.data['actions/runs/'+i662.publisher].conclusion='success'],
 ['retried publisher',f=>f.data['actions/runs/'+i662.publisher].run_attempt=2],
 ['second publisher job',f=>f.data[jobs662].total_count=2],
 ['different publisher job',f=>only662(f).id=1],
 ['unmerged original',f=>only662(f).steps[0].conclusion='failure'],
 ['different failure phase',f=>{only662(f).steps[1].conclusion='failure';}],
 ['missing failed step',f=>only662(f).steps.splice(3,1)],
 ['legacy package created',f=>only662(f).steps[2].conclusion='success'],
 ['running step',f=>only662(f).steps[4].status='in_progress'],
 ['failed original Source',f=>f.data['actions/runs/'+i662.source].conclusion='failure'],
 ['foreign claim commit',f=>f.data['git/ref/'+claims662[1][0].slice(5)].object.sha=head],
 ['unsigned dispatch claim',f=>f.data['commits/'+claims662[1][1]].commit.verification.verified=false],
 ['changed claim record',f=>f.data['commits/'+claims662[1][1]].files[0].sha=head]
])test('.662 dispatch hold rejects '+name,async()=>{const f=fixture662();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('.662 rejects an installer that appears between both observations, and unrelated PRs before reads',async()=>{
 const f=fixture662(),get=f.options.get;let reads=0;f.options.get=p=>{if(p===inventory662&&++reads===2)f.data[p]={total_count:1,workflow_runs:[{id:9}]};return get(p);};
 await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);assert.equal(reads,2);
 const x=fixture662();await assert.rejects(qualifyInventoryRecovery({...x.options,prNumber:i662.pr+1}));assert.equal(x.count(),0);
});

import {runStatus663Incident as i663,runStatus663Paths as paths663,runStatus663OriginalJobs as jobs663,runStatus663Claims as claims663} from './native-inventory-recovery.mjs';
function fixture663(){
 const f=fixture(i663,paths663,jobs663,claims663);
 for(const j of f.jobs.filter(j=>j.conclusion==='failure')){
  const step=(number,name,conclusion)=>({number,name,status:'completed',conclusion});
  j.steps=[step(11,'Signierten Installer-Build vor Regressionen unabhängig prüfen','failure'),step(12,'Unveränderliche Consumerquittung übertragen','skipped'),step(13,j.name.includes('Heavy')?'Vollständigen Heavy-Anteil des gleichen Releases prüfen':'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen','skipped')];
 }
 return f;
}
const failed663=f=>f.jobs.filter(j=>j.conclusion==='failure');
test('.663 run-status incident double-reads five pre-regression consumer failures without write authority',async()=>{
 const f=fixture663();assert.equal(failed663(f).length,5);const r=await qualifyInventoryRecovery(f.options);
 assert.equal(r.main,i663.main);assert.equal(r.stable,i663.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);
});
for(const [name,mutate] of [
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],['moved Main',f=>f.data['branches/main'].commit.sha=head],
 ['previous root',f=>f.data['branches/'+i663.rootBranch].commit.sha=i663.previousRoot],['missing owner pin',f=>f.setPin(undefined)],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['retried installer',f=>f.data['actions/runs/'+i663.installer].run_attempt=2],['successful installer',f=>f.data['actions/runs/'+i663.installer].conclusion='success'],
 ['sixth failed consumer',f=>f.jobs.find(j=>j.name.includes('core-1/4')).conclusion='failure'],['only four failures',f=>failed663(f)[0].conclusion='success'],
 ['failed signer',f=>f.jobs.find(j=>j.name==='Installer-Build unabhängig prüfen und signieren').conclusion='failure'],
 ['regression actually ran',f=>failed663(f)[2].steps[2].conclusion='success'],['regression actually failed',f=>failed663(f)[2].steps[2].conclusion='failure'],
 ['receipt already issued',f=>failed663(f)[1].steps[1].conclusion='success'],['missing regression step',f=>failed663(f)[4].steps.pop()],
 ['deployment started',f=>f.jobs.at(-1).conclusion='success'],['failed original Source',f=>f.data['actions/runs/'+i663.source].conclusion='failure'],
 ['failed publisher',f=>f.data['actions/runs/'+i663.publisher].conclusion='failure'],
 ['foreign dispatch claim',f=>f.data['git/ref/'+claims663[1][0].slice(5)].object.sha=head],['unsigned source claim',f=>f.data['commits/'+claims663[0][1]].commit.verification.verified=false]
])test('.663 run-status incident rejects '+name,async()=>{const f=fixture663();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});

import {cssCheckpoint666Incident as i666,cssCheckpoint666Paths as paths666,cssCheckpoint666OriginalJobs as jobs666,cssCheckpoint666Claims as claims666} from './native-inventory-recovery.mjs';
const regression666=j=>j.name.includes('Heavy')?'Vollständigen Heavy-Anteil des gleichen Releases prüfen':'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen';
function fixture666(){
 const f=fixture(i666,paths666,jobs666,claims666),step=(number,name,conclusion)=>({number,name,status:'completed',conclusion});
 for(const j of f.jobs.filter(j=>/^(?:Release-Core-Regression|Release-Heavy) ·/.test(j.name)))j.steps=[step(12,'Signierten Installer-Build vor Regressionen unabhängig prüfen','success'),step(13,'Unveränderliche Consumerquittung übertragen','success'),step(14,regression666(j),j.conclusion)];
 return f;
}
const failed666=f=>f.jobs.find(j=>j.conclusion==='failure'),other666=f=>f.jobs.find(j=>j.name.includes('core-2/4'));
test('.666 checkpoint incident double-reads one regression failure after ten verified consumers without write authority',async()=>{
 const f=fixture666();assert.equal(f.jobs.filter(j=>j.conclusion==='failure').length,1);assert.equal(paths666.some(p=>/^(?:src|\.github|ci|tools\/ruc)\//.test(p)),false);
 const r=await qualifyInventoryRecovery(f.options);assert.equal(r.main,i666.main);assert.equal(r.stable,i666.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);
});
for(const [name,mutate] of [
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],['moved Main',f=>f.data['branches/main'].commit.sha=head],
 ['previous root',f=>f.data['branches/'+i666.rootBranch].commit.sha=i666.previousRoot],['missing owner pin',f=>f.setPin(undefined)],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['retried installer',f=>f.data['actions/runs/'+i666.installer].run_attempt=2],['successful installer',f=>f.data['actions/runs/'+i666.installer].conclusion='success'],
 ['second failed consumer',f=>other666(f).conclusion='failure'],['failed job became green',f=>failed666(f).conclusion='success'],
 ['failed signer',f=>f.jobs.find(j=>j.name==='Installer-Build unabhängig prüfen und signieren').conclusion='failure'],
 ['signature failure in the failed share',f=>failed666(f).steps[0].conclusion='failure'],['missing receipt in another share',f=>other666(f).steps[1].conclusion='skipped'],
 ['regression skipped instead of failed',f=>failed666(f).steps[2].conclusion='skipped'],['failure in a Heavy step',f=>failed666(f).steps[2].name='Vollständigen Heavy-Anteil des gleichen Releases prüfen'],
 ['deployment started',f=>f.jobs.at(-1).conclusion='success'],['failed original Source',f=>f.data['actions/runs/'+i666.source].conclusion='failure'],
 ['failed publisher',f=>f.data['actions/runs/'+i666.publisher].conclusion='failure'],
 ['foreign dispatch claim',f=>f.data['git/ref/'+claims666[1][0].slice(5)].object.sha=head],['unsigned source claim',f=>f.data['commits/'+claims666[0][1]].commit.verification.verified=false]
])test('.666 checkpoint incident rejects '+name,async()=>{const f=fixture666();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});

import {pagesBaseline694Incident as i694,pagesBaseline694Paths as paths694,pagesBaseline694OriginalJobs as jobs694,pagesBaseline694FirstJobs as first694,pagesBaseline694Claims as claims694} from './native-inventory-recovery.mjs';
const check694='Pages-Ausgangsstand vor Installationscommit verifizieren';
function fixture694(){
 const f=fixture(i694,paths694,jobs694,claims694),step=(number,name,conclusion)=>({number,name,status:'completed',conclusion});
 const attempt=(jobs,n)=>({total_count:jobs.length,jobs:jobs.map(j=>({...j,status:'completed',run_id:i694.installer,run_attempt:n,head_sha:i694.main,steps:j.conclusion==='skipped'?[]:j.conclusion==='success'?[step(1,'Set up job','success')]:[step(5,'Event, Manifest, Archiv und alle Dateien verifizieren','success'),step(6,check694,'failure'),step(16,'Produktionsbuild und Worker-Syntax verifizieren','skipped'),step(19,'Unveränderlichen Webpayload übertragen','skipped'),step(21,'Laufzeitbericht ohne Freigabewirkung speichern','success'),step(23,'Unveränderlichen Snapshot übertragen','skipped')]}))});
 const key=n=>'actions/runs/'+i694.installer+'/attempts/'+n+'/jobs?per_page=100';
 f.data[key(1)]=attempt(first694,1);f.data[key(2)]=attempt(jobs694,2);f.data['actions/runs/'+i694.installer].run_attempt=2;
 return {...f,attempt:n=>f.data[key(n)],failed:n=>f.data[key(n)].jobs.find(j=>j.conclusion==='failure')};
}
test('.694 baseline incident reads both prebuild stops twice and grants no write authority',async()=>{
 const f=fixture694();assert.equal(jobs694.length,15);assert.equal(first694.length,15);assert.equal(new Set([...jobs694,...first694].map(j=>j.id)).size,30);
 assert.equal(paths694.some(p=>/^(?:src|\.github|ci|worker|worker-src)\//.test(p)),false);assert.equal(paths694.length,12);
 const r=await qualifyInventoryRecovery(f.options);assert.equal(r.main,i694.main);assert.equal(r.stable,i694.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),44);
});
for(const [name,mutate] of [
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],['moved Main',f=>f.data['branches/main'].commit.sha=head],
 ['previous root',f=>f.data['branches/'+i694.rootBranch].commit.sha=i694.previousRoot],['missing owner pin',f=>f.setPin(undefined)],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['unrepeated installer',f=>f.data['actions/runs/'+i694.installer].run_attempt=1],['third installer attempt',f=>f.data['actions/runs/'+i694.installer].run_attempt=3],
 ['successful installer',f=>f.data['actions/runs/'+i694.installer].conclusion='success'],
 ['deployment in the first attempt',f=>f.attempt(1).jobs.at(-1).conclusion='success'],['deployment in the second attempt',f=>f.attempt(2).jobs.at(-1).conclusion='success'],
 ['steps in a skipped job',f=>f.attempt(2).jobs.at(-1).steps=[{number:1,name:'x',status:'completed',conclusion:'success'}]],
 ['missing job',f=>{f.attempt(1).jobs.pop();f.attempt(1).total_count--;}],['foreign attempt',f=>f.attempt(2).jobs[0].run_attempt=1],
 ['second failed step',f=>f.failed(2).steps[0].conclusion='failure'],['other failed step',f=>f.failed(1).steps[1].name='Lockfile und npm-Registry prüfen'],
 ['executed build',f=>f.failed(1).steps[2].conclusion='success'],['transferred payload',f=>f.failed(2).steps[3].conclusion='success'],
 ['failed original Source',f=>f.data['actions/runs/'+i694.source].conclusion='failure'],['failed publisher',f=>f.data['actions/runs/'+i694.publisher].conclusion='failure'],
 ['foreign dispatch claim',f=>f.data['git/ref/'+claims694[1][0].slice(5)].object.sha=head],['unsigned source claim',f=>f.data['commits/'+claims694[0][1]].commit.verification.verified=false]
])test('.694 baseline incident rejects '+name,async()=>{const f=fixture694();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});

import {claimName2Incident as c2,claimName2Paths as pathsC2} from './native-inventory-recovery.mjs';
import {claimIdentity as claimC2} from './cd-atomic-claim.mjs';
const installersC2='actions/workflows/install-mid.yml/runs?head_sha='+c2.main+'&per_page=100',jobsC2='actions/runs/'+c2.publisher+'/attempts/1/jobs?per_page=100',claimPathC2='git/matching-refs/'+c2.absentClaim;
function fixtureC2(){
 const f=fixture(c2,pathsC2,[],[]),step=(name,conclusion)=>({name,status:'completed',conclusion});
 delete f.data['actions/runs/'+c2.installer];delete f.data['actions/runs/'+c2.installer+'/attempts/1/jobs?per_page=100'];
 f.data['actions/runs/'+c2.publisher].conclusion='failure';f.data[installersC2]={total_count:0,workflow_runs:[]};f.data[claimPathC2]=[];
 f.data['pulls/'+c2.originalPr]={number:c2.originalPr,state:'open',merged:false,head:{sha:c2.originalHead,repo},base:{sha:c2.main,ref:'main',repo}};
 f.data[jobsC2]={total_count:1,jobs:[{id:c2.publisherJob,run_id:c2.publisher,run_attempt:1,head_sha:c2.main,status:'completed',conclusion:'failure',steps:[step('MID Release Bot Token erzeugen','success'),step('Geprüften Agent-PR automatisch zusammenführen','failure'),step('Zusammengeführten main-Stand laden','skipped'),step('Mergegebundenen Quelltransport auswählen','skipped'),step('Release-ZIP aus dem aktuellen main-Quellstand erzeugen und committen','skipped'),step('Bewährten MID-Installer explizit starten','skipped')]}]};
 return f;
}
test('2026.12.26.2 claim-name incident proves an unmerged stop without any reservation',async()=>{
 const f=fixtureC2(),r=await qualifyInventoryRecovery(f.options);assert.equal(r.main,c2.main);assert.equal(r.stable,c2.main);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
 assert.equal('refs/'+c2.absentClaim,claimC2({kind:'source-merge',pr:c2.originalPr,version:c2.baseVersion,epochSha:c2.main,baseSha:c2.main,headSha:c2.originalHead,round:0}).ref);
 assert.equal(pathsC2.length,14);assert.equal(pathsC2.some(p=>/^(?:src|\.github|ci|worker|worker-src|scripts)\//.test(p)),false);
});
for(const [name,mutate] of [
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],['moved Main',f=>f.data['branches/main'].commit.sha=head],
 ['previous root',f=>f.data['branches/'+c2.rootBranch].commit.sha=c2.previousRoot],['missing owner pin',f=>f.setPin(undefined)],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['existing reservation',f=>f.data[claimPathC2]=[{ref:'refs/'+c2.absentClaim}]],['unreadable reservation inventory',f=>f.data[claimPathC2]={message:'x'}],
 ['merged original',f=>f.data['pulls/'+c2.originalPr].merged=true],['closed original',f=>f.data['pulls/'+c2.originalPr].state='closed'],['moved original head',f=>f.data['pulls/'+c2.originalPr].head.sha=head],
 ['existing Installer',f=>f.data[installersC2].total_count=1],['successful publisher',f=>f.data['actions/runs/'+c2.publisher].conclusion='success'],['repeated publisher',f=>f.data['actions/runs/'+c2.publisher].run_attempt=2],
 ['failed Source',f=>f.data['actions/runs/'+c2.source].conclusion='failure'],['foreign publisher job',f=>f.data[jobsC2].jobs[0].id++],
 ['merge step success',f=>f.data[jobsC2].jobs[0].steps[1].conclusion='success'],['later failure',f=>f.data[jobsC2].jobs[0].steps[5].conclusion='failure'],['executed dispatch',f=>f.data[jobsC2].jobs[0].steps[5].conclusion='success']
])test('2026.12.26.2 claim-name incident rejects '+name,async()=>{const f=fixtureC2();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});


for(const [label,make,original] of [['1517',fixture1517,pages1517Original],['1523',fixture1523,pages1523Original],['1526',fixture1526,pages1526Original]])for(const attempt of [1,2,3])test(label+' binds every original ordered producer/core step for attempt '+attempt,async()=>{
 for(const field of ['producer-empty','core-seal-success','core-receipt-success','number','name','status','removed','reordered','extra']){
  const f=make(),inventory=f.data['actions/runs/'+original.incident.installer+'/attempts/'+attempt+'/jobs?per_page=100'];
  const core=inventory.jobs.find(j=>j.conclusion==='failure'),producer=inventory.jobs.find(j=>j.conclusion==='success');
  if(field==='producer-empty')producer.steps=[];
  if(field==='core-seal-success')core.steps.find(s=>s.name==='Echte Installer-Buildbytes versiegeln').conclusion='success';
  if(field==='core-receipt-success')core.steps.find(s=>s.name==='Unveränderlichen Buildbeleg übertragen').conclusion='success';
  if(field==='number')producer.steps[0].number++;
  if(field==='name')producer.steps[0].name='other';
  if(field==='status')producer.steps[0].status='in_progress';
  if(field==='removed')producer.steps.pop();
  if(field==='reordered')producer.steps.reverse();
  if(field==='extra')producer.steps.push({...producer.steps[0],number:999});
  await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_ORIGINAL_STEPS/,field);
 }
});

// A second unpromoted native merge has its own exact predecessor edge and claims.
test('1523 preserves both unpromoted merge edges and all three original prebuild attempts',async()=>{
 const result=await qualifyInventoryRecovery(fixture1523().options);
 assert.equal(result.main,'e043507bd23d406e434c60f9132b6800a0d70e0a');assert.equal(result.stable,'8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385');assert.equal(result.writeAuthorized,false);assert.equal(result.releaseAuthorized,false);
});
test('1523 enters the existing exact native repair dispatch without release authority',async()=>{
 const result=await qualifyNativeRepair(fixture1523().options);assert.equal(result.qualificationOnly,true);assert.equal(result.releaseAuthorized,false);
});
for(const [name,mutate] of [
 ['skipped predecessor edge',f=>f.data['git/commits/'+pages1523Original.incident.main].parents[0].sha=pages1523Original.incident.stable],
 ['changed predecessor tree',f=>f.data['git/commits/'+pages1523Original.incident.originalBase].tree.sha=head],
 ['foreign predecessor parent',f=>f.data['git/commits/'+pages1523Original.incident.originalBase].parents[0].sha=head],
 ['original PR rewritten onto Stable',f=>f.data['pulls/1517'].base.sha=pages1523Original.incident.stable],
 ['old owner Root',f=>f.data['branches/'+pages1523Original.incident.rootBranch].commit.sha=pages1523Original.incident.previousRoot],
 ['unsigned consumed claim',f=>f.data['commits/'+pages1523Original.claims[0][1]].commit.verification.verified=false],
 ['foreign consumed dispatch',f=>f.data['git/ref/'+pages1523Original.claims[1][0].slice(5)].object.sha=head]
])test('1523 denies '+name,async()=>{const f=fixture1523();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/)});

import * as inventoryBoundary from './native-inventory-recovery.mjs';
test('1523 single boundary performs all 24 reads without granting paired admission',async()=>{
 const f=fixture1523();f.data['pulls/1523'].draft=false;const r=await inventoryBoundary.observePagesLogCaptureRecovery({...f.options,boundaryOrder:'start'});
 assert.equal(f.count(),24);assert.equal(r.readCount,24);assert.equal(r.schema,'mid.pages-log-capture-boundary.v1');
 assert.equal(r.main,pages1523Original.incident.main);assert.equal(r.stable,pages1523Original.incident.stable);assert.equal(r.head,head);assert.equal(r.treeSha,tree);assert.equal(r.rootSha,rootSha);assert.equal(r.draft,false);
 assert.match(r.observationSha256,/^[a-f0-9]{64}$/);assert.equal(r.qualificationOnly,false);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
 const again=await inventoryBoundary.observePagesLogCaptureRecovery({...f.options,boundaryOrder:'finish'});assert.deepEqual(again,r);assert.equal(f.count(),48);
});
test('single boundary keeps complete original validation and refuses unrelated context before reads',async()=>{
 for(const field of ['tree','claim','steps']){
  const f=fixture1523();
  if(field==='tree')f.data['git/commits/'+pages1523Original.incident.originalBase].tree.sha=head;
  if(field==='claim')f.data['commits/'+pages1523Original.claims[0][1]].commit.verification.verified=false;
  if(field==='steps')f.data['actions/runs/'+pages1523Original.incident.installer+'/attempts/1/jobs?per_page=100'].jobs[0].steps=[];
  await assert.rejects(inventoryBoundary.observePagesLogCaptureRecovery({...f.options,boundaryOrder:'start'}),/MID_NATIVE_INVENTORY_/);
 }
 for(const patch of [{prNumber:1517},{event:'workflow_dispatch'},{boundaryOrder:'middle'}]){
  const f=fixture1523();await assert.rejects(inventoryBoundary.observePagesLogCaptureRecovery({...f.options,boundaryOrder:'start',...patch}),/MID_NATIVE_INVENTORY_CONTEXT/);assert.equal(f.count(),0);
 }
 const f=fixture1523();await qualifyInventoryRecovery(f.options);assert.equal(f.count(),48);
});

test('1526 qualifies all three actual merge edges, exhausted original attempts and separate consumed claims',async()=>{
 const f=fixture1526(),r=await qualifyNativeRepair(f.options);
 assert.equal(r.main,'a9a198a92b26805a2a0a9db2a6ba6a344ee03097');assert.equal(r.stable,'8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385');assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),50);
});
test('1526 outer observation authenticates all25 reads and no release authority',async()=>{
 const f=fixture1526();f.data['pulls/1526'].draft=false;
 const repair=await import('./native-repair-admission.mjs');
 const a=await repair.observePagesWebProofRecovery({...f.options,boundaryOrder:'start'});
 assert.equal(a.schema,'mid.pages-web-proof-boundary.v1');assert.equal(a.readCount,25);assert.equal(f.count(),25);assert.equal(a.prNumber,1526);assert.equal(a.rootSha,rootSha);assert.equal(a.treeSha,tree);assert.equal(a.draft,false);assert.equal(a.releaseAuthorized,false);assert.equal(a.writeAuthorized,false);assert.equal(a.qualificationOnly,false);assert.match(a.observationSha256,/^[a-f0-9]{64}$/);
 const b=await repair.observePagesWebProofRecovery({...f.options,boundaryOrder:'finish'});assert.deepEqual(a,b);assert.equal(f.count(),50);
});
for(const [label,mutate] of [
 ['Main edge',f=>f.data['git/commits/'+pages1526Original.incident.main].parents[0].sha=pages1526Original.incident.stable],
 ['second edge',f=>f.data['git/commits/'+pages1526Original.incident.originalBase].parents[0].sha=pages1526Original.incident.stable],
 ['third edge',f=>f.data['git/commits/ee8209f4f20d2f431ba4f0dc1e77dc2504a55540'].parents[0].sha=head],
 ['third tree',f=>f.data['git/commits/ee8209f4f20d2f431ba4f0dc1e77dc2504a55540'].tree.sha=head],
 ['old source claim',f=>f.data['commits/'+pages1526Original.claims[0][1]].parents[0].sha=pages1526Original.incident.stable],
 ['old dispatch claim',f=>f.data['git/ref/'+pages1526Original.claims[1][0].slice(5)].object.sha=head],
 ['unexhausted installer',f=>f.data['actions/runs/'+pages1526Original.incident.installer].run_attempt=2]
])test('1526 refuses changed '+label,async()=>{const f=fixture1526();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/)});
test('1526 rejects a changed complete second observation',async()=>{
 const f=fixture1526(),get=f.options.get;let reads=0;
 f.options.get=path=>{if(++reads===26)f.data['branches/main'].commit.sha=head;return get(path)};
 await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);
});

const worker1556Original=JSON.parse(readFileSync(new URL('./fixtures/mid-worker-1556-postinstall-original.json',import.meta.url),'utf8'));
function fixture1562(){
 const x=worker1556Original,i=x.incident,f=fixture(i,x.paths,[],x.claims);
 f.setPin=p=>f.data['contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha]=content({workerOverride:p},'tools/recovery/worker-candidate-pins.json');f.setPin(f.pin);
 f.data['git/commits/'+i.main].parents=[{sha:i.originalMerge}];
 f.data['git/commits/'+i.originalMerge]={sha:i.originalMerge,parents:[{sha:i.originalBase}],tree:{sha:i.originalTree}};
 f.data['git/commits/'+i.stable]={sha:i.stable,tree:{sha:i.stableTree}};
 f.data['pulls/'+i.originalPr].merge_commit_sha=i.originalMerge;f.data['pulls/'+i.originalPr].base.sha=i.originalBase;
 for(const run of [x.installer,x.publisher,x.source,x.selfHeal])f.data['actions/runs/'+run.id]=structuredClone(run);
 f.data['actions/runs/'+i.installer+'/attempts/1/jobs?per_page=100']=structuredClone(x.inventory);
 f.data['actions/runs/'+i.selfHeal+'/attempts/1/jobs?per_page=100']=structuredClone(x.selfHealInventory);
 return f;
}
test('1562 exact worker override incident: two full observations, no release authorization',async()=>{
 const f=fixture1562(),r=await qualifyNativeRepair(f.options);
 assert.equal(r.main,worker1556Original.incident.main);assert.equal(r.stable,worker1556Original.incident.stable);
 assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),50);
 const repair=await import('./native-repair-admission.mjs');
 const a=await repair.observeWorkerOverrideRecovery({...f.options,boundaryOrder:'start'}),b=await repair.observeWorkerOverrideRecovery({...f.options,boundaryOrder:'finish'});
 assert.deepEqual(a,b);assert.equal(a.readCount,25);assert.equal(a.schema,'mid.worker-override-boundary.v1');assert.equal(a.releaseAuthorized,false);
});
for(const [label,mutate] of [
 ['stable tree',(f,i)=>f.data['git/commits/'+i.stable].tree.sha=head],
 ['main installed edge',(f,i)=>f.data['git/commits/'+i.main].parents[0].sha=i.stable],
 ['source workflow',(f,i)=>f.data['actions/runs/'+i.source].workflow_id=1],
 ['publisher epoch',(f,i)=>f.data['actions/runs/'+i.publisher].head_sha=i.main],
 ['installer attempt',(f,i)=>f.data['actions/runs/'+i.installer].run_attempt=2],
 ['promotion not skipped',(f,i)=>f.data['actions/runs/'+i.installer+'/attempts/1/jobs?per_page=100'].jobs.find(j=>j.id===162379458850).steps.find(s=>s.number===15).conclusion='success'],
 ['rollback failed',(f,i)=>f.data['actions/runs/'+i.installer+'/attempts/1/jobs?per_page=100'].jobs.find(j=>j.id===162379458850).steps.find(s=>s.number===21).conclusion='failure'],
 ['self-heal retried',(f,i)=>f.data['actions/runs/'+i.selfHeal+'/attempts/1/jobs?per_page=100'].jobs[0].steps.find(s=>s.number===6).conclusion='success'],
 ['wrong root',(f,i)=>f.data['branches/'+i.rootBranch].commit.sha=i.previousRoot],
 ['extra file',(f)=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin)}],
 ['claim changed',(f)=>f.data['commits/'+worker1556Original.claims[1][1]].commit.verification.verified=false]
])test('1562 rejects '+label,async()=>{const f=fixture1562();mutate(f,worker1556Original.incident);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('1562 fails closed on drift between authenticated reads',async()=>{
 const f=fixture1562(),get=f.options.get;let reads=0;
 f.options.get=path=>{if(++reads===26)f.data['branches/main'].commit.sha=head;return get(path)};
 await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);
});
