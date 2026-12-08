# Capacitor 8.6.3 und Geolocation 8.2.5 – gemeinsame Wartungsqualifikation

## Basis und Ziel
Promotete .553 `9dd83238e2b41c7e166afc3d916b2fa49d5c9ab2`, Main/Stable/Latest/Tag identisch. Installer46825241711 alle Core4/Heavy6/Worker/Pages2/Finalizer/Katalog erfolgreich. Herkunft: #985 HEAD `dfc932fa0ece286316d64eab1fb6b673f5c10ba4`; kein Gesamtimport der alten Paketblobs. P0 nach Nutzerregel für nützliche Updates. Core/iOS/CLI8.6.3 und Geolocation8.2.5 gemeinsam. React/Karten/Vite/Compiler bleiben qualifiziert gepinnt.

## Primärbelege
- https://github.com/ionic-team/capacitor/releases/tag/8.6.3 : Härtung interner File/Content/HTTP-Proxyrouten e620ecb4edfbdc28565ecab9844d0e86993eb3f7 und Android-Content-Proxy-Crashfix298971498d32ad9ea85c96b14bae9ade3071c858.
- https://github.com/ionic-team/capacitor-geolocation/releases/tag/v8.2.5 : iOS-Location-Authorisierung mit userInitiatedQoS41afa835e1676a41c4a46c1023d85acb2f70340b. RegistrygitHeadb1a150cfa0e646297b2e72127d30b78eba93bd47; PeerCore>=8.0.0.
- Offizielles capacitor-swift-pm Tag8.6.3 löst auf Commit e2c1be47d0dfe249c2f1659a54c9dc0875beaf64 auf. Keine Signaturbehauptung.
- CLI8.6.3 verlangt Node>=22; tatsächliche Metadaten xcode^4.0.0 und weiter tar^7.5.3. Tar8.0.2-Override deshalb erhalten.
- Context7 /ionic-team/capacitor und Original-CLI zeigen: cap sync=copy+update, SPM-Regeneration ist native Referenz-Dateierzeugung, kein Xcode-Link-/Gerätetest.

## Tatsächliche frische Qualifikation
Vor Wiederverwendung frühere lokale Kandidaten per Git-Blob-SHA gesichert; vollständige .553-Paketdateien neu gelesen und regulär mit npm aufgelöst. Graphvergleich gegen .553: keine neuen Knoten; Änderungen ausschließlich Root sowie CLI/Core/Geolocation/iOS/xcode; ausschließlich node_modules/uuid entfernt. xcode3.0.1→4.0.0 beseitigt den alten UUID-Pfad. Keine manuell erfundene SRI und kein force-fix.

Node24.22.3 lokal:
- npm ci --ignore-scripts erfolgreich; keine Lifecycle-/vollständige Build-Abnahme daraus.
- Acht unveränderte reale Tar-/CLI-Template-/SPM-Extraction-/Defektfälle PASS.
- Bestehende produktive Datei-/Standortadapter mit echten JS-Exportverträgen und gemockter OS-Grenze PASS: Permission-Denial nicht im Browser umgehen; zulässiger Fallback, binärtreues Sharing, Cancel-Cleanup unverändert.
- Echter installierter CLI8.6.3 loadConfig/getPlugins/getIOSPlugins/checkPluginsForPackageSwift/generatePackageText auf originaler App-Konfiguration und PBXproj ausgeführt. Alle sieben Pluginreferenzen erhalten. Generierte Package.swift ist exakt die originale Datei mit einzigem8.5.3→8.6.3-Pinwechsel; dieser echte Generatoroutput wird übernommen.
- xcode3/4 parsen die gleiche Original-PBXproj zu identischen Datenobjekten. Zusätzliche permanente Consumer-Regression prüft Original-App-Target und gültige/kollisionsfreie24stelligeXcode-IDs; kein Swift-/Xcode-Compile daraus.
- Ausführbare Upgrade-Policy schützt Core/iOS/CLI jetzt zusätzlich gemeinsam exakt, neben bestehender Geolocation-/React-/Vite-Policy. Neun bestehende Wartungs-/iOS-/Standort-Tests behalten ihre Assertions und erhalten beabsichtigte neue Pins. Alter erzwungener verwundbarerUUID-Pfad wird durch strengere UUID-Abwesenheit/keinenOverride ersetzt, nicht durch eine gelockerte Bereichsprüfung.
- Vollständiger npm audit:0HIGH/0CRITICAL/2Moderate(Glob/Minimatch), ungefiltert Exit1. Kein uneingeschränkter Audit-PASS. PostCSS8.5.33,Tar8.0.2,cross-spawn7.1.0 und picomatch-Override unverändert.

## Offene Freigabe und Grenzen
Native neue exakte Draft-/SHA-/Review-, Type-/Produktionsbuild-/Web-iOS-Sync-/Responsive-/Budget-/vollständige Source-/Installer-/Worker-/Pages-/Stable-/Katalog-Abnahme sind nötig. Lokale Node24-Prüfungen sind keine Node22-/macOS-/Xcode-/WKWebView-/VoiceOver-Geräteabnahme. Keine Apple-Mitgliedschaft, Signing/TestFlight oder kostenpflichtige macOS-CI aktiviert. App-/Worker-Meteorologie, Warnungen und Datenschutz bleiben unverändert.

Ausschließlich MID_RELEASE_TARGET .553→.554; kein ZIP/dist/alter Versionsbaum im Source-PR. #1024/#526/#983 bleiben eigenständiger paralleler CD-Abschlussumfang; dieser Wartungsrelease behauptet keinen CD-Gesamtabschluss.

## Exakte CI-Korrektur: abschließender PBX-Zeilenumbruch

Erster neuer Draft46831013994/Job143287801636 scheiterte tatsächlich im xcode4-Parser am EOF von .553-PBXproj (23986UTF8Bytes, Blob00802cb3f483d54e944bef984ca4ad9460469aa7). Lokaler AddFile-Transfer hatte einen LF angehängt und dadurch die ursprüngliche Grenze verdeckt; frühere lokale Parse-Ergebnisse bezogen sich auf diese normalisierte Kopie, nicht die unveränderten Originalbytes. Beide Originalparser xcode3 und4 reproduzieren denselben Fehler ohne LF; kein neu behaupteter SDK4-Formatbruch. Nun erhält die kanonische PBXproj exakt einen abschließenden LF, keine andere Projekt-/Versions-/Targetänderung. scripts/sync-version.mjs wurde vollständig gelesen: die zwei Versionsersetzungen und writeFile bewahren das Ende, daher kein Generator-/Governanceumbau nötig. Tatsächlicher Parser und explizite LF-Assertion bleiben im bestehenden Test erhalten; kein Inputtrim/Fehlerschlucken/Testskip. Source und Installer prüfen diese echte Datei erneut.

SHA46831049353/Job143288002983 separat blockiert durch MID_CLEANER_GITHUB_HTTP_502 nach17PASS im read-onlyIntake. Kein SHA-/Sicherheitsdefekt daraus abgeleitet und kein blindesRetry; neuer Codecommit benötigt vollständige neue QA. Die 17 ursprünglichen Pfade werden um die kanonische Projektdatei ergänzt (18Pfad-Gesamtscope).
