# Appweite Premium-Workspaces · R3–R11

Status: gesicherte Quellvorbereitung, keine Veröffentlichung oder vollständige visuelle Abnahme. Basis ist tatsächliche .648-Stable a289e2e0c6e4335bb7e5005fc40af9225b458995 / Tree3ec26193ff7fb3f157528e59984055b1b2d27ca9. Der getrennte nächste Kandidat #1285 enthält die Screenshot-/Punktprognosekorrektur. Nach dessen Promotion vollständige frische Stable-Integration; keine zweite Queue oder Aktivierung.

## Zusammensetzung

- R3: Beide App-Einstiege verwenden denselben tatsächlichen ShortTermRibbon einschließlich 90 Minuten, 24 Stunden, ursprünglicher Stunden-/Wolken-/Wind-/Niederschlagsdiagramme und Bedienzustände. Fachlogik bleibt kanonisch; im klassischen Einstieg bereits finalisierte Nowcasts werden nicht erneut angewendet.
- R4: CurrentWeatherWorkspace komponiert originale Wetterzeichen, Lufttemperatur/UTCI, Kernparameter, Tagesbereich, unveränderte Zwölf-Stunden-Kurve und Herkunft; aktuelle Messwertkarten benutzen denselben WorkspaceMetric wie Wasser. Parameterfarben, Luftqualitätsanzeige und Quellen-Info bleiben erhalten. Ortslisten behalten ihre bestehenden Funktionen innerhalb derselben Inhaltsfläche.
- R5: Bestehende gemeinsame Kartenshell auf WorkspaceSurface; Originaladapter, Toolbar, Layer, Timeline, Probe, NoData, CRS und GPU-Lifecycle unverändert. Kein zweiter Kartenrenderer.
- R6: Gemeinsamer Inhaltskopf und genau eine primäre amtliche/MID-Kartenfolge. Der zusätzliche Ereignis-Zeitverlauf bleibt über das bestehende MidDisclosure erreichbar. Sämtliche originalen Warnungen und automatischen Hinweise bleiben in beiden Detailstufen sichtbar; keine Umdeutung einer Störung zur Entwarnung.
- R7: PeriodWorkspace ist der gemeinsame Layoutpfad für Klimareferenz und 46-Tage-/Saisonansicht. Referenzperiode, absolute Werte/Anomalien, Members, fehlende Wochen und Diagramme verbleiben bei den ursprünglichen Fachrenderern.
- R8: Berg, Wasser und Lüftung nutzen dieselben Inhaltsköpfe; Wasser und Aktuell teilen den Messwertbaustein. Originale Schnee-/Stations-/Pegel-/Gezeiten-/Sensorsemantik bleibt unverändert.
- R9: Gemeinsame Planungsfläche und Inhaltsköpfe für Reise, Events und Flugwetter. Ursprüngliche Eingaben, Zeitzonen, EventAdvice und Persistenz bleiben erhalten; Flugwetterabgrenzung ist sichtbar.
- R10: Gemeinsames Beleglayout für Prognosegüte; Parameterqualität verwendet das bestehende AppInfoHint/AppPortalPopover statt lokaler Tooltip-Engine. Keine neuen Scores oder Messsammler.
- R11: Widget-/PNG-Konfiguration, neutraler Ladezustand und Updatehinweis nutzen die gleichen Präsentationsbausteine beziehungsweise Styles. Exportwerte/-geometrie, Service-Worker-Transaktionen, Update-, Offline-, Sync- und Rückrolllogik bleiben unberührt. Keine native Geräte-/WidgetKit-/VoiceOver-Abnahme daraus.

## CSS und Pflichtprüfungen

Kein zusätzlicher Eintrag im globalen Presentation-Manifest. Workspace.module.css ist ein expliziter Komponentenowner. Der ersetzte Current-Hauptknoten rendert keine .current-compact-Klasse mehr. Nur CSS-Selektoren, die diese exakte nicht mehr montierte Klasse außerhalb funktionaler/Attributalternativen zwingend voraussetzen, wurden entfernt. Alle verbleibenden Alternativen, generischen Regeln und fachlichen Farbgeber bleiben erhalten. Vollständiges Inventar: MID_CURRENT_RETIRED_STYLE_OWNERS_2026_12_20.json; 818 entfernte Selektoren in24 Quellen,133987 Quellbytes. Dies allein ist kein Browser-Paritätsbeweis.

Die erste kombinierte lokale Diagnose fand eine verlorene Luftqualitäts-Farbklasse, einen überholten Mountain-Owneranker/Importreihenfolge und die initiale CSS-Grenze. Farbklasse und ursprüngliche CSS-Importreihenfolge wurden wiederhergestellt; der lesende CSS-Ownerprüfer verlangt weiterhin den tatsächlichen Mountain-Root, jetzt WorkspaceSurface. Seine vier ursprünglichen Blocker und safeToDefer=false bleiben zwingend. Keine Budgetanhebung: der neue Current-Owner ersetzt die entbehrlichen alten Rootregeln. Erste dirty-tree-Buildmessung1646604 B initiales CSS/238478 B gzip; neuer exakt commitgebundener Build und vollständige Browser-/Fach-/Native-Draft-/Source-/Signer-/Consumer-/Produktionsgates stehen aus. Historische initiale Fehler bleiben Fehler.

Kompakt/Profi nutzt weiterhin ausschließlich den vorhandenen Profilspeicher. Keine neue Abhängigkeit, Workflow-, Autoritäts-, Rechte-, Kosten- oder Scheduleränderung. Verbleibende Originalfunktionen und erforderliche 1103 Regressionen bleiben verbindlich.


## Kombinierte Vorqualifikation und ersetzte Altverträge

Die tatsächliche Current-/ShortTerm-Oberfläche besteht lokal44 Browserkontexte: fünf Currentgrößen einschließlich320px/200%Text, Tablet, Querformat und Desktop inLight/Dark undbeidenDetailstufen;24Kurzfristkontexte überdreiGrößen,zweiThemesundvierWindeinheiten. TatsächlicheCurrentNowcards samt kontrollierterRadarreihe, Gewitter-/Starkregenaufklappung, Original-AppInfoHint-Portal, Keyboard/Escape, Messwertschalter und90-Minuten-Ersttipper werden gerendert. KeineLivewetter-/nativeGeräteabnahme. Die Browserprüfung ist einmal im bestehenden C14-Regressionsgate eingebunden. NeueQuellenbindung prüft unverändertenDigest währendderAbnahme.

Die erste732erOriginaldiagnose meldete38Fehler: alteCurrent-Root-/Grid-/CSS-Tokenannahmen sowie geänderte Header-/Mountmarker undderjetztCSS-ModulimportierendeSSR-Loader. Fachliche Assertions zuMoisture/Intensität/Radar/Missing/amtlichenWarntexten/Schnee/Skybar/Einheiten/Quellen/Persistenz bleiben erhalten. FrühereCurrentästhetik wird durch denselben Komponenteneigner-Vertrag und tatsächlicheBrowsergeometrie ersetzt; die ursprünglichen1103Registrierungen undfünfPlanermodule bleiben unverändert. KeinAssertlimit wird gelockert. OriginalRadar-Weitergabe imneuenKurzfristmount entfernt: ausschließlichfinalisierte displayHours/displayMinutes15; keinezweiteAssimilation.

Historische Module-/CSS-Goldens bleiben byteidentisch. Nur imhistorischenVergleich rekonstruiert ein expliziter vollständigerVorher-/Nachher-Blob-gebundener Delta die tatsächliche648-Basis; Produktionscode, CSS-Ausgabe, Buildbudget undrealeBrowserprüfung laufen unabhängig amKandidaten. Genau1122 historischeDuplikate undalteCascade-Prüfsumme bleibenbestehen. Aktuell933DuplikateimKandidaten. Die inversenHunks könnenkeineanderenQuelländerungen verdecken: vollständigeBlob-SHAs undeinmaligeAnker sind zwingend. DiesehistorischeAbgrenzung istkeineAbnahmederneuenUI.

FrischeUnit1636PASS/5unverändertebedingteSKIP,beideTypeScript-ProjektePASS. GanzeursprünglicheRegressionen/Build/Budgets/NativeGateketteundIntegrationaufderkommenden tatsächlichen649Stable stehennoch aus. DiesesVorbereitungspaket reserviertkeineVersion undbleibtNOQUEUE/NO_READY.
