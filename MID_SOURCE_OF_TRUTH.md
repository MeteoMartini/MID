# MID v2027.1.2.7 · Schnelleres Radar und stimmiger Regenbeginn

- Gemeinsame Sichtbarkeitsgrenze 0,01 mm für Kopfzeile und Wetterprofil.
- Safari, iPad und native App sind ungeprüft.

# MID v2027.1.2.6 · Neu laden führt zur aktuellen Version

- Ursache des Kartenausfalls: nachgeladene Dateien der Vorversion antworten nach einem Release mit 404.
- Safari, iPad und native App sind ungeprüft.

# MID v2027.1.2.5 · Höchstwerte auf den Niederschlags- und Schneekarten

- Fehlende Werte bleiben unbekannt und werden nicht als 0 gezählt.

# MID v2027.1.2.4 · Neuer Startbildschirm, Glätte bei überfrierender Nässe, Karten ohne Lücken

- Überfrierende Nässe: Stufe 1 bei Frost nach messbarem Niederschlag, Rückblick höchstens 18 h (docs/meteorology/MID_REFREEZING_WETNESS_2027_01_02.md).
- iOS-Startbild bisher nur rechnerisch geprüft, nicht auf Geräten.

# MID v2027.1.2.3 · Flugwetter und Saisonprognose wieder da, klarere Niederschlagssymbole

- NMME-Niederschlag in mm/s wird in mm/Tag umgerechnet; unbekannte Zeiteinheiten gelten als Ausfall.
- Der Rückfall auf CPC-CFSv2 liest HDF5-Dateien weiterhin nicht.

# MID v2027.1.2.2 · Reiseplaner ohne Duplikate, lesbare Widget-Karten, ehrlichere Geländedaten

- Reiseidentität: Ort, Modus und Zeitraum, flexibel zusätzlich die Dauer.
- Overpass-Antworten mit runtime error sind Ausfall, nicht null Objekte.

# MID v2027.1.2.1 · Sparsamere erste RUC-Abfrage

- Replay in Node: fünf parallele Kaltabrufe von rund 310 auf 250 ms CPU. Livewirkung ist noch zu messen; für mehr braucht MID-Data einen kleineren Punktkatalog.

# MID v2027.1.1.24 · Nur aktuelle Blitze auf der Karte

- Fällt die DWD-Lieferung aus, ist das weiterhin nicht von „keine Blitze“ unterscheidbar. Die Darstellung in der App ist nicht im Browser geprüft.

# MID v2027.1.1.23 · Niederschlagsart in beiden Karten, schnellere Prognosefusion, ruhigere Hinweise

- MID_MOUNTAIN_FORECAST_CONTRACT.md: Punkt, Einheiten, Gültigkeit, Herkunft und null für fehlende Werte.
- CPU-Werte stammen aus einer Messung in Node, nicht aus dem Livebetrieb. Echte Geräte, Safari und VoiceOver sind nicht geprüft.

# MID v2027.1.1.22 · Sichtweite, gefühlte Temperatur in der Sonne, lesbare Klimadiagramme

- docs/meteorology/MID_FORECAST_VISIBILITY_2027_01_01.md und docs/meteorology/MID_UTCI_SUNSHINE_2027_01_01.md: Methode, Prüfdaten und Grenzen.
- Bei der Nebelerkennung bringt die neue Sicht keinen Gewinn. Geprüft ist die UTCI-Strahlungsrechnung, nicht die Vorhersage der App. Echte Geräte und Livewirkung sind nicht geprüft.

# MID v2027.1.1.21 · Radar-Nowcast in Radarfarben, DWD-Intensitätsstufen

- docs/meteorology/MID_PRECIPITATION_INTENSITY_2027_01_01.md: Quelle DWD-Wetterlexikon, Tabelle alt/neu und Grenzen der Anwendung.
- Die Intensitätsstufen sind keine amtlichen Warnstufen. Live-Lage mit Starkregen, Safari und echte Geräte sind nicht geprüft.

# MID v2027.1.1.20 · Häufiger aktualisierte Widgets

- Der Widget-Zeitplan ersetzt den Vier-Läufe-Vertrag aus 0.9.85.188 (Auftrag des Projekteigentümers vom 01.01.2027).
- GitHub garantiert geplante Läufe nicht; sechs Stunden sind ein Ziel, keine Garantie. Die Laufabstände sind nach der Veröffentlichung zu prüfen.

# MID v2027.1.1.19 · Genauerer UV-Index

- docs/meteorology/MID_UV_SOLAR_ANGLE_2027_01_01.md: Anpassung an ungeraden Stichtagen, Prüfung an übrigen SURFRAD-Tagen und TEMIS. Keine europäische Messstation geprüft.
- Der UV-Index ist keine amtliche UV-Warnung; fehlende Werte bleiben fehlend.

# MID v2027.1.1.18 · Verlässlichere Karten und Radarwerte

- Der Rückfall greift nur, wenn die native DWD-Punktreihe fehlt oder unvollständig ist.
- Eine fehlende Kachel gilt nie als trocken.

# MID v2027.1.1.17 · Ruhigere Warnseite, ehrlicher Pollenausblick

- Warnstufen, Kriterien, Auswahl und Reihenfolge der amtlichen Warnungen sind unverändert.
- DWD-Pollenflug-Gefahrenindex: endet das Produkt früher, verkürzt sich der Ausblick.

# MID v2027.1.1.16 · Wind an kanadischen Flugplätzen

- ECCC SWOB-GeoMet: Feldnamen avg_wnd_spd_10m_pst10mts, pst2mts, pst1mt. Fehlende Werte bleiben fehlend.

# MID v2027.1.1.15 · Niederschlagsart im Nowcast-Diagramm und im DWD-Radar

- Quelle DWD HymecNG; Klassen laut Legende in der Datei, am 01.01.2027 an einer Originaldatei bestätigt. Verfahren, Prüfung und Grenzen: docs/meteorology/MID_RADAR_PRECIPITATION_TYPE_2027_01_01.md.

# MID v2027.1.1.14 · Schnelle Reaktion auf Tippen, Niederschlagssummen klar lesbar

- Die neue Leseroutine liefert an echten DWD- und OPERA-Dateien vom 01.01.2027 in jeder Zelle dieselben Werte wie jsfive. Fehlende Datenblöcke werden nie als 0 gelesen.

# MID v2027.1.1.13 · Richtige Stationsmessungen in den USA, Kanada und Schweden

- Messwerte werden nur nach der von der Quelle angegebenen Einheit umgerechnet; unbekannte Einheit oder fehlende Messzeit ergibt keinen Wert.
- Nebelrisiko: an 30 unabhängigen DWD-Stationen 2021 bis 2025 geprüft, Brier-Gewinn 0,55 % (95 %: 0,37 bis 0,71); mit Modelldaten nicht geprüft (docs/meteorology/MID_FOG_RISK_VERIFICATION_2027_01_01.md).

# MID v2027.1.1.12 · Bergwetter ohne veraltete Messwerte, Sonnenschein am Polartag

- Höchstalter der Bergmesswerte je Quelle: 6 h Tirol und Bozen, 36 h GeoSphere und SLF, 60 h DWD, 72 h Skigebietsmeldung, 3 h Temperatur und Wind. Es gilt auch für zwischengespeicherte Antworten.
- Tageslänge aus datierten Zeiten: 00:00 bis 00:00 am Folgetag sind 24 h, am selben Tag 0 h.

# MID v2027.1.1.11 · Eigene Wetterstation: nur frische Messwerte

- Netatmo-Werte gelten je Modul höchstens 45 Minuten und nur bei erreichbarem Modul; fehlende Werte bleiben fehlend (docs/meteorology/MID_NETATMO_FIELD_TRUTH_2027_01_01.md).

# MID v2027.1.1.10 · Warnungen im Ausland genauer, Lüften und Wassersport richtig bewertet

- Eine leere MeteoAlarm-Punktkachel schließt ein Gebiet nur aus, wenn dieselbe amtliche Ebene die Geometrie jedes Kandidaten belegt; sonst gilt der bisherige vorsichtige Rückfall.
- Lüftungsfenster prüfen Regen, Wahrscheinlichkeit und Böen in der Stunde, die das Fenster abdeckt (Werte gelten für die Stunde vor dem Zeitstempel).
- Der Faktor 1,5 über der persönlichen Grenze (Wassersport) ist eine eigene, nicht an Beobachtungen geprüfte Festlegung.

# MID v2027.1.1.9 · Radarzeiten ab jetzt, richtige Niederschlagsart in Hinweisen, genauere Messkarte

- Push-Niederschlagsart stammt aus den Modell-Viertelstunden höchstens 30 Minuten um den Radarbeginn (eigene Festlegung, nicht an Beobachtungen geprüft); gefrierender Regen hat Vorrang, ohne Modellsignal gilt 'Niederschlag'.
- Radarvorläufe zählen ab Abruf; Textstufen 5 Minuten bis 30 Minuten, danach 10 (docs/meteorology/MID_NOWCAST_TEMPORAL_RESOLUTION_2027_01_01.md).
- Der Messhöchstwert wird nur veröffentlicht, wenn alle Stunden im 1-km-Original vorliegen.

# MID v2027.1.1.8 · Niederschlagsart korrigiert, Karten und Planer verbessert

- Promovierte Main=Stable v2027.1.1.7 22f59db89fc663d450c9d70ffbd29d417d3846fa.
- Fachübergaben an #1634, #1636 und #1640.
- MID-Data 7787cbe9d0666f629f49e2d1a50af34aafcb33c1 unverändert.

# MID v2027.1.1.7 · Schneeregen und genauere Regenzeiten

- Promovierte Main=Stable v2027.1.1.6 e5116a0f2bc879eb1b7d756ee56a5413b101d58b.
- Fachübergaben an #1635, #1637, #1638 und #1639.
- MID-Data 7787cbe9d0666f629f49e2d1a50af34aafcb33c1 unverändert.

# MID v2027.1.1.6 · Mehr passende Regionalmodelle und stabilere Vorhersage

- Promovierte Main=Stable v2027.1.1.5 f3bc9b122c5360b7c72f28866e98afd8f144546e.
- Fachübergabe an #1629; Owner-Issue #422.
- MID-Data 511508ab45f71b8f2a400ff753170bdb38a05808 unverändert.

# MID v2027.1.1.5 · Klarere Auswahl, lesbare Windkarten und Reisewetter für die richtige Höhe

- Promovierte Main=Stable v2027.1.1.4 d7c0808e19ac59c985f3b447941ca62d8b3f8aad.
- MID-Data 511508ab45f71b8f2a400ff753170bdb38a05808 unverändert.

# MID v2027.1.1.4 · Schnellere Veröffentlichung bei gleichem Prüfumfang

- Promovierte Main=Stable v2027.1.1.3 e2efda2a16e6695e57486291b0c83a4617d71da3.
- Vorstufen #1395 und #1413 auf Stable seit 2027.1.1.2.
- MID-Data 511508ab45f71b8f2a400ff753170bdb38a05808 unverändert.

# MID v2027.1.1.3 · Gemessener Niederschlag am richtigen Ort und ehrlichere Modellgewichte

- Promovierte Main=Stable v2027.1.1.2 d0f572a26601c3480978de4526ccc3f6b2429f1b.
- Fachübergaben an den PRs #1620, #1623, #1624, #1626; Owner-Issues #1045 und #422.
- MID-Data 511508ab45f71b8f2a400ff753170bdb38a05808 unverändert.

# MID v2027.1.1.2 · Aktuelle Build-Werkzeuge und strengere Höhenprüfung im Flugwetter

- Promovierte Main=Stable v2027.1.1.1 69faa36b0f7cdbef89fb6b293418cca89255b501.
- Donoren: #1395 5bf1b4e85c81a5fedaf997fdeaf7426b0ffdf74d, #1413 e3df542492f33710e68ed8466ecc97096318ef8a, #1621 d501e14880b797920df066e3edc38960d88d3619, #1512 fe86972b42c27c3ff27aad201aa6bb0086c0bbe3.
- MID-Data 511508ab45f71b8f2a400ff753170bdb38a05808 unverändert.

# MID v2027.1.1.1 · Flugwetter: fehlende Höhenangaben gelten nicht mehr als Entwarnung

- Promovierte Main=Stable v2026.12.31.3 839902975ef226d7889cb66f56d39ca86fd33d6b / efa8c8791fc64b72fddad02eafa5d1e1bd1b4eab.
- Übernahme am Owner-Issue #446, Kommentar 8268793911; keine Überschneidung mit #1617/#1618.
- MID-Data 511508ab45f71b8f2a400ff753170bdb38a05808 unverändert; neuer Science-Pin erst nach Promotion und Eigentümerfreigabe.

# MID v2026.12.31.3 · Wetter im Umfeld: aktuelle, nachvollziehbare Wolkenbilder und robuste Karten-Fallbacks

- Promovierte Main=Stable=Tag v2026.12.31.2 b29772120b425c45d76a857bd35fd914bd802d68 / 6791e64f8a322b157b54ec1d3874b2617057e256; Katalog505493101 publiziert 14:57:57Z. Source52982947654/1 SUCCESS, Bot52984152136/1 SUCCESS, Installer52984298243/1 SUCCESS inkl. 10/10 unabhängige Regressionen, Worker/Pages2/Finalizer/Katalog. Separate .31.2-Vollrevision/Postqual und Live-Smoke zum Targetset separat zu prüfen.
- #1610 ursprüngliche Fachübernahme #8248736905 / #8248872892, native Fixture-Ergänzungen #8249029100/#8249069604, Stable-Anschluss #8251861254, LC-Übernahme #8252081237, Frühqualifikation #8256984772, interaktiver Doppelclaim #8257259910. Donor a02323779d9776d9c484963d17e4ea50f11aca85 / 470fd308de1079588ed9818fe6971eb7032aaed5. Vor Target neu geprüft: 7/7 Ausgangsblobs/Modes gleich im promovierten Tree; 19 vollständige andere offene PR-Inventare, keine Überschneidungen. Donor verbleibt bis Stabletransfer.
- MID-Data unabhängig 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, kein neuer Publisher und keine Autoritätsänderung. UTC-Zielvorschlag, keine Versionsreservierung/Queue/Ready; #1536 separat gesichert geparkt.

# MID v2026.12.31.2 · Flugwetter: aktuelle, historische und unvollständige Gefahrenlagen klar unterscheiden

- Promovierte Main=Stable=Tag v2026.12.31.1 9897bb885dac02e87114c4a7e5ff14f10cbce685 / d5af70ed378c52da3bebcfb517647f780c77fb39 Katalog505112848 publiziert 08:43:07Z. Source52930223965/1, Bot52931555616/1, Installer52931719353/1 SUCCESS, natürliche Vollrevision52953194837/1 SUCCESS. Separate Postqual52933509340/1 FAILURE wegen OIDC/JWKS, keine Replay-Autorisierung.
- #1045/8254654137 ursprüngliche Übernahme, #1045/8254545659 RED, #1045/8255198461 Coverage-RED, #1045/8255427071 Testvertrag. Donor #1611 061ec3dd0cc0db25f2fafe2aa62a2299094476b2 / 9cab6f99cfcf582a7f4cdb0c39e07aacaa6d8da3, original QA 52974205653/1 und SHA52974205676/1. LC-Claim #1611/8256169615; #1610 unverändert Prep1; #1611 Donor bleibt bis Stable-Transfer.
- MID-Data unabhängig: 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8. UTC-Zielvorschlag, keine Reservierung oder Ready.
- Erste vollständige Target-Revision 52979220514/1, core-3/4 164034045619 RED: Main JS 1.500.193/1.500.000 B. Keine Budgetanhebung. LC-Folgeübernahme #1612/8256494256; erneute native Vollrevision am korrigierten Head erforderlich.

# MID v2026.12.31.1 · Sichtweite und Nebel: zuverlässige Angaben bei fehlenden Daten

- Promovierte Main=Stable=Tag v2026.12.30.7 ada8a6d2ffa236fd305489e23138c2693997c28c / 05f37dce0c13391217fa105b93c3b2531a693f84, Katalog504765468 01:32:17Z. Source52874564447/1, Bot52875644741/1, Installer52875851870/2 nach einmaliger automatischer Selbstheilung52877440532/1, Stable-Revision52879286594/1 und Postqual52879344122/1 SUCCESS, aktueller Browser-Smoke 7-Tage-Ansicht und aufklappbare Tagesdetails v2026.12.30.7 bestätigt. Keine vollständige physische QA.
- #422/8246856300 Scope-Übernahme; #1607/8247105040 interaktive LC-Übernahme, #1607/8247390723 Product-Review, #1607/8247564030 Scope-Nachtrag drei bestehende RUC-Tests; alle achtzehn vollständigen Fremd-PR-Inventare keine Pfadüberschneidung, #1536 separat. #1607 bleibt bis belegtem tatsächlichen Stable-Transfer Donor; #422 bleibt Sammelissue. Data main 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, unabhängig. Nur UTC-Zielvorschlag, keine Reservierung/Ready.
- Fachoriginale #422/8237848860, #8242367224, #8243597241, #8244643626, #8245825399; unabhängige Folgearbeit #422/8247361849 bleibt separat.
- Finaler Donor-Commit #1607 4e9938f901d40ed95128ea9ae285bfc72b0cdc3f / d7eafca917897abfb639565d66c0d645c7d79045, neuer Native Draft 52923962354/1 + SHA52923962103/1, exakter [Fortsetzungsbeleg #1607/8247678056](https://github.com/MeteoMartini/MID/pull/1607#issuecomment-8247678056).
- Original Native gezielte Regression und vollständiger Unit-/Coverage-Pilot 52923962354/1 SUCCESS, SHA52923962103/1 SUCCESS am exakten Donor-HEAD 4e9938f901d40ed95128ea9ae285bfc72b0cdc3f. Target-Transfer-Claim #1607/8247756678; keine aktuelle Queue. Frische Datenbeobachtung: independent Fast52922759306/1 HTTP404 beim unveränderlichen Pointer-Lesen; folgender natürlicher independent Fast52923986376/1 SUCCESS, keine manuelle Wiederholung.

# MID v2026.12.30.7 · Prognose-Cockpit: zuverlässige Detailansichten bei Offlinebetrieb und Updates

- Promovierte Stable 2026.12.30.6 Main=mid-stable=Tag 1de5f551a4d7c741ff20040b5161f99b4f61e80c / ad97b888dc8a77ae4a27d9725e2901670b68f802, publizierter Katalog504634041 23:15:33Z; Source52854765349/1 und Bot52856003559/1 SUCCESS, Installer52856196035/1 FAIL isolierter Watchdog, einmaliger Self-Heal52857980558/1 und vollständiger Installer52856196035/2 SUCCESS, eigener Live-HTTP200 Version .6, Worker .3 unverändert und Smoke OK. Folge-Vollrevision/Postqual beim Targetset noch im Lauf.
- Originalbefund #422/8236350444, Claim #422/8237196559, aktualisierte Neuqualifikation #422/8237736094, geprüfter Patch #422/8237483553. .6 Originalblobs b9215d5c840adbf4deac7bf345db1d66ebf8157c / 7c0d8a7d912f435f64a32a875ce98d5e3a6ef75f; Kandidatenblobs 714c2eb69ba4395a78489a6a0ec7e09b9029102f / 40f5b6a1d4a59814b4af0502932aedb81c4a1744. Alle 18 offenen PR-Headinventare unverändert, andere Prep #1536 separat.
- Data main 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, unveränderte unabhängige Datenpipeline. Vollständige Native-, Source-, Installer-, Signer-, Consumer-, Worker-, Pages-, Stable- und Katalogpflichtgates bleiben verbindlich; physische Geräte-/VoiceOver-QA getrennt ausweisen.
- Scope-Ergänzung am #1605/8237915542, Originalblob 25b1a9b25a0b9ba74ac1a5382ceee01f89f35883, neuer Fixtureblob 180f4b4e365727e0af631708865007c819914267; 18 vollständige Fremd-PR-Inventare inkl. Renames ohne Konflikt.

# MID v2026.12.30.6 · Mobile Navigation: stabiler Abstand zum unteren Bildschirmrand

- Promovierte Stable 2026.12.30.5 Main=mid-stable=Tag acef030931e2f0277ce128092bcf93a10fbcf4be / 3f82529496abe0277326d58d97f6265cd2d2f538, Katalog504552557; Source52842237382/1, Bot52843683328/1, Installer52843928093/1, Stable-Vollrevision52845678022/1, Postqual52845750700/1 SUCCESS.
- Ursprungsbefund #422/8217605682, exklusiver LC-Claim #422/8236115394. Originalblobs 72e17ed18ebb64ade5e5e2c628d26f5d2151202c (Hook) und ef90e15c0fc0510b745c587334ba2f086783e3aa (Test). Kandidatenblobs 6e4d61bb4856924749e177b331e4ecb3b3a2a512 und a54e8ad4e2264edec3f5b609306fddd3987fbd51. Kein Pfadkonflikt mit den 18 offenen PRs; #1536 separat.
- Data main 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, Full52847162939 SUCCESS; unabhängige Datenpipeline unverändert. Native Vollrevision und echte Produktiv-/Geräte-/VoiceOver-QA bleiben vor bzw. nach Veröffentlichung getrennt zu belegen.

# MID v2026.12.30.5 · Niederschlag: konsistente Intensität in Stundenansicht und Wetterpiktogrammen

- Promovierte Stable 2026.12.30.4 Main=mid-stable=Tag 6ffb5ce4d5cc83b8861e0ee13f74d2a0f10b2e0e / dc6b91cf54d6b7b9f230035bb36633eae572147a, Katalog504453610; Source52823735984/1, Bot52825110254/1, Installer52825278428/2 SUCCESS. Recovery getrennt. #1593 nach verifiziertem Transfer geschlossen.
- Donor #1597 Head a4d68e5500185dcc3550d96bdb9d4c418e77ccf2 / 4d53fc9d43d42dc181e326958ffaa9da1c2c98ad, Basis tatsächliche .4. Fachübergaben #1597/8233895343 und #8233967904, LC-Intake #8234099282, Claim #8234508632. SHA52832353173/1 und Draft52832353186/1 SUCCESS, 2475 PASS/3 SKIP, gezielte Piktogrammregression grün. Copilot ohne Quote, keine offenen Reviewthreads.
- Native Vor-Target-Revision #1600 52836950151/1 SUCCESS 20:57:58Z; 10/10 Pflichtshards/1101 registrierte Ausführungen, Chromium/WebKit, SHA, CodeQL und MID CI verify, Budget167 Dateien / 1936516 B gzip / 4593259 B Medien. Synthetischer Revisionscommit b02d5ade27f6073815674c20dde7929a338ee45e signiert mit exakten Eltern und Donortree. QA-only #1600 ungemergt geschlossen (#8234517129). LC-Gegenprobe: 27440 Direkt- und 27440 explizite Dauervergleiche, 658560 Slotvergleiche, 0 Mengenänderungen, 1200 Missing-/Invalid-Dauer-Fallbacks, 672 echte stark/24 WMO82 unverändert. Originales technisches Fehlerbild 0,9 mm/h Callback-Index1: alt stark, neu mäßig. 63 Warn-/Hazard-Blobs unverändert.
- Data main 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, native/independent Full/Fast grün. #1536 disjunkter Prep separat. Ausstehend: endgültige Target-QA, Produktiv-/Geräte-/WidgetKit-/VoiceOver-/Partnerabnahme, unabhängige Beobachtungsverifikation.

# MID v2026.12.30.4 · Temperatur: konsistenter Stundenverlauf bei unveränderten Tagesextrema

- Promovierte Stable 2026.12.30.3: Main=mid-stable=Tag 9cc06e3ecee04dbc06d7841f2b9359161b28ddef / Tree c9f27815d20c35ee0cec225ce654b93c807548b4, Katalog504328816; Source52804968637/1, Installer52806697651/1, Stable-Vollrevision52809319847/1, Postqual52809421661/1 SUCCESS. #1589 nach verifiziertem Transfer geschlossen.
- Donor #1593 Head 56be831f3f7aef2ca8da1cf1fe43b8a79e7ccad6 / Tree 2bc4b74403608c7658f93846ba3685feed8ff423, alleiniger Parent Stable. Fachübergaben #1593/8230826848, 8230885044, 8230938721; LC-Übernahme 8231307251, interaktiver Claim 8231608167. Intake52814291590/1, Vitest52814291739/1: 2475 PASS, 3 SKIP; 87/87 spezifische Tests. LC-Gegenprobe: 3024 Identitätsfälle, 12096 geänderte Extrema, 6048 Wind-/Böenvergleiche und zwei fehlende Eingaben unverändert korrekt. Copilot ohne Quote; Pilot-Diagnose Findings-or-failure, keine pauschale Scanner-Freigabe.
- Originale vollständige lesende Vor-Target-Revision #1594 52817687795/1 terminal SUCCESS 19:04:26Z, 10/10 Pflichtshards, 1101 registrierte Ausführungen, Chromium/WebKit, SHA, CodeQL und MID CI verify inkl. Buildbudget (1.936.551 B gzip, 4.593.259 B Medien); signierter synthetischer Revisionscommit 0132cf97fbb89beeedca14b3b03470aa9e94c422 mit exakt Stable/Donor als Eltern und Donortree. QA-only #1594 danach ungemergt geschlossen (#8231637186). Drei separat ereignisabhängige Jobs SKIP; keine Freigabe aus der QA.
- MID-Data unverändert 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8. Physische Geräte, WidgetKit/VoiceOver, Partner-/Produktiv-/Live-Abnahme des neuen Stands noch offen.

# MID v2026.12.30.3 · Niederschlag: verlässliche Mengen und eindeutige Datenverfügbarkeit

- Promovierte Stable 2026.12.30.2: Main=mid-stable=Tag 3d7288a0298a850355cff207678334187685939f / Tree eed8e1915e6a754d02ca12788ebecf5f4d4fa77d, Katalog504021712; Installer52764064377/1, Stable-Vollrevision52766474089/1, Postqual52766568252/1 SUCCESS.
- Donor #1589 Head36c6f02143f569e76ea33f3e5a40cc32e371b5fc / Tree cd6448f9162101c3b84ac1840b54b65e76a65804; Fachowner-Abschluss #1589/8226357203 und #8226416812, LC-Gegenprobe #8226087028 (7/7 unabhängige Kontrollen). Intake52781483435/1, Draft52781483407/1 (2469 Unit PASS/3 SKIP), RUC52781483676/1 SUCCESS. Lokal 51/51 Browseraufrufe dokumentiert, neun historische Zusatzdiagnosen auf Stable ebenfalls fehlgeschlagen, kein Waiver.
- Originale vollständige lesende Revision #1590 52794679515/1 terminal SUCCESS 16:53:28Z, 10/10 Pflichtshards, 1101 registrierte Ausführungen / 1097 Basisprogramme, CodeQL, Revisions-SHA und MID CI verify einschließlich Buildbudget (1.936.444 B gzip, 4.593.259 B Medien), kein HIGH/CRITICAL-Befund verfügbarer Advisory-Pfad. RUC52794679519/1 SUCCESS; synthetischer Revisionscommit 3c4b04ae2538f6142f052efba224680b713f73c7 mit exakt Stable/Donor als Eltern und identischem Produkttree. QA-only #1590 danach nachweislich ungemergt geschlossen (#8228172940). Keine Freigabe aus der QA.
- MID-Data unverändert 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8; LC-Claim #1589/8228152113. Physische Geräte, WidgetKit/VoiceOver, Partner-/Produktiv-/Live-Abnahme noch nicht durchgeführt. Vorbestehender Widget-Tagesgangbefund #422/8228125933 separat.

# MID v2026.12.30.2 · Widget-Diagramme: klare Niederschlagsphasen und Legenden

- Promovierte Stable 2026.12.30.1: Main=mid-stable=Tag 1bfddfebabbfb01cf9018e4a502aad144a33f038 / Tree 4b9dac617c847a4c66651c4934d5a34491dcff08; Katalog503773539, Installer52730291526/1, Stable-Vollrevision52732330087/1, Postqual52732403342/1 SUCCESS.
- Donor #1584 Head171fd19f97033f641cdcd77e008b8a0d18df0d8b/Tree c153415c940bd5f9a95df901740d9215b66d74bc; LC-Transfer 473d7c05df03376154ee59d46871ab9c45cd4518/06659c7b1c1d2e05485ad76763643fc00d9970a0; korrigierter Produkt-Head #1587 21c285afc8cce74948ecc954801bd13fce522a90/3530a8743831a53ab67c74d8dffb39176d419293. Native Intake52753056859/1 und Draft52753056834/1 SUCCESS; Original-Job163274574520 18 reale Keyboard-Plotprofile und 12 echte Legendenkontrollen, 5.948:1 minimaler Text-/3.395:1 minimaler Fokuskontrast.
- Original-Vollrevision52756557116/1 terminal SUCCESS 13:18:21Z: alle 10 Pflichtshards, CodeQL, exakter Revisions-SHA und abschließendes MID CI verify einschließlich Produktionsbuild, Dependency Audit ohne HIGH/CRITICAL-Befund und Größenbudget grün. Synthetischer Revisionscommit e30fc7312a8a8c7a9a261ea7b481bb74bf7ce8b8, Eltern 1bfddfebabbfb01cf9018e4a502aad144a33f038 und 21c285afc8cce74948ecc954801bd13fce522a90, identischer Tree 3530a8743831a53ab67c74d8dffb39176d419293; gezielte QA und tatsächliche Browser-Matrix, kein Ersatz der abschließenden Finalhead- oder Live-Prüfung.
- MID-Data unverändert 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, keine Release- oder Datenpublisheränderung. LC-Claim #1587/8221877948. Live-/physische Geräte-/WidgetKit-/VoiceOver-QA noch nicht durchgeführt.

# MID v2026.12.30.1 · Modellstand: klare Herkunft der Wetterprognose

- Promovierte Stable 2026.12.29.10: Main=mid-stable=Tag 05d95ac9b6ad5e2ff275f09f8bc3004d73eab210 / Tree 9f62726479b718f66b0b96547607296c00a626f8; Katalog503652437, Installer52713051519/1, Stable-Vollrevision52714769150/1, Postqual52714850296/1 SUCCESS.
- Donor #1581 Head58b0983c2f1493f2d0784be14ccc6d68c81b6b51/ae85733ecd00f0eaec088f993aa6d100348ab54c; originaler Transfer bb0562be35b1cb349875d07a755773568fe5ee67/2877ca5b857cc1909e1002b9b0bea83d2d273bad, anschließend #1585 Head0595eba2ee4fc9a1f49fd9dc4bfc63d4d19be1f7/dfcce3ec75d819d5fe12f7d07d85ecdf9b76bceb. Lokale/Remote-Blobgleichheit, RED→GREEN und Nachweis #1585/8216751550; frische Native Draft52723190168/1, Intake52723190150/1 SUCCESS. Original-Vollrevision52723192613/1 terminal SUCCESS: 10/10 Pflichtshards, CodeQL, exakter Revisions-SHA und abschließendes MID CI verify einschließlich Produktionsbuild und Größenbudget grün. Synthetischer Revisionscommit105137de2b35f0a037e310a7b8cb844d7bef8ab8, Eltern 05d95ac9b6ad5e2ff275f09f8bc3004d73eab210 und 0595eba2ee4fc9a1f49fd9dc4bfc63d4d19be1f7, identischer Tree dfcce3ec75d819d5fe12f7d07d85ecdf9b76bceb.
- MID-Data unverändert 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, keine Release- oder Datenpublisheränderung. LC-Claim #1585/8216954422.

# MID v2026.12.29.10 · Verlässliche Browser-Prüfungen für Ensemble-Diagramme

- Promovierte Stable 2026.12.29.9: Main=mid-stable=Tag 5281b740dc35bc0ea7d447d738735be25303d78c / Tree ea16379fac29442bf3c07f8e9316f14c95e07d6e; Katalog502992969, Source52604174120/1, Bot52605673890/1, Installer52605903873/1, Stable-Revision52608279681/1 und Postqual52608380580/1 SUCCESS. Live-Abnahme #1578/8199127812.
- Donor #1580 Head 5ae96fe500bf959ab5cda3bba0a80c56f4d93dca / Tree a7d86cedc5fa7e5942558ad7721113e200e023f4; #1582 Vorqualifikation c421707de796c3bcd77971e8d764aee31dc175fe / 0ca8f3b0c781a9e3db5fde7fa9609c0797e7c730; Original-Draft Intake52621850347/1, Unit/Targeted52621850440/1, A/B52621850441/1 mit 20/20 Gruppen und 2202 Testausführungen SUCCESS; keine Reuse-/Releasefreigabe. Vollständige frische Qualifikation erforderlich; #1580 erst nach tatsächlichem Stabletransfer und #1560 erst nach echter Nightly-Abnahme schließen. LC-Claim #1582/8201869858.
- MID-Data unverändert 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, Worker-/Datenpublisher unverändert.
- Original Source-Fail 52632743771/1, Job 162874930352, Step 7; Registry- und Offline-Lock-Provenienz #1582/8209070848, #8213295903. Bestehende Target-Reservierung unverändert; echte Korrektur im selben Train.
- Originale Vor-Merge-Sicherheitskorrektur: Ready #1582 HEAD 070c0be64c68b9c0e412facd725d4acd03767392 / Tree 523560345f44f7304455454f643ec9bc8aa6f196. Source 52704551500/1, A/B 52704551474/1, Unit 52704551683/1, Intake 52704551696/1 SUCCESS, jedoch keine Veröffentlichung: Publisher 52707188795/1 Job 163120356568 HOLD_UNVERIFIED, sämtliche Schreibschritte übersprungen. Promovierter Fan-in unverändert isoliert auf dem vollständigen 16-Run-Originalinventar reproduziert: derselbe Commit war bereits QA-Head #1583 (Source 52701409391/1 SKIPPED, A/B 52701409330/1 SUCCESS); die History enthält fremde PR-/Branch-Identitäten auch nach Schließung. Der strikte Identitätsabbruch ist richtig. Die früheren QA-/Source-/A/B-Belege bleiben ausschließlich historische Evidenz und begründen keine Freigabe. LC-Originalnachweis #1582/8214629240.
- Verbindliche Provenienzkorrektur für die bestehende Target-Reservierung: ein eigener, ausschließlich mit #1582 verbundener Fast-forward-Commit mit dieser tatsächlichen aktualisierten Originalevidenz; nicht nochmals als separater QA-PR publizieren. Vor Ref-Aktualisierung vollständiges GitHub-Run-Inventar für den neuen Commit, eindeutige PR-/Branch-/HEAD-/Base-Identität, Parent-/Tree-Readback und weiterhin Main=Stable=promovierte Ausgangsbasis prüfen. Neue native Source- und erforderliche A/B-Gates ausschließlich auf diesem Head; alle nachfolgenden ursprünglichen geschützten Gates bleiben Pflicht. Kein neuer Claim/Ready/Queue/Producer, kein manueller Retry, kein Filter fremder Run-Identitäten, keine Löschung ursprünglicher Runs und kein Wechsel des Release-Targets. #1580 bleibt bis Stable-Transfer, #1560 bis Live-/Nightly-Abnahme offen.

# MID v2026.12.29.9 · Markante Niederschlagsformen in Wetterpiktogrammen zuverlässiger priorisieren

- Promovierte Stable 2026.12.29.8: Main=mid-stable=Tag 1862a0b7875a596e958cab21aa5b34b3c85f891c / Tree 25cf8a8b46be847c278b94f2db6595db676970ee; Katalog502933705, Source52596003288/1, Bot52597399668/1, Installer52597584633/1 und Postqual52599818063/1 SUCCESS. Native Wakeup52599818061/1 PROMOTION_OBSERVED_BACKLOG_REFRESHED; Live-Abnahme #1575/8197939815.
- Donor #1577 Head a759a9e77cea5ddc625351920a0931d28f6fa5d2 / Tree 5e77ee30d4866413863d414125bcd1fdaa4da097; Scope/Owner #1577/8197923798. Beide Produktbasisblobs .7/.8 gleich; Donorblobs c9d2ae516d2126bb20de9be190cd8d3d5aa062cc / 92ccc463ec8935aa7ea50c73245d603c634747bc. Native Pilot52593538810/1, Intake52593538869/1 SUCCESS. LC unabhängiger Rang-/WMO-Abgleich #1577/8197171052 und /8197213354. Donor erst nach tatsächlichem Stable-Transfer schließen; #422 bleibt übergreifend offen.
- MID-Data unverändert 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, Worker-/Datenpublisher unverändert.

# MID v2026.12.29.8 · Verlässliche Erkennung veröffentlichter MID-Versionen

- Promovierte Stable 2026.12.29.7: Main=mid-stable 5c891855448a28d97ba4fff316917489dd83f130 / Tree f1527c308ac84ff35ce361242adeb462ab05e59f; Katalog 502876141, Source 52587544690/1, Bot 52589090514/1, Installer 52589270883/1 SUCCESS, Postqualifikation 52591580848/1 SUCCESS. Vier Originalblobs #1569 exakt übertragen; eigene Live-Abnahme separat.
- Donor #1574 Head 1dbefb2754f4cc34f2a97d01e3a7ba75e6241f62 / Tree 5fbcb75a824c68ecdc35f3bb9f20912926b184fb; Scope-Pin #1574/8196619590, ursprüngliche Originale #526/8195525494 und #526/8195819339. Zwei fachliche Basisblobs .6→.7 unverändert. Donor erst nach tatsächlichem Stable-Transfer schließen.
- MID-Data unverändert 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, Worker-/Datenpublisher unverändert.

# MID v2026.12.29.7 · Verständliche Niederschlagsphasen in Diagrammen

- Promovierte Stable 2026.12.29.6: Main=mid-stable 1085bfa07bd4fdf2eb797e053e1ffaa4547feee9 / Tree 4b5a5128710c6841f20d67e5d7477f97e498e811; Katalog 502808287, Source 52577907474/1, Installer 52579514127/1, Nachqualifikation 52581740756/1. Live-Abnahme #1570/8195322786; DWD WFS Bonn und MID stimmen überein.
- Donor #1569 Head 0747090d98716c42d2b38b90ca0ce9c2065aee20 / Tree 587968f1dbaf5230e313ee4ae57bd9e99a4f2ae5; LC-Übernahme #1569/8195296232; vier Basisblobs unverändert von .5 auf .6, vier Zielblobs exakt übernommen. Keine Änderung src/precipitation.ts oder anderer Fachpfade; Donor erst nach Live-Transfer schließen.
- MID-Data unverändert 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8, Worker-Datenversorgung getrennt, kein Worker-/Datenpublisherwechsel.

# MID v2026.12.29.6 · Kohärente Wolkenschichten in der Wetterfusion

- Promovierte Stable 2026.12.29.5: Main=mid-stable d7b3989f4e14820f4b611c0e88366858bcf1f507 / Tree 4f9d321b5fd7d4a2c25651fced9b282f10392216; Katalog 502664750; Installer 52559738838/1. TLS-Recovery #526/8193451153 mit erfolgreicher öffentlicher Web-/Worker-/Update-Prüfung.
- Original #1568 (Issue #1045): cdebc8f5498766741568296fb8f63ad6dd589db3 / Tree 8cacd40114765540ec80ae589072dcbc5de71c74; ursprünglicher kanonischer Transfer 0c2fe17bf538a15b514c2ba7dc2ecef5137cfa45 / d5b81eec1493a68f7f6269263844405ec6c5d019 exakt 3 Originalblobs. Unabhängiger Review-Fix nur src/forecastFusion.ts und bestehender Unit-Test; ursprünglicher Interaktionsregressionsblob bytegleich. Native Draft-Vollrevision 52565923575/1 und Draft/Unit 52565926098/1 historischer Donorbeleg, frische kanonische Qualifikation erforderlich.
- MID-Data unverändert 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8; keine Änderung amtlicher Warnquellen, Worker oder Datenpublikation. #1569 separates Folgepaket.

# MID v2026.12.29.5 · Evidenzgebundene Temperaturkorrektur und robustere Windrichtung

- Promovierte Stable 2026.12.29.4: Main=mid-stable c1d724d00926e5bd98a973d5bc3ecc2aa349df16 / Tree 146f88ea766620c4131e5d831bee574e4b9cb195; Katalog 502598176; Installer 52550111925/1.
- Original #1558: bb8cf1ca9da4aef4e2dfa31ca02f8cf19a7d892e / Tree 855566a39a30d3c3449847282a9e8c0fbd96bb03; 27 exakt übertragene Blobs; alle Ausgangspfade auf .4 unverändert. Draft-QA 52541417144/1 und 52541416962/1 nur historische Donor-Qualifikation, neue vollständige QA erforderlich.
- MID-Data unverändert 511508ab45f71b8f2a400ff753170bdb38a05808 / 94858e46260ae173925f06979b9f386aee8acef8; wissenschaftliche Kontrollserien 6–9 rein lesend. Keine operative Aktivierung neuer Modellgewichte; #509 bleibt für weitere Modellqualifikation offen.

# MID v2026.12.29.4 · Robustere Worker-Veröffentlichung und konsistente Modelldaten

- Stable 2026.12.29.2: 9d448182ca9955185a61f81fc93667bdb1fba93e / Tree 196785772f86d4b415c4e168ae6d5cfd35cddc2a. Installiertes, nicht promoviertes Main 2026.12.29.3: 676821ff6e99d68fda9bf629757ab59150d72c30 / Tree f0cfe4f5e272329c96368314b061068dcbd171cb.
- Installer 52486456776/1, Originalmerge a7395af2bd90bdead69d4a61738a989dd235423a. Self-Heal 52488416342/1 ohne Retry. Keine Übertragung früherer Freigaben.
- MID-Data 511508ab45f71b8f2a400ff753170bdb38a05808 / Tree 94858e46260ae173925f06979b9f386aee8acef8 unverändert. Donoren erst nach Stable-Transfer schließen.

# MID v2026.12.29.3 · DMI DINI: regionaler Modellbezug und eindeutige HARMONIE-Quellen

- Promovierte Stable 2026.12.29.2: Main=mid-stable 9d448182ca9955185a61f81fc93667bdb1fba93e / Tree 196785772f86d4b415c4e168ae6d5cfd35cddc2a; Katalog 502030398.
- Donor #1554 Head d638cae1fecbd1f2807cacfd5dc1e990e75027a7 / Tree 7707bc32a150995313b400be821b876c2801e5a9. Revision 52478695552/1 und Draft 52478694896/1 historische Donorbelege; kanonischer Kandidat benötigt frische vollständige Qualifikation.
- MID-Data 511508ab45f71b8f2a400ff753170bdb38a05808 / Tree 94858e46260ae173925f06979b9f386aee8acef8 unverändert. Donor erst nach Stable-Transfer schließen.

# MID v2026.12.29.2 · Belastbare Ensemble-Bandbreiten aus Modellmitgliedern

- Promovierte Stable 2026.12.29.1: Main=mid-stable b1981c983f7803afaf34524bf33e25c52b0dd21b / Tree c50102fd8710978e5538c5a180b514cb317e8277; Katalog 501678246.
- Donor #1549 Head 6f4366708d3a4eaaea33aa6b1ba22de6a8031b39 / Tree 7f16ec7f58da5da5bc8fbaf72db0ab0ff652665e. Revision 52416341113/1 und Draft 52416338898/1 sind historische Donorbelege; kanonischer Kandidat benötigt frische vollständige Qualifikation.
- MID-Data 511508ab45f71b8f2a400ff753170bdb38a05808 / Tree 94858e46260ae173925f06979b9f386aee8acef8 unverändert. Donor erst nach Stable-Transfer schließen. Keine neue empirische Prognosegütebehauptung.

# MID v2026.12.29.1 · Aktualisierte technische Prüfungen der Wetterdaten

- Tatsächliche Stable 2026.12.28.6: Main=mid-stable 51e125869a5d935702189c6b6dbe7abdd2888275 / Tree c929ddadb2e8554ceaf57dc4e92e756c22d5ee8d; Katalog 501597837.
- Donor #1545: 0c4f7ef9c73b5f6ad902eaf601db2aa03628feaa / Tree 1c5d685fa1a63aec96062e769745149eac1721e5. Vollrevision 52410795259/1 und vier lesende RUC-Originale sind Donorbelege; kanonischer Head benötigt frische vollständige Qualifikation. MID-Data 511508ab45f71b8f2a400ff753170bdb38a05808 unverändert.
- Donor erst nach Stable-Transfer schließen. Keine neue empirische Prognosegütebehauptung.

# MID v2026.12.28.6 · Konsistente Wetterfusion für den gewählten Standort

- Tatsächlich promovierte Basis2026.12.28.5: Main=mid-stable39dfd4abfe9a5a527f7e5de316c2861e82f08ffe /Tree3fd89667028f4ae3e737b47a3367b8e8d60f4aca; Katalog501534546.
- Fachdonor#1537:e1dc0a0ecab319d653a3ecc8bc49f1097d65b371 /Tree da2fbdc4dc1a8696686c8969ebc0666e7b32a2f7;28Fachblobs exakt erhalten. MID-Data511508ab45f71b8f2a400ff753170bdb38a05808 unverändert.
- Alte.4-QA ersetzt keine neue Integrationsabnahme; Donor erst nach Stabletransfer schließen. Geräte-/WidgetKit-/VoiceOver-QA und globale empirische Gewichtsfreigabe separat offen.

# MID v2026.12.28.5 · Nächtliche Prüfung des veröffentlichten Stands

- Stable 57bc54abe0d80b55c4af5c1caf6a80b52061a14a / d34da5b1c11bed19ce1648fa60fae03523939b1f, 2026.12.28.4.
- Original-Nachtlauf 52287223859/1, Resolverjob 161701628848, fehlgeschlagener Corejob 161701720491.
- docs/evidence/MID_REVISION_STABLE_IDENTITY_2026_12_28.md

# MID v2026.12.28.4 · Amtliche Warnungen passend zum Standort

- Donor #1531 f03040e909bd31bbe89350d121b49503d5fb9d19 / ca8e176bb70c1573dc4f6e97659c0c5b4e13a1b1.
- Stable97f75f52c855e833ca694771b7b1aa199287234d / 38cfa7cae85b02648a1e191c3f35b7b4d32ad98b, Installer52360382371/1.

# MID v2026.12.28.3 · Wetterfusion und höhengerechtes Lernen

- Fachdonor #1488 d47158378eed5077d3b9f844acfd1e4f551e911e / Tree307e90c3b152344cfee87113b99c2250d9b79870.
- Promovierte Stable 693b7eee89a480dcb2fab1c07802363c8fa408dc / c011725ac121b2fee5113848659f037251d4bde0; Installer52351769564/1, Katalog501267060. Fachblob forecastFusion entspricht verifiziertem Dreiwegemerge.

# MID v2026.12.28.2 · Verlässlicher Release-Abschluss und Pages-Provenienz

- #1513 und #1511: heutige Basis8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385; ursprünglicher Merge1312e2ab79352195700b28b01fcc636b00f60f2b; Publisherbasis ee4f96f7bc670527192136fffd8174615533ed6d.
- Originale rote Läufe bleiben erhalten; genaue kombinierte Qualifikation am finalen Recoveryhead erforderlich.
- #1517: fehlgeschlagenes Main ee8209f4f20d2f431ba4f0dc1e77dc2504a55540, veröffentlichte Stable8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385; verbrauchter Rootpublisher52263692366/1 bleibt historische Evidenz.
- #1523: Main e043507bd23d406e434c60f9132b6800a0d70e0a nach drei vor Build/Deploy fehlgeschlagenen Versuchen des Installers52292225980; vorheriger Main ee8209f4f20d2f431ba4f0dc1e77dc2504a55540 und Stable8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385 bleiben eigenständige Identitäten.
- #1526: Main a9a198a92b26805a2a0a9db2a6ba6a344ee03097 nach terminalem Installer52316322000/1–3; Root52314472699/1 und beide verbrauchten signierten Claims bleiben Originalbelege. Drei exakte Main-Abstammungen und alle45 Originaljobs werden gebunden, neuer Owner-Rootpin/neue native Freigabe erforderlich.

# MID v2026.12.28.1 · Verlässliche MOSMIX-Winddaten

- #1510 und #1511: Produkthead 60ea100347a55b32272b97c9c8b62b5ba98b3d1a / Tree 94783e2aabe4a7678f1b36c234a9d9c8d1aaa990; Stable ee4f96f7bc670527192136fffd8174615533ed6d / bc634d7488708ad2e9c05ad7cc574b565948c5c4.
- Unit/Draft 52219781148/1, Ingress 52219781085/1 und unveränderliche RUC-Kompatibilität 52219781099/1 SUCCESS; nur vorqualifizierter identischer Produktbaum.

# MID v2026.12.27.8 · Verlässliche Winddaten für Wetter-Widgets

- Donor #1503 eace232d05c03e49c8a324c4a0755c2cb32efd04 / 6f4e1207c2b6dd77ba15b4cd91d62d1a935e5d39; promovierte Stable f9019ad3bf98915ca41552cd6953d05facd3468c / 8f8f86dae71e12a5a64c2d714a64ea1216dd4969.
- Native portableSwift-Originale 52188717104/1 Job161383199298; späterer enger Fusion-Fix verändert Swiftblobs nicht. Keine alte Gate-Abnahme auf neuen Head übertragen.

# MID v2026.12.27.7 · Verlässliche Sonnenscheindauer

- Donor #1493 f0abc49b190ece157a86665c9eb0f7865dea2405 / cf79506a3bb4fc92c6c0f19dc5885937524b845b; Stable ef6782f1feb5109717614118e90eb0002c027821 / 8b87d60b68d95025f3c81b4b01ef166946c20885.
- Vorqualifikation: Ingress 52174494489/1, Draft 52174494492/1, native Vollrevision 52174560907/1 auf QA-only #1499. Kanonischer Head benötigt eigene vollständige Qualifikation.

# MID v2026.12.27.6 · Ortsfavoriten zuverlässig speichern

- Promovierte 2026.12.27.5: Main=mid-stable=Tag=Katalog b8e659425cc330a57db8a230f9f09fecc660deb4 / Tree 1df32b1cb549745d23ecf9f6966161895a9657d4.
- P0 #422/#1495; übergebener Head 33fed6a59983edf9fff26ae018a476a5263910c4 / Tree 1353b5a4bc57580e67dbb06c1b358d69ab4096d3; Ingress 52160086044/1, Draft 52160085943/1 und Vollrevision 52160087182/1 SUCCESS. QA-only #1496 ungemergt geschlossen. Neue vollständige Qualifikation auf kanonischem Zielhead erforderlich.

# MID v2026.12.27.5 · Amtliche Warnungen im Ortsvergleich zur richtigen Zeit

- Promovierte 2026.12.27.4: Main=mid-stable=Tag=Katalog d15016ebf39ff2409c912d689b2488e4c6f62213 / Tree bb133da82f2f5b3ae04be9771732b89930831843; Installer 52097938088/1 SUCCESS.
- LC P0 #422 und #1489: ae6f8df9b9395d72f2f431e5ec217bed2d89af73 / Tree 9a165afe5a238c97f757467f43f603d910842b2b, native vollständige Revision 52139942241/1 SUCCESS; Original #1490 ungemergt geschlossen.

# MID v2026.12.27.4 · Verlässliche Sonnenscheindauer in der Prognose

- Promovierte 2026.12.27.3: Main=mid-stable=Tag=Katalog c14df23e5a3957700dea6b6191db423d0f38e9b2 / Tree d13a4515291dca7992d4869d507ad51e61b5a2e5, Installer 52092401940/1 SUCCESS.
- P0-A #374: https://github.com/MeteoMartini/MID/issues/374#issuecomment-8117749798; Vorbereitungscommit 8e4736ace704f5b1f4731f3337e393456da36824 / Tree 32e0368e25a149ee3cb2094f4d5ded18926c2742.

# MID v2026.12.27.3 · Verlässliche Warnlage für alle Favoriten

- Promovierte 2026.12.27.2: Main=mid-stable=Tag=Katalog 2ffd212bd0f7fcd0be9282d8684e8ec88cbb0288 / Tree ae655e6705985e346c09769991d63a0537d0c5ca.
- Audit #422 / https://github.com/MeteoMartini/MID/issues/422#issuecomment-8116527673; Folge zu #1482, keine parallele Claude-Rx-Arbeit.

# MID v2026.12.27.2 · Verlässlicher amtlicher Warnstatus

- Promovierte 2026.12.27.1: Main=mid-stable=Tag=Katalog 9bc84b52fcf14c887acbfff36433288c208f3476 / Tree 74cb74190652f9c81dbef4ea00ce1a54213f4ab1.
- Audit #1481 Head 36fe3a58627286de555dca1973d8a926cefae4c2; SHA-gebundener Folgebeitrag ec326ae288f65318cf07bcc9941d318b17f1fb75 / 832b9802393f8811ed1511c29fd832347568ef48.

# MID v2026.12.27.1 · Bergwetter passend zum gewählten Skigebiet

- Promovierte 2026.12.26.7: Main = mid-stable = Tag 342c96cff23610a8efcf8b2a5f2f8d440ec23085.
- Donor #1474: d93beece6a51d182f04661a97843325f743fd793, Tree 5c794cdc44155ac289504576e317f0e418a74288.

# MID v2026.12.26.7 · App-Bauumgebung: Node-24-Sicherheitsstand

- Promovierte 2026.12.26.6: Main = mid-stable = Tag c1b080ef4e29c970b8f2c5ad367f7c4f52c87412.
- Donor #1475, exakter Head ecaf2ad4b01a732d19543ab1b874494bde77ad86; Transfer ausschließlich der abgegrenzten 44 Blobs.

# MID v2026.12.26.6 · Kompaktere Wetterphasen im 14-Tage-Trend

- Promovierte 2026.12.26.5: Main = mid-stable = Tag bf6dd943e1f3fda1dfc04aa11f459aa7a7bb6062.
- CSS-Originalblob c57d8ffba988f69287bf12590033313e4607d962 aus Claude-Head ecaf2ad4b01a732d19543ab1b874494bde77ad86.

# MID v2026.12.26.5 · Flugwetter mit Gefahren auf einen Blick

- Promovierte 2026.12.26.4: Main = mid-stable = Tag 41ed3145e625a8ab2da8ad2f3dd0f5c10baa52bd.

# MID v2026.12.26.4 · Klima und Langfristtrend klarer aufgebaut

- Promovierte 2026.12.26.3: Main = mid-stable = Tag 976a3f363aac718a439cdad448ce3ffab943de8f.

# MID v2026.12.26.3 · Niederschlagsarten klar unterscheidbar, Fluggefahren in Stufen

- Promovierte 2026.12.26.2: Main = mid-stable = Tag 3b609ffc2f24f98d3946dd479653c239e5e93ae1.

# MID v2026.12.26.2 · Technische Korrektur für künftige Updates

- Promovierte 2026.12.26.1: Main = mid-stable = Tag 249721c13c113e63e9e0df0f763f9e76e4237536.

# MID v2026.12.26.1 · Niederschlagsart auch am Rand des Modellgebiets

- Promovierte v0.9.85.703: Main = mid-stable = Tag 2caf6384c117e0c7d56b25fc647b16a1fc7c0411.

# MID v0.9.85.703 · Vorbereitung auf Versionsnummern nach Datum

- Promovierte v0.9.85.702: Main = mid-stable = Tag e7987773991458f4dc187adf2c5be564ac2b705e.

# MID v0.9.85.702 · Glatteis bleibt erhalten, Extremwetter-Ausblick sofort

- Promovierte v0.9.85.701: Main = mid-stable = Tag faf0123ec3c976a9b6e639dca70664e00c800212.

# MID v0.9.85.701 · Jetzt am Berg: gemessene Werte je Höhenstufe

- Promovierte v0.9.85.700: Main = mid-stable = Tag 5a3325b650a976b4b28e74a76196dca6ea522a0a.

# MID v0.9.85.700 · Fluggebietskarten vorbereitet

- Promovierte v0.9.85.699: Main = mid-stable = Tag 5be33ab199d67cf7b550981e3a9f475ec1a1c2da.

# MID v0.9.85.699 · Exportstudio und Klima klarer geordnet

- Promovierte v0.9.85.698: Main = mid-stable = Tag ddb5038f2dddcf4e033bba7487d0faaed617cc00.

# MID v0.9.85.698 · Ruhigere Ansicht „Aktuell“ und einheitliche Info-Knöpfe

- Promovierte v0.9.85.697: Main = mid-stable = Tag 9c56fadd966697164d1f99bb9f513a3865b63ced.

# MID v0.9.85.697 · Vorhersage kompakter und klarer lesbar

- Promovierte v0.9.85.696: Main = mid-stable = Tag 552721c1bdaf23abac5ea3242be9a45fd3c45d42.

# MID v0.9.85.696 · Gemessene Schneehöhen je Höhenstufe, 14-Tage-Diagramm in voller Breite

- Promovierte v0.9.85.695: Main = mid-stable = Tag a5ea310d15638eb6159fe3cb029a7b3f80292c13.

# MID v0.9.85.695 · Amtliche Warnungen für jeden Ort, klare Kartenlegende

- Promovierte v0.9.85.694: Main = mid-stable = Tag 61a7907cf595a896f6f498c29fba7eea042530a9.

# MID v0.9.85.694 · Pollenflug für ganz Deutschland, Extremwetter-Ausblick antwortet sofort

- Promovierte v0.9.85.693: Main = mid-stable = cc04f95f2e7d88a5f8e767547bb0b1a2ec5259e0. Tag und Katalog der .693 fehlen (Installer 51839804932, PAGES_DEPLOYMENT_NOT_GREEN); kein Nachholen.

# MID v0.9.85.693 · Heute: 90 Minuten ohne Scrollen, lesbares 24-h-Profil

- Promovierte v0.9.85.692: Main = mid-stable = Tag 024d6b16ba498398f7d40cefea0d640e5d269694.

# MID v0.9.85.692 · Aktueller Niederschlag, Klimahäufigkeiten und Flugdiagnosen fachlich korrigiert

- Promovierte v0.9.85.691: Main = mid-stable = Tag 9be206fee2b6ba7f3e8f6df21f111766ec42e653.

# MID v0.9.85.691 · ICON-Karten bis +180 h, Ausblick nach DWD-Schwellen

- Promovierte v0.9.85.690: Main = mid-stable = Tag 5cd9eadf2fd430540338b88e164ebdad06fba83c.

# MID v0.9.85.690 · Extremwetter-Ausblick repariert, Warnmengen und Schneemengen richtig

- Promovierte v0.9.85.689: Main = mid-stable = Tag 592cf2adf0098e73aeba51522f9b1eef438f4698.

# MID v0.9.85.689 · Lesbare 7-Tage-Kurve, 14-Tage-Ensembles im Widget-Export

- Promovierte v0.9.85.688: Main = mid-stable = Tag 6f94d41b96e6d1bc0b4b4734bad3bfc3b68298bb.

# MID v0.9.85.688 · Karten bleiben bei DWD-Ausfall sichtbar, kürzerer Release-Ablauf

- Promovierte v0.9.85.687: Main = mid-stable = Tag a336f234b8c41c9e19ba62fd8c5c0388a5e5ce92.

# MID v0.9.85.687 · Höhenangaben bei amtlichen Warnungen, genauere Windwerte, Satellit neben Radar

- Promovierte v0.9.85.686: Main = mid-stable = Tag 3a7d67e62913b1242a303b3c8c50868981bc6b1e.

# MID v0.9.85.686 · Radar-Nowcast außerhalb Deutschlands wieder da, Bergwetter lesbarer

- Promovierte v0.9.85.685: Main = mid-stable = Tag 9d26e927b3d2dca7f41a6b0d4ca97712a63d246b.

# MID v0.9.85.685 · Aktuelle Karten- und Build-Bibliotheken

- Promovierte v0.9.85.684: Main = mid-stable = Tag fa8f2d3393ac2848d05f65ce7dcf683b9510397b.

# MID v0.9.85.684 · Einheitliche Gestaltung für Reise, Flug, Events, Suche und Einstellungen

- Promovierte v0.9.85.683: Main = mid-stable = Tag bc8e16896e937f7380b2c13f5e74cd072d6384f1.

# MID v0.9.85.683 · Einheitliche Gestaltung, reparierte Kopfleiste, schnellerer Start

- Promovierte v0.9.85.682: Main = mid-stable = Tag 341f3a8240c320af7779ae39f2142754565bbefd.

# MID v0.9.85.682 · Fehlende Wetterdaten ehrlich anzeigen, Modelldaten zuverlässiger laden

- Promovierte v0.9.85.681: Main = mid-stable = Tag 3f1f2230aab37f55b6042656c7dff3f7977dc5e1.

# MID v0.9.85.681 · Events und Reisen aktuell, klare Wetterlegende, einheitliche Rundung

- Promovierte v0.9.85.680: Main = mid-stable = Tag c7de19d861b7e16c1937a27f131511231895a5a9.

# MID v0.9.85.680 · Glatteis sichtbar, Regenende erkannt, Modellläufe richtig datiert

- Promovierte v0.9.85.679: Main = mid-stable = Tag 45209a165df74994c42107cf941d17c3d81b18c7.

# MID v0.9.85.679 · Kein Quellenausfall erscheint mehr als Entwarnung

- Promovierte v0.9.85.678: Main = mid-stable = Tag 5fa418727db5fade5a9e646db8113ca67a04b045.

# MID v0.9.85.678 · Umgebungskarte ohne leere Bilder

- Promovierte v0.9.85.677: Main = mid-stable = Tag ad3707e6f31eea7735e313da47abc3de931c191a.

# MID v0.9.85.677 · Bewölkung folgt den Meldungen in der Nähe

- Promovierte v0.9.85.676: Main = mid-stable = Tag 5ade8fc6f7548eec09b49b8415f11d230a657659.

# MID v0.9.85.676 · Amtliche Warnungen laden schneller

- Promovierte v0.9.85.675: Main = mid-stable = Tag 9bae185b530f59de3117ecd9497ba9bdcdaec5ba.

# MID v0.9.85.675 · Messungen in der Nähe wirken stärker und länger

- Promovierte v0.9.85.674: Main = mid-stable = Tag 026bc68924378a794be7a4dee4af3f66169512f6.

# MID v0.9.85.674 · Amtliche Warnungen bleiben bei offener App aktuell

- Promovierte v0.9.85.673: Main = mid-stable = Tag d0caa5fad8900457d5ad61fc45ed2304b3e0c4a9.

# MID v0.9.85.673 · Event-Center wieder vollständig sichtbar

- Promovierte v0.9.85.672: Main = mid-stable = Tag 9957f9cf40d4191c30da898803ecf576f33ba95d.

# MID v0.9.85.672 · Sommer- und Winterübersicht, Schneeregen in den Karten

- Promovierte v0.9.85.671: Main = mid-stable = Tag b67f14ad7c379a3c6ebab1f092c21e832ef16f8a.

# MID v0.9.85.671 · Gefühlte Temperatur ohne Lücke, Böen der letzten Stunde

- Promovierte v0.9.85.670: Main = mid-stable = Tag a40370d0c2b02026644bfc85c1bfd46a67c8fbde.

# MID v0.9.85.670 · Niederschlag als Spanne, Sturmwerte am Berg

- Promovierte v0.9.85.669: Main = mid-stable = Tag e73cfb1ec93b3b00da734acb7ebee0adfc37300e.

# MID v0.9.85.669 · Schnellere Datenaufbereitung

- Promovierte v0.9.85.668: Main = mid-stable = Tag 9f001398db89c78f96cb13e62d72ad0b4e66115d.

# MID v0.9.85.668 · Ortsleiste und Flug-Streckenbriefing korrigiert

- Promovierte v0.9.85.667: Main = mid-stable = Tag 1c8f33412027404c75698fdc4bff1712ef33f50c.

# MID v0.9.85.667 · Zuverlässigere Veröffentlichung

- Promovierte v0.9.85.666: Main = mid-stable = Tag 439091368caaeead7b3e2fca331d97059a926f4f.

# MID v0.9.85.666 · Mehr ICON-Karten: Wind, Böen, Wolken und Schnee

- Promovierte v0.9.85.665: Main = mid-stable = Tag 1022008a19ea9e1516514a88d65f201a7bb6ed82.
- Recovery-Basis: Main 44a779e28f163aeecdc3f933c6b8705ec745c90e (Merge #1339, nie ausgeliefert); Stable bleibt bis zur Promotion v0.9.85.665.

# MID v0.9.85.665 · Starkregen an Messstationen wird erkannt

- Promovierte v0.9.85.664: Main = mid-stable = Tag 5d49161a9584bde12935ca6222a62ae8d6808f75.

# MID v0.9.85.664 · Gefühlte Belastung nur aus vollständigen Daten

- Promovierte v0.9.85.663: Main = mid-stable = Tag ff72d6c49c038f9e452baa4546922599ed2800cd.

# MID v0.9.85.663 · ICON-Karten auf die neue DWD-Quelle umgestellt

- Promovierte v0.9.85.662: Main = mid-stable = Tag 9e02cb6f74470f80bc0ccf36eaba5f1f4a1dd4dd.
- Recovery-Basis: Main 9ede7c75db14485899e09359d9807bc83b1724df (Merge #1328, nie ausgeliefert); Stable bleibt bis zur Promotion v0.9.85.662.

# MID v0.9.85.662 · Gemessener Niederschlag in voller Höhe

- Promovierte v0.9.85.661: Main = mid-stable = Tag 1a8f81887b015f5d399fc46e2cc618f71b98bbc4.
- Recovery-Basis: Main c9742032fe8ef5dec80fa10d2db574eb0494802f (Merge #1317, nie installiert); Stable bleibt bis zur Promotion v0.9.85.661.

# MID v0.9.85.661 · „Ab jetzt“ im einheitlichen Design

- Promovierte v0.9.85.660: Main = mid-stable = Tag ea935bea9c58f38ef71cbfcea525c4e9d21614a8 / Tree da946175c24e7e02a38f0e3dca0ff062b0d83af1.

# MID v0.9.85.660 · Niederschlagsphasen nennen ihren Tag

- Promovierte v0.9.85.659: Main = mid-stable = Tag 4d22b72d66e27c9d2171ae86fb4231c41444062a / Tree 58e62c1f0c3af1ae2820d5bd0373dbceadfa12c4.

# MID v0.9.85.659 · Gleichberechtigte Agentenzone in der geschützten Releasekette

- Promovierte v0.9.85.658: Main = mid-stable = Tag 1332f07f174332de648aad4e810a390b051d2c24 / Tree ce0e940563e8dbd800823ca0e1bf4f298155d8a9.
- Das Ruleset der Zone legt ausschließlich der Projekteigentümer an. Operative Abnahme ist erst der erste vollständige Claude-Release danach.

# MID v0.9.85.658 · Amtliche Warnlage punktgenau und unabhängig von der Prognose

- Promovierte v0.9.85.657: Main = mid-stable = Tag 966f5a474d8a80183fe10effd44c9fe29490fab2 / Tree 5101d80b11963e7a212d3040fb60e28f374c7a40.
- Unabhängige MID-Data-Autoritäten bleiben erhalten. Browserprüfungen sind keine physische Geräte-, VoiceOver-, WidgetKit- oder Live-Warnabnahme.

# MID v0.9.85.657 · Umfeldkarten zügiger wechseln und Originalbilder wiederverwenden

- Promovierte v0.9.85.656: Main = mid-stable = Tag 929243229ae31d8bd18fd1ec7494f2f91d2b57c9 / Tree 97cf75638e406953f4245c90105bea9c13124a2f. Vollständiger Installer 51002173421/1 und Release-Katalog 492444035 erfolgreich.
- Unabhängige MID-Data-Autoritäten bleiben erhalten. Browseremulation und synthetische Pixeltests sind keine physische Geräte-, VoiceOver- oder Prognosegüteabnahme.

# MID v0.9.85.656 · CodeQL-Sicherheitsprüfung konsistent aktualisiert

- Tatsächliche promovierte .655 fb649932b5598e84f420f1a77642c7b15fd99c88 / Tree91cbf068811fe0affb816746c0eb93a413ef40a2; Installer50849688185/1, Katalog491549762 und Nachrevision50852906167/1 erfolgreich.
- Donor#1305 am6477ec31e56e7a49b99b91d2c041f6146624af3b / Tree6a9575e61d8482357b484ee1e600302b20b7511f, vollständiger nativer Draft50854956639/1. Frische Abnahme des kanonischen Integrationsheads bleibt erforderlich.

# MID v0.9.85.655 · Aktuell, Orte und Pollen: gemeinsame responsive Wetteransichten

- Auf tatsächlich promovierter.654 fc4e18a20cdc28ec8cb3fb8c2c042aa53add6be6/Tree29427736f0146bb3597ba282bbb2ca0ece89491c; Originalinstaller50821837159/1, Nachrevision50825173031/1 und Katalog491360678 erfolgreich. Frische exakte Source-/Produktionsabnahme bleibt erforderlich.
- Browseremulation ersetzt keine physische Geräte-, VoiceOver- oder WidgetKit-Abnahme.

# MID v0.9.85.654 · Karten nach Grafikunterbrechungen zuverlässig wiederherstellen

- Auf tatsächlicher promovierter App-Stable .653 aufgebaut; Source-, unabhängige Installer-, Worker-/Pages- und Stable-/Kataloggates bleiben erforderlich.
- Draft1665PASS/3bedingteSKIP und vier reale Kartenpilotprofile am Codehead959f30e178f05d44971ad78a4226a18f571e29ba sind Vorqualifikation, keine Produktionsfreigabe. Der konkrete844/light/Classic-Fall bleibt Bestandteil der vollständigen Source-/Installerprüfung.
- App- und Datenpublikation bleiben unabhängig. Browseremulation ersetzt keine physische Geräte-, VoiceOver- oder Live-Datenabnahme.

# MID v0.9.85.653 · Aktuelle Umfeldkarten: Originalbilder laden und Grafikfehler abfangen

- Kartenpaket auf tatsächlicher Stable .652 requalifiziert; App- und Datenpublikation bleiben unabhängig.
- Browseremulation und synthetische Wetterfelder sind keine physische Geräte-, VoiceOver- oder neue Live-Binärfeldabnahme.

# MID v0.9.85.652 · Niederschlag grafisch und Tagesprognosen angemessen präzise

- Selektive Übernahme des verifizierten Prognoseklarheitsdonors auf promovierter .651; App- und Datenautoritäten bleiben getrennt.
- Keine erfundenen Unsicherheitsintervalle oder amtlichen DWD-Ansprüche; gröbere Anzeige ist MID-UX-Policy und kein Forecast-Skill-Nachweis.

# MID v0.9.85.651 · Kurzfristprognose: fehlende Niederschlagswerte und native Schneemengen erhalten

- Promovierte Main=mid-stable .650 c621d3121839f0bdb4a4e3c8f3b10b91e5c46f92/Treeaedcf16ca5c2c4981e194fb51fe1e2b3eca1861f. Originalinstaller50747348568/1 SUCCESS, Katalog490831870 veröffentlicht2026-12-21T07:16:38Z. Tatsächliche nachgelagerte Revision50749761964/1 separat verfolgen, nicht als vorzeitig erfolgreich ausgeben.
- MID-Data unabhängig b802f605d45a1bc8bc43e89c83025b433f999e41/Treefdb4215e1bc0012df96d80bcc4f969a26a9d2332; ausführbarer Publishervertrag und Profilautoritäten unverändert. Data16 wartet auf seine neue exakte persönliche Profilfreigabe, nicht auf einen App-Release.
- Einmaliges .650→.651-Target ist weder Veröffentlichung noch Versionsreservierung. Nur bestehende geschützte Queue-/Claim-/Source-/Bot-/Signer-/Consumer-/Produktions-/Deploy-/Stable-/Katalogkette; keine alten Claims oder Installer wiederholen.

# MID v0.9.85.650 · Thermisches Empfinden per Touch und Tastatur erklären

- Promovierte Main=mid-stable=Tag0.9.85.649 056ecd78308acbc338a41e3d8c6bb4931aa457d8/Treea4cdb42c5e1968afebb46678e9422fd1982d016f. Recovery50736783417/1, Installer50739091275/1 und tatsächliche Revisions-CI50741007083/1 erfolgreich; Release-Katalog490778128 veröffentlicht2026-12-21T06:12:24Z.
- MID-Data unabhängig unverändert b802f605d45a1bc8bc43e89c83025b433f999e41. Keine Datenautoritäts-, Rechte-, Kosten-, Ruleset-, Workflow- oder Gateänderung.
- Release-Ziel ist ein einmalig vom bestehenden Installer anzuwendender .649→.650-Vertrag, keine Veröffentlichung oder Versionsreservierung durch Draft. Integration und Veröffentlichung ausschließlich im bestehenden seriellen App-Release-Train.

# MID v0.9.85.649 · Originale Prognoseübersichten, optionale Diagramme und klarer Modellvergleich

- Main=mid-stable=Tag0.9.85.648 a289e2e0c6e4335bb7e5005fc40af9225b458995, Tree3ec26193ff7fb3f157528e59984055b1b2d27ca9. Originalinstaller50674752218/1 und tatsächliche Revisions-CI50676492699/1 einschließlich CodeQL und zehn Gruppen SUCCESS. Katalog490383294 veröffentlicht20:33:47Z.
- Alle .648-Aktivierungen und der .649-Root50676545047/2 samt erstemProducerrecheck/Controller/Ready/Claim sind verbraucht. AlterSource50683087820/1 scheiterte amkompaktenNativeMap125px-Vertrag und wurde vorMerge gehalten. Dieses vorMergekorrigierte kombiniertePaket bleibtinderbestehendenPR1285;frischeDraft-/Source-Abnahme undnormalevertraglicheHOLD-Fortsetzung,keinRoot-/Queue-/Claimreplay.
- MID-Data unabhängig unverändert b802f605d45a1bc8bc43e89c83025b433f999e41. Kein weiterer Datenautoritätswechsel.

# MID v0.9.85.648 · Vorbereitete .649-Inventar-Recovery, noch keine Veröffentlichung

- Stable648a289e2e0c6e4335bb7e5005fc40af9225b458995/Tree3ec26193ff7fb3f157528e59984055b1b2d27ca9; Main6e4f302faa1b72a4b18b33bce1e81b8c86209871/Tree45e6bf904d43e60125349ff5597977495ec80c9a ist der autorisierte BotmergePR1285 nach Vollsource50691835401/1SUCCESS. Publisher50693222961/1SUCCESS.
- Originalinstaller50693372451/1FAIL: Core2Consumer156426148131 vorQuittung/Regression INVENTORY_ARTIFACTS_COUNT_MISMATCH; Snapshot/Build/Signer undneunandereProduktionsgruppenSUCCESS, zehnDeployment-/PromotionjobsSKIP. Keine Stable649-/Katalogfreigabe.
- Recovery1286 benötigt unabhängigen neuen Owner-Rootpin allerelfPfade, frische Source/A-B/Signer/Consumer/Produktions-/Deploymentgates undechte persönlicheGitHub-Freigabe. Alte623/634Profile/Claims/Rootfreigaben nicht übertragen. Originalfehlerlog/Originalclaimssichern;keineWiederholungdesOriginalinstallers.
- AppweiteR3–R11Implementierung separat gesichert, NO_QUEUE/NO_READY bisvollständigerPromotionundfrischerStable-Integration. MIDDataunabhängigb802f605d45a1bc8bc43e89c83025b433f999e41,keineAutoritätsänderung.

# MID v0.9.85.648 · Gemeinsamer Premium-Wetterausblick für sieben und vierzehn Tage

- Main=mid-stable=Tag0.9.85.647374b09ba6018a889078fe0b6fa3d3ad801f24c1d, Tree9d609290401f06db376b9086494d7d2aba9b2102. Originalinstaller50663880853/1 vollständigSUCCESS mit unabhängigemSigner, zehnSame-run-Consumern, zehnProduktionsshards, Worker, Pages undKatalog490304966 veröffentlicht18:49:38Z.
- .647Source50662415622/1 auf394d08fd4584c72c99b9d76824c6dc779b5ec88e/Tree3f5d56f2792aee133c8401bdabe19cd3b1bf49fb vollständigSUCCESS. SignierterBotmerge8b0c47e488b58aa991461d7f4fdbec2acf0c53de verifiedtrue; separater spätererStablecommit verifiedfalse wird nicht mit der erfolgreichen Build-/Consumer-Signaturkette verwechselt.
- Aktivierung von.647 einschließlichOwner7891720969, FirstProducer156299625022, Root50653336797/2, Claim undReady vollständigverbraucht; niemalswiederholen. .648 bleibtDraft/NO_QUEUE/NO_READY bisvollständigerneuerGateabnahme und bestehendemgeschütztemNachfolgerverfahren.
- MID-Data20 bleibt unabhängig abgeschlossen am Mainb802f605d45a1bc8bc43e89c83025b433f999e41. Keine erneute Autoritätsaktivierung und keine pauschale Freigabe für Data16/18.

# MID v0.9.85.647 · Einheitliche Regen- und Neuschneeklassen in den Prognoseansichten

- Tatsächliche Main=mid-stable=Tag0.9.85.646 df1b0e4c316c3c73bccc57324e655dbfe236dc28 / Treece2b6ae38730f10572c2148370bd6f125cb2577e; Originalinstaller50651539203/1 vollständigSUCCESS einschließlich Signer,10Consumer,10Regressionsshards,Worker,Pages,Stable undKatalog490216676 veröffentlicht16:55:54Z.
- Neuer Kandidat auf genau dieser promovierten Stable, unabhängige vollständige neue Gates erforderlich. Die alte .646-Aktivierung und sämtliche ursprünglichen Claims bleiben verbraucht.
- MID-Data20 bleibt unabhängig abgeschlossen; keine Datenautoritäts-, Publisher-, Workflow-, Rechte- oder Kostenänderung.

# MID v0.9.85.646 · Einheitliche Niederschlagsklassen und präzise Kontrastabnahme

- Tatsächliche Stable645/Main35101756990ff3d8e30ab80c6901cd12bd785087, Treebce3e55651d791e2211fd360eea7308efe1efdcd; Installer50642407399/1SUCCESS, Katalog490155400 veröffentlicht20.12.2026 15:40:19Z.
- Neuer Kandidat auf genau dieser Stable. Vorhandene .645-Claims und ursprüngliche Revisionsfehler bleiben unverändert. #1273 erst nach korrigierter tatsächlicher Stable sowie vollständiger produktiver Revision schließen.
- MID-Data20 separat vollständig produktiv qualifiziert; Mainb802f605d45a1bc8bc43e89c83025b433f999e41. Keine Datenautoritäts-/Workflow-/Rechteänderung und kein zweiter App-Train.

# MID v0.9.85.645 · Design Evolution und Premium-Profi-Grundlage mit originaltreuen Niederschlagsfenstern

- Main=Stable644 9969d5f2a6dcfb874511d20fac45b5fd835567e9; Installer50627361974/1SUCCESS, Katalog490030496 veröffentlicht13:04:46Z.
- Geprüfte Donoren1274/97b27c3f42011728ff638e17b90cac6194d72997,1277/3bafee1a5f7405949bb4200789725dac1fa6fe73,Radar/d32807518952ea50c823cfc7a372f3069d628b0f,Ensemble/32b9f0460ca06e6ab649fb15c310cd68e48fbbf7. Keine historischen grünen Prüfungen als neue Kombination ausgeben.
- Data20 unabhängig geschützt gemergt alsb802f605d45a1bc8bc43e89c83025b433f999e41; neue exakteOwnerbindung7887161604 vorhanden. Neue Full/Fast-Produktionsabnahme separat, keine App-Autorität daraus.
- Donoren und übergeordnete Issues erst nach belegtem tatsächlichem Stable-Scope-Transfer schließen. #1273 nur nach vollständiger erfolgreicher produktiverRevision.

# MID v0.9.85.644 · Revisions-Python im Container zuverlässig starten

- Promovierte .643 e46ddc9293a06766f54cf05ebf53fac6d7eb0324 / Tree91ea6a8bbc6816e149f5ae851b38ce9b388f45d9, Installer50621712547/1 SUCCESS, Katalog489987549 veröffentlicht12:08:24Z; Abschluss7886431812.
- Issue1273 bleibt bis tatsächlicher erfolgreicher korrigierter Revision offen. Radar-Donor d32807518952ea50c823cfc7a372f3069d628b0f gesichert und alle16Preimages auf actual643 exakt, jedoch wegen dieserP0Ursache ohneQueue/Ready. Design1274 ebenfalls eingefroren. Kein zweiterAppTrain.
- DataMainb1bb unabhängig, Data20 exakte neue Profilfreigabe ausstehend; keine Authority-Aktivierung oder Wiederverwendung des Data19-Ownerrecords. iOS bis offiziellem Release sekundär.
- OpenRouter-Review der Vorgängerlaufzeit blieb BODY_TIMEOUT/OUTCOME_UNKNOWN ohne Antwort/Kostenbeleg; keine Wiederholung oder externe Reviewabnahme behauptet.

# MID v0.9.85.643 · Vorbereitung: Revisions-Python im Container zuverlässig starten

- Tatsächliche Stable .643: e46ddc9293a06766f54cf05ebf53fac6d7eb0324 / Tree91ea6a8bbc6816e149f5ae851b38ce9b388f45d9; Installer50621712547/1 und Katalog489987549 vollständig. Abschluss und Originalidentitäten: https://github.com/MeteoMartini/MID/pull/1275#issuecomment-7886431812.
- P0 #1273: tatsächliche Revision50623051308/1 scheitert im optionalen setup-python-Pip-Cache (Host-Launcher ENOENT), während der zuvor qualifizierte Modulpfad funktioniert. Cache entfernen und Native-/Produktions-Setup-Parität prüfen; alle ursprünglichen Anforderungen und Gates erhalten. Erst nach tatsächlicher erfolgreicher korrigierter Revision schließen.
- Einziger nächster App-Train ist dieses kleine Ursachenpaket. Radar d328075 und Design1274 gesichert/eingefroren außerhalb Queue; Data20-Profilfreigabe separat ausstehend; iOS bis offiziellem Release sekundär. Historische Details nachfolgend bleiben erhalten.

# MID v0.9.85.643 · Revisionsbrowser ohne wiederkehrende Systeminstallation

- Main=mid-stable0.9.85.642 a9335df0571db46671ca899e008b285722ca87bd / Tree0fbdc72e526bbece01019ec036f2ccfa118a5f4a. Source50601980873/1 undInstaller50603012744/1SUCCESS, Katalog489853220 veröffentlicht20.12.08:57:11Z. Donor1255 nach tatsächlichemZwei-Blob-Transfer geschlossen(Kommentar7885608675).
- Genau ein App-Train. Datenversorgung unabhängig: DataMainb1bb, natürlicherFullPublisher50613573064/1mitbeidenBrowsern/Originalbytes/CORSPASS; keine aktuelleSLO-Freigabe daraus. Data20weiterqualifizierterDraft/neueexakteOwnerfreigabeausstehend,keine19Ownerreuse.
- Priorität1:Revisions-Setupursache; Priorität2:selektiveDesignkomposition723bc513fd55702d6f9e8b4e7f8b227574fc828d späteraufactualStable requalifizieren. Cap9Commit1cc53a5gesichert/zurückgestellt, bisoffiziellem iOS-Release sekundär; Node24CIweiteroffen. Keine paralleleDesign-/CapSourceaktivierung.

# MID v0.9.85.642 · Bestehenden Pflichtaudit bereits im Entwurf prüfen

- Promovierte .641 c442a3152b907fe03c490e1a57c3dcf161b15a19 / Tree352dafa247dd046576353614dd98bab928227f22, Installer50599161890/1 SUCCESS, Katalog489827067 (20.12.08:15:49Z). Alle13 ausgewählten Fusionsdonorblobs exakt enthalten.
- Genau ein produktiver App-Train; Data20/5a82b5ca4e4c023eadffcea914bd041b5e207017 unabhängig nativ qualifiziert, neue exakte Publisherprofilfreigabe separat angefragt. Data16/18 parallel HOLD ohne Duplikat. Zweiter pfaddisjunkter App-Vorbereitungsschwerpunkt ist gesicherte Capacitor9-Kohorte; bis zum offiziellen iOS-Release sekundär, qualifizierte Node24CI noch offen.

# MID v0.9.85.641 · Modellfusion: fehlende Werte, Böen und Radarvorrang erhalten

- Promovierte .640 mit Source50593529771/1 und vollständigem Installer50594775880/1SUCCESS. Katalog veröffentlicht20.12.07:24:47Z. Genau ein App-Train; DataMainb1bb bleibt unabhängig.
- Bestehender Aufgabenanker1045; ursprünglichenMapperdonor7cf353f1632306c9d70545c030bef0191dda8b7b nichtalsdirektgemergt ausgeben. Issueabschluss erst nach tatsächlichem Stabletransfer und aktuellemScopeabgleich.
- Design1150/1148undhistorischer868teilen weather.ts bzw.Mapper: später nur qualifizierte Hunks auf der dannpromoviertenStable und aus aktuellenFragmenten aggregieren. Kein konkurrierender Merge; Capacitor1184–1186 ist separater zweiterVorbereitungsschwerpunkt.

# MID v0.9.85.640 · Bergwetter: echte Schneehöhen mit klarer Stationsherkunft

- Promovierte .639: Main=mid-stable c45a4a721cc088f8dc69dae29ff80fab9401ad1f; vollständiger Installer50590675587/1SUCCESS, Katalog489770550 veröffentlicht2026-12-20T06:36:31Z. Source1268/3af51821fe77129e8270a9fcefa185ccbe1efd36, signierter Botmerge81683b84777d9bd6ed811fb7b0367de2a62c0539.
- #1269 bleibt SHA-gesicherter Donor bis tatsächlichem Stable-Transfer. Übergeordnetes #510 nicht pauschal schließen; DACH-/Providerrestumfang separat prüfen. Keine physische Geräte-/VoiceOver- oder empirische Forecast-Skill-Abnahme aus Fixtures.
- Design1150 mit überlappenden CSS-Guards vor späterer Aktivierung konsolidieren; kein konkurrierender Merge. Dieser neue Draft ist weder Queue-/Ready-/Claim- noch Releasefreigabe.

# MID v0.9.85.639 · Kartenunterbau aktualisieren und schlanker ausliefern

- Tatsächlich veröffentlichte Ausgangsbasis .638: Main=mid-stable=Tag349f64dd9493cbe29759deb57619cce8187ff715, Tree2220588a65b6cbe169153803e5cc41d428808324; Source#1267/e6ad914b226719a74f2a843bb3e7bfcb4bc120b9, Botmerge52417eba30a395ed7428aa9767960c110909896f, Source50545763152/1 und vollständigeA/B50545763154/1SUCCESS. Installer50548006550/1SUCCESS mit unabhängiger Signatur,zehnConsumern,vierCore/sechsHeavy,Worker/Pages/Stable/Katalog; Release489516751 veröffentlicht2026-12-19T22:47:24Z.
- Genau ein kanonischer Dependency-Nachfolger auf tatsächlicher Stable .638. Übertragung der gesicherten Originale aus #1266/#1183; historische Vergleichsbuilds bleiben ausdrücklich .637-Beobachtungen. Neue exakte kombinierte Qualifikation, geschützte Queue/Claim/Ready- und vollständige Veröffentlichungskette bleiben erforderlich. Target ist keine Versionsreservierung oder Releasefreigabe.
- MID-Data bleibt unabhängig. Git-Identitäten ersetzen keine qualifizierte Publisherautorität. Reale Geräte-/WebKit-/VoiceOver-/Feldabnahme wird nicht aus synthetischen Chromium- oder Byte-Messungen abgeleitet.

# MID v0.9.85.638 · Verbleibende Fehlerdetails und JSON-Testantworten absichern

- Tatsächliche Stable .637: Main=mid-stable=Tag 1aa1172609f2f64f288621a5d0d795c48b3a195b, Tree c478873d40c7f89353cc9d06d5598642433c7502; Source #1264 Merge a4f660606fb88a868ba7c4cf8a46096e579b6a91; Installer 50480067672/1 SUCCESS; Release 489026273 veröffentlicht 2026-12-19T11:25:33Z.
- Paket setzt die Sicherheitsbereinigung #490/#1261/#1265 fort. Genau ein produktiver Train. Donoren #1265/#1261 erst nach belegtem Stable-Transfer schließen.
- MID-Data unabhängig; Main ddcd4633f2758b16d19647ee32e2f93b028d3c46 ist eine Git-Identität und keine neue pauschale Publisherfreigabe.

# MID v0.9.85.637 · Promovierter Stand

## Vorbereitung .638 · Verbleibende Code-Scanning-Fehlerpfade

- Tatsächliche Stable .637: Main=mid-stable=Tag 1aa1172609f2f64f288621a5d0d795c48b3a195b, Tree c478873d40c7f89353cc9d06d5598642433c7502; Installer 50480067672/1 SUCCESS, Release 489026273 veröffentlicht 2026-12-19T11:25:33Z.
- Requalifizierte, blobidentische Übertragung der 13 Code-/Test-/Doku-Pfade aus #1265 (pfaddisjunkt zu .637); deckt die restlichen Code-Pfade von #1261 ab. Kein Workflow-, Ruleset-, Budget-, Scanregel- oder Datenautoritätswechsel.
- Vorbereitung und Release-Target sind keine Veröffentlichung oder Versionsreservierung. Frische exakte native Draft-/Source-/A-B-/Produktionsgates erforderlich. Details: `docs/releases/MID_RELEASE_NOTES_0.9.85.638.json`.

# MID v0.9.85.637 · Kalendertagslabels und lesbare Wetterwerte

- Tatsächlich veröffentlichte Stable .636: Main=mid-stable=Tag 1e534043e53ab88b9e921db33c90d50b5cfd9718, Tree cbf8830d968a71c61a616cd4f40eeea6fb346ba8; Source1263/5ad7708cf2fe3b302593415fcec000be1d12b591, botMerge9d24a0f3c9a8b062a0c7de39f1dafa5a68116620; Installer50475048417/1 SUCCESS, Signer/zehnConsumer/Worker/Pages/Stable/Katalog vollständig, Release488991108 veröffentlicht2026-12-19T10:32:17Z.
- 39 aktive Verträge, acht aktive Rulesets, Connectorrechte und pfaddisjunkte Donoren frisch geprüft. Git-tree-v2 und bestehende geschützte Source→Bot→Signer/Consumer→Deploy→Stable→Katalog-Kette bleiben verbindlich.
- MID-Data unabhängig; Main ddcd4633f2758b16d19647ee32e2f93b028d3c46 ist eine Git-Identität und keine neue pauschale Publisherfreigabe.

# MID v0.9.85.636 · Audit-Nachfolger für Kalendertagslabels und lesbare Wetterwerte vorbereitet

## Aktueller Integrationskandidat auf tatsächlich promovierter .636

- Stable .636 ist vollständig veröffentlicht: `1e534043e53ab88b9e921db33c90d50b5cfd9718`, Tree `cbf8830d968a71c61a616cd4f40eeea6fb346ba8`, Installer `50475048417/1` SUCCESS mit unabhängigem Signer, allen zehn Consumern, Worker/Pages, Stable und Katalog; Release `488991108` veröffentlicht 19.12.2026 um 10:32:17Z. Ältere .636-Vorbereitungsaussagen sind historische Zwischenstände.
- Selektives pfaddisjunktes Delta: Audit #1262 (`5a25424b530551047af7f4714543f3a05a7a2aab`, 26 Pfade) und Originalbildarchiv #661 (`bc0067e963b563dfb3cd1f9d07505356ec5b4d23`, 16 Pfade). Alle anderen tatsächlichen Stable-Blobs einschließlich P0-Security und fünf Planner bleiben erhalten. Keine erneute Implementierung historischer Entwürfe.
- **Nur Kandidat .636→.637:** neues Target und Notes sind keine Veröffentlichung, Versionsreservierung oder Readyfreigabe. Exakten kombinierten Head frisch nativ qualifizieren; normale Queue-/Claim-/Aktivierungs-/Source-/gegebenenfalls A/B-/Signer-/Consumer-/Produktionsgates erforderlich. Donoren erst nach tatsächlichem Stabletransfer schließen.
- Kalender-/DST-Regression und echte lokale Browsermatrix (60 Profile/1118 Textläufe/min4.690636:1) sind implementiert; native und physische Gerätebelege getrennt. Zwölf bytegeprüfte illustrative PNGs sind Originalreferenzen, keine Wetterdaten oder aktuelle visuelle Abnahme; genaue neue native Source-/Snapshotgröße noch zu prüfen. Budgets unverändert.
- MID-Data bleibt unabhängig. Aktuelle Details und Grenzen in `docs/releases/MID_RELEASE_NOTES_0.9.85.637.json`; historischer Release- und QA-Nachweis bleibt erhalten.

## Historische Arbeitsstände

# MID v0.9.85.636 · Code-Scanning-Funde beheben und Fehlermeldungen absichern

- Tatsächliche Stable635: Main=mid-stable=Tag6fa46e7eb4d9061faad8439e5fa03e55a05bcc16, Tree335a4499158899c4748b19d6087790f5cf53c650, Installer50470501218/1SUCCESS19PASS/4bedingteSKIP, Release488955508 veröffentlicht2026-12-19T09:38:04Z.
- Securitydonor1261:e4112df94df357fac6e2ed7d36e229861dae6c18/Treeca8fda57ea93ecd44e3f75c65f02f94ba0bb9746; nativeDraft50467174954/1SUCCESS und volleA/B50467176725/1SUCCESS25/25. Donor bis tatsächlichem Stabletransfer erhalten.
- Initiale Alertdisposition70offen/106geschlossen →26offen/150geschlossen:41 einzeln geprüfte False Positives sowie3 auf tatsächlicher Stable634 belegte Mitigationen. Einzelnummern/Begründungen in docs/implementation/MID_CODE_SCANNING_2026_12_19.md.
- MID-Data bleibt unabhängig. Aktuelle Rulesets und Connectorrechte verifiziert; produktive Main-/Stable-Updates weiter ausschließlich über Release-App5059236 und die bestehende autorisierte Kette.

# MID v0.9.85.635 · Widget-Temperaturen klarer und lückentreu darstellen

## P0-Security-Nachfolger auf tatsächlicher Stable .635 vorbereitet · 19.12.2026

- **Stable .635 vollständig veröffentlicht:** Main=mid-stable=Tag `6fa46e7eb4d9061faad8439e5fa03e55a05bcc16`, Tree `335a4499158899c4748b19d6087790f5cf53c650`. Originalinstaller `50470501218/1` SUCCESS (19 PASS/4 bedingte SKIP), unabhängiger Signer, alle zehn Consumer, sämtliche Regressionen, Worker/Pages, Stable und Katalog abgeschlossen; Release `488955508` veröffentlicht 09:38:04Z. Frühere .635-Vorbereitungs-/HOLD-Aussagen unten sind historische Zwischenstände.
- **Nur Vorbereitung .635→.636:** gesichertes Securitydelta aus #1261, Head `e4112df94df357fac6e2ed7d36e229861dae6c18`/Tree `ca8fda57ea93ecd44e3f75c65f02f94ba0bb9746`, selektiv auf diese tatsächliche Stable übertragen. Worker-Mirrors auf bestehender Version635 aus kanonischen Quellen neu erzeugt; sämtliche Widget-/Reflow-/Textmess-/Vergleichsprojektionskorrekturen der .635 erhalten. Target und Notes vorbereiten keine Veröffentlichung oder Versionsreservierung.
- **26 Alerts verbleiben bis Produktionsnachweis:** 41 begründete False Positives und drei auf .634 belegte Mitigationen waren bereits disponiert. Donor-Draft50467174954/1 und volle A/B50467176725/1 (25/25) sind historische exakte Donor-QA; auf neuem kombinierten Head frische native Draft-/Source-/A-B-/Signer-/Consumer-/Worker-/Pages-/Daten-Gates erforderlich. Donor #1261 und Owner #490 erst nach nachgewiesenem Stabletransfer/aktuellem Scan vollständig schließen.
- **Bestehende Leit-Integration:** P0-Security ist nächster fachlicher Kandidat; Audit #1262 bleibt unabhängige Vorbereitung. Genau ein produktiver App-Train, Registrierung/Claim/Ready ausschließlich nach den vorhandenen frischen Queue-/Recheck-Regeln. Fünf unveränderliche Planner-/Observer-Module und normative Release-/ChatGPT-Verträge gegenüber Stable unverändert. MID-Data unabhängig; keine neue Autorität, keine direkten Main-/Stable-Writes, keine Gate-/Review-/Budgetlockerung.

- TatsächlichpromovierteStable6348643147c5970b628db79718eee166a774b328642/Treee930645ed8403c9e4b9edbf2e333d0e42095b108; Originalinstaller50461972196/1SUCCESS19PASS/4bedingteSKIP,Release488897935veröffentlicht2026-12-19T08:08:16Z.
- Selektive9Blobsaus1257Head79317c6d324944e6ba895a29998ad729b16cbb19, ursprünglicherUmfang1136/1252. Alle9Stable-Preimages633→634unverändert;vollständigerneuerHeadistfrischnativzuqualifizieren. DonorenbistatsächlichemStabletransferoffen.

# MID v0.9.85.634 · Automatische Darstellungsprüfungen absichern

## Aktueller Leitstand19.12.2026 · Stable634 abgeschlossen, Widget635 vorbereitet

- **TatsächlicheStable634veröffentlicht:** Main=mid-stable=Tag8643147c5970b628db79718eee166a774b328642,Treee930645ed8403c9e4b9edbf2e333d0e42095b108; Installer50461972196/1SUCCESS19PASS/4bedingteSKIP,Signer/alle10Consumer/alleRegressionen/Worker/Pages/Stable/Katalog vollständig,Release48889793508:08:16Z. Root50459948790/1undOwnerfreigabetatsächlichbestätigt,1258über6c1eaa54f69803b508e57a2fab9983dbfae6338aintegriert. Ältere.634HOLD-/ausstehendeRoot-/Donor1254-Aussagenunten sind historischeZwischenständeund durchdiesenAbschlussüberholt;Originalfehlversuch50343795849/1bleibtalsHistorieerhalten,keinepermanenteUrsachenheilungbehauptet.
- Securitydonor1254nachbelegtem7/7Stabletransfergeschlossen;490bleibtbistatsächlicheraktuellerScan-/Alertabnahmeoffen. BestehenderStablepush-CodeQLlauf50463475529 läuft,keinenDoppelstartauslösen. AltDraft612funktionalübernommen,947durchpromoviertenstrengerenRUC-Klassifikatorabgelöst;alteRestoreAusnahmeNICHTimplementiertbehaupten. AlleBranches/Historieerhalten.
- **NurVorbereitung635:** neunexaktgesicherteWidget-/CSS-/Testblobs1257/1252/1136aufactual634selektivübernehmen;Details docs/releases/MID_RELEASE_NOTES_0.9.85.635.json. Fehlendebleiben„–“,echte0/Extremeerhalten. KeineVersion635promoviert,keineQueue-/Ready-/Claim-/ReleaseautoritätauseinerVorbereitung;frischekombinierteNativeDraft-/Source-/A-B-/Produktionsgatesverpflichtend. NebenWidgetsumfangnurAudit1255alszweiterpfaddisjunkterVorbereitungsfokus. Datenbetriebunabhängig.



- Promovierte .633 84d74c579c46a5733d7bf568a040bfd9335ac3f0/Tree a59ac252081d2c349e05f8968d289d974358cd7b; Installer50328652465/1 SUCCESS, Release488123514 veröffentlicht15:51:33Z.
- Selektive sieben Pfade aus #1254 Heada21399780c6a75a36eee6067b246e31c532e05c7/Treef93cbee2a4e428f02f7b4ea8974bb3331dcbae90. Alle sieben Stable-Preimages632→633 unverändert; historischeQA50324654047/1 ersetzt keine neue Abnahme.

# MID v0.9.85.633 · Copilot-Einsatz lokal und kostenbewusst vorprüfen

> .634-Recoveryvorbereitung: eigenständiger inventory634-Ownerpin, exakte Originalidentitäten und unveränderte Pflichtgates; Details in docs/releases/MID_RELEASE_TRAIN_PREPARATION.md. Noch keine Root-Aktivierung oder Veröffentlichung.

## Vorbereitung v0.9.85.634 · Begrenzte Browserfixture-Sicherheitswartung

- **Post-Merge HOLD .634:** Source50339704228/1 SUCCESS13/3 und A/B50339704154/1 SUCCESS25/25 auf Head2e39b5df964d5415c4491915ec4cb46d6781eb64/Treead90acfde9358d9eb8349c80ac3944f48690339b; geschützter Bot50343416058/1 merge7fd5371b4c363fd1238b46fb357f511c05dc1d0f. Originalinstaller50343795849/1 FAILURE12PASS/1FAIL/10SKIP: Core3job155303946691 vor Regression MID_INSTALLER_REUSE_INVENTORY; neun andere Consumer und Signer PASS, kein Deploy/Stable/Katalog. Originalfehlantwort nicht gespeichert, keine Retry-Marker; exakter API-Shape unbekannt. Nur feste unterscheidbare Diagnosecodes ergänzen, sämtliche bisherigen Inventar-/Signatur-/Digest-/Consumer-/Retryregeln erhalten. Dies allein ist kein Ursachenfix oder Recovery-PASS; geschützte genaue Gegenrelease nach unabhängiger Qualifikation/Owner-Pin erforderlich, verbrauchte Claims nicht wiederholen. Stable bleibt .633, Donor1254/Issue490 offen.

- Tatsächliche Stable .633 `84d74c579c46a5733d7bf568a040bfd9335ac3f0`, Tree `a59ac252081d2c349e05f8968d289d974358cd7b`; Originalinstaller50328652465/1 mit Signer, zehn Consumern, Worker/Pages/Stable/Katalog vollständig erfolgreich. Release488123514 seit2026-12-18T15:51:33Z veröffentlicht.
- Selektive siebenpfadige Komposition aus #1254; sämtliche Preimages632→633 unverändert. Drei testlokale HTTP-Handler nutzen feste vorgeladene Byte-Tabellen, CSS-Blattnamen/realpath-Grenzen geprüft; Fixture-Daten über echten esbuild-JSON-Loader. Alle ursprünglichen Browserloops/Assertions ab try sowie Daten/Budgets/geschützten Planner erhalten; originale24Skybar-Browserfälle zusätzlich an tatsächliches CI gebunden.
- Fünf neue adversariale Tests nativ bestanden auf .632. Frische kombinierte Draft-/Source-/gegebenenfalls A/B-/Signer-/Consumer-/Produktionsabnahme auf actual .633 erforderlich; historisches PASS ist keine neue Freigabe. #490 erst nach Veröffentlichung und echtem Alertinstanzstatus abschließen, #1254 erst nach Stabletransfer schließen. Keine Dismiss-/Autofix-/Rechteänderung.
- Vor-Merge-Source50333893552/1 fehlgeschlagen: Kartengruppe3 lief am unveränderten780-s-Schrittbudget aus,8/9 reguläre Fälle PASS,1440/dark/classic unfertig. Gruppe2 schloss sieben Fälle um16:13:31Z ab; genau der vollständige1440/dark/classic-Fall wechselt3→2 (8/8/8 statt8/7/9). Alle24 regulären Fälle, acht Umfeldfälle, separate20Memoryzyklen, GPU-Parallelität, fünf geschützte Planner, Assertions und Budgets unverändert. Frische vollständige Source- und erforderliche native A/B-Abnahme am korrigierten Head; ursprünglicher Fehler und verbrauchter Readyclaim bleiben erhalten. Keine erneute Queue-/Claim-/Producer-Aktivierung.
- Target .633→.634; Versionsspiegel nur durch bestehenden Installer. Parallel zwei disjunkte Draft-Vorbereitungen auf actual633: frühe Audit-Auswahl #1255/#997 und Widget #1257 aus #1252/#1136; nach neuer Stable erneut qualifizieren. Kein weiterer Ready-/App-Train.


- Promovierte .632 020fd3e1de4d42f4b1b7de462ecd34e4bae70611/Tree 04149a1d65407e6ee6ea8607db90c5d1d31045ac; Installer50320664782/1 SUCCESS, Release488069845 veröffentlicht15:10:04Z.
- Drei exakte fachliche Originalblobs aus gesichertem Donor1161 Head623fa3561581c016706f98afbab97893a1cc0e92 und Vorbereitung1248 Head0343a88f640e425c5387e1003bebce21892ab0d7. Historische .631 Draft50310493965/1 ersetzt keine neue Abnahme.

# MID v0.9.85.632 · Automatische Wartungsprüfungen absichern und verschlanken

## Vorbereitung v0.9.85.633 · Lokaler Copilot-Preflight

- Tatsächliche Stable .632 `020fd3e1de4d42f4b1b7de462ecd34e4bae70611`, Tree `04149a1d65407e6ee6ea8607db90c5d1d31045ac`; Installer50320664782/1 SUCCESS mit Signer, zehn Consumern, Worker/Pages/Stable/Katalog. Release488069845 veröffentlicht2026-12-18T15:10:04Z.
- Drei exakte Originalblobs aus #1161/#1248 erfüllen den begrenzten Funktionsauftrag #1159: lokale reine Entscheidung und JSON-CLI, vollständige adversariale Tests und deren native Vitest-Einbindung. Alle drei Pfade auf .632 abwesend; keine historischen Governance-/Instruktionsänderungen importiert.
- Capability-aware Fusion-Fallback, frische passende SHA-/Task-/Quota-/Kosten-Evidenz, jede Ausgabe dispatchAuthorized=false; keine Inferenz oder Zuweisung gestartet. Historische grüne QA ist keine neue Freigabe. Neue vollständige Draft-/Source-/gegebenenfalls A/B-/Signer-/Consumer-/Produktionsabnahme erforderlich; Donoren1160/1161/1248 und Issue1159 bis Stable-Transfer offen.
- Genau ein App-Train; zweite pfaddisjunkte Vorbereitung ist der begrenzte Securityrest #490. Widget1252/1136 gesichert zurückgestellt. Target .632→.633; Versionsspiegel nur durch bestehenden Installer.

# MID v0.9.85.632 · Automatische Wartungsprüfungen absichern und verschlanken

- Promovierte .631519941a8e5cb7f05697db992dfe2283b1bdc7649/Tree4bc0f755d915d278bb60acd35d597620f0930de8; Installer50303766588/1SUCCESS, Release48794417313:34:06Z.
- Donor1246 Headf50e997c75a95674f287d5ab0df059ec10be5246/Tree05bca5192428afcbc7685b1e83694d6825bce3c7/native630Draft50288864973/1PASS;historischeQualifikation ersetzt neue nicht.

# MID v0.9.85.631 · Favoritenauswahl bei verzögerten Klickereignissen stabilisieren

## Vorbereitung v0.9.85.632 · Wartung sicher binden und redundanten Nightly-Setup entfernen

- Tatsächliche Stable .631 `519941a8e5cb7f05697db992dfe2283b1bdc7649`, Tree `4bc0f755d915d278bb60acd35d597620f0930de8`; Installer50303766588/1SUCCESS, Release487944173 publiziert13:34:06Z. Alle sieben Stable-Preimages630→631byte-/modusgleich.
- Selektiver Wartungsumfang#1246/#997: unveränderliche tatsächliche Stable-SHA einmalig auflösen, exakt auschecken und zurückprüfen; ungenutzten erneuten Python-/Browser-Setup ausschließlich im Nightly-Abschluss entfernen. Alle zehn tatsächlichen Regressionsgruppen und Nightly-Build/Audit/Budgets/APIs bleiben verpflichtend.
- Bestehenden Bash-AND-Fallthrough bei fehlgeschlagenem Source-/Matrixgate mit ausdrücklichem Fehlerexit schließen. 32 tatsächliche Shellkombinationen und sieben Stable-Pin-/Checkoutfixtures erhalten. Keine Tests, Grenzwerte, Versionen, Rechte, Zeitpläne oder Zeitbudgets lockern; fünf Stable-Plannermodule bytegleich.
- Target631→632; neue gesamte Draft-/Source-/erforderliche A/B-/Signer-/Consumer-/Produktionsabnahme entscheidet. #997 verbleibende DependencyAudit-Orchestrierung/natürliche Gesamtwartungsabnahme offen, keine Netto-/P95-/APT-Heilung aus Einzelbelegen. Donor1246 erst nach actualStabletransfer schließen.


- Promovierte .630 4d3644a39c960ae077498d447d042fd113e3e887/Treeb7703f69d9cf52cdff5c1dd891ef9d7242fcd7ea; OriginalInstaller50281463201/2SUCCESS, Release487811055 publiziert11:44:27Z.
- Gesicherte Vorbereitung#1249 cbddd71d14502bbfc69aba6154832b225b0f67a8; frische Callback-Korrektur erhält alle bisherigen Fehler-/Abbruchprüfungen.

# MID v0.9.85.630 · Sieben-Tage-Temperaturkurven mit echten Stundenwerten

## Vorbereitung v0.9.85.631 · Favoritenauswahl ohne zeitabhängige Doppelauslösung

- Tatsächliche Stable .630 `4d3644a39c960ae077498d447d042fd113e3e887`, Tree `b7703f69d9cf52cdff5c1dd891ef9d7242fcd7ea`; OriginalInstaller50281463201/2SUCCESS mit allen Pflichtgates, Release487811055 publiziert11:44:27Z. Attempt1 bleibt getrennte Fehlerevidenz.
- Eindeutig gebundene Komposition von drei funktionalen Pfaden aus Favoritenvorbereitung#1249. Passender generierter Click wird genau einmal konsumiert; neue Gesten/Tastatur bleiben unabhängig. Bei Callback-Ausnahme wird die Sperre sofort gelöscht und der Fehler weitergereicht. Keine zeitbasierte Gate-/Testlockerung.
- Alle24ursprünglichen Browserprofile/20sSeiten-/240sSuitebudgets und die vollständige bestehende Resilienzregression bleiben erhalten; sechs verzögerte Clickproben, Fehlerdiagnostik und unmittelbare Callback-Erholung zusätzlich. Native Diagnose50284985178/1 bestätigte den bestehenden verzögerten Doppelklick-Randfall, nicht die Ursache des ursprünglichen Timeout.
- Target .630→.631. Neuer kombinierter Source, Draft, Review, gegebenenfalls A/B und sämtliche Produktionsgates bleiben erforderlich. Draft#1249 und andere Donoren erst nach tatsächlichem Stabletransfer schließen. Zweiter pfaddisjunkter Schwerpunkt Wartung#1246;#1248 zurückgestellt.


- Promovierte .629 be7e0c097bcf34047061c13cc186fa33e2e1490c/Tree261e57c1fee98ae1f8cf0d66388a12863fcb6e87; Installer50274812035/1SUCCESS, Release487733580publiziert10:34:15Z.
- Originaldonor245942bc255b896116da7fb73e952e94dcd09425; frisch komponierter .629Headc4c1f702f08a3140e181d035272718ea9bcc3aec/Tree0ccced7716c9f05d12be811749e24af518547483.

# MID v0.9.85.629 · Kartenausschnitt und manuellen Neustart stabilisieren

## Vorbereitung v0.9.85.630 · Sieben-Tage-Temperaturkurven

- Tatsächlich promovierte Basis .629 `be7e0c097bcf34047061c13cc186fa33e2e1490c`, Tree `261e57c1fee98ae1f8cf0d66388a12863fcb6e87`; Installer50274812035/1SUCCESS und Release487733580 vollständig veröffentlicht.
- LangzeitPR#1137: vier fachliche Pfade selektiv komponiert, alle Preimages .628→.629 unverändert. Drei Originalblobs exakt, vier Cockpithunks nur auf aktuellem Source angewandt und rückwärts gegen gesamte Stabledatei verifiziert; keine neueren Änderungen verloren.
- Echte finite Hourlywerte innerhalb belegter lokaler Tagesepochs, strikte absolute Stundenkontinuität, sichtbare Missinglücken/Einzelpunkte, keine fingierten 06/15-Uhr-Stützwerte oder kubischen Überschwinger. Headerextrema und echte zeitgleiche Quantile bleiben erhalten.
- Target .629→.630; neue kombinierte QA und sämtliche bestehenden Pflichtgates entscheiden. Donor#1137 erst nach tatsächlichem Stabletransfer schließen; breitere#1138/#1141/#1150 und Geräte-/VoiceOver-QA bleiben separat offen.

- Promovierte .628 5af0cec5371fd0d5c245873ac5c9440c48793cab/Tree9f792ddbe7285a81891bab203a468eef5674f2e9; Installer50244575415/1SUCCESS, Release487520849publiziert07:15:24Z.

# MID v0.9.85.628 · Info-Dialoge und Meteogramm-Bedienung verbessern

## Vorbereitung v0.9.85.629 · Karten-Bounds und manueller Neustart

- Tatsächliche Stable .628 `5af0cec5371fd0d5c245873ac5c9440c48793cab`, Tree `9f792ddbe7285a81891bab203a468eef5674f2e9`, Installer50244575415/1SUCCESS und Katalog487520849 vollständig veröffentlicht.
- Fünf unveränderte Originalblobs aus Karten1243 `9715fe24ec867ea3985a73b61726892b90e27e72` selektiv übernommen; alle Preimages und Modi auf neuer Stable identisch. Historische QA bleibt historisch; neue kombinierte Gates am tatsächlichen Kandidaten verpflichtend.
- Wetter-/NoData-/Quellsemantik, Resize-Beobachtung, Budgets, Rechte und Source→Bot→Installer→Stable-Verfahren erhalten. Donor1243 erst nach Stabletransfer schließen; #889 behält weitere GPU-/Restore-Restscopes.

- Promovierte Main=mid-stable .627 da5208b71193e5ebb4814f187c564ad5544913e3, Tree5a4879b3ee0abdd25da3d3d7986c27dea52e2974; Installer50237804913/1SUCCESS, Release487476284 veröffentlicht2026-12-18T06:25:25Z.

# MID v0.9.85.627 · Unzulässige Release-Vorbereitungen früher erkennen

## Vorbereitung v0.9.85.628 · Info-Dialoge und Meteogramm-Bedienung verbessern

- Tatsächlich promovierte Basis .627: Main=mid-stable `da5208b71193e5ebb4814f187c564ad5544913e3`, Tree `5a4879b3ee0abdd25da3d3d7986c27dea52e2974`, Installer50237804913/1SUCCESS, Release487476284 veröffentlicht.
- 13 gesicherte Originalblobs aus `8918bc210444303c7de55fd1ef54620f098be530` selektiv auf voller neuer Stable: UI#1234, Bedienkorrekturen#1150 und alte Reflow-QA/Doku#951. Alle13 Preimages unverändert; Karten#1243 bleibt disjunkt. Keine Übernahme historischer Versionsmetadaten oder alter PASS als neue Freigabe.
- Target .627→.628; alle aktuellen kombinierten Pflichtgates vor Veröffentlichung erforderlich. Donoren und#951 erst nach belegtem tatsächlichem Stabletransfer schließen;#1150 wegen breiterem Restumfang offenhalten.

- Promovierte Main=mid-stable .626: 0d742f209fb4d04af0a1651203101230fcb5b197, Tree 5781aa10f15a910182e0902a772ee64e417942ca; Installer50229779130/1 vollständig erfolgreich, Release-Katalog v0.9.85.626 veröffentlicht. Pages zweiter Versuch erfolgreich; Retry bleibt separat sichtbar.

# MID v0.9.85.626 · Release-Anschluss und Kartenprüfungen beschleunigen

## Vorbereitung v0.9.85.627 · Frühe Release-Kompatibilität und eindeutige Publisher-Diagnostik

- Tatsächlich promovierte Basis v0.9.85.626: Main=mid-stable `0d742f209fb4d04af0a1651203101230fcb5b197`, Tree `5781aa10f15a910182e0902a772ee64e417942ca`; Installer50229779130/1 COMPLETED/SUCCESS, Release-Katalog .626 veröffentlicht. Pages-Versuch2; kein retryfreier Lauf behauptet.
- Selektiver siebenpfadiger Donor `fa2dc678eb501794cbbda7a00aa0ce63e832728e`, Tree `6e81b3907a034dc4fea78f00859f8955ba256bd3`; alle sieben Preimages auf tatsächlicher .626 unverändert. Zusätzliche reine Fan-in-Diagnostik und gezielte positive/negative Prüfungen im selben bestehenden Vorbereitungsschwerpunkt; #1234 bleibt pfaddisjunkt.
- Früher read-only Planner-Byte-/Dateitypvergleich vor A/B-Builds; feste Source-/A/B-Prüfstufen und klare HOLD_DRAFT-/Vorprüfungsergebnisse. Einzelreservation, vollständige spätere unabhängige Prüfungen, Ref-/Claim-/Recovery-Grenzen, zehn Installerconsumer und alle Produktionsgates bleiben erforderlich. Kein neuer Publisher, Scheduler, Retry oder Recht. Gemeinsamer Releasevertrag synchronisiert; historischer .607-Zeitstand ist keine aktuelle Betriebslage.
- Lokale gezielte Claim-/Fan-in-/Negativtests 177/177 und echte Git-Fixtures des exakten neuen Planner-Tests PASS. Ursprünglicher voller lokaler Donortest1058PASS/1fehlende lokale Git-Metadaten/1bedingteSKIP; Git-Voraussetzung danach separat hergestellt und derselbe fehlgeschlagene Test unverändert PASS. Neue vollständige native kombinierte QA bleibt erforderlich; lokale Prüfungen sind keine Produktionsfreigabe. Kein belegter Nettovorteil und kein langfristiger P95-PASS.
- Release-Target .626→.627; Versionsspiegel ausschließlich durch den etablierten Installer. Donoren und #526 nur nach tatsächlich belegtem vollständigen Transfer bzw. restlicher Architektur-/Kohortenabnahme schließen.

# MID v0.9.85.626 · Release-Anschluss und Kartenprüfungen beschleunigen

- Promovierte Main=mid-stable v0.9.85.625: c37e09a7c744aa3215947c82e0054bab79fc5a05, Tree 43a75bd8685fedb6711a42bc70e485cd4f78f7fb; Installer50163164817/1 vollständig grün, GitHub Release487075072 veröffentlicht. Source50157415163/2 und A/B50151281686/1 erfolgreich.

# MID v0.9.85.625 · Release-Prüfungen parallelisieren und CI stabilisieren

## Vorbereitung v0.9.85.626 · Release-Anschluss und Kartenprüfungen beschleunigen

- Promovierte Main=mid-stable v0.9.85.625: c37e09a7c744aa3215947c82e0054bab79fc5a05, Tree 43a75bd8685fedb6711a42bc70e485cd4f78f7fb; Installer50163164817/1 vollständig grün, GitHub Release487075072 veröffentlicht. Source50157415163/2 und A/B50151281686/1 erfolgreich.
- Neun exakte CI-/Test-/Vertragsblobs aus `c303651401711f2b901ecec27641ebe34fc9367b` (Parentkette `1673bb211388df57b392a228bd01ce522021261b`, `0866552052345e24a75e3aeb1dd3095e16083be7`), alle Preimages auf .625 unverändert, disjunkt zu #1234.
- Unveränderliche geschützte GETs im Nachfolgercontroller begrenzt parallel; A/B-Matrix 8→12; Kartenfälle nach A/B50167539313/1 (A1/B1 694.9/834.4 s) von 9/7/8 auf 8/7/9 korrigiert, 1440/dark/classic zurück nach Gruppe3; native-map A-Abbruch ohne nachgewiesene Ursache, sieben bestehende Teststufen mit START/PASS-Zeitmarken diagnostiziert; geschützter Regression-Runner bleibt byteidentisch zu Stable. Vollständige Coverage und Zeitbudgets unverändert. Vertrag synchron; lokale gezielte Tests, keine neue native kombinierte QA oder bewiesener Nettovorteil. Keine neue Autorität, keine neue Produktionslane, keine zusätzliche Retry-Autorität, keine Versionsspiegel vor Installer.
- Originale .625 Source-Timeout-Evidenz und erfolgreicher Attempt2, vollständige .625-Promotion und Katalog bleiben erhalten. Frische exakte Draft-/A/B-/Source-/Review-/Installer-/Deployment-/Stable-/Katalog-Abnahme auf .625 verbindlich.

- Promovierte Main=mid-stable v0.9.85.624: b24c24b744d8b7893eef85ff34bc29ec1eaea764, Tree 4f1c8c6245cf76b3950c35a2944796d72f6d88df; Installer50146965200/1 vollständiger Erfolg einschließlich Stable und Release-Katalog.

# MID v0.9.85.624 · Stable-Revision während App-Veröffentlichungen ermöglichen

## Vorbereitung v0.9.85.625 · Release-Prüfungen parallelisieren und CI stabilisieren

- Tatsächlich promovierte Basis .624: Main=mid-stable `b24c24b744d8b7893eef85ff34bc29ec1eaea764`, Tree `4f1c8c6245cf76b3950c35a2944796d72f6d88df`, Installer50146965200/1 vollständig erfolgreich einschließlich Stable und Release-Katalog.
- 14 byteidentische CI-/Test-/Vertragsblobs aus #1237 `48adf9dad30575865626af83ad1a9942688a0105` und den gesicherten Folgecommits `d740b29ada6571ef60b812ae1d4440ea8f22e5c6` sowie `8b876ad0eaabc65b094c8fdea13f3cac1004b782`; sämtliche Originalblobs auf .624 unverändert. Kein Pfadkonflikt mit #1234.
- Rebalancierte Kartenshards, begrenzte 48-Fall-Browserausführung, Draft-Preflight, unabhängige parallele Source-/A/B-Sammlung und tatsächlich asynchrone begrenzte GETs. Historische A/B-QA 50140734893/1 25/25, lokale Attestierungs- und A/B-Teiltests 65/65 und 43/43; kein neuer native PASS oder belegter Nettovorteil für den kombinierten Head. Unveränderte Originalgates, Rechte und Ein-Train-Regel.
- Target .624→.625; neue kombinierte Draft-/A/B-/Source-/Installer-/Signer-/Consumer-/Deployment-/Stable-/Katalog-Abnahme zwingend, Donor #1237 bis Stable-Transfer offen. Keine Versionsspiegel vor dem etablierten Installer; keine Datenautoritätsänderung.

- Promovierte Main=mid-stable v0.9.85.623: 0186110b6e6775c5011805436b8136e0db01182e, Tree 5947c921dda907d54cb7e64edb1b275669797cda; Installer50118043766/1 COMPLETED/SUCCESS, Release486808602.

# MID v0.9.85.623 · Schneespuren und fehlende Schneehöhen korrekt anzeigen

## Vorbereitung v0.9.85.624 · Stable-Revision während App-Veröffentlichungen

- Tatsächlich promovierte Basis .623: Main=mid-stable `0186110b6e6775c5011805436b8136e0db01182e`, Tree `5947c921dda907d54cb7e64edb1b275669797cda`; Installer50118043766/1 und Release486808602 vollständig erfolgreich.
- Selektiver byteidentischer Transfer der fünf CI-/Test-/Dokumentblobs aus #1230 `8a0e26a32c624ef70da42d0b63397f29f528313f`; Originaldonor #1225. Nur die rein lesende Stable-Quellauflösung verliert die sachfremde Main-Gleichstandsabfrage. Stable-/Event-SHA, Stale-/Invalid-/API-Fehler, alle zehn Shards und nachgelagerte Build-/Sicherheits-/Budgetgates bleiben erforderlich.
- Target .623→.624; Versionsspiegel nur durch bestehenden Installer. Frische kombinierte Draft-QA und vollständige Source-/Produktionsgates am tatsächlichen neuen Head bleiben erforderlich; alte Draft-QA ist keine Releasefreigabe.
- Original-Source 50124935576/1 meldete den deterministischen historischen V7-Sync-Assertionfehler. Der ergänzte Regressionstest schützt die getrennte lesende Stable-/Event-SHA-Auflösung einschließlich SHA-Format, Push-Frische, gesicherter Ausgabe und Read-only-Berechtigung; neue vollständige Source-Abnahme zwingend.
- Donoren #1225/#1230 bis belegtem tatsächlichem Stable-Transfer offen halten. Datenbetrieb bleibt unabhängig, genau ein produktiver App-Train.

- Promovierte Main=mid-stable v0.9.85.622: 4da0832f6d341a9bf1cdba8609dcf317a4027bcc, Tree caa78b8b018d7b342e3fdad569af8a52b1480975; Installer 50078104395/1 und Postqualification 50081784608/1 erfolgreich.
- Open-Meteo snow_depth: momentane Schneehöhe in m; snowfall: Schneefallmenge des vorhergehenden Stundenintervalls in cm. Präzisions- und Intervallverträge bleiben erhalten.

# MID v0.9.85.622 · Doppelte Layoutverarbeitung bei Karten abbauen

## Vorbereitung v0.9.85.623 · Schneespuren und fehlende Schneehöhen korrekt anzeigen

- Vorbereitungsbasis ist die tatsächlich promovierte Stable .622: Main=mid-stable `4da0832f6d341a9bf1cdba8609dcf317a4027bcc`, Tree `caa78b8b018d7b342e3fdad569af8a52b1480975`; Installer 50078104395/1 und Postqualification 50081784608/1 SUCCESS.
- Fünf byteidentische Quell-/Testblobs aus #1228 `9247d33d37a434fe536159695ea9e8b7e2907de9`, Tree `3d168e3a1866a6eb3b419e7ea07c49e4f2f2b154`; Originaldonor #1221 bleibt bis tatsächlichem Stable-Transfer offen.
- Drei-Feld-Release-Target .622→.623; Versionsspiegel nur durch den etablierten Installer. Der neue kombinierte HEAD braucht frische native Draft-QA, Reviews und sämtliche obligatorischen Source-/Signer-/Consumer-/Deployment-/Stable-/Kataloggates.
- Vorbereitung und externe KI-Prüfung sind keine Produktionsfreigabe. Datenversorgung bleibt unabhängig; genau ein produktiver App-Train.


- TatsächlichpromovierteStable621:8eb5ac8881bccf33eb3d29a192749906d1659067,Tree752c332ba09b81bf12020394c3f4ef445ab3bd53;Main=mid-stable undKatalog621 nachInstaller49994558464/1 verifiziert.
- CodeQL4.39.6/Semver7.8.6 undvollständige9/10/5-Partition aus621 bleiben erhalten;SourceTarget621→622,Versionen nurdurchetabliertenInstaller spiegeln.

# MID v0.9.85.621 · Wartungswerkzeuge sicher und konsistent aktualisieren

- Promovierte Basis .620 ef126cd8537c26038de66a855513f91cbd3dce01, Tree b65f492289d22711623a634392f0573a415125a8.
- SHA-verifizierter QA-Donor #1218 d5e7aedd1ece9ff911e572b4e02ec3b03be99bda, Tree4023017cd4fd4438142672f14a019d93662a6e03. Zusätzliche eng begrenzte normative Versionsangabe und bestehender Einmal-Release-Target-Vertrag.
- Nur vollständige aktuelle Source-/Review-/Signatur-/Consumer-/Installer-/Deployment-/Stable-/Kataloggates erteilen Veröffentlichung; Draft-QA ist keine produktive Freigabe.
- Eng begrenzter zusätzlicher Semver-Sicherheitsfix im selben Wartungspaket: ursprünglicher nativer QA-Head433e4842 bleibt historische Vorqualifikation, finaler neuer Head verlangt frische kombinierte QA und alle bestehenden Gates.

# MID v0.9.85.620 · Prognosedatenalter und Karten-Wiederanlauf absichern

- Aktuelle promovierte Basis: Main=mid-stable v0.9.85.619, 83ee09d7e03dcb0a4406feab9b431e13ea81ddef, Tree f13aac30805025debc604e0658f8177a143426a3.
- Donor #1180 Head 9be7d0cbb3d57fc6d826e69343fc4905261b9db4, Tree 25835ea87a4e3dd6854938e2fce0459300f562a0; Originalbasis .606. 29-Pfad-Quelltransfer auf .619 unabhängig Tree-verifiziert, erwarteter reiner Quellbaum da7b41ad28e088b669972a4faee200c8335bef6a. Drei divergierte Dateien konfliktfrei integriert, aus Fragment erzeugte weather.ts Byteparität.
- Originale Draft-QA 49104231894/1 auf .606 ist nur historische Donor-Evidenz. Aktuelle kombinierte native Draft-QA, Reviews, Source-Gates und geschützte Veröffentlichung entscheiden über tatsächliche Freigabe. Kein reservierter Release.

# MID v0.9.85.619 · Unabhängige RUC-Publisher-Autorität qualifizieren

- Main=mid-stable v0.9.85.618 0581e84022a3e23263b6a3fb02b1bfdac7d42e3e, Tree de10a6ebc711218360f9ff378d1932c7f37b1d09.
- MID-Data #14 562281a2f223cd241c72952d90372c315a9915a9 / 9bca763bf40e9e0910f97c93a640a020bc91c89b; Full 49844828022/1, Fast 49838033327/1, Probe 49847350295/1; D2 Shadow 49839817137/1.
- Produktive Aktivierung nur nach vollständiger geschützter Release- und anschließender tatsächlicher dynamischer Datenqualifikation.

# MID v0.9.85.618 · Unabhängige RUC-Datenversorgung absichern

- Main=mid-stable v0.9.85.617 4f763e5ada8234e094b734d765799006477c4fc4, Tree 8ae717aa833cad64130ba8d9a04cc78f7a2e21b7.
- MID-Data #14 106bcb320518ff671ddc9e11f4dbae15a264941a / 9bca763bf40e9e0910f97c93a640a020bc91c89b, native CI 49728201392/1 erfolgreich; noch keine Produktion.
- Nur ein App-Train; nach statischem Transfer exakte erneute Abnahme für dynamische Autorität.

# MID v0.9.85.617 · MID-Releases mit weniger doppelten Nebenprüfungen

- Main=mid-stable v0.9.85.616 4ec28563f4770c996fdacb8871b5736099bbefb9, Tree 5c4c4507be9324704ef9e6608d758b7395284b02.
- Fokussierte Cleaner-Vereinfachung: drei geprüfte Pfade, vorherige .616-Originalruns und Belege bleiben erhalten.
- MID-Data unabhängig; kein paralleler App-Train.

# MID v0.9.85.616 · Release-Nebenprüfungen vereinfachen

- Vorbereitungsbasis ist die tatsächlich promovierte Stable v0.9.85.616, Main=mid-stable 4ec28563f4770c996fdacb8871b5736099bbefb9, Tree 5c4c4507be9324704ef9e6608d758b7395284b02.
- Der rein lesende PR-Cleaner benötigt einen statt zwei Runner; bei Main-/Stable-Abstand WAIT ohne Intake-Artefakt oder Freigabe. Echte SHA-/Checkout-/Readback-Identitätsfehler bleiben fail-closed. Reine Titel-/Body-Änderungen ohne Basewechsel erzeugen keinen Runner; Basewechsel und unklare Änderungen bleiben Prüfereignisse.
- Keine Pflichtgate-, Authentifizierungs-, Branchschutz-, Signatur-, Produkt-, Datenautoritäts- oder Deployment-Änderung. Zeitgewinn erst nach echter vergleichbarer CI-Kohorte behaupten. Versionsspiegel ausschließlich durch den autorisierten Releaseprozess synchronisieren.

# MID v0.9.85.616 · Datenpublisher-Autorisierung vorbereiten und Kartenprüfungen besser verteilen

- Main=mid-stable v0.9.85.615 377b6e473eb8f705292a1cec4048cfa436224362, Tree 9cab55086d3ddcabc3615aa38dd47a6c291a10cf.
- MID-Data #13 bleibt Draft bis zur qualifizierten App-/Cloudflare-Übernahme; keine parallele Publisher-Aktivierung. Science/D2 und dauerhafte monotone Freshness-Autorität bleiben separat offen.
- Recovery-PR #1207 auf tatsächlich unveröffentlichtem Main 08d036d9181660527096d81b0b5ec61491e495d5, Stable .615 unverändert. Keine zweite Versionsreservierung, kein Retry des verbrauchten Claims, keine Root-/Releasefreigabe durch diesen Kandidaten.
- Neue geschützte Signer-Gegenrelease auf tatsächlichem Main ac7368c82179ddd42027bf787d0705c14f22fe48; Stable .615 unverändert. Frischer Owner-Root-Pin, exakter PR/HEAD/Tree, Source/A/B/Reviews und persönliche native Approval erforderlich. Kein alter Claim, keine Wiederholung des ursprünglichen Installer.

# MID v0.9.85.615 · Wetterdatenprüfungen gezielter und Release-Prüfungen schlanker ausführen

- Vorbereitungsbasis v0.9.85.614 auf Main und mid-stable 8f4f15d8382f4a8604540bfd4fb8992c113df98b. Datenpublisher bleibt getrennt auf MID-Data-Main 2624e07d547db3bfc6b6687eb788186e09d3fe4f.
- Die neue bedingte Originaldaten-Zulassung sowie der Revisionsabschluss gelten erst nach regulärer Promotion; aktive Regeln stehen in docs/releases/MID_RELEASE_TRAIN_PREPARATION.md.
- Aufwandseinsparungen bleiben bis zu vergleichbaren tatsächlichen Original-Run-Belegen ungemessen. Keine Änderung der Wetterwerte, Datenaktualität, wissenschaftlichen Testsemantik oder Sicherheit.

# MID v0.9.85.614 · Einheitlicher Betrieb der unabhängigen Wetterdatenversorgung

- Ausgangsbasis ist die vollständig promovierte v0.9.85.613 auf Main und mid-stable 164b6395535c918c63243e70e4e648dc90ea0214. Datenpublisher bleibt der separat geschützte MID-Data-Main 2624e07d547db3bfc6b6687eb788186e09d3fe4f.
- Operative Zuständigkeit und erhaltene historische Referenzen stehen in docs/implementation/MID_INDEPENDENT_DATA_OPERATIONS_2026_12_15.md; Originalnachweise sind separat nach Repository, Run, Attempt, Quellstand und Artefaktdigest gebunden.
- Nach der qualifizierten Promotion werden tatsächliche Datenendpunkte und identische wissenschaftliche Quellverträge erneut geprüft. Ein Dokumentationsnachtrag ermächtigt weder einen zweiten App-Train noch zusätzliche Rechte, Kosten oder Scheduler.

# MID v0.9.85.613 · Aktueller Betrieb der unabhängigen Wetterdatenversorgung

- Verifizierte promovierte Basis: Main = mid-stable = Katalog v0.9.85.613, `164b6395535c918c63243e70e4e648dc90ea0214`, installierter Tree `60d183e0c374593968fb9775eb276644a2a19747`. Original-Installer `49419066865/1` und geschützte Nachqualifikation `49422178098/1` erfolgreich. Die untenstehenden .610-/Gegenrelease-Angaben sind historische Vorbereitungsstände.
- MID-Data Main und promovierte Publisher-Autorität: `2624e07d547db3bfc6b6687eb788186e09d3fe4f`. Echte native Full-/Fast-Produktion und beide öffentlichen Veröffentlichungen erfolgreich; App-Artefakt ohne RUC. Die unabhängige Datenversorgung ist produktiv, nicht mehr nur vorbereitet.
- Reguläre Datenproduktion in MID-Data aktiviert; bestehender Cloudflare-Watchdog mit unverändertem Cron auf MID-Data umgestellt. Tatsächliche Full-/Fast-Dispatches und getrennte GitHub-Watchdog-No-ops belegen Ersatzabdeckung. Ausschließlich die alten MID-Produktionsworkflows `345121594` und `346022357` sind `disabled_manually`; lesende Beobachter und Archive bleiben erhalten. Ein alter GitHub-Warteschlangen-Datensatz ohne Jobs ist im Originalbefund ausdrücklich getrennt erfasst.
- Verbindliche Betriebsgrenzen: `MID_INDEPENDENT_DATA_PLANE_CONTRACT.md`, `docs/implementation/MID_INDEPENDENT_DATA_OPERATIONS_2026_12_15.md`; Originalbelege und Einschränkungen: `docs/evidence/MID_DATA_OPERATIONS_CUTOVER_2026_12_15.json`.
- Das kohärente Vertragspaket .613 → .614 verwendet ausschließlich `MID_RELEASE_TARGET.json` und die .614-Notes. Versionsspiegel bleiben bis zum autorisierten Installer unverändert. Diese Betriebsbeobachtung ersetzt keine Source-, Signatur-, Consumer-, Worker-/Pages-, Stable- oder Katalogprüfung für .614 und schließt die gesonderte #526-Gesamtabnahme nicht ab.

## Historische Vorbereitungs- und Releasebelege

Die folgenden Originalstände bleiben unverändert erhalten. Ihre damaligen
Aktivierungsflags, Betriebsziele und noch offenen Schritte erteilen keine
Ausführungsberechtigung und überschreiben weder aktuelle geschützte Refs noch
die oben verifizierte Betriebsautorität.

# MID v0.9.85.613 · Native Wetterdatenversorgung und zuverlässige Datenprüfung

- Gegenrelease basiert auf installiertem Main d415c8905de1051afc4252db3dad627295030c80. Stable bleibt v0.9.85.610 / 720cbb39a3689ca87e307f170053fea8ffc1bde6 bis zur vollständigen qualifizierten Promotion.
- MID-Data-Main 2624e07d547db3bfc6b6687eb788186e09d3fe4f integriert PR #11 und den originalbelegten Selektor-Transportfix aus PR #12. Alte MID-Produktions- und Watchdog-Trigger werden erst nach echter nativer Full-/Fast- und Ersatzabdeckung abgelöst.

# MID v0.9.85.612 · Vorbereitung des Gegenreleases .613 für native Datenproduktion und Pages-Zugriff

- Gegenrelease auf installiertem Main d415c8905de1051afc4252db3dad627295030c80 nach belegtem Pages-Fehler im Original-Installer 49392855635/1. Promovierte Stable bleibt bis zur vollständigen Abnahme v0.9.85.610, 720cbb39a3689ca87e307f170053fea8ffc1bde6.
- MID-Data Full-Produktion und beide bestehenden Scheduler werden erst nach Originaldaten-, Publikations- und Ersatzabdeckung eingeschaltet; bestehende MID-Produzenten bleiben bis dahin aktiv.

# MID v0.9.85.612 · Unabhängige DWD-Datenversorgung sicher freischalten

- Verifizierte produktive Basis bleibt bis zur Gegenrelease-Promotion v0.9.85.610, Stable 720cbb39a3689ca87e307f170053fea8ffc1bde6. Der fehlgeschlagene installierte Main ist d989ce1450c3c14a9b09e0d77365e681ddd02c7e.
- Die Umschaltung erfordert geschützte Recovery-Zulassung, erfolgreiche Source- und A/B-Prüfungen sowie den vollständigen Git-Tree-Installer mit Worker-, Pages-, Stable- und Katalog-Readback.

# MID v0.9.85.611 · DWD-Modelldaten unabhängig von App-Updates bereitstellen

- Qualifizierungsbasis ist v0.9.85.610 auf Main und mid-stable 720cbb39a3689ca87e307f170053fea8ffc1bde6. Vorab-Gates und Originalarchiv-Rückweg stehen in docs/evidence/MID_DATA_PLANE_ACTIVATION_2026_12_14.json.
- Die Datenumschaltung ist erst nach erfolgreicher Installation, Worker- und Pages-Veröffentlichung, Stable-Promotion und Katalog-Readback produktiv.

# MID v0.9.85.610 · Vollständige Wetterdatenläufe und Kartenprüfungen absichern

- Main=mid-stable v0.9.85.609 fc2a794ebc90781a4543d570c1973ebeb7cb2b16 ist Ausgangsbasis. Versionsspiegel nur durch den autorisierten Installer.
- Dies ist eine notwendige P0-Produzentenreparatur vor der gesonderten realen Daten- und Cutoverabnahme, keine produktive Datenumschaltung.

# MID v0.9.85.609 · Geprüfte Basis und Vorbereitung der Produzentenreparatur

## Vorbereitung des nächsten Datenproduzenten

- Tatsächliche produktive Basis bleibt v0.9.85.609 `fc2a794ebc90781a4543d570c1973ebeb7cb2b16`. Der Originalproduzent 49320771863/1 wurde nach 2400.009 Sekunden durch seine Deadline beendet, nachdem alle Pflichtdateien geladen waren; keine Werte-/Kern-/Datenzulassung aus diesem abgebrochenen Lauf.
- Ausschließlich der bestehende Kern-Unterprozess erhält 50 Minuten, Calculate 55 Minuten; Prepare behält45 Minuten. Vollständigkeit, Python-/JS-/Codec-/Quellen-/Frische-/Speicher-/Deploymentgates bleiben erforderlich. Originalevidenz: `docs/evidence/MID_RUC_CORE_DEADLINE_2026_12_14.json`.
- .609 → .610 ausschließlich über das einmalige `MID_RELEASE_TARGET.json` und die .610-Notes. Versionsspiegel bleiben bis zum autorisierten Installer .609. Datenauthority bleibt false; die unabhängige Umschaltung benötigt nach dieser P0-Reparatur einen neuen realen Produzenten und die vollständige Full-/Fast-/Browser-/Rollback-/Konkurrenzabnahme.

# Verifizierte produktive Basis v0.9.85.609 · 14.12.2026

- Main = mid-stable = Katalog v0.9.85.609: `fc2a794ebc90781a4543d570c1973ebeb7cb2b16`, installierter Tree `4da30b21f8998a73e470cf749f693a1962231ebb`. Original-Installer 49315700274/1 mit Signatur, zehn ausführenden Consumern, Worker, Pages, Finalizer und Katalog erfolgreich. Postqualifikation 49320712390/1 einschließlich unabhängiger Source-/Signatur-/A-B-Prüfung erfolgreich.
- Das integrierte Installerprofil ist `a241273f6ec08b3d69c0efcc4c74813ed4f87379`; der frühere Cutover-Staginghash bleibt historische Evidenz. Details: `docs/evidence/MID_DATA_PLANE_PROFILE_609_2026_12_14.json`.
- Der geprüfte MID-Data-Publisher `7e2003db959858aa95096a68f369015dda32ea25` ergänzt reale Chromium-/WebKit-Zulassung. Das ist weiterhin Vorbereitung: `activationQualified=false`, keine aktive Datenumschaltung und kein Release-Ready aus dieser Fortschreibung.
- Die nachfolgenden ursprünglichen Vorbereitungsstände bleiben als Historie erhalten; ihre damaligen Main-/Stable-Angaben ersetzen die oben verifizierte promovierte Basis nicht.

# MID v0.9.85.609 · Worker-Version vor Veröffentlichung zuverlässig bestätigen

- Gegenrelease erhält den .608-Code auf seiner tatsächlichen installierten Main-Basis; promovierte Stable bleibt bis zur neuen vollständigen Releasekette .607.
- MID_WORKER_AUTO_DEPLOY_CONTRACT.md ergänzt die begrenzte lesende Versions-Sichtbarkeitsprüfung vor dem ersten 0-%-Deployment.

# MID v0.9.85.608 · Unabhängige Wetterdatenversorgung und schlankere Release-Zulassung

- MID_INDEPENDENT_DATA_PLANE_CONTRACT.md ergänzt für den separat qualifizierten unabhängigen Modus den RUC-Pipeline- und Release-Train-Vertrag; außerhalb dieses Modus gilt der bestehende operative Pfad.
- MeteoMartini/MID-Data ist die getrennte Datenpublikationszone, ruc-schema-v1 die unabhängige Datenvertragsidentität. MID Main und mid-stable bleiben ausschließlich Teil der geschützten App-Releasekette.
- contracts/ruc-data-publisher.json bindet den geprüften Publisher und hält activationQualified=false. Lokale Tests und erfolgreiche Draft-QA belegen keine produktive Aktivierung.

## Vorbereitung: Worker-Version vor Veröffentlichung zuverlässig bestätigen (.609)

- Begrenzter Gegenrelease nach dem Originalfehler Installer 49289628674/1: erfolgreich hochgeladene .608-Version beim ersten 0-%-Deployment noch nicht lesbar (Cloudflare 100146). .607 bleibt promovierte Stable; .608 wurde nicht promoviert.
- Tatsächliche installierte Main-Basis ca957d0899ccb6b84c7fff307e7b273b3c924361, Tree 2d9dc28f57273b2d2a77c7194646b03ee69dd6a3; unveränderte Stable b9ec2e1413b58fe59d6aa17ae1b98e9100d47683. .608-Code bleibt erhalten; neue Source-, A/B-, Build-, Signer-, zehn Consumer- und Produktgates bleiben erforderlich.
- Lesende Worker-Visibility-Barriere; vorhandene Claims unverändert, kein Installer-Replay. Korrigierter unabhängiger Daten-Cutover-Installer vorbereitet; activationQualified=false und bestehender Betriebsmodus bleiben bis zur gesonderten realen Datenabnahme verbindlich. Versionsspiegel nur durch autorisierten Installer.

# MID v0.9.85.607 · Klare Herkunft gefühlter Temperaturen und aktualisierte Release-Werkzeuge

- Promovierte Ausgangsbasis: Main = mid-stable = Tag v0.9.85.606, Commit a00739ef38c4b976a2eab23265c60161b4d2a430, Tree 329adafbc393a4126127f1234fb41ba133728b07. Vorgänger-Source 49070266940 und Publisher 49071316646 erfolgreich; autorisierter Bot-Squashmerge 5724150bead33f1e2985f87fdfe4aa8d01f059d2.
- Abnahme der Vorgängerbasis: Installer 49071472290/1 erfolgreich; tatsächliche Stable-/Tag-Promotion und Katalogrelease 480126756 durch Originale bestätigt. Die gesonderte Postqualifikation des Vorgängers ist kein Source- oder Produktionsnachweis für diesen Nachfolger.
- Die vollständige Kandidatenbasis ist die tatsächliche .606-Stable. Versionssensitive Dateien einschließlich des vollständigen MID_BASELINE.json bewahren deren Metadaten; die Testplaner bleiben unverändert. Ziel .606 → .607 ausschließlich über MID_RELEASE_TARGET.json und diese versionierten Notes; Versionsspiegel werden im autorisierten Releaseprozess synchronisiert. Der konsolidierte Kandidatenumfang und alle Übernahmeblobs werden außerhalb dieser selbstreferenzfreien Datei exakt protokolliert.
- Der neue Kandidaten-HEAD/Tree, seine tatsächlichen QA-Originale und die eigene Source-/Installer-/Stable-/Katalogkette werden außerhalb dieser selbstreferenzfreien Notizdatei SHA-gebunden dokumentiert. Alte lokale Testergebnisse werden nicht als neue native Abnahme übertragen.

# MID v0.9.85.606 · Verlässlichere Extremwetterkarten und klare Datenverfügbarkeit

- Ausgangsbasis: Main=mid-stable=Tag/latest v0.9.85.605, a5d9d4606a8ee954ce418fd4ba75f737d088ad2e, Tree ee58f63b858e9fd5a203a0620a758b9170fdc698. Originaler Installer 49027218452/1 und eigene Postqualification 49028753683/1 erfolgreich.
- Die ursprüngliche .605-Nachabnahme meldete NO_QUEUED_SUCCESSOR. Ein tatsächlicher automatischer Anschluss ist ausschließlich durch frische Queue-/Claim-/Controller-/Ready-/Source-Originale nachzuweisen. #526 bleibt bis sämtlichen Restabnahmen und mindestens zehn natürlichen vergleichbaren Releases offen.
- Dieser natürliche Produktkandidat konsolidiert die gesicherten Deltas #1173, #1178 und den Timing-Donor 71b774424ebec6d4794f6e628f8f387de2b13f34 sowie die exakte Profilvorbereitung für #1111. Versionsspiegel werden ausschließlich im autorisierten Releaseprozess angewendet; historische Legacy- und native Identitäten bleiben getrennt.

# MID v0.9.85.605 · Konsistenter Betrieb des nativen Update-Verfahrens

- Produktiv promovierte Basis v0.9.85.604 `ebbfab5b0250b9fb517bc51dd83ca962036c5d12`; nativer Merge/Event `a6a066b08b4d4ef31b8c51bc920ae450b4fd0a85`; Original-Installer [49013593931/1](https://github.com/MeteoMartini/MID/actions/runs/49013593931), erfolgreiche Signer-/zehn Consumer-/Regressions-/Worker-/Pages-/Daten-Gates sowie Stable-/Katalogabschluss anhand der ursprünglichen Jobinventare beobachtet. Die separate Original-Postqualifikation [49015476813/1](https://github.com/MeteoMartini/MID/actions/runs/49015476813) scheiterte bereits im lesenden Source-Schritt an der veralteten Installer-Anzeigenamenerwartung; A/B-Nachbeobachtung sowie abhängige Verifier und Nachfolgercontroller wurden übersprungen. Dieser fehlgeschlagene Originalstand bleibt erhalten. Vollständige Postqualifikation und automatische Ready-/Claim-Abnahme sind damit nicht nachgewiesen.
- Nachfolger-Ready, Veröffentlichung und vollständige #526-Abnahme sind erst durch ihre tatsächlichen Originalbelege nachzuweisen.

# MID v0.9.85.604 · Git-basierte Quellübertragung im geschützten Update-Verfahren

- Produktiv promovierte Basis v0.9.85.604 `ebbfab5b0250b9fb517bc51dd83ca962036c5d12`; nativer Merge/Event `a6a066b08b4d4ef31b8c51bc920ae450b4fd0a85`; Original-Installer [49013593931/1](https://github.com/MeteoMartini/MID/actions/runs/49013593931), erfolgreiche Signer-/zehn Consumer-/Regressions-/Worker-/Pages-/Daten-Gates sowie Stable-/Katalogabschluss anhand der ursprünglichen Jobinventare beobachtet. Die separate Original-Postqualifikation [49015476813/1](https://github.com/MeteoMartini/MID/actions/runs/49015476813) scheiterte bereits im lesenden Source-Schritt an der veralteten Installer-Anzeigenamenerwartung; A/B-Nachbeobachtung sowie abhängige Verifier und Nachfolgercontroller wurden übersprungen. Dieser fehlgeschlagene Originalstand bleibt erhalten. Vollständige Postqualifikation und automatische Ready-/Claim-Abnahme sind damit nicht nachgewiesen.
- Dieser reguläre .605-Kandidat synchronisiert Betriebsverweise und repariert die getrennte Run-/Attempt-Zeitbindung sowie strikt typisierte native Installer-Namensprofile. Die aktuell veröffentlichten Versionsspiegel bleiben .604; der bestehende Installer wendet das Einmal-Target und die .605-Notes an.
- Keine neue Publisher-/Claim-/Releaseberechtigung folgt aus diesem Dokumentstand.

- Basis: promovierte v0.9.85.603 b8d6fc27364fdc86dbec6d560ab727e1ff4394f0; Original-Installer 48950367252/1 und Post-Qualifikation 48951959632/1 SUCCESS.
- Q3f belegt echte Produktionsprofil-/Payloadparität; Q3g ist authentifizierte historische Nicht-Replay-Beobachtung. Tatsächliche native Signer-/Consumer-/Reservierungs-/Fence-/Recovery- und vollständige Q1–Q4-Abnahme bleiben Pflicht vor Aktivierung. #526 bleibt bis vollständiger vertraglicher Abschlussabnahme offen.

# MID v0.9.85.603 · Verlässliche zeitnahe Qualifikation des neuen Update-Verfahrens

- Main=mid-stable=latest v0.9.85.602 e2a34e885aa2b2820bd8f8d7e485d4d3e60449f0; Source48769026213/1, A/B48769026242/1, Bot48770620288/2 und Installer48773104227/1 SUCCESS.
- Postpromotion48775588517/2 tlog HTTP500; keine native Q3f-Abnahme. #526/7624283018; Legacy bleibt operativ bis vollständiger native Q3f/Q3g/Q4 und promoviertem Cutover.

# MID v0.9.85.602 · Robustere Vorbereitung des Git-nativen Update-Verfahrens

- Main=mid-stable=latest v0.9.85.601 5908efac038c60e16c05269fa7c2ba97e3a1ecf0; Release477722952; Installer48719433334/1 und geschützte Nachabnahme48722095380/1 SUCCESS.
- Migrationsowner #526; Donors #1149 und #1154 bleiben bis belegtem Stable-Transfer erhalten. Referenz https://github.com/MeteoMartini/MID/issues/526#issuecomment-7612149143. Versionsspiegel nur autorisierter Releaseprozess.

# MID v0.9.85.601 · Geschützter Vergleich der Git-Quellprojektion

- Main=mid-stable=latest v0.9.85.600 a4f273073afe73dd12a0e28c589a86f2aea0417a; Installer48639420068 und nachgeschützte Qualifikation48643574026 success.
- Komponentenimport #1149/7824ed73d2af9c8316358acb50ebe58010bd9252 plus opt-in Q3f; kein Cutover, kein zusätzlicher Publisher. Versionsspiegel ausschließlich durch Original-Releaseprozess synchronisieren.

# MID v0.9.85.600 · Zuverlässigere Vorbereitung von App-Updates

- main=mid-stable=latest v0.9.85.599 2a8373d6e2fe8877509a1c7baf8fdc3d23807eda; Installer48591112323 success.
- Versionsspiegel bleiben bis Installer auf .599; keine Gate-, Rechte-, Ruleset- oder Secretänderung.

# MID v0.9.85.599 · Verlässlichere Wetterwerte für Apple-Widgets

- main=mid-stable=Tag/latest .598 aa952c418a2a9b431143c39b3829521a70b581a9; Source 48474812275, Publisher 48476095814, Installer 48476287390 success. Neue native QA und Queue-/Claim-/Review-Prüfung erforderlich.
- Versionsspiegel bleiben bis zum Installer auf .598.

# MID v0.9.85.598 · Robustere Vorbereitung und Prüfung von App-Updates

- main=mid-stable=Tag/latest .597 10deb7424ede743188a94da975a5f6cfde393f41; Installer 48392553316 success, Finalizer und Katalog success. Geschützte Nachabnahme 48397233017 attempt 1 meldete NO_QUEUED_SUCCESSOR; keine Replay-Autorisierung.
- Versionsspiegel bleiben bis zum Installer auf .597. Neuer Draft, keine Queue/Ready vor exakter QA und erneuter Prüfung der Idle-/Orphan-/Claim-/Review-Vorgaben.

# MID v0.9.85.597 · Zuverlässigere Erkennung bereits gestarteter Updates

- main=mid-stable=Tag/latest .596 afb40f5bc8c4989bdc02e1956bdec827fe67b98c; Source 48321178897, Installer 48324047385 erfolgreich. Publisher 48323773455 meldete MID_INSTALL_DISPATCH_RUN_IDENTITY nach einmaligem POST; Installer wurde unabhängig erfolgreich finalisiert. Die konkrete fehlende initiale Identitätsinformation ist unbekannt.
- Versionsspiegel bleiben bis zum Installer auf .596. Exakte aktuelle Draft-QA und Reviews sind Voraussetzung für Einreihung.

# MID v0.9.85.596 · Verlässlichere lokale Wetterdaten und Karten sowie abgesicherte Update-Abläufe

- main=mid-stable=Tag/latest .595 e6940b5e078dfaa53e3a38a35629331d7ef707ee; Source 48252599487, Publisher 48254297494, Installer 48254478979 und Katalog success; geschützte Nachabnahme 48256553122 NO_QUEUED_SUCCESSOR.
- Historische Draft-QA #1132 48253418394 success, #1133 48253873487 failure im alten Literaltest; keine Übertragung auf diesen HEAD. Versionsspiegel bleiben bis Installer auf .595.

# MID v0.9.85.595 · Wissenschaftliche Prognoseprüfung vorbereiten

- main=mid-stable=latest v0.9.85.594 a89e1e96dd2d99b38c254e3d64e6417b901baad9; Installer 48189028209 success und geschützte Nachabnahme 48191684972 NO_QUEUED_SUCCESSOR.
- Vollständiger untrunkierter Stable-/Donor-Baumvergleich, exakt drei additive Originalblobs und zwei Release-Metadaten; kein historischer Vollbaum, kein ZIP. Versionen bleiben bis Installer auf .594.

# MID v0.9.85.594 · Zuverlässigere Prüfung von App-Updates

- main=mid-stable v0.9.85.593 6ffbf2b6658aca37dd6b76dad1d35375cb65816c; bestehender Installer 48102005731: vollständiger Neuversuch 3 mit Build, Signatur, vier Core- und sechs Heavy-Gruppen, Worker und Pages3 erfolgreich; isolierter Finalizer-Neuversuch erfolgreich, Release-Katalog v0.9.85.593 SHA-genau bestätigt.
- Selektive Übernahme der sechs Code-/Testblobs aus Draft #1126 0d9fc05f7b71499c89069296ad52dbb20f897982 nach unverändertem Basisblob-Abgleich; kein historischer Vollbaum und kein ZIP. Öffentliche Variable MID_RUC_PAGES_BASE_URL=https://www.midwx.app/ruc/ ausdrücklich genehmigt und gespeichert.
- Neue kombinierte Draft-, A/B-, Source-, Signatur-, Installer- und Promotionsabnahme für .594 erforderlich. Vorhandene Gates und App-bindende Rulesets unverändert.
- Enger bestehender Predeploy-Recovery-Einstieg auf Main61d7e0d38b95abf0203043420be977990a1270c7 / Stable6ffbf2b6658aca37dd6b76dad1d35375cb65816c; kein zweiter produktiver Train. Frische kombinierte Draft-/Source-/Installer-Gates für neuen Recovery-HEAD erforderlich; vorangegangene Erfolge sind Provenienz und keine aktuelle Freigabe.

# MID v0.9.85.593 · Verlässlichere Radar-Ersatzquelle und App-Wiederaufnahme

- main=mid-stable v0.9.85.592 6fab9e78f5fe52c278c6946ced30b0177418d6f2; Installer 48076637624 success, geschützte Nachabnahme 48081316588 NO_QUEUED_SUCCESSOR.
- Versionsspiegel bleiben bis Installer auf .592. Keine Queue-Einreihung vor exakter QA und Review.
- Protected successor activation 48081316588 attempt 2 success, immutable claim 5be9ef05f8cba70e1b74b5a2a47e61161b8e6c01, Ready and exact first Source start confirmed. Same active #1125; normal non-force synchronize for diagnosed read-only test workload defect, no second activation or publisher.

# MID v0.9.85.592 · Verlässlichere Radar- und Prognoseverifikation

- main=mid-stable=latest v0.9.85.591 d2e33c29ac68b6bcdb5cae1def5388d044cbe833; Installer 48047362133 einschließlich Worker, Pages, Finalizer und Katalog success; geschützte Nachabnahme 48050666978 Source-Signatur/Verifier success, Controller NO_QUEUED_SUCCESSOR.
- Vollständiger untrunkierter Originalbaumvergleich .590/.591/Kandidat: 26 unveränderte Vorblobs und Modi, keine Überlappung. Versionsspiegel bleiben bis Installer auf .591.

# MID v0.9.85.591 · Verlässlichere Niederschlagssummen und präzisere Release-Messung

- main=mid-stable=Tag/latest v0.9.85.590 a78643d707f19cad318505c03c5e01657e3dae4b; geschützte Nachabnahme 48038421499 Source-Signatur und unabhängiger Verifier success, A/B-Signatur skipped, Controller NO_QUEUED_SUCCESSOR.
- Vollständige untrunkierte Originalbaumvergleiche der beiden Donoren; exakt vier Fach-/Testblobs, Vorblobs und Dateimodi verifiziert. Versionsspiegel bleiben bis Installer auf .590.

# MID v0.9.85.590 · Verlässlichere Geländekorrekturen und Neuschnee-Zeitfenster

- main=mid-stable=Tag v0.9.85.589 7b10091e2ea2f433efe2e505de45f856d03a7399; Installer 48020356858 vollständig success inklusive Worker, Pages Versuch 2, Stable und Release-Katalog.
- Acht ursprüngliche Endblobs aus beiden gesicherten .588-Donoren, exakt auf frischer .589 Stable. Historische Vorbereitungsbasis .588 8bd71b19cbd29f1b7132c346464b83f992caf3d3; alle sieben geänderten Vorblobs und Modi plus Abwesenheit des neuen Fixtures überprüft. Versionsspiegel bleiben bis Installer auf .589.

# MID v0.9.85.589 · Verlässlichere lokale Prognosekorrekturen und koordinierte Updates

- main=mid-stable=latest v0.9.85.588 8bd71b19cbd29f1b7132c346464b83f992caf3d3; Source 48011324589 und Installer 48012965025 erfolgreich einschließlich Worker, Pages, Finalizer und Katalog.
- Beide Donoren sole parent 30bf5db55308930d79853b3c3abe14270acd38eb (.587); aktuelle Git-Baumprüfung: 17 Vorblobs und Modi identisch, Registry ausschließlich Version fortgeschrieben. Bestehende Version-Spiegel bleiben bis Installer auf .588.

# MID v0.9.85.588 · Belastbarere Bergwetter- und Gewittersignale

- main=mid-stable=30bf5db55308930d79853b3c3abe14270acd38eb v0.9.85.587; Source 48002375591 und Installer 48004031663 success; Release latest/tag synchron.
- Donor head 573310b0087b1f940403193f75f59d0f7cc9206a; .586 base 9c377cb43fda0b097a75c407ecd54c09f0a3bcec; original 7-path compare and stable/donor Git trees verified.

# MID v0.9.85.587 · Verlässlichere Luftqualitätsangaben und getrennte Quellen

- main=mid-stable v0.9.85.586 9c377cb43fda0b097a75c407ecd54c09f0a3bcec; Source47939922201, Bot47941685269, Installer47941910093 und geschützte Nachattestierung47945207649 SUCCESS.
- Donor #1027 16851d7f9d183c9d99f9d3512d56e084fcf2247c; vorherige .585 Basis d23b38d6c9c6bd952b271e8b7f447fcc1eb6452e. Vollständiger Blattvergleich 21 Pfade, 3 Überlappungen, kein alter Vollbaum.

# MID v0.9.85.586 · Verlässlichere Radar-Niederschlagsmengen und Wetterzwilling-Belege

- Main=mid-stable=latest v0.9.85.585 d23b38d6c9c6bd952b271e8b7f447fcc1eb6452e; Installer47906422157 SUCCESS.
- Donor #905 3d0f0f8ef8b0a929656cadf25d7a3a7701660773; #910 74cb04b207ebf5bb11c225e9d9b53339ac04d7de; #929 4fa74ccc08e2a20e552da760d61535729d2076cc. Alle neun Ausgangspfade auf .584 und .585 identisch bzw. neu. Fachliche Härtung zusätzlich auf exakt dieser Basis.

# MID v0.9.85.585 · Verlässliche Update-Vorbereitung und genauere Release-Diagnostik

- Main=mid-stable=latest v0.9.85.584 9c1f8bb3087c45b64c95e13ed93e6cedadf28344; Source47823457412, Bot47825519316, Installer47825763167 SUCCESS. #1110 nach Promotion bereits geschlossen.
- #1111 Donor a0c59fdd79df2142cb90319690907250f76ec11a; Profil-Handoff #1065/7476166017; RC1.42-Endblobs d20f129a6599a7459eb43b24116585e3bf2b29ac / 5e5fc8fb44a29ff0449df7dc8e28e5c4ca4010c6 / b1741a66eaf0e7183be7d309a9d58279bbd81a11 / 3b8f3d0004a47565e5a75825420ce437169332d9.

# MID v0.9.85.584 · Aktualisierte Kartenbasis und adaptive Performancebudgets

- Main=mid-stable=latest v0.9.85.583 1c35ce12555db6bb32cacbd587d4b169ea8c47df, Installer47772597929 SUCCESS.
- Kalibrierter Donor 9bae96effdf4301ba7724c1fab9e9dd2e3b940ef, Tree2927a6c14e038e7f785a9f6da0037cd1b3621266; ursprünglicher Diagnose-Draft #1114 b32f4babdf4d7055b9de3cbc58e26d6b93f9abdd; 17 unveränderte Endblobs, zwei semantisch auf .583 übertragene Paketdateien, neuer Target/Notes.

# MID v0.9.85.583 · Verlässlichere Release-Nachfolger und vollständigere Kartenprüfungen

- Main=mid-stable=latest v0.9.85.582 22a9bc8b3d767736a9627283a562d64383859e3a, Installer47763443145/2 SUCCESS. Erster Attempt scheiterte beim APT-Timeout vor Consumer; kein historisches Grün.
- Donor da22bdc0cc54b00889c28924d7a67a8a05b8f406, Tree73195d67aae5ad9e1e2ea36ac99f46131c51c929; selektive Aufnahme auf aktueller Stable, keine Version-Spiegelung außerhalb Installer.

# MID v0.9.85.582 · Zuverlässigere Releaseprüfung und stabile Kartenzeitwahl

- Fortsetzung MID LW 1.12 als LW 1.13, vorhandener .581-Recovery-Lauf 47715849736/2; keine zweite Recovery gestartet.
- Frisch promotete .581: Main=Stable 175506cfcd8d8313eb9b89a09e33cc91dc6508c4, Installer 47715849736/2 SUCCESS, einschließlich Pages/Stable; vollständige neue Gates für .582 erforderlich.

# MID v0.9.85.581 · Aktualisierte und konsistentere Bedienicons

- Basis main=mid-stable .580 fb4aaa929914d9e6c2b5079672ed2c352aad3671, Source47709396538 und Installer47710426698/1 SUCCESS.
- Donor #1107 a74354b844d95c8e8272a78b471c73e8eea6812a; ausschließlich ausgewählter Original-Lockknoten, frische vollständige native QA und etablierter Releasepfad.

# MID v0.9.85.580 · Aktualisierte und abgestimmte Buildwerkzeuge

- Verifizierte Basis main=mid-stable v0.9.85.579 44dfea1ff8ab664e612cae838c71f42ae31c134f, Source47684381441 und Installer47685699512/1 erfolgreich.
- Donor #1107 a74354b844d95c8e8272a78b471c73e8eea6812a; ausschließlich ausgewählte Originalknoten, frische finale native QA und vollständiger etablierter Releasepfad erforderlich.

# MID v0.9.85.579 · Gemeinsam aktualisierter Unterbau der Bedienoberfläche

- Verifizierte Basis main=mid-stable=latest .578 503d283588176dc1ca0d6dcd83793f01795cee88, Installer47674864334/2SUCCESS; öffentlicheversion.jsonHTTP200 mit.578. Erstversuchfehler bleibt sichtbar. Frische finale kombinierte QA vor jeder Freigabe.
- Selektive erneute Base-/Blob-/Mode-/Versions-/Parallelprüfung; Source-Target .578→.579. Keine direkte Main-/Stable-Mutation, keine zweite produktive Releasekette. Native QA des neuen kombinierten HEAD erforderlich.

# MID v0.9.85.578 · Sicherere Entwicklungswerkzeuge und präzisere Release-Diagnostik

- Basis .577 main=mid-stable bda081b767552056b1505f91257d42ad59a5135b; Installer47665170727, geschützte Nachabnahme47666888321 erfolgreich, A/B nicht einschlägig; Controller NO_QUEUED_SUCCESSOR.
- RC138/139 exakte vier Basisblobs geprüft, Patch-Hunk-Kontexte abgeglichen. Lockänderung exakt fünf dev-Knoten, bestehende Root- und Transitivknoten unverändert. Native QA des neuen HEAD steht aus; kein direkter Merge oder Deployment.
- First candidate HEAD 860ccde7a300f90b70cc01d191fcd2c04fc377d3: targeted job success including 321 timing tests; audit revealed one LOW GHSA-3924-r96c-gp9w; minimatch bumped to 11.0.10 on successor HEAD, no historic green substitution.

# MID v0.9.85.577 · Gezielte Pflege nativer Gerätefunktionen

- Basis main=mid-stable .576 d32403d09537460bacc6142bcd7eba000ece6b12; Installer47641514225 und geschützte Nachabnahme47643284450 erfolgreich. Nachfolger-Controller146063631331 meldete NO_QUEUED_SUCCESSOR.
- Gesicherter ref-freier LC1.89-Kandidat 96a714967581f2f7121f26107e9ea17f77ad3675 auf .575, Handoff #1080/7456147448. Vollständiger Baumvergleich der fünf unveränderten Basispfade und struktureller Paket-/Lockabgleich; nur Versionsdrift .575→.576 in beiden Paketdateien. Original-Donor a21d40ec03da46721e2b23346f629f01cf397ce3; keine alte Gesamt-Lockübernahme.
- Vorbereitung LC1.90; native Prüfung des tatsächlichen neuen HEAD steht aus. Keine zweite Implementierung, keine Lockerung von Sicherheits-, QA- oder Release-Gates.

# MID v0.9.85.576 · Verlässlichere Windrichtungsangaben und effizientere Prüfplanung

- Basis main=mid-stable .575 80e6a0e89a76ab99d735157a93fa2a99db171835; Installer47631874454 einschließlich Stable und Katalog success.
- Geschützte Nachabnahme47633634343 erfolgreich, Controller146032943343 meldete NO_QUEUED_SUCCESSOR; keine tatsächliche Aktivierung.
- Vorbereitungsbranch 7e9a2f65ffddbbf1848e295bf8cd4ada90ee5d97 unverändert gesichert. Acht ausgewählte Pfade auf .574 und .575 vor Import exakt blob- und modusgleich, keine überholte Vollbaumübernahme. #1045/7453769973, #526/7454631677 und #526/7455015260.
- Erst-HEAD 1c44092c705ccf773945a725571721faa6740bee: SHA47635877288 success; Draft47635861405 und A/B47635861460 failure (TS6133 in beiden A/B-Armen, alte Hour.direction-Quelltextassertion im Targeted-Job). Neuer HEAD benötigt vollständige frische kombinierte QA.
- HEAD 370fc5f89e00da4727b22055a88734167702e77c: SHA47636443546 success; Draft47636385646 Vitest146040427449 success, Targeted146040427745 failure wegen veralteter Lokalzeit-Quelltextassertion; A/B47636385755 zuletzt queued. Keine Übernahme als grüne QA auf späteren HEAD.

# MID v0.9.85.575 · Verfeinerte Wetterdarstellung und verlässlicher Nachfolger-Anschluss

- Basis main=mid-stable .574 aaaa389823b8c92e7c7a8f5ac82b2d7badb88b0a; Installer47566847696 und geschützte Nachabnahme47568464895 Versuch1 erfolgreich. Versuch2 scheiterte später an der unabhängigen A/B-Signaturprüfung; keine Nachfolgeraktivierung daraus.
- Design-Vorqualifikation e74e1ef58d483a771031283ed0e60d5cba668d40: SHA/RUC und Unit/Performance47569831621 erfolgreich; kein Nachweis für nachfolgende HEADs.
- RC136 Originalprovenienz: kombinierter Tree cf37068f8d24e10be5865ec05e31ee26a2f4c91e; #526 Handoff7443422870/7443692165.
- Native Signatur-Inzidenz, Korrektur und Qualifikationsgrenzen: docs/implementation/MID_SUCCESSOR_SIGSTORE_REATTESTATION_2026_12_06.md. Keine automatische Aktivierungs- oder Releasefreigabe aus lokalen Fixtures oder historischen Kandidatenläufen.
- Source47624762988 und A/B47622696958 qualifizierten den vorherigen fe092929-Stand; Bot47625524487 scheiterte vor wirksamer Reservierung an der geschützten Planer-Kompatibilitätsprüfung. Korrigierter HEAD benötigt vollständige neue native QA.

# MID v0.9.85.574 · Signaturgebundene Build-Wiederverwendung im Installer

- Basis main=mid-stable .573 21fa493dcac2bfdb24af37055a8560bdb1ed39a7; Installer47556947963 und geschützte Signatur-/A/B-/Consumerkette47558509318 erfolgreich.
- Automatischer .573-Installerstart durch Publisher47556839162 mit Originalreceipt und ohne Recovery verifiziert.
- Produktive Wiederverwendung erst nach tatsächlicher neuer nativer Installer-/Signer-/Consumer-Abnahme belegt; keine vorgezogene Freigabe aus lokalen Tests.

# MID v0.9.85.573 · Sicherer Übergang zur signierten Build-Wiederverwendung

- Basis .572 43b22c3f9dca35478e48d87cfa7bcb2db9811ffa; ursprüngliche A/B47540871467 hatte 22 erfolgreiche, 2 fehlgeschlagene Jobs, Aggregator skipped; neue native QA auf exakt diesem Bootstrap-HEAD erforderlich.
- Geschützter .572-Publisher kann den neuen Installerworkflow nicht zuverlässig selbst starten. Das unveränderte bisherige Installerprofil ist die sichere Voraussetzung für den ersten Übergang; anschließend neuer Consumer-Train, keine parallele Veröffentlichung.

# MID v0.9.85.572 · Stabile Kartenzeiten und belegte Release-Abnahme

- Basis v0.9.85.571 028effe84635782681601f07f91204f3927c9a27; Installer47493062343 vollständig success.
- .571 Signer47494287767 hielt wegen mehrfacher Source-Erfolge; keine vollständige geschützte A/B- oder produktive Reuse-Freigabe behauptet.
- Neue vollständige kombinierte native Draft-/A/B-/Source-/Installer-/Signer-/Consumer-Abnahme erforderlich.

# MID v0.9.85.571 · Strengere Release-Nachweise und sichere Worker-Vorbereitung

- Basis v0.9.85.570 0f6460995ffa8c04bd9a8d670905f55356a97d18; AB-Original49fae427bf28eddf8801b59aba50c9d49f7f5537; RC133 #526.
- Vollständige neue Draft-/Source-/Installer-/Signer-/Consumer-/A/B-Abnahme bleibt erforderlich; keine Reuse-Freigabe.

# MID v0.9.85.570 · Verlässlichere Klimareferenzen, Modellwerte und Release-Planung

- Basis .569 b9dda65d2603fc18bd5900b0ef00c30e30e30827; Installer47403689196 und Katalog469614385 success; RUC47408030672 geschützte Vollstand-Veröffentlichung success, Modelllauf18:00 UTC. Keine vollständige Client-/A/B-/Reuse-Abnahme.
- Originalkandidaten 4b1eaed9986f549d144ed8b7ef950d6dbdae8e2f; d2e3cefcb4097a6fa36717ccc3b1c373aceaaaa8; c3cc9c0915931dde05d8399554f232b0409eb786. Separate Draft-QA #1050/#1054 erfolgreich; kombinierte QA und verbleibende Fachabnahmen ausstehend.
- DWD QA 47432854710, HEAD 20b635abeb59977d7b2dc00f3e1fcef320f47d9c, 85 Tests, 288/288 originale Downloads, 282 geprüfte GRIB-Inventare, 3 Zyklen 20261204T0900/1200/1500, 542040 Gitterpunkte, Inventar SHA256 1992e578ca9964413d9aa0fd0fbb2f71199220260b1cca4eb2f1de6e54952dff; Artefakt 15894126004. Keine vollständige Karten-/Signer-/Consumer-Freigabe.
- ERA5-Seamless Originalprobe 47.4/11.4, 1991–2020: 10958 eindeutige Kalendertage, alle 12 Felder vollständig und erwartete Einheiten, keine Tmax/Tmin-Inversion, Sunshine>Daylight oder MeanWind>MaxWind; Firecrawl 01a24317-628d-70dc-b583-4fc4d1607b48. Einzelortprobe, kein globaler Cache-/Client-/DST-Nachweis.

# MID v0.9.85.569 · Wetterdaten-Aktualisierung und sichere Release-Diagnose

- Basis v0.9.85.568 755f63256a1058f630912f9115893f54c372b227; Installer47351454536 Attempt2 success, Katalog469417970; geschützte Signatur/Consumer47373577342 Attempt3 success. Keine vollständige A/B-Abnahme oder produktive Wiederverwendung.
- Katalog- und RUC-Konsolidierung in #1094, #541/#901/#983/#526 bleiben bis tatsächlicher Abnahme offen.

# MID v0.9.85.568 · Korrekte API-Verträge für automatische Veröffentlichungen

- Basis v0.9.85.567 40cc1cda3201d313e5ff432dcf666018349ba005; Installer47342314535 SUCCESS.
- Live automatischer Dispatch/Originalupload sowie produktive Wiederverwendung und tatsächliche Recovery-/Nachfolgerwirkung bleiben gesondert nachzuweisen.

# MID v0.9.85.567 · Robusterer Abgleich bestätigter Release-Merges

- Basis v0.9.85.566 5db4ede669dc6af598a8a80f82aa6dacade8aa20; Installer47316594607 und Source-Signatur/Consumer47319648654 SUCCESS.
- Ursache des historischen MID_INSTALL_DISPATCH_PR nicht bewiesen. Vollständige Source-/Installer-/Deployment-/Signatur-/Consumer-Gates bleiben erforderlich; produktive Wiederverwendung gesperrt.

# MID v0.9.85.566 · Robustere Speicherung von Veröffentlichungsquittungen

- Basis v0.9.85.565 cd8e25bf07d61787c540f63bde44e4b267429593; Installer47290533872 und Source-Signatur/Consumer47292620341 SUCCESS.
- Source-, Installer-, Worker-/Pages-, Stable- und unabhängige Signatur-/Consumer-Gates bleiben erforderlich.

# MID v0.9.85.565 · Zuverlässigerer Start geprüfter Releases

- Basis v0.9.85.564 a222be52e4defa95a8c84d4aeb69d798235b9d1e; Installer 47209149171, Finalizer und Katalog success.
- Lokale Tests und Prüfungen mit GitHub-Originaldaten sind keine native Freigabe. Source-, Installer-, Signatur- und Consumer-Gates bleiben erforderlich.

# MID v0.9.85.564 · Zuverlässigere Herkunftsprüfung von Release-Builds

- Basis main=mid-stable v0.9.85.563 e59caa96cb4fabf6655ba0a35c8005cc635660d3; Installer 47184203261 und Katalog success.
- Signer 47187957985 scheiterte bei MID_PROTECTED_AB_INSTALLER_IDENTITY; Consumer und Nachfolger skipped. Keine historische Signatur nachträglich als erfolgreich ausgeben.

# MID v0.9.85.563 · Robustere Wetterwarnungs-, Dialog- und Veröffentlichungsprüfungen

- Basis Main=mid-stable=Tag/latest .562 c230bc6a0d512682eff46909f65504dd03ef575f; .562 Installer47121495393 erfolgreich. Post-Promotion-Attestierung47124821776 scheiterte MID_PROTECTED_AB_RUN_IDENTITY; nicht als Gesamtfreigabe werten.
- Gemeinsamer Draft #1088. Native Vorqualifikation HEAD b17b99ab190950723dc515df697f73b40c102817: SHA47161325313 und Unit/Draft47161226937 SUCCESS, A/B47161226726 vollständig 20/20 plus Aggregator144465668594 SUCCESS, 2212 Testausführungen, Resultat signatureVerified:false/reuseAuthorized:false/releaseAuthorized:false.
- Kandidat 102850bea88fe23dc2b716ba4cedce4d828744f3 enthält paketgebundene Dispatch-Sicherung mit 101 isolierten Assertions (Mocktransport/synthetischer Hash), noch keine native Gesamtqualifikation dieses HEAD. Versionsziel .563 erst im regulären Release-Prepare synchronisieren.
- #526/#983 bleiben bis vollständigen nativen Signatur-, Consumer-, Claim-, Nachfolger- und Recovery-Nachweisen offen; acht historische Queue-HOLDs nicht als verwaist klassifiziert. #541 Fast-Pointer-SHA-Kandidat separat gesichert; vollständiger RUC47159397147 erfolgreich. Keine direkte main-/Stable-Mutation.

# MID v0.9.85.562 · Verlässliche Herkunftsprüfung bestehender Release-Trains

- Basis Main=Stable=Tag/latest .561 ca8924e75a2e7d2d004eee369e62f9b9341a8a69, Installer46962960123 vollständig SUCCESS.
- Nachgelagerte Attestierung46966185976/143767650314 scheitert mit untrusted merged PR am historischen QA-Branchnamen; deterministische Ursache wird behoben, nicht erneut unverändert gestartet.
- #526/#983 bleiben bis echten Signatur-/Consumer-/Claim-/Repair-/Nachfolgernachweisen offen.
- A/B46969105885 blockierte korrekt: echte libsqlite3-Paketdrift3.45.1-1ubuntu2.11 gegenüber2.12 zwischen Seeds und späteren Armen. Kein blindesRerun; neuer Source-HEAD pinnt die tatsächliche Paketquelle.
- Erster nativer Snapshotversuch47040215066 scheiterte früh korrekt am fehlenden initialen CA-Bundle, bevor A/B-Regressionen liefen; kein Retry unveränderten Codes.
- Source47049407983 erfolgreich, Bot47050853318 vor Claim-/Mergewrite an Policy-Snapshot blockiert. Direkte Original-API-Daten reproduzieren die UTC-vs-Offset-Abweichung. Neue kombinierte native QA und geschützter Einbau der Snapshotkorrektur erforderlich; keine Veröffentlichung aus lokalem Erfolg ableiten.

# MID v0.9.85.561 · Geschützte Release-Fortsetzung und vollständige Vergleichsprüfungen

- Main=mid-stable=Tagv0.9.85.560=latestTarget d004e16e994612f730328ef4c8106bab4dcb32e3, Source46925661135, geschützterBot46932080722 und Installer46932235777: Core4/Heavy6/Build/Audit/iOS/Worker/Pages2/Finalizer/Katalog tatsächlich SUCCESS; Release466661237 publiziert2026-12-02T17:31:59Z.
- Genau ein produktiver Release-Train. Vor Ready aktuelle Main-/Stable-/Versionsspiegel, vollständige parallelePRs/Branches, Reviews und neue native QA prüfen. Bestehende stündliche Leit-Integration weiterverwenden.

# MID v0.9.85.560 · Verlässliche Herkunftsprüfung und vollständige Release-Informationen

- Main=mid-stable v0.9.85.558 b822ec414aae25ed5bd16b541abc6f669718017d; Source46895385341 und Installer46897564624 Core4/Heavy6/Worker/Pages2/Finalizer SUCCESS; Katalog143529655139 FAILURE RELEASE_NOTES_INVALID.
- Der .558-Notiz wird das tatsächliche Veröffentlichungsdatum ergänzt, ohne den unveränderlichen alten Stable zu verändern oder einen historischen Katalog zu erzeugen. Neues .559-Release ausschließlich durch vollständigen Source-/Installer-Pfad.
- .559 Source46903194165 und Bot46905183113 erfolgreich; Installer46905278543 scheitert vor Deployment am veralteten Workflowpin. Kein Retry und kein .559-Veröffentlichungsnachweis erfunden. .560 enthält die bereits geprüfte .559-Metadatenkorrektur.
- Source46908406369 HEAD5306418 attempt1/2: Core4/Heavy6 und unabhängige volle Original-RUC-Abnahme SUCCESS, Source-Kern jeweils20-Minuten-Budgetende. Kein dritter Retry; neuer Quellstand optimiert tatsächliche verlustfreie Transport-CPU, keine Fristerhöhung. OpenRouter-Baidu-Gegenprüfung gen-1796226509-WlNf03BP3GqitvCpBkGC, vollständiger Originaltext/stop und authentifizierter USD0-Beleg verifiziert, nur beratend.

# MID v0.9.85.558 · Zuverlässige Kartenzeitprüfung und kontrollierte Release-Wiederaufnahme

- Verifizierte Stable-Basis .556c7460a6d147fd0e9415f118c321f98126cfaf69b, eingefrorener .557-Main62788dbeaafc1a5870ebd3bf0cc118ddaa18060f. Source- und ZIP-Lineage bleiben unverändert in den Eltern erhalten.
- Das alte ZIP fehlt im Recovery-Quell-HEAD; neues serverseitiges ZIP ausschließlich nach vollständigem Source-Gate und bestehendem kontrolliertem Bot-Merge.
- Audit des fehlgeschlagenen Installers muss alle Versuche, unveränderteRefs und nicht gestartete Deployments bestätigen. Draft-Nachweise sind keine Releasefreigabe.

# MID v0.9.85.556 · Aktualisierte Build-Werkzeuge und robustere CSS-Ladevorgänge

- main=mid-stable=latest/tag v0.9.85.555 146d513eb6799480893b690719cc91f7c0ac3a42; Installer46851527779 und Source46849515330 success.
- Ursprung #1080 HEAD a21d40ec03da46721e2b23346f629f01cf397ce3; #1024 bleibt eigenständiger CD-Abschluss-Draft.

# MID v0.9.85.555 · Robustere Wetterdiagramme und messwertbasierte Performance-Prüfung

- main=mid-stable=latest/tag v0.9.85.554 d4f3373becacf58f079559cdd839aecd15be19d8; Source46833213730 und Installer46834819941 vollständig success. Historische Kandidaten 02d5dad1fd1965a1a337f07a54e8dd8b2d926f3e und a2701e576b69dd44d9396f6b22c872031973c979 bleiben erhalten.
- #985 bleibt für weitere Kandidaten offen; #1024 bleibt eigenständiger CD-Abschluss-Draft.

# MID v0.9.85.554 · Gehärtete native App-Hülle

- main=mid-stable=latest/tag v0.9.85.553 9dd83238e2b41c7e166afc3d916b2fa49d5c9ab2; Source46823621023undInstaller46825241711Core4/Heavy6/Worker/Pages2/Finalizer/Katalogsuccess.
- Original#985bleibtfürweitereDependencykandidatenoffen;#1024istparallelerCD-Abschluss-Owner.

# MID v0.9.85.553 · Robustere Verarbeitung von Stylesheets

- main=mid-stable=latest/tag v0.9.85.552 2b447209e3d5e7ab32627a5376b46bebd3c30283; Installer46816097581 vollständigsuccess einschließlich Core4/Heavy6/Worker/Pages2/Finalizer/Katalog.
- Original #985 HEADdfc932fa0ece286316d64eab1fb6b673f5c10ba4 bleibt für übrigeumfangreicheDependency-Upgrades offen. #1024 bleibt gemeinsamerCD-Abschluss-Draft, keinScopeübertrag.

# MID v0.9.85.552 · Aktualisierte Python-Prüfumgebung

- main=mid-stable=latest/tag v0.9.85.551 335a10ec52c27f09c1bbd7f045dba3d3e44a7117; Installer46756103401 Core4/Heavy6/Worker/Pages2/Finalizer/Katalog success.
- Original Dependabot #837 HEAD 9828d22adcaa31cee54e0fefe0f8d8fdc7778157; Upstream-Tag und signierter Commit geprüft. Alle 30 alten Workflow-Blob-SHAs exakt mit Stable identisch; vollständige Pin-only-Diffs, kanonische/aktive/Legacy-Spiegel auf exakte Originalblobs gebunden. Native npm-Sync-Idempotenz und vollständige exakte kombinierte QA vor Ready obligatorisch. #1024/#526/#983 bleiben für CD-Restumfang offen.

# MID v0.9.85.551 · Präzisere Ausführungsnachweise bei wiederholten Prüfungen

- main=mid-stable=latest/tag v0.9.85.550 48cdc18e0675343b967d861a62db9f29ca647e0e; Source46739530574, Bot46741784858, Installer46741893615 Core4/Heavy6/Worker/Pages2/Finalizer/Katalog success.
- Exakt drei Originalblobs aus #1024 HEAD fb62745fda95da2b751bad904914ded26099ccae; SHA46748963927 und Vitest/Draft46748923429 success nur auf Original-HEAD. Neue kombinierte native QA vor Ready. Echte geschützte Execution-/Produktbelege, operative Mitigation, atomare Reservierung und Build-once/A-B bleiben offen.

# MID v0.9.85.550 · Nachvollziehbare technische Review-Halte

- main=mid-stable=latest/tag v0.9.85.549 7adcb49f95c87fbdba6cd72530f9a1a988cec900; Installer46720774831 Attempt1 vollständig success inklusive Katalog.
- Selektive acht Originalblobs aus RC 1.23 Kandidat 95acef33d9fe107577b89882e46427a4301a2ffc mit Herkunft 2e4b765e63ab1455676ecd501e592ac575260e5f; ursprünglicher Spezial-Draft #1024 bleibt gesichert. Native neue QA, App-/Scope- und reale Halt-Evidenz ausstehend.

# MID v0.9.85.549 · Robustere Browser-Prüfumgebung bei regionalen Paketspiegeln

- main=mid-stable=latest/tag v0.9.85.548 235711ce47a9b2827e454794888c43ed8cbad1d0; Installer46708590692 Attempt2 vollständig success einschließlich Katalog.
- Original .548 Job142861732665 West-2 APT code124 nach300012ms; Retry142882411936 erkannte anderes Profil, installierte signierte Abhängigkeiten und startete beide Engines. Vollständige ursprüngliche West-2-Listenbytes nicht verfügbar; rekonstruierte Fixtures sind kein Live-Nachweis.

# MID v0.9.85.548 · Präzisere Prüfung wiederholter Release-Läufe

- main=mid-stable=latest/tag .54732bf514b6995c4cd09882ad568be1b5f9bfcc4ab; Installer46696090154 Attempt2 inklusive Worker/Pages/Stable/Katalog success.
- Herkunft823fcd27b0e9f28043e89f07b71e578a26ec7bfb: SHA46703602485 und Unit/Draft46703559398 success; gezielter Release-Train-Aggregator313/313. Neue kombinierte QA vor Ready erforderlich. Separate .547 Revision46702724505 failure bei APT-Vorbereitung; kein PASS und keine durch diesen Zeithelper behobene Mirrorstörung behauptet.

# MID v0.9.85.547 · Robustere Browser-Prüfumgebung und Release-Nachweise

- main=mid-stable=latest/tag .546 ea59db1c0fcee2306efc1d5a29ef5fe906a978f2; Installer46684566247 vollständig success einschließlich Katalog.
- Kombinierter Herkunfts-HEAD eec605ebfed624e72cc2c1f88c5c060946e9cadb; SHA46689496595 und Vitest/Draft46689380332 success. Neue Metadaten benötigen eigene SHA-/Draft-QA. Geschützte Sigstore-Liveabnahme und produktive APT-/Browser-Abnahme weiterhin erforderlich.

# MID v0.9.85.546 · Verlässliche Prüfpläne und präzise Herkunftsprüfung

- main=mid-stable=latest/tag .545 05220412c39ffab146af3bdf3d4c5c0d9438f60f; Installer46664998067 Attempt2 vollständig success inklusive Katalog.
- Herkunft0dc995207edaf2a95cc9bcba3435851c1fe85b76: SHA46674286506/46674519071 und Unit/Draft46674285999 success. Neuer kombinierter HEAD braucht eigene QA vor Ready. Echte geschützte Producer/Consumer-Signaturabnahme nach Veröffentlichung weiterhin offen.

# MID v0.9.85.545 · Sicherheitsupdate der Node.js-Buildumgebung

- Stable .544 8d5d6a662ee903b1a65b745890d4be636b68b740; Source 46639510750, Bot 46640824516, Installer 46640926297 erfolgreich inklusive Katalog. P0-Owner #1065; offizieller Sicherheitsrelease https://nodejs.org/en/blog/release/v22.23.5.

# MID v0.9.85.544 · Aktualisierte GitHub-App-Token-Komponente

- main=mid-stable=latest/tag v0.9.85.543 ceab5be6568d3c71fea065a5bac679b9d08b3315; Source 46624345925, Bot 46626091578, Installer 46626193048 success inklusive Katalog.
- Original #986 4d0c40d9f84e946ee1eef6c77debf5e388c6a89d; bestehender QA-Draft #1067 b8cb737acc0238604380bfed3c9506f2aa0b222f mit SHA 46611843499, Vitest 46611792074 success; keine Übertragung dieser Ergebnisse auf neuen HEAD. Acht Code-/Testblobs exakt als Pin-only-Diff auf .543 nachgewiesen; vollständiger alter HEAD als erster, Stable als zweiter Parent erhalten.

# MID v0.9.85.543 · Release-Nachweise mit unabhängigem Prüfplan und geschützter Herkunft

- main=mid-stable v0.9.85.542 41804e6b47444d1ab5ca9c5f820ece1a019b5285; Worker/Pages/Stable success; Installer46613407342 catalog failed RELEASE_NOTES_INVALID (missing schema). Latest catalog remains .541; no historical catalog recovery claimed.
- Exact seven code/test blobs from #1056 16e1fb0cf9e21f7d638f8d60e6383a9fc9d9561d; CodeQL4.39.5 from .542 preserved; fresh combined QA mandatory.

# MID v0.9.85.542 · Aktualisierte Sicherheitsanalyse

- main=mid-stable=latest/tag v0.9.85.541 aa2b86f256dfba34e5b2d72d9952c54355b99dbf; Installer 46605027551 success inklusive Worker, Pages, Finalizer und Katalog.
- Offizielles Tag v4.39.5 über annotiertes Tag e274593ecfcbcdc39c8f034978d84614cebcb71d auf exakten Commit aufgelöst. Tag unsigned. Neue kombinierte QA und regulärer Releasepfad erforderlich.

# MID v0.9.85.541 · Release-Prüfungen mit präziseren Ausführungsnachweisen

- main=mid-stable=latest/tag v0.9.85.540 9766894b3f65b1158f5656327ebd1654ebf8c1fd; Source 46580787797, Bot 46581918861, Installer 46581982245 success inklusive Katalog.
- Original #1056 bb6d1f9306f1dce1bd52a4b918e7664c2213de30; SHA 46581341554, Vitest 46581289078, Doppelbuild 46581289099 success nur für Original-HEAD. Alle zehn Blobs auf synchronisiertem #1056 HEAD b46b7e61d3cc966ab0242368116da2c14af7c9b2 identisch; dort SHA und Doppelbuild success, Vitest durch Folgecommit cancelled. Neuerer HEAD 3b8517a7ef9d43b08fb6777e59bc6d4c9af63be9 mit unabhängiger Planableitung nicht aufgenommen; sein Doppelbuild 46588775306 failure. Neue kombinierte QA auf Ziel-HEAD erforderlich.

# MID v0.9.85.540 · Review-Nachweise nachvollziehbarer prüfen

- main=mid-stable=latest/tag v0.9.85.539 b9644b1c29ab1ac9a57cd61ab723dce24c77e5a4; Source 46487560495, Bot 46489692527, Installer 46489809772 success inklusive Katalog.
- Original #1056 2c015e4229e2c079cec8140f311054d0b8bddac0; SHA 46489418541, Vitest 46489342247, Doppelbuild 46489342263 success nur auf Original-HEAD. Neue kombinierte QA erforderlich.

# MID v0.9.85.539 · Veröffentlichungsnachweise einheitlicher prüfen

- main=mid-stable=latest/tag v0.9.85.538 81130ce814c6e2c5108e49a84dfe6d71470b2fd3; Installer 46398734552 success inklusive Katalog.
- Original #1056 cd330f93c3f9f5bd24a442af9f783d7bb0868721; SHA 46397454497, Vitest 46397359305 und Doppelbuild 46397359198 success nur auf Original-HEAD. Alle sechs Blobs auf nachgezogenem #1056 HEAD 57fa04f954bc3ea6f92f1bf27f25184134a14a6b unverändert; neue kombinierte QA erforderlich.

# MID v0.9.85.538 · Unabhängige Build-Vergleiche präzisieren

- main=mid-stable=latest/tag v0.9.85.537 07912ff70252958c83f89598d1126a45dc9b9428; Installer 46388056747 success.
- Original #1056 a96adc3209ad229c4e594319ca67c636b39ee1ea; Draft 46387340217, SHA 46387434514, Doppelbuild 46387340296 success auf Original-HEAD, keine Übertragung auf neuen HEAD.

# MID v0.9.85.537 · Automatische Fehlerbehandlung präziser absichern

- main=mid-stable=latest/tag v0.9.85.536 112fb81a5886f3693d772f45fc3f58861aa4097e; Installer 46383430516 success.
- Original #1056 404a02231a74110cbbe06167e12735abfe1e9312; Draft 46383039801, SHA 46383088917 und Parität 46383039872 success nur auf Original-HEAD.

# MID v0.9.85.536 · Veröffentlichungsfehler nachvollziehbarer einordnen

- main=mid-stable=latest/tag v0.9.85.535 55094a084d5ce5dffe24287c1f24ce088203f606; Installer 46377930988 success.
- Original #1056 d7a29709b1c1c14d8f69853e49865c0c3e3124e4 erhalten; SHA 46380374515, Draft 46380313223, Parität 46380313023 success auf Original, keine Übertragung auf selektiven HEAD.

# MID v0.9.85.535 · Veröffentlichungsabläufe transparenter beobachten

- main=mid-stable=latest/tag v0.9.85.534 71438f090becf7d4cee1db033cacf7e80bc41550; Installer 46359422396 success.
- Original #1056 f1789d9362299f4c96f2c5637394263b84e6994c vollständig erhalten; .535-ICON-Draft #1054 gesondert gehalten bis Originaldatenabnahme. #526 bleibt für Broker-/Review-/Attestierungs-Restumfang offen.

# MID v0.9.85.534 · Verlässlichere RUC-Datenevidenz

- main=mid-stable=latest/tag v0.9.85.533 2c8fa51f98e6a396fbe802dcc88f7b843ae5b1f6; Installer 46300446485 success.
- Originale #554 und #1053 (historischer vollständiger Daten-Draft f648500d8fab8d0a11e2364b65228669b05fee2e) bleiben als Provenienz; #1050 eigenständiger Klima-Owner. #541/#999 offen. Kein Import von Klima-, Worker-, Workflow-, Dependency- oder Versionsspiegeländerungen.
- Vorherige QA 46285822662/46285822590/46285822592/46285842792 ausschließlich auf f648500d8fab8d0a11e2364b65228669b05fee2e; neuer SHA-gebundener Draft und vollständiger Source-/Installer-Pfad erforderlich.

# MID v0.9.85.533 · Robustere technische Veröffentlichungsprüfungen

- main=mid-stable=latest/tag v0.9.85.532 b1f1f4f194699a4ca80cdc872d338ce8db42b04d; Installer 46259761627 success.
- Vollständiger bisheriger kombinierter P0-Draft bleibt als Vorfahrencommit 3d700c052e9653c2f4c4e4853a6eaf08349df74e und #1056 Original 2fec41d3f9ee413e5fbee2ad86866c9ec4eae83b erhalten; #983/#526 bleiben offen.
- #1054 bleibt Modellintegritäts-Draft; Originaldatenabnahme einschließlich Cutover wird nicht auf dieses unabhängige Paket übertragen. Kein konkurrierender Ready-Train.

# MID v0.9.85.532 · Klarere Taupunktanzeige unter Aktuell

- Main=mid-stable=latest v0.9.85.531 85562f05835b5436dc93d6e0c1721f483e2e70ab; .531 Installer 46244567714 Attempt 2 erfolgreich.
- Früherer #1052 HEAD 749d79a73f9c3ebdfb04d8cb314d362af8bd9319 mit Draft 46250476858 und SHA 46250493271 success; diese QA ist historisch und nicht auf den neuen HEAD übertragbar.
- Einziger produktiver Release-Owner bleibt #1052; .532 Target unverändert, #1053 und #1038 bleiben Draft. Keine erzwungene Bündelung unabhängiger fachlicher Blocker.

# MID v0.9.85.531 · Verlässliche hyperlokale Einzelparameter und zeitkohärente Temperaturreferenzen

- Vorbereitungsbasis .529 ccc52892029f5e198ba950c4a34b377a223466f3. #1044 .530 ist einziger produktiver Ready-Train; nach dessen vollständig verifizierter Promotion frische Stable-Basis und neues Target .530→.531.
- #1046 Draft 46149632947 und SHA 46149662431 success; #1048 Draft 46178288474 und SHA 46178314848 success, jeweils ausschließlich auf Original-HEAD. Temperaturkandidat laut Spezial-Handoff 64/64 lokale isolierte Tests, 6000 Gegenproben und zusätzliche tatsächliche Modul-Vitest-Fälle; kein vollständiger Runner-PASS dieses Kandidaten.
- Kombinierte Draft-/Review-/Source-/Installer-/Worker-/Pages-/Stable-/Katalogprüfung noch erforderlich. Keine physische iOS-Abnahme oder gemessene Forecast-Skill-Verbesserung behaupten.
- Verifizierte Promotion .530: main=mid-stable=latest=tag 1e1ddd0e412b72e138530b4146257725ccedda69; Source 46235943522, Bot 46237187613, Installer 46237228790 mit Core/Heavy/Worker/Pages Versuch 2/Stable/Katalog success. Release-Target .530→.531 ausschließlich im gemeinsamen Draft #1046.
- Draft 46241238323 (837 passed, 3 skipped) und SHA 46241267524 grün auf c878338b85d08598457782e7f7428d2306642987. Source 46241503841 failure: Heavy-browser-state 141279113402 APT-Mirror-Timeout, Exit 124 vor Browserausführung; neun andere Core/Heavy-Gruppen und Source-Kern grün. Neue vollständige Source-/Review-QA nach Korrektur erforderlich; keinerlei Gate-Ausnahme.

# MID v0.9.85.530 · Laufgleiche saisonale Karten und vorbereitete OPERA-Rasterprojektion

- Vorbereitungsbasis Stable .528 011bdbfe1ccf35a1ddf4aa85b949213ec4dbce91. Vorgängerrelease .529 #1041 muss zuerst vollständig promotet sein.
- Vorbereiteter Code-HEAD eda515fb68e4d9cdd4c87d84d12ba80b8f94879c: kombinierte Draft-QA 46122806392 und SHA 46122828053 success; nur dieser historische HEAD ist dadurch belegt.
- Vor Produktivstart frische .529 Stable-/Main-/Version-/Vertrags-/Review-/Overlap-Prüfung; aktuellen Stable vollständig bewahren. Source-, Bot-, Installer-, Worker-/Pages-, Stable- und Kataloggates obligatorisch.
- #1047 Draft46135665944, SHA46135682071, Python46135665940 success nur für Original-HEAD. #1047 erst nach vollständiger Scope-/Releasebestätigung schließen; historische Reste #993/#554/#541 bleiben offen.
- Source-Gate 46197942396 success einschließlich drei DWD-Originaldatenläufen nur für df860498412de50d8c59614240c300a159ed8604; Reviewkorrekturen erfordern neue vollständige SHA-gebundene QA.

# MID v0.9.85.529 · Verlässlichere Reisezeitraum-Bewertungen und technische Veröffentlichungsnachweise

- Live Stable .528 @ 011bdbfe1ccf35a1ddf4aa85b949213ec4dbce91; Source 46019356432, Bot 46020704027, Installer 46020789013 einschließlich Worker, Pages Versuch 2, Stable und Katalog success.
- #1036 @ c268c6fb88df4c8ff5faf90bb28f8fe2012cdc86; Draft 45993454079 und SHA 45993518171 erfolgreich, physische iOS-/responsive End-to-End-Abnahme weiterhin ausstehend.
- #1040 @ 15697b691130583ae0d97886a4ea301de38aaadd; Draft 45991628957 und SHA 45991664562 erfolgreich ausschließlich für Original-HEAD. Korrekturcommit 90157f0b44a9abbf84f1d75352ca94ca778817b4 mit 59/59 historischen isolierten V8-Prüfungen, keine Übertragung dieses Befundes auf Node-Runner.
- Exakte korrigierte Helperfunktion im V8-Isolat mit unabhängig abgefragten Original-.528-PR/Run/Job-/Commitdaten ausgeführt: vollständige 16/1/22 Inventare, Pages Versuch 2, Source 548 s, Bot 41 s, Installer 1103 s; vier negative Varianten (fehlender Job, falsche Version, roter Katalog, gemischter Attempt) abgelehnt; keine Signatur-/Reuse-/Release-Autorisierung.
- 13 Original-Git-Blobs Modus 100644; alle betroffenen Ausgangspfade auf .528 gegenüber .527 byteidentisch bzw. neu. Vollständige kombinierte Draft-, Review-, Source-, Installer-, Worker-/Pages-, Stable- und Katalogabnahme noch erforderlich.
- Exakte Helper-/Test-Blobs aus dem gemeinsamen .529-Intake, 59 bestehende + 5 neue isolierte Prüfungen: alte Implementierung 60/64, korrigierte 64/64; kein vollständiger Node-Runner-/CI-Nachweis.

# MID v0.9.85.528 · Flüssigere Modellkarten und zuverlässige RUC-Diagnoseartefakte

- Stable .527 @ 7e5e2385b0092e40c268ed1f0c7203325c8d18e4; Installer 45973926187 mit erfolgreichem Pflichtpfad, Worker, Pages Versuch 2, Stable und Release-Katalog.
- #1021 @ 0d4337ddb923fada43a3a4a0f0b4f84c3c1433ca: Original-Draft 45955889905 und SHA 45955913061 erfolgreich. Reale Karten-/Export-/Label-Collision- und physische iOS-Abnahme nicht daraus ableiten.
- #945 @ 680d83e7491b8fa1d2e85d961366ea327a3b6add; ref-freier selektiver Kandidat d5eb956097c1a7ce437081782ec5b3d61182f206 auf .526. 1 Positiv-/8 Negativfälle historisch im JS-Isolat geprüft; kein vollständiger Diagnoseworkflow-Run behauptet.
- 18 exakte Originalblobs mit Modus 100644, disjunkt zum 109-Pfad-Diff .526→.527; keine alten Builds oder Produktversionsspiegel kopiert.
- Kombinierte Draft-QA, Review, vollständige Source-/Installer-/Worker-/Pages-/Stable- und Kataloggates sowie erforderliche Browser-/Originaldatenprüfungen stehen aus.
- Ursprünglicher Leit-HEAD 6e402cd73b23d7750ead62586035a8517fd89a68: Draft 45976772164, SHA 45989398778, Source-Gate 45989399227 erfolgreich; Bot 45990759946 blockierte vier offene Reviewthreads. Diese grünen Läufe gelten ausschließlich für diesen früheren HEAD.
- Ref-freie Korrekturen 20078730203deb4cee076c303f5724b67096180f (isoliert 1 Positiv-/8 Negativfälle) und b75fb74780da0321db0e0e4ae3679d59ed9e2a9b (29 isolierte JS-Prüfungen an extrahierten Funktionskörpern, WeakMap-Evidenz im Isolat injiziert; keine integrierte SHA-/React-/Browser-Prüfung). Anschließende Wolken-Frame-Identitätshärtung und gesamter finaler HEAD benötigen eigene vollständige Draft-/Review-/Source-/Installer-Gates.
- Draft 45994364882 / Job 140489918751 auf bd9f81338cc77e204a414b9f512dc235abbaf341: gezielte Regression stoppte an veralteter Ref-Array-Literal-Assertion; fachliche Selektionspriorität und verschärfte SHA-Frame-Identität werden im aktualisierten Test explizit geschützt. Finaler HEAD benötigt neue Runner-Abnahme.
- HEAD 583c7b046563f782ad4daf798a6e92557cf038c4: Source-Gate 46007593930 success; Bot 46009120611 hielt fünf neue Reviewthreads vor Merge an. Die neuen Korrekturen benötigen eigene Draft-/Source-/Installer-Qualifikation; keine Wiederverwendung des alten Gate-Erfolgs.
- HEAD e68956df54db64611c5aa4f4993a8279e4cd780a: Draft 46010208757 inkl. echtem React-Callback-Browsertest, SHA 46010253062, RUC-Diagnose 46010208486 und Source 46011609526 erfolgreich; Bot 46013623170 stoppte einen neuen P2-Retention-Reviewthread vor Merge. Korrektur erfordert eigene QA und volle Releasekette.

# MID v0.9.85.527 · Zuverlässigere technische Qualitäts- und Übernahmenachweise

- Stable .526 @ cc275420d602ae6313f8c6e5f81f28d50f57a122; #1029 @ 9d0f70506773b8445343bde131f5764f562ca3e0; #1024 @ a0698c55a7f340f7aab9ef692374d568130fb516.
- Intake-Kandidat 59fcd8e0c04442edfa754206c4fa11c63930a9fd und Härtungskommentar #1024/7204342194. Historisch dokumentierte lokale kombinierte Pflichtregression 41/41 am ursprünglichen Integrationsstand c4f7f983d6ddaa42e6948b71fa24661756f95ec1. Die Review-Vitest-Suite wurde zunächst übernommen und anschließend in den unten aufgeführten Korrekturcommits angepasst; das 41/41-Ergebnis gilt ausschließlich für den ursprünglichen Stand.
- Neue gemeinsame Draft-QA, SHA-Readback, vollständige Source- und Installer-Gates, Worker-/Pages-Entscheidung, Stable-Promotion und Katalog noch erforderlich.
- Cubic-Review auf Leit-HEAD c4f7f983d6ddaa42e6948b71fa24661756f95ec1: vier Befunde. Korrekturcommit 120c8b2bca496fb689f94f068c7534e6912d5d93 mit historisch dokumentierter lokaler Pflichtregression 58/58. Diese Evidenz gilt nur für diesen Korrekturstand.
- Cubic P2 auf dem vorherigen HEAD 120c8b2bca496fb689f94f068c7534e6912d5d93: unvollständige Provider-Assertions. Die Korrektur befindet sich in 017ff7838b879fbef4f7c38a7eb2e5c5d4d84ce8 (Testblob 91480e3e6b5c40bd54bcf5132072dde72585e9e1, zuvor dokumentierte lokale Provider-/Mutationsprüfung 12/12 am korrigierten Teststand).
- Runner-Nachweis ausschließlich für 017ff7838b879fbef4f7c38a7eb2e5c5d4d84ce8: Draft/Vitest 45949082709, SHA-/Blob 45949130827 und Source-Gate 45951134201 erfolgreich. Release-Bot 45952400819 stoppte wegen offenem Provenienz-Reviewthread. Für jede nachfolgende Notes-Korrektur ist die eigene SHA-gebundene Runner- und Release-Abnahme erforderlich.

# MID v0.9.85.526 · Stabilere Kartenübergänge und ressourcenschonende Umfeldkarte

- Stable .525 @ 56011238b20955cbbfa1ffa039a66eb96156ab37; #1030 @ 80e8a3b79081f34519f97c500832cc834cc529e7; #1031 @ bdf40168985b9761bfef77f6637b9b53862a1e5d.
- Drei exakte Originalblobs; vier Quell-/Testdateien mit gezielten Leit-/Review-Korrekturen; Source-Target und Release Notes zusätzlich.
- Original-Draft-CI 45875376444/45884161644 und SHA 45875404307/45884199871 erfolgreich. Gemeinsame neue Draft-QA, Review, Source-Gate, Installer und Stable-Promotion erforderlich.
- Erster Leit-HEAD 653813f01714e717b2b1525fcb57c1e562661ea5: Draft 45885043657 und Source 45891610344 erfolgreich. Bot 45893166556 hielt wegen fünf Review-Threads an; erneute vollständige QA auf korrigiertem HEAD erforderlich.

# MID v0.9.85.525 · Verständlicher Wetterzwilling und effizientere RUC-Laufprüfung

- Stable .524 @ 0625ec56f042511186c77c271d3122e70b9d90fd; #1026 @ 39e9f73db100617b2cedd55cdd8665ae21f4e60a; #944 @ 97496f86dac3eb8df24c8ec10b906e4607e28316.
- Neun Originalblobs selektiv übernommen. #1026 direkt auf .524; beide Ausgangsblobs von #944 unverändert auf .524.
- Original-Draft-CI 45823752525 und 44461403592 erfolgreich; neue gemeinsame QA, Source-Gate, Installer und Stable-Promotion erforderlich.

# MID v0.9.85.524 · Meteorologisch sinnvolle Kartenextrema und präzisere Klima-QA

- Stable .523 @ d788b927ef67c25c9e9f8aab45ed4503dcf2b65d; #1023 @ d1403f1522c9bd18ed147d70603832123a911687; #1002 @ ed9908addeec0671c85a0290b48b34e8f294b326.
- Neun exakte Originalblobs selektiv übernommen; vier Karten-Ausgangsblobs unverändert gegenüber .522, fünf additive Pfade auf .523 nicht vorhanden.
- Historischer Klima-Audit bleibt Originalevidenz; aktueller travelPlanner.ts @ 537fbe569cc11c20fe4b36c23b5ac44cc58bbd3e enthält weiterhin die geprüften Aggregationsrisiken. Noch keine produktive Fehlerbehebung.
- Draft- und vollständige Source-/Installer-Gates, Worker/Pages, Stable und GitHub-Katalog erst auf exaktem finalem Kandidaten nachzuweisen.

# MID v0.9.85.523 · Zuverlässigere Priorisierung der MID-Entwicklungswarteschlange

- Stable .522 @ 8bf0b230c27f2c4c34c8b37c70503e56a9bcc76a; #981 @ 3842fc44d8e7abf8b78466c914134924e00d6d48; unabhängige Spezialchat-Kandidatenkette @ 35c4c094856169ace55866dc914e7a4cd066c4ed.
- Status vor Freigabe: QA-Kandidat; Draft-, vollständiges Source-Gate, Installer und Stable-Promotion auf finalem SHA nachzuweisen. #1019 bleibt bis zur getrennten Qualifikation zurückgestellt; #981 erst nach nachgewiesener Stable-Promotion und vollständiger Übernahme schließen.

# MID v0.9.85.522 · Isolierte Logicc- und EPS-Diagnoseintegrität

- Basis: main=mid-stable=Tag v0.9.85.521 @ 8c47a4d26c897dc428a80c814f27bbe847a1650f; Installer 45589782327 und Katalog erfolgreich.
- Originalkandidaten #1017 4c7a785bc15a78e210936c500faa5ad207132a95 und #1000 41b8083c1a5f6a53d186df936aea650b1932c9af; nur selektive Dateiübernahme auf aktueller Basis, .521-Regression erhalten. Neue kombinierte Tests noch zu qualifizieren.
- #1007/#1014 Owner-Pfad und authentifizierte Abnahme, #541 tatsächliche RUC/EPS-Vollversorgung und #901 historische Katalog-Recovery bleiben separat offen.

# MID v0.9.85.521 · Zuverlässiger Start des Release-Installers

- Basis: MID .520 @ cacaf877c3d06b71f8bde39e3d79f953ac29a8f2. Installer 45574997445 veröffentlichte Worker, Pages, Stable und Katalog.
- Regression: Source-Bot 45569656600 stoppte nach erfolgreichem Paketschreiben beim Ref-Abgleich. Ursache der abweichenden Antwort bleibt offen.

# MID v0.9.85.520 · Robustere Release-Metadaten und isolierte QA-Werkzeuge

- Basis: main=mid-stable 0.9.85.519 @ 83d7bccba4ac1f747345e7944241ba50ed17d2c3, Installer 45501749806 Attempt 1, fachliche Gates/Worker/Pages/Stable erfolgreich, Katalog fehlgeschlagen, GitHub latest weiterhin .517.
- Katalog-Originalfehler in Job 138836633506; tatsächlicher HTTP-Status unbekannt. .519 Tag existiert, Herkunft nicht belegt, Release fehlt; keine historische Katalog-Recovery autorisiert oder behauptet.
- Node22 lokal 7/7 HTTP-Adaptertests (Vitest-Datei mit identischer Testlogik, nur Importpfade angepasst); #1013 HEAD 9f0f1da2279f4dd52d6498e9dad266c3a4a77300 9/9, #991 HEAD fd21419437e6a282a693e31ed85b99806e0c7355 10/10. Kombinierte Draft- und vollständige Source-/Installer-/Worker-/Pages-/Stable-Gates bleiben Pflicht.

# MID v0.9.85.519 · RUC-Pages-Provenienz nach isoliertem Katalogfehler

- Basis: promotetes v0.9.85.518 @ 385117bb93d06403c33aea4ce4ceb7714f5bfc33; Installer 45466878720 Attempt 1, fachliche Gates erfolgreich, Katalog fehlgeschlagen. Katalog .518 weiterhin offen.
- Originaler #1012-HEAD a845c912f2c9e334f24bacb1297d05c580f72415; ref-freier konsolidierter Quellkandidat 159be6f0c22cea8cfdf8bd64a6808e3e2dc31265; isolierter exakter Python-Helper 27/27 Fälle in reduziertem Originaldaten-Fixture (1 positiv/26 negativ). Keine vollständige Python-, Source-, Installer-, Worker-/Pages-, Stable- oder RUC-Live-Abnahme behauptet.
- Vor Veröffentlichung verbindliche Originalgates einschließlich unveränderter Artefaktintegrität, aktuelle SHA-/Review-Evidenz, tatsächliche Stable-Promotion und Katalogreadback. Der unabhängige Nachweis produktiver Datenfrische und historische .518-Katalogabschluss bleiben separat offen.

# MID v0.9.85.518 · Isolierte Logicc-Governance und zuverlässiger Dependency-Audit

- Basis: veröffentlichte v0.9.85.517 @ 114d7d700bb627189943b5a840ca88085995bac3; Installer 45421269080 Versuch 2 erfolgreich.
- Die isolierte Owner-Gateway-Operation bleibt bis zur Governance-Stable-Promotion und unabhängigen Live-Abnahme gesperrt. Keine zusätzlichen Rechte, Kosten oder Deploymentfreigaben.

# MID v0.9.85.517 · Robusterer Pages-Archivabgleich

- Ausgangsbasis ist der verifizierte GitHub-Release v0.9.85.516 @ 5f496372ff02b1b6f5bd5696a08c6f6245496802 (https://github.com/MeteoMartini/MID/releases/tag/v0.9.85.516; erfolgreicher Installer https://github.com/MeteoMartini/MID/actions/runs/45394002243).
- Archividentität, Cache-Busting und Bytevergleich bleiben verpflichtend. Veröffentlichung und Stable-Promotion setzen sämtliche bestehenden Release-Gates voraus.

# MID v0.9.85.516 · Wiederaufnahme der Pages-Veröffentlichung

- Der Release-Kandidat baut auf dem installierten Stand `.515` (`ab96ac712fd4f3ba9be5af2cb546febf9ee13329`) auf. Der zuletzt veröffentlichte Stand ist `.513` (`331fffff081303e1c597badddfa4ae41c4b4e0f0`).
- Installer `45256731707`, Versuch 1, scheiterte vor dem Pages-Deployment. Der separate lesende [Runner-Nachweis](https://github.com/MeteoMartini/MID/actions/runs/45362112280) prüfte Deployment `8001180786`, Archiv `14826697649` (SHA-256 `7cf9265850a9921c4300ec94b92c6dc350e498de9860fc5e5544799ab0b3692f`) und ausgewählte öffentliche Dateien. Der Lauf erteilt keine Release-Freigabe.
- Veröffentlichung und Stable-Promotion setzen die vollständigen Release-Gates voraus.

# MID v0.9.85.515 · LC 1.36 – P0 Mountain-Recovery nach rot gebliebenem .514-Installer

- **Veröffentlichter stabiler Ausgangspunkt:** `mid-stable=331fffff081303e1c597badddfa4ae41c4b4e0f0` (v0.9.85.513). Der gesicherte Source-Merge für die unveröffentlichte .514 ist `294bf1b4181d25f9c8868de175e1ecb4cf2bb3b8`, dessen einziger Parent unverändert Stable .513 ist. Ein ausschließlich vom MID Release-Bot erzeugter nachfolgender ZIP-Commit `f6b4856ed1e2de8d659aa15383a2e06aac526bc0` auf `main` ist **kein** veröffentlichtes Release und darf nicht mitgeführt, gelöscht oder umgeschrieben werden.
- **Fehler:** Installer #45195086142, Versuch 1, `heavy-mountain-visual` scheitert bei der echten Sommerprofil-/Stundenraster-Prüfung. 11 Jobs Erfolg, 1 Pflichtjob Fehler, 10 Folgejobs übersprungen, kein Pages-/Worker-/Stable-Promotion. Eine erfolgreiche Source-Matrix ersetzt diesen Fehler nicht. Ursache des konkreten 60s-Timeouts ist noch nicht endgültig reproduziert.
- **Gezielter Quellfix:** In `src/mountainSports.ts` wird die meteorologische Höhen-/Standort-Cache-Identität von der rein präsentativen Saisonwahl getrennt; eine immutable Projektion sorgt für korrekte Sommer-/Winter-/Auto-Ansicht auch bei später eintreffender asynchroner Anreicherung. Browser- und Unit-Regressionen behalten den echten 60s-Grenzwert und ursprüngliche Wetter-/NoData-/Höhenverträge unverändert.
- **Recovery-Abnahme:** zunächst der verbindliche `tools/ci/audit-failed-release.mjs` auf GitHub-originaler vollständiger Installer-Historie. Vor Merge verlangt der bestehende `tools/ci/mid-review-premerge-guard.mjs` unter Main/Stable-Drift `eligibleForReview=true`; der temporäre synthetische Source-Gate-Checkout darf nur das nachweislich vom Main-Parent übernommene alte ZIP aus dem Test-Worktree ausklammern. Keine direkte Main-/Stable-Ref-Schreibung, kein Force, kein generischer Retry, keine ersetzten/geskippten Regressionen.
- **Originale mitgeführt:** Sämtliche .514-Source-Änderungen aus #996 (Reisezeiten GEFS/EC46, lesender WMS-Live-Kartenaudit, dynamische Plugin-Governance), ohne alte ZIP-Datei. Keine fremden Spezial-PRs, RUC-Publisher-/Warn-/Provenienz-Schwellen oder zusätzlichen Services in diesem Recovery-Train.
- **Status:** ausschließlich Draft/Source-Kandidat, bis das vollständige Source-Core4-/Heavy6-, SHA-/Review-, autorisierte Bot-ZIP-, Installer-Core4-/Heavy6-, Worker-/Pages-, Stable- und GitHub-Releases/latest-Gate echt erfolgreich ist. Release-Version 0.9.85.515 wird erst danach als veröffentlicht behauptet.

# MID v0.9.85.514 · LC 1.34 – Reiseprognose-Originalzeit, lesender WMS-Audit und dynamische Plugin-Governance

- **Live verifizierte Ausgangsbasis:** `main=mid-stable=331fffff081303e1c597badddfa4ae41c4b4e0f0`, veröffentlicht v0.9.85.513; vor Merge und Release die SHAs/Version/Rulesets/Parallel-PRs erneut abgleichen.
- **Selektive Quelle:** #995 @ 6f07e1b4ec13f0fd51e39b7deb4567c423083656 (docs-only Governance, vorher bewusst auf Draft zurückgesetzt), #992 @ 580245ec5afd53181fa60c327c96b5b8c791c6e8 (wissenschaftliche GEFS/EC46-Reisekorrektur), #988 @ ed0eeb8ab8569ff886366bc0ea0160d7e8c71445 (read-only WMS-Originalzeit-/PNG-Audit). Alle drei sind ungemergte Spezialisten-Drafts; Git-Blobs nur auf gesicherter Stable-Basis selektiv übernehmen.
- **Fachgrenzen:** Open-Meteo-Stundenregen zählt zum endgestempelten vorhergehenden Intervall, UTC-Momentantemperatur nicht. Unvollständige Tage und 7/7 Wochen nicht als vollständig ausgeben. Kein Wochenregen als Tageswahrscheinlichkeit, kein NoData als 0, keine künstliche Extreme-Glättung. PNG-Wire-Prüfung kein Karten-Wetterbeweis.
- **Ausgeschlossen:** RUC-27h-Publisher/Shadow #541/#993/#991, Umfeldkarte #937, Änderungen an amtlichen Warnungen, neuen Endpunkten/Abos, GitHub Rulesets/Secrets sowie unkontrollierten Replit-/Agenten-Releases. Keine automatischen Watcher-Selbstbeauftragungen.
- **Status:** ausschließlich korrekt versionierter, SHA-gebundener Integrationskandidat, bis zum realen Source-PR-Gate, Bot-Merge, serverseitigen ZIP, installer, Worker-/Pages-Gates, Stable-Promotion und v0.9.85.514-GitHub-Katalogreadback ausdrücklich **kein Release**.

# MID v0.9.85.513 · LC 1.34 – 14-Tage-Ensemble als Hauptgrafik und Katalog-Job-Skip korrigieren

- Releasefähige Ausgangsbasis `main=mid-stable=3195012b1b72b4cc3bbd762c2fbd859a924aadc7`, Version .512; vor jedem Merge und Installer erneut gegen SHA/Version/Rulesets/PRs prüfen.
- Selektiver, Git-Blob-gebundener Design-QA-Intake aus #990 auf dieselbe funktionale Ausgangsbasis: genau eine sofort sichtbare kanonische 14-Tage-Ensemble-Hauptgrafik; bestehende Modell-/Quantil-/Tageswert-/Fallback-/A11y-Verträge wahren.
- In drei identischen Installer-Workflowspiegeln nur für `catalog_release` die implizite GitHub-Actions-Erfolgsvererbung durch `!cancelled()` ersetzen, **zusätzlich** die originalen expliziten Build- und Finalizer-Erfolgsbedingungen beibehalten. Niemals frühzeitige Tag-Erstellung, historische Rückdatierung, Verschlechterung von Reviews oder Umgehung des vollständigen Publishers.
- GEFS/EC46-#989-Nachfolger, RUC #541/#991 und Karten #988/#937 bleiben getrennte QA-Kandidaten; nicht als integriert/gelöst ansehen.
- **Status:** SHA-gebundener Source-Kandidat, keine Veröffentlichung. Original Source-PR, Bot, Installer, Worker/Pages, Stable-Promotion und reale GitHub-`releases/latest`-Bestätigung sind eigenständig nachzuweisen.

# MID v0.9.85.512 · Leit-Integration – GitHub-Release-Katalog nach Stable-Promotion

- **Verifizierter Startpunkt:** `main=mid-stable=c5faca33885f8df4cc645be89ecc6befe93c55c0`, veröffentlichte v0.9.85.511, [Installer #45117904421](https://github.com/MeteoMartini/MID/actions/runs/45117904421) completed/success. Selektiver Original-Intake aus QA-Draft [#956](https://github.com/MeteoMartini/MID/pull/956) @ `cb80824ca54967903a4d7885b6380b8ea02c599e` statt unsicherem Merge des historischen .497-Baums.
- Ausschließlich nach vollständigen Source-/Review-/ZIP-/Installer-/Worker-/Pages-/Stable-Gates erzeugt ein nachgelagerter **`workflow_dispatch`-Job des bestehenden Installers**, mit dem Source-Bot über dessen bestehende Concurrency-Gruppe serialisiert, den GitHub-Release-Katalogeintrag. Exakter lightweight Tag wird zuvor atomar und SHA-gebunden reserviert; vor/nach dem Release-POST müssen die unveränderten Branch-Refs und echte GitHub-Readbacks stimmen. Ein verwaister oder fremder Tag darf niemals automatisch neu geschrieben oder gelöscht werden. Keine zweite privilegierte Release-Automation oder neuen Secrets/Abos.
- Original-Run-/Attempt-/SHA-/ZIP-only-Commit-/Stable-Parent-/vollständige Job-/Versionsspiegel-/Notes-/Tag-/Latest-Evidenz bleibt bindend. Ein vorheriger optionaler Pages-Artefakt-Prep-Job darf bei einem real erfolgreichen Deploy `skipped` sein; auch eine **frühere** fehlgeschlagene Pages-Deployment-Stufe ist nur dann als überholt anerkannt, wenn exakt ein **späterer** echter Pages-Deploy erfolgreich und der geschützte Finalizer grün ist. Jeder andere unbekannte, abgebrochene oder fehlgeschlagene Pflichtjob blockiert. Fremde/fehlerhafte Releaseketten erhalten keinen Metadatentag.
- GitHub-Actions-Original-Run-Pfad muss exakt `.github/workflows/install-mid.yml` sein. Ein `release_noop=true`-Installer kann nur den schon vorhandenen Tag-/Release-/Latest-Body samt erfolgreichen vorherigen Original-Run und exakt gleichem Stable-/ZIP-Parent **lesend** bestätigen; bei fehlendem/metadatenfremdem Katalogeintrag fail-closed, ohne Nachpublikation oder falschen Green-Status.
- **Status:** SHA-gebundener **Source-Kandidat**, bis zum vollständigen GitHub-Gate und echtem `releases/latest`-Readback **kein Release**. DWD-RUC/EPS #541, 14d-Design #975, Karten #937, Queue #981 und historische Kataloglücken werden nicht als erledigt gekennzeichnet.

# MID v0.9.85.511 · LC 1.32 – Installer-/GDPS-Recovery-Qualifikation

- Basis `main=mid-stable=35e904ec4e87ce725237e214141d9b640fd04692`, veröffentlichte v0.9.85.510; betroffene [#983](https://github.com/MeteoMartini/MID/issues/983) und [#422](https://github.com/MeteoMartini/MID/issues/422).
- Abgebrochene Runner-Jobs bleiben ohne unabhängig verifizierbare externe Abbruchprovenienz nicht auto-retryfähig; der Original-Run und die nötige Operatorprüfung werden sichtbar.
- Die echte GDPS-Wiederherstellung nach injiziertem HTTP 502 erfordert nachweislich neue Originaldatenanfrage und gültige INIT-Zeit. Kein erzwungener Klick, keine gelöschte Regression und keine Fake-Wetterdaten.
- Andere Issue-/PR-Kandidaten (#541, #975, #981, #956, #937) sind dadurch nicht als erledigt anzusehen. Vollständiger Protected Release Train bleibt bindend.
- **Status:** QA-Integrationskandidat, kein Release. Das Source-Gate des früheren Heads `3e929f8633dfcfc5452811480ec23b99efb72e34` war erfolgreich; nach den Reviewkorrekturen sind erneute SHA-genaue Source- und Review-Gates für den finalen Head erforderlich. Bot-Merge, Installer, Worker-/Pages-Gates und Stable-Promotion sind noch nicht nachgewiesen.

# MID v0.9.85.510 · Leit-Integration – DWD-RUC-Fast-Nachholung

- Source-Kandidat auf verifiziertem `main=mid-stable=73f64f833ecb0e48666834e9c44588e05cea1e31` / v0.9.85.509. Aus QA-Draft [#980](https://github.com/MeteoMartini/MID/pull/980) exakt geprüfte Workflow-/Sync-Quellblobs selektiv auf Stable übertragen. Keine alten .508-Snapshots als Produktionsbasis und keine parallele Kopie des RUC-Workflows.
- Zusätzliche geschützte :28/:58-UTC-Slots prüfen jüngste Fast-Publisher-Erfolge bzw. aktive Publisher-Jobs, bevor native DWD-Downloads starten. Die existierenden :13/:43-Fast-Lane- und :11/:41-Vollpfade sowie die Originaldaten-/EPS-/NoData-/SHA-/Pages-Gates bleiben erhalten. Mehrmaliges Anstoßen ist kein Nachweis neuer DWD-Daten; keine frischen Originale und keine falschen Nullwerte erfinden.
- Verpflichtende SHA-gebundene Source-, Review-, vollständige Core/Heavy-, Release-ZIP-, Installer-, Worker-/Pages- und Stable-Promotion-Gates bleiben ausstehend, bis ihre echten GitHub-Runs abgeschlossen sind. Keine neue kostenpflichtige Infrastruktur. RUC #541, Karten/14d-P0 #952/#975, Release-Katalog #901 und Katalog-Draft #956 separat weiterverfolgen.

# MID v0.9.85.509 · LC 1.30 – UV-Datenlücken und Canvas-Überblendungen

- **Source-Kandidat** auf verifiziertem `main=mid-stable=363815e328443805595f9adf8a978c7f609202bb`, veröffentlichte v0.9.85.508. Disjunkte Git-Originalblobs aus QA-Draft #967 (`ef3858790a5e48078cdbb42aef7311276cf601ba`, meteorologischer UVI/UTCI-Fallback) und #908 (`4ae6e928a56a85ee3120124b05ca587f72b4bf84`, Canvas-Pixelbudget/Background-Recovery). Die vier bereits produktiven Zielpfade sind seit den QA-Basen byteidentisch auf Stable; neue Quellen/Tests waren auf Stable nicht vorhanden.
- Ziel: streng numerischer originaler UV-Stundenmittelwert (Missing != 0), Tagesmaximum ohne künstliche Null, vorhandener Apparent-Temperature-Fallback; begrenzte nur optische MapLibre-Canvas-Duplikation ohne Glättung von Wetterextremen und Hintergrund-Eventstau.
- Die jeweils alten Draft-Tests ersetzen **keine** unabhängigen finalen .509 Source-/Core-/Heavy-/Vitest-/Browser-/iOS-/Review-/Installer-/Worker-/Pages-/Stable-Gates. RUC-P0 #541 ist unabhängig und bleibt bis frischer DWD→Pages→Worker→MID-Nutzung offen. Keine neue kostenpflichtige Infrastruktur, R2 oder AI-Provider.
- Veröffentlichung ausschließlich über den bestehenden geschützten SHA-gebundenen Source-PR→Bot-Merge→serverseitiges ZIP→Installer→Worker/Pages→Stable-Promotion. Status zum Source-Cut: Kandidat, **noch keine Release-Freigabe**.


# MID v0.9.85.508 · Worker-Abruf der Fast-Signaturschlüssel

- Source-Kandidat auf Stable f798f1bedd230c0890200f65e53b1596ccfc3fb5. Der .507-Worker erreicht issuer-keys-request. Der Schlüsselabruf am festen GitHub-Endpunkt unterscheidet HTTP-Redirects von Transportfehlern. Source-Gate, ZIP, Installer, Worker/Pages, Stable-Promotion und Produktionsnachweis stehen aus.

# MID v0.9.85.507 · Abruf des Fast-Lane-Belegs

- Source-Kandidat auf Stable c13fbd57afcd30d8fce92b6b574c10d7e78debc4. Der Live-Worker .506 scheitert vor dem HTTP-Status beim signierten Fast-Beleg. Der Beleg wird über den regulären Pages-Einstieg per Abruf ohne Cache angefragt. Source-Gate, ZIP, Installer, Worker/Pages, Stable-Promotion und Produktionsnachweis stehen aus.

# MID v0.9.85.506 · Fast-Lane-Vertrauensprüfung im Worker

- Source-Kandidat auf Stable c710c691a5b56ef79c26325d1b167c0af073d550. Der bestehende opt-in Fast-Healthcheck erhält einen festen Prüfstatus und bei HTTP-Fehlern den Statuscode. Es werden keine Belege oder Schlüssel ausgegeben. Source-Gate, ZIP, Installer, Worker/Pages, Stable-Promotion und Produktionsnachweis stehen aus.

# MID v0.9.85.505 · Fast-Lane-Workerabruf

- Source-Kandidat auf Stable 0583ac77f61e94f27ae7ac3d28fd0b566b6ae5fb. Abrufgrenzen, Cloudflare-kompatible Schlüsselabfrage und opt-in Fast-Status unter ruc-health. Source-Gate, ZIP, Installer, Worker/Pages und Stable-Promotion und der Nachweis der Nutzung im produktiven Worker stehen aus.

# MID v0.9.85.504 · ICON-D2-RUC über Open-Meteo

- Source-Kandidat auf Stable 44edbf5365763f98d68c2814c038d222728859d7. Originale DWD-Phasenzellen behalten Vorrang. Provider-Zellen werden getrennt attribuiert. Aus der Metadatenabfrage wird keine individuelle Feldlaufzeit abgeleitet. Die Rückfallreihenfolge beginnt mit DWD-Originalen, danach folgen Open-Meteo-RUC und reguläres ICON-D2. Source-Gate, ZIP, Installer, Worker/Pages, Stable-Promotion und Produktionsabnahme stehen aus.

# MID v0.9.85.503 · SHA-gebundene RUC-Pages-Reparatur

- Stable .501: c6e5aa75d18b810b066f685f30ff6b0b35e030df. Bestätigter, fehlgeschlagener .502-Installerstand: 390421d54f6d0482e2007a488cb38ad4c68aef04 (PR #971; Actions 44995889909).
- Der Pages-Resolver erkennt unter der bestehenden Pages-Sperre genau den eigenen laufenden Job anhand von Workflow, Run, Versuch, Event-SHA und Job-URL. Fremde, unbekannte oder uneindeutige Deployments werden weiterhin abgelehnt. Signatur-, Artefakt-, Daten- und Stable-Prüfungen sind weiterhin verbindlich.
- Produktionsnachweis nach Stable-Promotion: frische originale Fast- und Voll-RUC-Läufe sowie tatsächliche Nutzung in MID. Open-Meteo ICON-D2 und AROME werden nach ihrem jeweiligen Modellvertrag geprüft.
- Status: Source-Kandidat. ZIP, Installer, Worker/Pages, Stable-Promotion und Produktivnachweis stehen aus.

# MID v0.9.85.502 · RUC Fast Pages-Deploymenthistorie

- Basis `c6e5aa75d18b810b066f685f30ff6b0b35e030df`, Fehlernachweis Actions `44993474635`.
- Resolver akzeptiert die vollständige erste Seite mit 30 Einträgen. Ohne nachgewiesenes erfolgreiches Deployment bleibt die Veröffentlichung gesperrt. 24 Resolver-Tests bestanden. Der Live-Readback identifizierte das Stable-Artefakt `14727993173`.

# MID v0.9.85.501 · LC 1.29: Kostenneutrale DWD-RUC-Fast-Lane mit OIDC-Herkunft (Source-Kandidat)

Basis `9756419d` → OIDC `1b791cbd` → Version `8e984426` → geprüfter Source-PR-Stand `f8fa9f2130031369481fe3640707e3bb00e0ca00` (signierter Pages-Beleg vor optionalem R2-Altpfad).

**Ausgangsbasis:** veröffentlichtes `v0.9.85.500`, `main=mid-stable=9756419d5af4933e9ff023aed568e42de500e97b` (21.11.2026). **Original-Kandidat:** unveränderlicher Git-Commit `1b791cbd4f46e6fb95109fda8b6081cf3da65325` mit exakt einem Parent auf Stable und 14 geprüften geänderten Pfaden; kein historischer #946-Draft ungeprüft übernommen.

**Inhalt:** SHA-spezifische GitHub-Actions-OIDC-Herkunft ohne R2-Binding oder R2-Abonnement, streng geprüfte native 0–6h-DWD-Run-/Punkt-/Chunk-Provenienz, Pages-Namespace/Readback/Rollback und Worker-Fast-Punktverwendung. Original-27h/EPS20- und `ruc/latest.json`-Vollpfad unverändert, EPS-Missing != 0. Bestehende Pfade für amtliche Warnungen bleiben unverändert.

**Status:** Nur vorbereiteter Git-Objekt-/Source-Kandidat auf Basis des ursprünglichen QA-Commits. Noch keine eigenständige Build-/Core-/Heavy-/Security-/Original-GRIB-/Cloudflare-/Pages-/Worker-/Client-/iOS-Abnahme, kein gemergter PR, kein install-mid.yml und keine Stable-Promotion. Der bewährte Source-PR-Gate→geschützter Bot-Merge→serverseitiges ZIP→Installer→Worker/Pages→Stable-Pfad bleibt unverändert. Fast-Pages-Betrieb darf erst nach tatsächlicher Freigabe und zwei verschiedenen frischen DWD→MID-End-to-End-Readbacks als vollständig funktionieren gemeldet werden.

# MID v0.9.85.500 · LC 1.27: fokussierter Settings-Mount und bedienbare Dashboard-Reihenfolge (Source-Kandidat)

**Verifizierte Ausgangsbasis:** `main=mid-stable=43759c68d001e5c8e6409f6ef2916a6610bbbad4` / v0.9.85.499. Original-Intakes: #959 `deee1e570b90b1a31d87039d3a2337187dfc9e81`, #963 `f5ec03a6f39207b9887f3e645cfe2a08d78d0f7c`. Innerhalb `SettingsManager` war der originale Eingangscode bis Stable .499 byte-identisch; nur die 301-Zeichen-Änderung wurde aus #959 übernommen, ohne die zuvor veröffentlichte räumliche Cache-Provenienz-Anzeige zu ersetzen. Dashboard-Reihenfolge/Ansage disjunkt aus #963. Kein neuer RUC-/WMS-/Warn-/Einheiten- oder Release-Autorisierungspfad; 27h-RUC, native Fast-Lane und NoData bleiben unverändert.

**Status:** Nur SHA-gebundener Source-Kandidat. Original-Draft-Tests ersetzen keine unabhängigen v0.9.85.500 Source-/Core-/Heavy-/Browser-/iOS-/Review-/ZIP-/Installer-/Worker-/Pages-/Stable-Gates. Insbesondere kein Beleg einer gemessenen Performance-Ersparnis oder einer physischen VoiceOver-Abnahme. #541 bleibt eigenständiger P0-Datenvorfall; #901 GitHub Release-Katalog bleibt bis autorisierter Installer-Verdrahtung offen.

# MID v0.9.85.499 · Leit-Integrationskandidat: ortsrichtige Forecast-Provenienz, Ensemble-Geometrie und WMS-Schutz

**Verifizierte Basis:** main=mid-stable=`1592963e12688af4b2f8c74f933033235849dcb7` / v0.9.85.498. Originalquellen: [#953](https://github.com/MeteoMartini/MID/pull/953) `62f3c7554daeb1fe3b823353fc9e93b835a24c15`, [#957](https://github.com/MeteoMartini/MID/pull/957) `a4d558a5e729dceb2308c4d0f483a44e418ca67e`, [#955](https://github.com/MeteoMartini/MID/pull/955) `cbb159525f6ae0edd8994437a49f17a396fbb07d` und [#958](https://github.com/MeteoMartini/MID/pull/958) `bad89812662a45487638604e3b46e9345c733332`.

**Integration:** originale SHA-gebundene Daten-/Diagramm-/CSS-/WMS-Blobs, ergänzte Pflichtregressionen, synchrones Worker-Doppelbundle aus neuester RUC-Fast-Lane plus WMS-Guard, vierteilige v0.9.85.499-Versionsspiegel inklusive Web/iOS/Service-Worker. Räumlich unbekannte Cache-Provenienz ist nicht als exakter Fresh-Hit zu behandeln, Missing Data nie als 0. NoData, Originaldaten, amtliche Warnungen, das 27h-Full-RUC und eigenständige 0–6h-Fast-Lane bleiben getrennt.

**Status:** Source-Kandidat – keine erfolgte .499-Veröffentlichung, keine autonome QA-Freigabe. GitHub Source/Core/Heavy/Reviews, serverseitiges ZIP, install-mid.yml, betroffene Worker/Pages und Stable-Promotion bleiben unverändert verpflichtend; kein neues Gate oder Admin-/Force-Push-Bypass.

# MID v0.9.85.498 · LC 1.23: unabhängige DWD-RUC-Fast-Lane, Pages-Rollback und geprüfter Worker-Punktpfad (SHA-gebundener Source-Kandidat)

**Kanonische Quellbasis:** main=mid-stable=`9fd872a789f4b158bc691d085589616c2c04f776`, veröffentlichtes v0.9.85.497. Quell-Intake: ref-freier Git-Commit `089cb6a34d3837620d5a3ecd5ad1b93a61730e7e` mit exakt dieser Stable-SHA als Parent. Das ursprüngliche #946-Draft liegt noch auf .496 und darf nicht ungeprüft anstelle des aktuellen Stands gemergt werden.

**Fachumfang:** unabhängiger originaler DWD ICON-D2-RUC +0…+6h-Pages-Stream, native Quellen (7 Stunden, 73 echte 5-Minuten-Termine, 25 echte 15-Minuten-Termine), SHA-geprüfte gzip/raw-Chunks, eigenständiger Publisher unter bestehendem `mid-pages`-Lock, separat verifizierbarer Pages-Rückfallversuch (nicht atomar garantiert) und Worker-Punktadapter nur bei extern authentisiertem Manifest-Digest. Fehlendes EPS ist `unavailable` und niemals 0%-PoP; Missing Data ist `null`, echte Nullen bleiben 0. Regulärer +27h/EPS20-Pfad und `ruc/latest.json` bleiben unangetastet.

**Bisherige Originaldaten-Evidenz, nicht aktuelle Produktion:** 19.11.2026 21Z, 188/188 DWD-Original-GRIB2 mit ecCodes erfolgreich dekodiert, 542040 native Rasterpunkte, 253804736 Byte Original-FAST-Daten, 4300 komprimierte Chunks mit insgesamt 100867012 Byte und echter Offline-Punktdecoder. Siehe PR #946 Kommentare 7024465544 / 7024894315. Die produktive Worker-Aktivierung bleibt ohne einen der beiden zulässigen externen Vertrauensanker gesperrt: entweder eine administrativ gesetzte `MID_DWD_RUC_FAST_MANIFEST_SHA256`-Bindung mit Freigabeflag oder ein unabhängig nach Pages-Readback abgelegter R2-Publisher-Beleg. Der öffentliche Pages-SHA allein ist niemals ein Vertrauensanker.

**Release-Grenzen:** Dieser Text dokumentiert ausschließlich einen vorbereiteten Quellkandidaten. Kein neues Release, kein install-mid.yml, keine produktive Worker-/Pages-Promotion, kein echter iOS-/VoiceOver-Beleg. Der vorhandene Source-PR-Gate → kontrollierter Bot-Merge → serverseitiges ZIP → Installer → einschlägige Worker-/Pages-Gates → Stable-Promotion ist vollständig nachzuweisen. Reviewerbefunde und unveröffentlichte, überlappende Worker-Arbeit (#955) vor gemeinsamer Übernahme sorgfältig behandeln.

**Neuer ref-freier Fast-Trust-Integrationsstand:** Der geschützte Pages-Publisher erstellt einen SHA-/Run-/Stable-gebundenen Beleg und schreibt ihn nach erfolgreichem öffentlichen Readback in den bestehenden MID-RUC-R2-Bucket. Der Worker kann diesen vom öffentlichen Pages-Manifest unabhängigen Beleg ohne erneutes Worker-Deployment übernehmen; eine ausdrücklich deaktivierte Funktion bleibt aus. Fehlgeschlagene Trust-Übertragung führt zum bereits vorgesehenen Pages-Rollback. Source-/CI-/Cloudflare-/Live-Abnahme **noch offen**. Siehe `docs/implementation/MID_RUC_FAST_TRUST_RELAY_2026_11_20.md`.


---
# MID v0.9.85.497 · LC 1.21: responsive Lade- und Ensemble-Anzeige, Tag-/Nacht-Kontrast (Source-Kandidat)

Verifizierte Ausgangsbasis: `main=mid-stable=256aabe286f7daa00dc0e320815dd8dacb7b4706` / v0.9.85.496. Aus dem isolierten QA-Sammel-Intake #948 wurden 13 exakt quellengebundene Original-Git-Blobs aus den Spezial-Drafts #934 (11) und #942 (2) auf Stable übernommen. Die auf #948 erkannte Widget-SVG-Exportregression wurde ohne Testabschwächung durch einen ausdrücklich exportfähigen Fallback beseitigt. Datenwerte, Wettermodelle, NoData, WMO/DWD-Warnungen und RUC-Produktionswege bleiben unverändert. Die bisherige QA zum kombinierten Draft ersetzt **nicht** die unabhängigen Source-/Review-/Core-/Heavy-/Web-/iOS-/ZIP-/Installer-/Worker-/Pages-/Stable-Gates dieses versionierten Integrations-HEADs. Keine automatische Merge-/Releasefreigabe aus Dokumentation.

# MID v0.9.85.496 · Read-only PR-Cleaner, Stationsdaten und RUC-Restore (Source-Kandidat)

Verifizierter veröffentlichter Ausgangsstand ist v0.9.85.495, `8382ff3461ae21a385636e8261104b99bb8fccd0`. Der Leit-Chat integriert selektiv 16 unveränderte Original-Git-Blobs aus den QA-Drafts #941 (7), #940 (7), #939 (2) und bewahrt alle übrigen bestehenden Code- und Fachverträge. Der Cleaner prüft künftig nur lesend eingehende PRs gegen den wirklich veröffentlichten Stable, ohne autonome Schließ-/Merge-/Releaseentscheidung. Stationsobservationsalter und Messnull/NoData werden nachvollziehbar gehalten; parallele RUC-Snapshot-Wiederherstellung verhindert konkurrierende doppelte Manifest-Pfade.

Eine kombinierte Freigabe erfordert den bestehenden kontrollierten SHA-gebundenen Source-PR-Gate, unabhängige Core-/Heavy-/Review-/ZIP-/Installer-/Worker-/Pages-/Stable-Gates. Nach echter Promotion muss ein neues reales `pull_request`-Ereignis einen ausgeführten `intake`-Job nachweisen; ein grünes `stable_ready` mit übersprungenem `intake` genügt nicht. Kein neuer Releasepfad, kein RUC-Originaldaten-Fallback, keine Abschwächung amtlicher Warnvorgaben. [Release-Notizen](docs/releases/MID_RELEASE_NOTES_0.9.85.496.json).

# MID v0.9.85.495 · Ensemble- und Stations-Niederschlagsintegrität (Source-Kandidat)

Der gemeinsame veröffentlichte Ausgangsstand ist v0.9.85.494 auf `eee0bb0ac351115f5e85b7625825cc8d1376594f`. Die auf diesem Stable SHA-konfliktfreien Original-Git-Blobs aus #919 (HEAD `d3a0f9b6cb8f893d01dccf56bb30a0f0708493d6`) und #936 (HEAD `e802d2aae99c661d48d27a179d74446082a74439`) wurden für den kontrollierten Source-PR zusammengeführt. Originalwerte, zeitliche Akkumulation und echtes Nullereignis bleiben klar von Missing und negativen Beobachtungen getrennt. Zusätzlich wurde der ältere Nebenwirkungs-Regressionstest von #925 ergänzend zum neueren rendernden Test erhalten. [Release-Notizen](docs/releases/MID_RELEASE_NOTES_0.9.85.495.json) und [wissenschaftlicher Ensemble-Nachweis](docs/implementation/MID_AUDIT12_ENSEMBLE_CUMULATIVE_NODATA_2026_11_18.md).

Das ist zunächst ausschließlich ein Integrationskandidat, kein Release. Die vollständigen SHA-gebundenen Source-, Review-, Core-/Heavy-, Browser-/iOS-, ZIP-, Installer-, Worker-/Pages- und Stable-Gates bleiben verbindlich. RUC-Quelle #541 und räumlicher Forecast-Cache #935 sind getrennte Aufgaben; kein künstliches Frisch- oder Warnfrei-Signal.

# MID v0.9.85.494 · Lesbare Ortsnamen und zugängliche Wetterinfos (Source-Kandidat)

Basis: veröffentlichter MID v0.9.85.492, `040402cf8ecd40c10a3fe3389d15a1c4f96c2826`. Nach SHA-verifiziertem Source-/Parallel-PR-Abgleich wurden drei ursprüngliche UI-Produktblobs aus #925/#927 und die zugehörigen Tests/Browser-Fixtures aus #933 HEAD `ad3c59dabb3c5aa001aaab3dc52810a944d7914d` auf den aktuellen Stable-Tree übertragen; dessen früherer HEAD bleibt als Eltern-Commit erhalten. Release-Notizen: [docs/releases/MID_RELEASE_NOTES_0.9.85.494.json](docs/releases/MID_RELEASE_NOTES_0.9.85.494.json). Die fachlich getrennten RUC-Originaldaten-/Frische- und Sicherheitsvorgaben aus .492 bleiben erhalten. Alle historischen Changelog-/Source-Abschnitte inkl. .492 bleiben bytegenau erhalten. Diese Umsetzung ist ausschließlich ein Source-Kandidat; neues vollständiges Source-, Core-/Heavy-, Review-, Installer-, Worker-/Pages- und Stable-Gate auf dem kombinierten HEAD erforderlich. Keine Produktivfreigabe allein durch diese Dokumentation.

# MID v0.9.85.492 · Frischeprüfung für RUC-Niederschlagsdaten (Source-Kandidat)

Basis: MID v0.9.85.491, `3f9c5e24dc55fa5154732a1ba73961ba76c29788`. Drei unveränderte Originalblobs aus #541, QA-HEAD `70cc07b881dd18e780e0c4e5d08c5759fbe60305`. Vorgesehen für das vollständige MID Source-Gate und den regulären Release-Train. Fast-Lane und RUC-Veröffentlichungsvorgaben bleiben unverändert.

# MID v0.9.85.491 · Ensemble-Skalierung, Kartenlegende und vollständige Wochenwerte

Status: Source-Kandidat. Source-, Review-, Installer-, Worker-/Pages- und Stable-Freigaben stehen aus. [Release-Notizen](docs/releases/MID_RELEASE_NOTES_0.9.85.491.json) und [Umsetzung](docs/implementation/MID_DESIGN112_ENSEMBLE_SCALE_BENCHMARK_HANDOFF_2026_11_17.md), [Umsetzung](docs/implementation/MID_DESIGN114_MODEL_MAP_LEGEND_CONTAINER_2026_11_18.md), [Umsetzung](docs/implementation/MID_AUDIT11_SUBSEASONAL_WEEK_COVERAGE_2026_11_18.md).

Basis: MID v0.9.85.490, `42c188f44606f511826d2b6665b764c36b23412c`. Zwölf Originalblobs aus #913 (`f99b5e5ebc31fdaa923a6919d36de172ffbd5e4d`), #916 (`e5d4702ca88979c35e213ec2b6622de95cd13e2b`), #917 (`c9a7247a9426fe877616bb02ddd467af05205f48`) wurden mit Stable abgeglichen.

# MID v0.9.85.490 · Touch-Sortierung und Wetterzwilling-Messlücken

Basis: MID v0.9.85.489, `5fe79b03852a7464b4a510813920c1965d8ee0d0`. Quell- und Testdateien aus #900 (`d44d8dddbb63f4f31136dd518895ed51a27c0b61`) und #907 (`ca7d3ce048d48801879c14fbfc1ab874a6f64c7f`) wurden mit Stable abgeglichen und blob-identisch übernommen. Status: Source-Kandidat. Die Veröffentlichung setzt den erfolgreichen Release-Train voraus. [Release-Notizen](docs/releases/MID_RELEASE_NOTES_0.9.85.490.json), [Touch-Umsetzung](docs/implementation/MID_DESIGN20_DASHBOARD_TOUCH_TRANSACTION_2026_11_17.md) und [Messwert-Umsetzung](docs/implementation/MID_AUDIT10_OBSERVATION_DISPLAY_2026_11_17.md).

# MID v0.9.85.489 · Archiv-Vorlauf und Changelog-Integrität

Verifizierter Source-Train ab Stable `9fe4dfbcdfd5a1f8fec55efa868e22110a612953` / v0.9.85.488; Audit-Quellkandidat #899 `115012fce035b4d7dfc6eb937654bcda93ce8fb5` mit sechs Originalblobs, Changelog-Quellkorrektur aus #868 `dd9a9cc6eaca641785b095bf79862a4b1ba051cd` mit drei unveränderten Originalblobs. Versionierte Notizen unter `docs/releases/MID_RELEASE_NOTES_0.9.85.489.json`, technische Provenienz unter `docs/implementation/MID_LC_RELEASE_TRAIN_489_2026_11_17.md`. Geänderter `sync-version`-Vertrag aktualisiert nur den neuen Changelog-Abschnitt und bewahrt vorherige Inhalte exakt. Keine Integration der übrigen Karten-/Security-Spezialpfade. Fehlende GitHub-Release-Tags separat als #901, #839/#740 weiter unabhängig. Kein Release ohne vollständige SHA-/Core-/Heavy-/Review-/Installer-/Pages-/Worker-/Stable-Gates.

Sicherheitsabhängigkeitswartung #903 als eigener, unveröffentlichter .489-Quellschritt: aus Original-PR-HEAD c094a97126ce755e4917a1051e462bbd5b6b8039 führen SHA-linear 34560bd791072e65672f3af69a2e2f3d77c772f2 (npm-gepinnter picomatch-Fork ohne Vite-Downgrade) und 771b6a5a772f63c6ef328e53d149de423d66a5a4 (bestehende Pflichtregression, 42 begrenzte CVE-ReDoS-Proben). Isolierte Node-22/npm-10-Sicherheits-, Integritäts- und Mini-Build-Tests sind kein MID Source-/Installer-/Web-/iOS-/Worker-/Pages-/Stable-Originalnachweis. #839/#740 bleiben separat; keine Freigabe ohne reguläre, erfolgreiche Pflicht-Gates.

Nachtrag zur Freigabeprüfung (18.11.2026, Source-HEAD `3758d463e07576a49a36302e43068f206c231d99`): Der ältere Vollgate-Versuch `44183104251` scheiterte mit 11 Auditbefunden (5 HIGH, 6 MODERATE). Der neue vollständige Source-Gate-Lauf `44203788790` endete einschließlich Source-Kern, Core- und Heavy-Pflichtmatrix erfolgreich; die separate Auditprüfung des gepinnten Community-Forks `@ryotsu/picomatch@4.0.7-a` lässt 6 MODERATE zurück, aber keinen HIGH/CRITICAL-Befund. Der nachgelagerte Release-Bot `44205541585` verweigerte den Merge korrekt mit `MID_REVIEW_OPEN_THREAD` (fünf neue, noch nicht abgearbeitete Cubic-Threads). Die Drittanbieter-Abhängigkeit bedarf einer dokumentierten fachlichen Owner-Akzeptanz; ein erfolgreiches npm-Audit ersetzt diese nicht. Kein Merge, Installer, Worker-/Pages- oder Stable-Nachweis für `.489`; #839/#740 sind keine pauschalen Freigabeblocker.

# MID v0.9.85.488 · Wetterzwilling-Messwerte und mobile Navigation

Ausgangsbasis `main=mid-stable=ee70a92ae6ed83d3fa46445f4941e3db8b8675d4` / v0.9.85.487. Fachlich selektierte, SHA-identische Quell-/QA-Blobs aus #897 (`e5830085739252d2bc7e4a40b88d2abe39e883df`) und #893 (`c25c205844c29d1fb1bb2074be660332de2db10a`), keine Änderungen an WMO/DWD-Warnungen oder RUC. Versionierte Release-Notiz `docs/releases/MID_RELEASE_NOTES_0.9.85.488.json`; isolierte Integrations- und Freigabenachweise in `docs/implementation/MID_LC116_RELEASE_TRAIN_488_2026_11_17.md`. Aufnahme in Stable nur nach allen Source-, Review-, Core-/Heavy-, ZIP-, Installer-, Worker/Pages- und Stable-Gates; Draft-/Einzel-Tests gelten nicht als Releasefreigabe.

# MID v0.9.85.487 · Wetterzwilling und Modellfrische

Basis: Stable `a78465b655d25cafc9ecc0390080694cb7aca957`. Auditkorrekturen aus #884, #885, #886 und #890, geprüft in #868 auf `dd9a9cc6eaca641785b095bf79862a4b1ba051cd`. Veröffentlichung über Source-PR-Gate, Release-Bot, Installer und Stable-Promotion.

# MID v0.9.85.486 · LC – Karten-Home/End und 14-Tage-Responsive-Qualität (SOURCE-DRAFT, KEIN RELEASE)

Verifizierte veröffentlichte Ausgangsbasis `main=mid-stable=ccd1c0f60d67925aa01dd8d946b490fde4142709` / v0.9.85.485 mit fünf aktiven Branch-Rulesets. Elf fachliche Git-Blobs (9 aus #842/#844 und 2 browserseitige QA aus #846) aus #842 (HEAD `3d9a1bb489bb8bc0b7d15699957b6289398dfd07`) und #844 (HEAD `7d7422ab868dc0cda3094f24b97ad21e7a8f88f7`) sind disjunkt selektiert; zusätzliche React-19-Originalkomponenten-Probe aus #846 HEAD `e70b5aa36a1832aba6a1c081add4f839c629dc5a` prüft wiederholtes Home bei ausstehender Parent-Bestätigung und End/Home nach Modelllaufwechsel. Karten-Home/End bleibt nach neuem kontrollierten Frameindex ansprechbar; die 14-Tage-Prognose erhält zusätzliche Smartphone-Layouts und den Browser-QA-Vertrag für 32 reale Chromium-Kontexte mit simulierter 200%-Textvergrößerung. Dies ist kein Nachweis für native iOS-/VoiceOver-Abnahme und auch kein Beleg, dass der frühere 1440px-Index-/Timeline-Race-Befund vollständig behoben ist. Keine Änderung an Quellen-/Run-/NoData-/Akkumulations-/WMO-/DWD-Warnungssemantik, RUC-Pipelines, Workers oder geschützten Release-/Security-Gates. Issue #740 verbleibt beim Release-Spezialchat. Vollständige Source-, Core-, Heavy-, Review-, ZIP-, Installer-, Worker-, Pages- und Stable-Gates erst auf finalem Kandidaten-SHA abnehmen.

# MID v0.9.85.485 · LC 1.9 – 14-Tage-Lesbarkeit und CSS-Owner-Guard (SOURCE-KANDIDAT, KEIN RELEASE)

Verifizierter Ausgangs-Stable `main=mid-stable=8f4c950c3d0311f33ed3f9b89d0101d6cd556113` / v0.9.85.484, fünf aktive Rulesets. Zwei aktuelle Spezial-Drafts #840 `dd90d5b64f6aeb4ac0f517bc0aa64329e26ee722` und #841 `d327e6154dc26d696c74379f6dec994ccf57631b` wurden als exakt zwölf unveränderte Git-Blobs in den autorisierten LC-Integrationsbranch eingebracht (#843). 14-Tage-Wettertext wird vollständig umbrochen; kompakte Wetterwerte besser lesbar, bei schmalen Geräten neue Kopfgeometrie. PostCSS-Owner-Guard verhindert die unbelegte Lazy-Verlagerung gemeinsam genutzter Navigation-/Berg-/Prognose-CSS-Regeln; er setzt `safeToDefer` ausdrücklich nicht auf true.

QA-Intake SHA `3418396a29e7b8c5682aeef6addfa1ab61c9cf55` mit gezielter kombinierter Draft-CI #43862957994 SUCCESS, jedoch **keine** Freigabe des versionierten Release-HEADs. Ohne erfolgreiche neue Source-/Core-/Heavy-/Review-/Budget-/Browser-/Installer-/Worker-/Pages-/Stable-Gates keine Veröffentlichung. Browser-QA nicht als native iOS-/VoiceOver-Abnahme ausgeben. #740 bleibt der Sicherheits-Spezialarbeit zugeordnet; kritische Sachbefunde werden nicht ignoriert. Keine Änderung an WMO/DWD-Warnungen, meteorologischen Quellen, Feldwerten oder RUC-Produktion.

# MID v0.9.85.484 · MID LC 1.6 – konsolidierter Integrationskandidat (DRAFT, KEIN RELEASE)

Zusätzlicher Sicherheits-Intake in den v0.9.85.484-Source-Draft: Privilegierte Release- und Self-Heal-workflow_run-Jobs filtern interne Quell- und Installer-Events vor Token-/Retry-Verwendung; frischer Retry-Readback per Run-ID/Workflowpfad/Event/Repository/main-SHA/Attempt; Logs nur in privatem mktemp-Verzeichnis. Kanonische CI-Spiegel und ausführende jq-Testfälle bleiben gebunden. #740 TOCTOU und vollständige Merge-/Installer-/Stable-Abnahme weiterhin offen; keine automatische Freigabe.

Zusatz aus #829 (quellengebundene HTTP-429-Bremse ohne Schema-Gate-Senkung) und #830 (MapLibre-Layer-Batching und OS-Reduced-Motion; Spezial-HEAD `98387916d0dd3a2e93ac01d0a424c560fa603dc4`, nur vier disjunkte Dateien) in demselben `.484`-QA-Train vorbereitet. Aktuelle CI und Freigabe des endgültigen Kombinations-HEAD sind separat erforderlich; Stable bleibt bis dahin `.483`.

Ausgangsbasis MID v0.9.85.483, `main=mid-stable=c9fadfcd0969e949a92f414b321627dd3d4fb0cc`. Aus den vier disjunkten Spezial-PRs [#825](https://github.com/MeteoMartini/MID/pull/825), [#824](https://github.com/MeteoMartini/MID/pull/824), [#826](https://github.com/MeteoMartini/MID/pull/826) und [#827](https://github.com/MeteoMartini/MID/pull/827) wurden SHA-identische Source-/QA-Blobs selektiv übernommen; 19 Versionsspiegel und die Benutzer-/Technik-Changelogs sind einheitlich auf v0.9.85.484 vorbereitet. Inhalt: nachweislich gültige Kartenzeiten und Screenreader-Ansagen, vor falschen Temperatur-Zeit-/Ortszuordnungen geschütztes Umfeldwetter, sparsamer PseudoSat-Scrub, vollständiger Security-Scanner-Ledger, CSS-Ownership-QA und 13 verhinderte Checkout-Credential-Persistenzen. Neue Originaldaten/IR10.8-Raster, kostenpflichtige Anbieter oder AI Router sind ausdrücklich nicht aktiviert. Der Source-Tree ist **kein** Freigabe- oder Veröffentlichungsnachweis; die vollständigen kombinatorischen QA-/Review-/Install-/Worker-/Pages-/Stable-Gates sind erst noch an der endgültigen SHA zu prüfen. Technisches Protokoll: `docs/implementation/MID_LC16_RELEASE_TRAIN_484_2026_11_15.md`.

# MID v0.9.85.483 · MID LC 1.5 – Kombinationskandidat Performance + Umfeld

Geprüfte Provenienz: Stable f9c0b182b0e11278651e2afa13039015e1aa0f0b, Performance #819 dcba04bfeb58ef4a3fa007922ec35faaddbc991f, Karten #820 2e1465456f46e33dd03f89ed2bfe1ba62c8cfbaf. SHA-identische Produkt-/Test-Dateien aus aktuellen Spezial-Drafts; keine Doppelübernahme von #815/#817 und kein externes AI-Router-Deployment. IR10.8-Offline-Auditor bleibt `activationAuthorized: false` wegen IR/WV-Zuordnung und fehlendem echten Originaldaten-/Renderer-Nachweis. Aktuell nur QA-Kandidat; vollständige Source-/Core-/Heavy-/Browser-/Review-/Installer-/Worker-/Pages-/Stable-Gates am finalen Kombinations-SHA stehen aus. Details `docs/implementation/MID_LC15_RELEASE_TRAIN_483_2026_11_15.md`.

# MID v0.9.85.483 · Performance A–C: JS-Startup-Split, SHA-Budgets und CSS-Risikoprüfung (Integrationskandidat)

Verifizierter Start: `main=mid-stable=f9c0b182b0e11278651e2afa13039015e1aa0f0b`, v0.9.85.482, fünf aktive Schutzrulesets. Übernommen wurden ausschließlich die Git-Blob-SHAs des bereits geprüften [Performance-Drafts #815](https://github.com/MeteoMartini/MID/pull/815), Head `8022f1d744c5226c829de93fc0167e4863fbec69`, auf einem **neuen, direkt von aktuellem Stable abgezweigten** `chatgpt/v0.9.85.483-css-js-performance-integration`. Die unveröffentlichte alte QA bleibt unangetastet. Der aktuelle Kandidat enthält React.lazy für vier nur bei Bedarf sichtbare Einstellungsoberflächen (Push, iCloud, Wetterzwilling und Datenverbindung), die statische SHA-gebundene Start-Asset-Messung mit CSS-Kaskaden-Risikoanalyse sowie neue Roh-/gzip-Limits. Die unabhängigen .483-Diagnosebuilds und gezielten Draft-Regressionen wurden geprüft; der vollständige Source-Gate-, responsive Browser-/Post-GC-/iOS-/VoiceOver- und Installationsnachweis steht noch aus. Meteorologie, DWD-Warnungen und RUC bleiben unverändert. Keine Produktfreigabe durch diese Dokumentation.
# MID v0.9.85.482 · unterscheidbare Fehlerursachen bei API-Wetterdatenchecks (Source-Kandidat)

Verifizierter Ausgangs-Stable `19a8af8f5d0c47784acde7628746fa9020ef4f62` / v0.9.85.481. Vier SHA-identische API-Diagnose-/Testdateien aus QA-Draft #816 erlauben jetzt die fachlich saubere Trennung zwischen Transportstörung (DNS/TLS/Timeout/Abort), Provider-HTTP-Status und tatsächlich mangelhaftem HTTP-2xx-Antwortschema. Pflichtkontrollen bleiben fail-closed; weder amtliche Warnungen noch Modelle, fehlende Daten, Temperatur-/Zeitsemantik oder UI werden geändert. Testnachweise und Quell-SHAs siehe MID_BUILD_CHANGELOG.md; vollständige Source-/Installer-/Stable-Abnahme dieses Kandidaten steht aus. Der parallel weiterentwickelte Design-Draft #815 bleibt unberührt. Keine Selbstfreigabe und kein Release ohne grüne Gates.

# MID v0.9.85.481 · Viertelstunden-Umfeldwetter und ortsgebundene Werte (Source-Kandidat)

Verifizierter Start `main=mid-stable=11d5793546f15e384bb36d7b7111818f41904bae`, v0.9.85.480. Im bestehenden Umfeld-Wetter nutzt die Karte gemeinsame MapLibre-Vektorgeografie und SHA-/Zeit-/Raster-geprüfte Wolken-/SigWx-Modellfelder. Bis +120 Minuten sind 15-Minuten-Ziele auswählbar, ohne kategoriale SigWx-Originalfelder oder amtliche Warnungen zu interpolieren. Bei glatten Wolkenänderungen wird eine ausdrücklich deklarierte zeitliche Visualisierung aus zwei gleichen Modellläufen erstellt; scharfe Änderungen, fehlende Werte und Modellwechsel bleiben ungeschönt oder NoData. Ortstemperaturen benutzen den realen Best-Match-Hourly-Pfad, keine Raster-Zufallspunkte; 15-Minuten-Zwischenwerte erfordern vollständige, plausible Stundenpaare. Die zentralen Temperaturziffern werden stärker kontrastiert, Ortsnamen nicht doppelt gezeichnet. Diese Source-Kandidatur ist keine QA-/Release-Freigabe; Originale, Prüfnachweise und Grenzen stehen im technischen Changelog.


# MID v0.9.85.480 · schnelle Umfeld-Modellkarte und kompakter Kartenzeitvertrag (Source-Kandidat)

Leitchat-Integration: vier SHA-identische Widget-QA-Dateien aus #810; private atomare PNG-Ersetzung und Negativ-/Concurrency-Tests. Für Orte außerhalb der ersten Modellabdeckung wird ein bestätigtes Folge-Modell statt eines ungeprüften D2-only-Abbruchs versucht; fehlende Felder bleiben NoData. Unabhängige Gesamt-/Browser-/Geräte-/Release-Abnahme noch ausstehend. Vor Freigabe aktuelle Spezialbranch-Änderungen neu verifizieren.

Basis Stable v0.9.85.479 SHA `26e023f01662a5bf00f7543bcb02031634a101b9`. Kein direkter Stable-Schreibzugriff. Bestehendes MID-Kartenmodell Wolken + signifikantes Wetter für die kompakte Umfeld-Standardkarte; Radar und echte Satellitenbeobachtungen nur nach expliziter Wahl. SHA-/Run-/Gültigkeitsvalidierung und sichere NoData-Fälle; separate Best-Match-Ortstemperaturen mit bestehender wertbasierter ECMWF-Farbpalette (keine Änderung der Prognosequelle). In der Hauptkarte relative plus absolute Zeit einmalig in der sichtbaren Zeitleiste statt als verdeckte oder redundante Karten-Pille. Detailnachweise und offene QA siehe `MID_BUILD_CHANGELOG.md`.

# MID v0.9.85.479 · In-App-Changelog und belastbare Codeprüfer-Evidenz (Source-Kandidat)

Start main=mid-stable `c5e9d9e5a8af760a8c2b78ae456ef4abffc81442`, v0.9.85.478. Selektive QA-Herkunft: #808 `fdabe864505530faefb74d6e984bf5fa8e09b7ed` (Changelog-App-Rückweg) und #807 `b0f46cf2190341b240519232d541b82fec20803f` (Prüfwerkzeuge: registrierter Vertrag, gemessene Findings und Regressionen), beide historisch auf .477 erarbeitet und als unveränderte Dateiblobs auf neu verifizierter .478-Basis ohne Überschneidung integriert. Das Changelog öffnet als schließbarer Dialog innerhalb derselben MID-App und hält die vorherige Ansicht gemountet. Die alten Scanner-Findings gelten nicht als aktuelle Grünprüfung; optional heißt ausdrücklich nicht bestanden. Keine Änderung an amtlichen Warnungen, meteorologischer Herkunft, Datenlücken oder numerischen Prognosen. Vollständige Freigabe erfordert alle ursprünglichen Source-/Installer-/Deployment-/Stable-Gates.

# MID v0.9.85.478 · authentische MID-Vektorbasiskarte und ortsgebundene Umfeldtemperaturen (Source-Kandidat)

Ausgangspunkt v0.9.85.477, Stable `4f6c167cc41ab588dfeb2e512ad17a8683a99096`. Das in MID-Karten 1.6 angeforderte Umfeldwetter nutzt nun denselben MapLibre/OpenFreeMap-Renderer, Länderkonturen, Städte-, Fluss- und Wasserflächenebenen wie der Kartenbereich. Namens- und Populationsdaten stammen ausschließlich aus real verorteten Kartenquellen. Prognosetemperaturen aus Open-Meteo Best Match werden nicht aus zufälligen Rasterproben abgeleitet; Orts-/Zeit-/Einheiten-/Plausibilitätsprüfungen sowie NoData-Status bleiben bestehen. GIS- und meteorologischer Nachweis sowie noch offene Gates siehe `MID_BUILD_CHANGELOG.md`; kein Release ohne den vollständigen etablierten ZIP-/Installer-/Worker-/Pages-/Stable-Prozess.

# MID v0.9.85.477 · download-artifact v8.0.2 (Source-Kandidat)

Verifizierte Ausgangsbasis `main=mid-stable=8547d4a8420c648e0c28685ea7a5c3bb4b62baa7`, v0.9.85.476, fünf aktive Rulesets. Offizieller Upstream `actions/download-artifact v8.0.2`: GitHub Tag `v8.0.2` zeigt auf signierten Commit `9000827ccba6bdab643e8b6fd33ac0654aef8333` (07.10.2026), Vergleichsstand v8.0.1 `3e5f45b2cfb9172054b4087a40e8e0b5a5461e7c`. Änderung verbessert HTTP-429-/Retry-After-Retry; vorhandene Digest-Mismatch-Errors dürfen nicht abgeschwächt werden.

Herkunft: unabhängiger QA-Draft #773 @ `b4f34ded936d39bd8252081c5d4072ce3402da9d`, **nicht** blind gemergt. Zehn Paare `ci/github/workflows` und `.github/workflows` wurden jeweils am echten Stable-Blob auf Identität geprüft und ausschließlich am Action-SHA/Versionskommentar aktualisiert. `workflow-patches/install-mid.yml` entspricht dem kanonischen Installer, `scripts/sync-github-workflows.mjs` persistiert den neuen Pin. Drei vorhandene Regressionen prüfen die neue SHA; `test-security-pollen-maintenance-0985128.mjs` schützt alle zehn Spiegelpaare und den Legacy-Pin-Negativfall. Abfrage-/DWD-/RUC-Quelllogik, Trigger, Berechtigungen, Secrets, Bot-Reviewguard und Installer bleiben unverändert.

Quellkandidat: Kein Ersatz für Source-PR-Gate, 4 Core-/6 Heavy-Shards, Review/CI, kontrollierten SHA-Merge, Release-ZIP, `install-mid.yml`, Worker-/Pages-Gates oder Stable-Promotion. Keine bezahlten Dienste. Fehlende Daten, Modelllauf-/Gültigkeitszeiten, offizielle Warnungen und Sicherheitsguards bleiben unverändert.

# MID v0.9.85.476 · Umfeldtemperaturen und P1-Qualitäts-Piloten (Source-Kandidat)


Gebündelte Freigabekandidatur: #803, Quell-SHA `d313c8da02b823afd7e801ebdb11002ecf250c35`. Extremwetter-Ausblick: Kurz- und Mittelfrist können mit einer validierten lokalen Vorschau sofort geöffnet werden. Kürzere begrenzte zentrale Abruffristen und kontrollierter serieller Direkt-Fallback vermeiden doppelte Datenanforderungen; fehlende Modelllauf-Metadaten und unvollständige Gefahrenfelder bleiben ausdrücklich gekennzeichnet. Eigene MID-Diagnostik ist keine amtliche Warnung.
Die ursprünglichen fünf Dateien (3 Quellmodule, 2 vollständige Regressionstests) wurden blob-identisch in #804 übernommen; die beiden Drafts werden nicht unabhängig unter .476 veröffentlicht. Dieser SHA-bestehende Handoff ersetzt noch keine neuen Source- und Browser-Gates.

Verifizierte Ausgangsbasis: `main=mid-stable=b598bf457461e0dfa838180a6fd7dfddb22a1487`, v0.9.85.475. Der Integrationskandidat übernimmt #801 selektiv und begrenzt die Darstellung auf vier tatsächlich angefragte georeferenzierte Temperaturpunkte zusätzlich zum gewählten Ort. Open-Meteo Best Match liefert je Punkt echten Celsius-Hourly-Wert und UTC-Gültigkeitszeit; fehlende oder unplausible Werte werden verworfen. Keine fiktiven per-Punkt-Modellläufe und keine Kopplung an die Niederschlagsphasen-Verfügbarkeit. Tests: `scripts/test-current-surroundings-temperature-0985476.mjs`, vollständige Baseline- und Core-Shard-Zuordnung. UI-/Kontrastpiloten ersetzen keine reale iOS-/VoiceOver-Abnahme.

P1-Qualitäts-Piloten: actionlint 1.7.12, zizmor 1.32.0, Biome 2.6.7 als SHA256-geprüfte, ohne Token ausgeführte Quellenanalyse in der bestehenden Unit-Coverage-PR-Workflowstrecke; axe-core/Playwright 4.14.0 im optionalen Revisionsworkflow. Keine kostenpflichtigen Dienste, automatischen Fixes, neuen Release- oder Review-Berechtigungen. Ein neutraler oder fehlerhafter Pilot ersetzt nie den verbindlichen MID-Quell-/Review-/Installer-/Worker-/Pages-/Stable-Nachweis. Source-Kandidat, noch keine Releasebehauptung.

# MID v0.9.85.475 · CodeQL-Action-Sicherheitswartung und Workflow-Provenienz (Source-Draft)

Basis `34b4871b8512b9301d4a60906db2e2feaa4afcd5`, vorherige Stable v0.9.85.474. Offizielle GitHub-Tag-Provenienz: `github/codeql-action v4.39.3` → `33d7b85da1a04171e211befe2c739303b9a4c066`. Nur die beiden CodeQL-Actions und deren kanonischer Pin-Generator werden auf denselben SHA umgestellt. Source-Workflow und installierter GitHub-Workflow bytegleich, automatischer Sync darf den Pin nicht zurückdrehen. Neuer Pflichtregressionstest. Funktions-/Warn-/Wetterdatenlogik unverändert. Source-PR-/Bot-/ZIP-/Installer-/Worker-/Pages-/Stable-Gates bleiben vollständig bindend; diese Quelle dokumentiert einen Kandidaten, keinen bereits erfolgreichen Release.

# MID v0.9.85.474 · Geschützter Release-Wiederanlauf

Basis: a25e2c2c2ba6df0ca9ce285313a01df5048fb9c9. Der Merge-Guard prüft Paket-Herkunft, fehlgeschlagenen Installer und übersprungene Deployment-Jobs über GitHub und bindet den Nachweis an aktuellen Main-, Stable- und getesteten Basis-SHA. Review- und Release-Gates bleiben verpflichtend.

# MID v0.9.85.473 · Release-Kandidat zur Wiederaufnahme

Stable-Basis v0.9.85.471: `987841ec2e077daa5a7bd07e861e5d9a76dc3ed7`. Lokaler Kandidat auf dem Source-Merge von #797 (`4c5ad000d946a4d4924a451a2b7e51610fce26e0`). Der Systemstatus wird verzögert geladen und offline vorgehalten. Source-Gate und Installer verwenden dieselben Vite-Build-Eingaben. Der geschützte Wiederanlauf und die Release-Gates stehen aus.

# MID v0.9.85.472 · Wetter im Umfeld (QA-Kandidat)

Stable-Basis `987841ec2e077daa5a7bd07e861e5d9a76dc3ed7`. #795/#797: Lazy-Vorschau für Aktuell mit DWD-RV, OPERA-Ersatzquelle und separat datierter Satellitenbeobachtung. Der angezeigte Radarzeitpunkt wird an die Detailkarte übergeben. Die vollständige Fach-, Browser- und Live-Abnahme steht aus.

# MID v0.9.85.471 · Phasenflächen und RUC-Transportstabilität (Source-Draft)

Stable-Basis: `820ca417f0467a0bdede5d48da7a646d700efbd4` / v0.9.85.470. Übernahme aus Spezial-Draft #794 @ `051fdccbb08ccec39b78b1687a66dec3c5356681` exakt in den zwei unüberlappten Quellpfaden `src/RadarModelPrecipTypeOverlay.tsx` und `src/RadarPanel.tsx`; die Dateiblobs sind gegenüber dessen ursprünglicher .469-Basis unverändert auf .470 übertragbar. Keine anderen Karten- oder Workerfachänderungen. Nur bei echtem OPERA-Echo und passend zeitgestützter Modellphase werden Flächen eingefärbt; Unsicherheiten bleiben als solche erkennbar. Vorhersagephasen werden nicht aus Beobachtungen extrapoliert. DWD-WMS bleibt separat.

Die kostenlose RUC-Pages-Snapshot-Sicherung behandelt einen vom Gateway gelieferten HTTP 520 als begrenzt wiederholbaren Transportfehler. Das objektweise Manifest-, Bytes- und SHA-256-Gate bleibt unverändert und blockiert bei erschöpften Retries. Kein Missing→0, keine gelockerte EPS-Laufvollständigkeit. Regressionsprüfungen: `scripts/test-radar-phase-areas-0985471.mjs`, `scripts/test-ruc-restore-http520-0985471.mjs`, bestehende Phasen-/RUC-Verträge. Browser-/Live-Pixelprüfung, responsive 320/390/430/834 px, Light/Dark sowie vollständige Source-/Installer-Gates ausdrücklich vor Produktion nachzuweisen.

# MID v0.9.85.470 · DWD-RV-Zeitkatalog direkt abrufen

Basis .469: `14a98ce740d4463e9ae44d28006fc7deb535af00`. #782: Live-Proben Köln/Münster ohne Radarzeiten. Vollständiges DWD-Dienstverzeichnis ca. 1,9 MB, Primärabruf 16 s. Die produktspezifischen offiziellen WMS-1.1.1-Endpunkte lieferten 49.883 und 36.715 Bytes mit RV-Terminen. Der Worker akzeptiert einen Spiegel erst mit frischem Beobachtungstermin. Der Parser verarbeitet selbstschließende Dimension-Deklarationen vor den WMS-1.1.1-Extent-Blöcken. Lokales Replay mit amtlichem Original: 16 Beobachtungs- und 22 Nowcast-Termine. Gezielte Tests decken die WMS-Route, Quellenzeiten und sichere Fehlertexte ab.

# MID v0.9.85.469 · DWD-Radar-Nowcast in der Kartenzeitachse

Basis: `4fcca5dd8b458e3fc45577beeadc228adcc5bb83` (.468), zu #782. Am 13.11.2026 lieferten DWD und MID für 16:15 UTC byteidentische RV-GetMap-PNGs. Der bisherige Katalog verwarf Zukunftstermine, die geprüfte WMS-1.3.0-Antwort listete nur Beobachtungen, und der serielle Katalogabruf lief bei Köln in Timeouts. Der RV-Katalog verwendet beide offiziellen DWD-Workspace-Endpunkte parallel mit WMS 1.1.1. Nur bestätigte RV-Termine bis +2 h werden separat gemeldet und als RV-Kacheln angefordert. Lokal: Typprüfung, WMS-Katalog-/Karten-/OPERA-Regression und Versionsprüfung bestanden. Produktivabnahme nach Release.

# MID v0.9.85.468 · OPERA-Weiterleitungsmodus im Wetter-Worker

Basis: v0.9.85.467, `eaa1cc3870974a08122a9dcbb6b363ed5a17fbd1`. Zu #782: In Köln lieferte MID für drei aktuelle OPERA-Objekte HTTP 502 (Transport beider Spiegel). Dieselben ECMWF-Objekte waren mit gültiger HDF5-Signatur direkt abrufbar. Cloudflare Workers lehnen `redirect: 'error'` bereits vor dem Abruf ab. Der Worker verwendet `manual`, akzeptiert weiterhin ausschließlich HTTP 200 mit erwartetem Dateityp und folgt keinen Umleitungen. Die Produktionsabnahme über MID ist nach der Veröffentlichung erforderlich.

# MID v0.9.85.467 · OPERA-Abruf im Wetter-Worker

Stable-Basis `74579ca5de14aa903269060768ae4f7a3f9b1af5` (.466). Live-Probe #782: drei OPERA-Dateiabrufe via MID lieferten 502/Transport auf beiden Spiegeln, das identische jüngste ECMWF-Objekt war direkt als HDF5 abrufbar. Der Kandidat vermeidet die kompatibilitätsabhängige Fetch-Option.

# MID v0.9.85.466 · Kandidat für Beobachtungsquellen nach Kartenausschnitt

Stable-Basis: `ec0fd4c122eefb6e26ab882d7eccc5cfe353c64d` (.465). Übernahme aus #786 @ `8ebf094368c288f63a04b84d7f6c058b3d90e3e3` über #789. Frische und Provenienz der OPERA-Aufnahmen bleiben erforderlich. Weltweite Quellenabdeckung bleibt in #782 offen.

# MID v0.9.85.465 · Quellkandidat für Kartenregression #787

**Stable-Basis:** `main=mid-stable=f6277014ff239992c0581ab6bd6b0f39202d589d` / v0.9.85.464. [Installer #43395404395](https://github.com/MeteoMartini/MID/actions/runs/43395404395) erfolgreich. [Post-Release-Revision #43397283278](https://github.com/MeteoMartini/MID/actions/runs/43397283278) fehlgeschlagen. Der Kandidat trennt die Modelltermine für Wolken und Wetter sichtbar von Beobachtung und Nowcast. Der [Beobachtungsquellen-Draft #786](https://github.com/MeteoMartini/MID/pull/786) ist eine separate Änderung mit gemeinsamer Datei RadarPanel.tsx. Freigabe nach vollständigem Source- und Installer-Gate mit erfolgreicher Stable-Promotion.

# MID v0.9.85.464 · Checkoutunabhängiger Installer-Wiederanlauf (Source-Kandidat, 13.11.2026)

**Verifizierte Stable-Basis:** `main=mid-stable=8754f589c7c998a6da6f459f0a33235153704dd8` / v0.9.85.463, Installer [#43390443252](https://github.com/MeteoMartini/MID/actions/runs/43390443252) vollständig Success (Core/Heavy, Worker, Pages, Stable-Promotion). Die fünf aktiven Rulesets bleiben unverändert.

**Spezial-Handoff:** [PR #784](https://github.com/MeteoMartini/MID/pull/784) HEAD `e9d5934dc0bc860a6071672c8bd208cd84abe59e` liefert exakt vier Quell-/Teständerungen. Diese wurden ohne alten Versionsrückfall auf v0.9.85.463 adaptiert. Der Release-Bot startet im checkoutlosen Recovery das offizielle `install-mid.yml` mit explizitem `--repo "$GITHUB_REPOSITORY"`; SHA-/ZIP-/Review-/Bot-/No-Duplicate-Gates bleiben verbindlich.

**Abgrenzung:** Karten #782, ICON-D2-FullDomain #446, Review-Race #740, RUC-P1–P5 #541, Saisonkomposite #724 und reale iOS-/VoiceOver-Abnahme bleiben offen und werden durch diesen Wartungspatch nicht als erledigt ausgewiesen.

**Freigabe:** v0.9.85.464 ist erst nach voller Source-PR-Prüfung, kontrolliertem SHA-Bot-Merge, serverseitigem Release-ZIP, offiziellem Installer mit Worker-/Pages-Gates und erfolgreicher Stable-Promotion veröffentlicht.

## Historischer veröffentlichter Stand v0.9.85.463

# MID v0.9.85.463 · OPERA-HDF5-Resilienz und optionaler D2-Signer-Frischeschutz (Source-Kandidat, 13.11.2026)

**Maßgebliche Ausgangsbasis:** main=mid-stable=`1d492743f1d2c38028dae9a01be24e65643537e7`, veröffentlicht v0.9.85.462, Installer [#43381596669](https://github.com/MeteoMartini/MID/actions/runs/43381596669) completed/success mit Core/Heavy, Worker, Pages und Stable. Fünf aktive Rulesets. Kein Direktwrite auf main/stable.

**SHA-verifizierter Partner-Handoff:** OPERA Draft [#779](https://github.com/MeteoMartini/MID/pull/779), HEAD `e7b303c57ab31fa06c1a9ab78698e4354b6017f2`; zwei exakt überprüfte Funktionen im kanonischen `worker-src/20-composite-models.js`, identisch generierte Worker-Spiegel, bestehender OPERA-Negativtest. Kein alter .461-Worker oder veraltete Release-Version wird blind übernommen.

**Zusätzlicher RUC-P1-Korrekturpfad:** Die D2-SLSA-Signer-/73-Originalartefakt-Brücke ist bereits produktiv; RUC [#43378017097](https://github.com/MeteoMartini/MID/actions/runs/43378017097) scheiterte bei optionaler Kartenanreicherung an korrekt erkannter 12-h-Überschreitung. Ein authentisches *abgelaufenes* optionales Modell darf mit unverändertem `latest.json` und explizitem NoData für Native D2 ausgelassen werden, sodass der geprüfte 27-h-RUC-Kern weiter publizierbar ist. Nur automatisch ausgewählte, regulär geplante Originalsigner dürfen dies; ausdrücklich per Run-ID angeforderte Signer, Zukunftszeiten, Manifest-/SHA-/SLSA-/Geo-/Bitmap-/Budgetfehler bleiben fatal. `MAX_AGE=12 h` unverändert.

**Freigabe offen:** Keine Behauptung einer .463-Publikation ohne vollgrünen exakten Source-Gate-HEAD, notwendigen Review-/Securitystatus, SHA-gebundenen kontrollierten Bot-Merge, serverseitiges ZIP, Installer, betroffene Worker/Pages und Stable-Promotion. RUC-full-domain-Browser/Export-E2E, Review-Race-Policy, Multimodell-Saisonfelder, AI Router, iOS-Gerätetest bleiben offen.

## Historischer veröffentlichter Stand v0.9.85.462

# MID v0.9.85.462 · Source-Integrationskandidat vom 13.11.2026 (NO RELEASE)

**Veröffentlichte Basis:** main=mid-stable=`91d8eff4126a928d601dede75c121d8b284b790d`, v0.9.85.461, fünf aktive Rulesets. installer [#43328314344](https://github.com/MeteoMartini/MID/actions/runs/43328314344) `completed/success`; die alte .461-Kandidatenbeschreibung weiter unten ist historisch und belegt nicht den Stand dieses neuen Source-PR.

**P0-Korrektur:** Nutzer-Screenshot Rheidt: T −1 °C, Td +1 °C, RH 95 %. Ursache ist der zuvor unabhängige Stations-/Modell-/Feld-Fallback in `src/App.tsx` und `src/forecastLocalAnchor.ts`, besonders bei getrennt gewichtetem Stationsblend. `src/currentMoistureConsistency.ts` prüft alle drei Größen DWD-konform (Band Tech 4.0, 6.3, S. 43; Wasser-Sättigung auch bei Frost). Widersprüche erzeugen gekennzeichnete rechnerische Werte aus tatsächlich angezeigter T und RH, Zeit-/MissingData-Konflikte erzeugen `undefined`/„–“, nie 0. Rohdaten und amtliche Warnungen bleiben unverändert.

**Qualitätsgates:** neuer Pflichtregressionstest, neue Vitest-Fachmatrix, 1088 Scripts im vollständigen Baseline-Inventar, sämtliche Browser/Responsive-, physikalischen und bestehenden CI-/DWD-Gates unverändert. v0.9.85.462 erst nach exakt SHA-gebundenem Source-PR → geprüftem Bot-Merge → serverseitigem ZIP → Installer → Worker-/Pages-Proof → erfolgreicher Stable-Promotion publizieren.

**Parallelabgrenzung:** Die bereits ausgelieferten OPERA-/RUC-Änderungen #774/#776 dürfen nicht erneut integriert werden. D2 FullDomain #446 (73 Originalobjekte, SLSA, NoData-Livekarten), RUC Fast-Lane #541, Review #740, Karten-Multimodell und AI Router bleiben eigene Prüfpfade. Keine unbewiesene reale iOS-/VoiceOver-Abnahme.

## Historischer veröffentlichter Stand v0.9.85.461

# MID v0.9.85.461 · Versionierter Source-/Release-Train-Kandidat, 12.11.2026

**Maßgebliche Quellbasis:** main=mid-stable=`e84d2d2418cc9f1c190fd95539fb8335960c9d93`, veröffentlichte v0.9.85.460, fünf aktive Rulesets. Importierte SHA-verifizierte Spezial-PRs: #774 HEAD `d98e9b0516614bbe9f7e5c7fc714440bf5e60d9f` und #776 HEAD `b49d09a06677f1b42e1935f2a40e567aef7d2299`. Keine unverifizierten Chat-/ZIP-/Replit-Codequellen.

**Korrekturen:** OPERA-DBZH über offiziellen MeteoGate-/ECMWF-Speicher bei CloudFerro-Ausfall, EUMETNET CC BY 4.0, klare Radar-/Modell-/Satelliten-Provenienz; begrenzter Current-Run-SHA-Artefaktindex-Readback und erneute main-/mid-stable-Freigabe vor RUC-Pages-Publish. Weder DWD-Daten/NoData noch signierte D2-Originalfreigabe, Warnregeln, Hauptbranch-Rechte oder Release-Rulesets werden geändert.

**Nicht behauptet:** v0.9.85.461 ist bis zum belegten Source-PR-Gate → kontrollierter SHA-Bot-Merge → ZIP → Installer → Worker/Pages → Stable-Promotion nur ein Kandidat. #446 Original-Vollgebiet (72 Felder, 73 signierte Objekte) und #740 Reviewregeln bleiben gesonderte offen dokumentierte Punkte. #773 ist noch nicht integrationsbereit; EUMETSAT-Satelliten-502 und reale iOS-/VoiceOver-Gerätetests sind von diesem Patch nicht gelöst.

## Historische Version v0.9.85.460

# MID v0.9.85.460 · Release-Train-Integrationsnachweis vom 12.11.2026

**Quellbasis zur Erstellung:** main=mid-stable=30b0be2b95f7b59119fa524c339ab43443c62186 (veröffentlichte v0.9.85.459; Installer #43267552269 einschließlich Worker/Pages/Stable).
**Originalquellen:** PR #750 HEAD a6ee0904fc3869b88070231eace82e77279b1ee2, PR #771 HEAD 01253a0f1f8b49291cc56e30abef50278ae95667. Beide Drafts wurden selektiv über einen autorisierten chatgpt/v0.9.85.460-Integrationsbranch statt direkt gemergt. Ein P4-Overlap pro RUC-Workflow wurde bewusst mit dem bereits veröffentlichten geschützten DWD-Original-/SLSA-Publisher reconciliert; aktive und kanonische Workflow-Dateien stimmen überein.
**Freigabe:** Ein Source-PR ist ausschließlich nach combined Source-/DWD-/Heavy-/Browser-/Review-Gates und dem etablierten SHA-Bot-Merge → serverseitigem Release-ZIP → install-mid.yml → Worker-/Pages-Gates → Stable-Promotion veröffentlichbar. Weder dieser Eintrag noch ein isolierter grüner Draft oder erfolgreicher RUC-Job begründen eine Freigabe.
**Datenstatus:** #446 native ICON-D2-Vollgebietspublikation bleibt separat und unfreigegeben, solange der 72-Felder-Signer/73-Objekt-Bestand samt echtem öffentlichen Readback und Sölden/Köln-/NoData-Abnahme fehlt. Keine unlizenzierte RainViewer-Proxy-Nutzung, kein fingierter Wert 0, keine behauptete reale iOS-/VoiceOver-Abnahme.

## Historische v0.9.85.459-Dokumentation und QA-Provenienz
# MID v0.9.85.459 · veröffentlicht am 12.11.2026 (Originaldaten-Liveabnahme separat)

**Live-verifizierter Release-Stand:** `main=mid-stable=30b0be2b95f7b59119fa524c339ab43443c62186`, Version `0.9.85.459` in `package.json`, `MID_BASELINE.json` und `contracts/index.json`. [Source-PR #770](https://github.com/MeteoMartini/MID/pull/770) wurde nach Source-Core-/Heavy-/DWD-Prüfungen durch [SHA-gebundenen Release-Bot #43267446131](https://github.com/MeteoMartini/MID/actions/runs/43267446131) kontrolliert gemergt; der reguläre [Installer #43267552269](https://github.com/MeteoMartini/MID/actions/runs/43267552269) ist `completed/success`, einschließlich Release-ZIP, Core/Heavy, Worker, Pages, Finalisierung und Stable-Promotion. Das ist ein belegter App-/Quellrelease, **keine** pauschale D2-Produktionsdatenfreigabe.

**Noch offen:** Der echte RUC-Lauf [#43275325822](https://github.com/MeteoMartini/MID/actions/runs/43275325822) meldet `D2 PROTECTED SIGNER: no eligible original DWD artifact; no native publication` auf der neuen Stable-SHA. Im unabhängig gelesenen öffentlichen `/ruc/latest.json` vom 12.11.2026 (RUC-Lauf 17:00 UTC) fehlt `modelFieldsNative`. Die Originaldaten-SLSA-Freigabe, physische 73-Objekt-Publikation und Sölden/Köln/Rand-/NoData-Endclientabnahme zu #446 bleiben deshalb fail-closed. #750 bleibt separater RUC-Draft; kein iOS-/VoiceOver-Gerätenachweis und keine ungeprüfte RainViewer-Lizenzfreigabe.

## Historische Vorbereitungsnotizen zu .459 vor dem erfolgreich abgeschlossenen Release

# MID v0.9.85.459 · Integrationskandidat – noch nicht veröffentlicht

**Veröffentlichte Basis:** v0.9.85.458, main=mid-stable ef585fdbbfe475146d68868a6b671057f8b52e0d, Installer #43217173776 einschließlich Worker/Pages erfolgreich. Die Version 0.9.85.459 ist weiterhin ein unveröffentlichter Integrationskandidat.

Fünf SHA-verifizierte Draft-Quellen: #765 559d0507e6a63f7f8fa2d73e669b43e2ec5bf08e; #766 6382c1d9553269ec920d73221771ea0f5a1321ef; #767 4f33379666e1b1c0721d5e7e053bd92386020db8; #768 d0f20ba6a27a21089ca4261a8c89d62a1d9a4b94; #769 62eaf652bc571726a766d11da5ce3f2f98f86f7a. Die #766-Sicherheitskorrektur ist mit #767 in beiden RUC-Workflowspiegeln integriert. #750 (RUC-Recovery) bleibt separat; RainViewer ohne belegte Betreiberfreigabe bleibt gesperrt. INCA ist ausschließlich eine getrennte österreichische Punktprognose, keine Radar-Beobachtung, mit GeoSphere-CC-BY-4.0-Namensnennung. Vollgebiet nur nach echtem SHA-/SLSA-/73-Objekt-/542040-Zellen-/72-Felder-/Karten-Ende-zu-Ende-Readback.

**Gates offen:** aktualisierte kombinierte Draft-QA einschließlich INCA-Regression, unabhängige Reviews und #740-Disposition, Source-/DWD-/Heavy-/Browser-Tests, Bot-ZIP, Installer, Worker, Pages und Stable. Keine reale iOS- oder VoiceOver-Abnahme behauptet.

# MID v0.9.85.458 · CodeQL-Pflege und verifizierte Release-Provenienz

**Verifizierter veröffentlichter Ausgangsstand:** v0.9.85.457, `main=mid-stable=d8ffd44f0cc2f2c9ec1025d28d813fb2fa6d051a`. Agent-PR #762 wurde am 12.11.2026 kontrolliert gemergt; Source-Gate #43207200356, Release-Bot #43210338178 und Installer #43210420801 einschließlich Worker/Pages erfolgreich. Die vorherige .457-Kandidatenbeschreibung ist damit historisch, **kein aktueller Veröffentlichungsstatus**.

**Für v0.9.85.458 ausgewählt:** QA-PR #759 @ `42078f60dda467a88f52556477078c120e97e5b9`, acht unveränderte Quellblobs. CodeQL init/analyze v4.39.1 ist unveränderlich auf Hersteller-SHA `9b3254085494b55a0f7c4c2b3d2d52cc712ce370` gepinnt (GitHub-Tag nachgeprüft). Isolationslauf inklusive CodeQL-Analyse #43091134402 bestanden. Die Veröffentlichung von .458 gilt **erst** nach den regulären Source-PR-, Bot-ZIP-, Installer-, Worker-/Pages- und Stable-Gates als belegt; dieser Dokumententext allein erteilt keine Freigabe.

**Nicht integriert:** #760 (Offline actionlint/zizmor/fast-check) bleibt wegen im optionalen Scanner gemeldeter Befunde separat in QA. #750 (RUC) erfordert eigene Originaldaten-/Rollback-Qualifikation. QA-Drafts #755/#757/#761/#763 wurden bereits mit Korrekturen über #762 übernommen; niemals erneut unabhängig veröffentlichen.

## Historischer Entstehungsstand der v0.9.85.457, vor ihrer inzwischen erfolgten Promotion

**Kanonische Basis:** Veröffentlichtes main=mid-stable v0.9.85.456 `78409f80bfea5112700ff4a119b7c8bd46090c22`. Nachweis des vorausgegangenen Installers: GitHub Actions #43164968254 completed/success. Hier wird keine bereits erfolgte Veröffentlichung .457 behauptet.

**Selektiv integrierte Quellen und Provenienz:** #761 HEAD `3652fa42b4da27a01cdf414d457c8a896e72b56a` (4 neue, ausschließlich beratende Review-/Backlog-Dateien), #755 HEAD `6e8258de19ab06f1fab1b33024bbc3703b7e2ae4` (9 Dateien zur Kartenmodellwahl), #757 HEAD `3d5a2a4e334afc1eb3c2d34dc4c49d6f50c34ab6` (5 Dateien zur gemeinsamen Kartenwertanzeige). Keine Dateipfadüberschneidungen zwischen diesen drei Kandidaten; die ausgewählten bestehenden Dateipfade waren im GitHub-Stable-Delta .455→.456 unverändert und wurden erst durch den hier dokumentierten .457-Integrationscommit angepasst. Keine Rücknahme oder forcierte Synchronisation dieser separaten Drafts.

**Meteorologische Semantik:** Die Karte zeigt weiterhin separat geprüfte Originalmodellfelder; je aktiver Layer ein Eintrag, zeitlich und räumlich nicht erfundene Angaben, 0 ≠ NoData, keine nachträgliche Akkumulation, keine automatische Niederschlagsphasen-/Schneefall-/Warnklassifikation. Rastergrößen sind nur bei geprüfter Produktquelle ausgewiesen.

**Governance:** Die neue Review-Konvergenz ist ein rein beratendes Hilfswerkzeug. P0/P1 und fachkritische P2, native GitHub-Konversationen und echte CHANGES_REQUESTED können nicht umgangen werden; maximal zwei automatische Nachbesserungsrunden eröffnen keine neue Veröffentlichungsberechtigung. Source-/Bot-Merge-/ZIP-/Installer-/Worker-/Pages-/Stablepfad bleibt unverändert.

**Nutzerpriorität #763:** Der eigenständige read-only QA-Draft `codex/v0.9.85.456-draft-preflight` @ `0a236d57d60de5132802a5361fd2ae59ad35310c` wurde nach SHA-/Dateipfad-/Ruleset-Prüfung mit fünf nicht überschneidenden Dateien zur .457-Integrations-QA hinzugefügt. Ursprünglicher Pilot [#43192194022] bestand im Einzelbranch; die neue kombinierte Draft-Vorprüfung muss separat mit exakt dessen neuem Commit erfolgreich sein. Keine neuen verpflichtenden Required-Checks, Secrets, Berechtigungen, kostenpflichtigen Dienste oder automatischen Releases. P0/P1 bleiben verbindlich, und `mid-stable` wird erst nach tatsächlicher Installer-/Pages-Promotion neuer Source of Truth.

**Karten-QA-Fortsetzung:** Classic-320px-Statusüberlagerung und native Keyboard-Erreichbarkeit wurden als reale UI-Fehler erkannt. Die user-autorisierte Integrationsreparatur misst den dynamischen Forecast-Status, sichert den Mittelpunkt-Hit-Test und verwendet bei laufender Animation fokussierbares `aria-disabled` mit inaktivem Click-Handler. Sämtliche Viewports/Dark-/Light-/NoData-/DWD-Originalwerte müssen neu qualifiziert werden.

**Gates:** Erfolgreich waren ausschließlich die jeweils isolierten PR-Unit-/Coverage-Läufe #43169666982, #43064440788 und #43080896179 auf ihren jeweiligen Original-HEADs. Zusammengeführte QA, GitHub Source-PR-Gate, Browser-/Responsivitätsprüfung, Installer/Pages/Worker/Stable sowie reale iOS- und VoiceOver-Abnahme sind noch nicht nachgewiesen. Bei einem Gate-Fehler fail-closed stoppen.

**Abgrenzung paralleler Arbeiten:** Keine Übernahme von RUC #750, externem AI Router #728, ICON-EU-Originaldaten #748, Vendor-Actions-Upgrades #759/#760 oder historisch teils schon integrierten Release-Guards. Fachliche Spezialchats bleiben zuständig; nie ohne SHA-/Pfad-/Regressionstest erneut übernehmen.

# MID v0.9.85.456 · Allgemeine Integritätskorrekturen im Release-Train-Kandidaten

**Provenienz:** Quellenbasis ist v0.9.85.455 `main=mid-stable=7272a54ef9a9bd02fa1b6523f0cbf352b9412963`; der autorisierte, noch nicht veröffentlichte allgemeine Integrations-PR #754 ist daraus abgeleitet. Das Dokument belegt keine bereits erfolgte Stable-Promotion.

**DWD Pollenflug:** Bei positiven bekannten Pollenarten plus fehlenden DWD-Typen/Terminen bleibt der 3-Tage-Hinweis unvollständig. Echte 0 bleibt 0, NoData bleibt NoData; amtliche Warnungen und Originalmodellwerte unverändert.

**Release/Privacy:** Das read-only Preflight zeigt blockierte Fehlergründe und bleibt fail-closed. Ein neuer Required-Statuscheck für Cubic wurde nicht eingeführt. Der paginierte GraphQL-Premerge-Guard ist in #754 implementiert, wird im Release-Bot aber erst nach Stable-Promotion aktiviert. Die bestehende ownerseitig aktivierte klassische Konversationsregel und der langjährig aktive GitHub Production Branch Guard schützen den ersten Merge unabhängig vom späteren Guard-Code; deren exakte Bot-/ZIP-Wirkung bleibt positiv/negativ zu verifizieren. Der Web/PWA-PostHog-Opt-in sendet bei Zustimmung eine ephemere Sitzungs-ID, keine persistente Benutzerkennung. Historische 16 Cubic-Reviewthreads von #752, P0-Sicherheitsqualifikation #740/#749 und RUC-/Karten-Originaldaten sind nicht hiermit freigegeben.

**Gates:** Vorherige grüne Draft-Unit-QA ersetzt die obligatorische aktuelle Source-/Core-/Heavy-/Browser-/Server-ZIP-/Installer-/Worker-/Pages-/Stable-Verifikation nicht. Reale iOS-/VoiceOver-Abnahme ist gesondert erforderlich. Version W+1, X/Y/Z unverändert.

**Ergänzung der Integrationsprüfung am 11.11.2026:** Der QA-Draft #754 enthält auf dem geprüften Zwischenstand `c819433afb2569789259c07379d3660ee75f5497` neben der DWD-Pollen-NoData-Korrektur auch die unabhängig vom RUC-Mengenwert nutzbare, als eigene MID-Prognose ausgewiesene Gewitterdiagnose, die eng begrenzte Self-Heal-Fehlerklassifikation (#753), den read-only Release-Freeze/Cubic-Disposition-Check (#756) und den aus Stable zu ladenden paginierten Premerge-Reviewscanner (#758). GitHub `main` meldet nach Owner-Branchschutz-Aktivierung `protection.enabled=true`; dieser Status ist kein alleiniger Nachweis der exakten Classic-Checkboxen oder eines realen Bot-Merge-/ZIP-Push-Piloten. Source-Gate und Installer bleiben Draft-bedingt nicht ausgeführt; die verifizierte kombinierte Vitest-Unit-CI #43056493761 ist `completed/success`, aber keine Releasefreigabe. Kein neuer Cubic-Required-Check, keine eigenständige neue Karten-/Router-Funktion, keine Änderung amtlicher DWD-Warnungen.

# MID v0.9.85.455 · allgemeine Datenintegrität und bewährter Releasepfad

**Quellbasis (SHA-verifiziert):** Veröffentlichtes v0.9.85.454 `main=mid-stable=ee7a55b5ece4d3d3687202a95caeb6c5ff615055`, Installer #42826334863 erfolgreich. Die Integration begann mit 25 selektierten Quelldateipfaden aus #742 @ `da7c4509a6c6c6e604bb528051dbdb937ff1d8da` und acht Review-/CI-Pfaden aus #743 @ `f782f4585ec631836e57728ee4ea0fc49fa3ea9b`. Nachfolgende Sicherheits-, Meteorologie-, CSS- und QA-Korrekturen ändern diese Blobs bewusst; sie sind **nicht** pauschal identisch mit den ursprünglichen Spezial-Drafts. Ein vollständiger Git-Tree-/PR-Dateivergleich auf Integrations-HEAD `fa63a3cd5d97fa28807dd298b1b5ab9f962fb79c` (truncated=false) weist **12/25** noch byteidentische #742-Pfade und **0/8** #743-Pfade aus; die jeweils 13 und acht abweichenden Pfade bedürfen unabhängiger Diff-/Test-/Review-Zuordnung. Kein ungeprüftes Reimportieren aus älteren Drafts. Unveröffentlichte RUC-Fast-Lane-, AI-Router- und Cloud-Kostenprojekte bleiben außerhalb des Scopes; die ausschließlich QA-qualifizierten Kartenfixes aus #741 wurden nun gebündelt.


**Gebündelte DWD-Kartenkorrekturen:** Gleicher ICON-D2-Lauf, UTC-Gültigkeitszeitpunkt, Raster und originale SHA-/NoData-Provenienz für 1-h-Gesamtniederschlag plus 2-m-Isothermen beziehungsweise 10-m-Böen. Native-v2-`intervalHours=0` bei Momentan-/Begleitfeldern wird nicht fälschlich als 1-h-Akkumulation behandelt. 1-h-`TOT_PREC`-Differenzen nur mit aufeinanderfolgenden akkumulierten Originalfeldern; Null ≠ fehlend, gemeinsame valide Zellen, keine Phase/Blitz/amtliche Warnung erfunden. Ursprüngliche Karten-Quellbasis #741 @ `aee8204e5703a71a7fc77c2f8e4314a0ed8388e7`; im verifizierten Integrationsbaum sind **9/10** Blobpfade weiterhin byteidentisch, während `tests/unit/unified-seasonal-catalog.test.ts` um eine weitere negative QA-/Branch-Bedingung erweitert wurde; [isolierte 4-Geräte-QA #42829498836](https://github.com/MeteoMartini/MID/actions/runs/42829498836) PASS. **Vollständige 24-Fälle-Matrix, echte DWD-Originaldaten, Safari/iOS und sämtlicher Source-/Installer-Releasepfad bleiben gesonderte Freigabebedingungen.**

**Fach-/UI-Integrität:** 3h-Intervalle am tatsächlichen Ortskalender inkl. DST, fehlende Sonnenscheindauer/UTCI-Provenienz, Skybar-Epoch-/NoData-Gates, ortsgebundene Meteogramm-Modellpersistenz und die sieben DWD-Pollen-Stufen (einschließlich -1 als Missing). Die rein MID-eigene Thermikdiagnostik behandelt unbekannte Bewölkung, Feuchte und Wind nun als NoData statt als 0; Schwüle wird ohne vollständige Eingaben als nicht verfügbar gekennzeichnet, während unabhängig belegte UTCI-Provenienz erhalten bleibt. Reale meteorologische Nullwerte werden nicht unterdrückt. DWD-Warnungen, Modellparameter, Einheiten und Originalwerte werden nicht neu interpretiert. Fehlende Daten dürfen weder als Null noch als scheinbar sichere Aussage erscheinen.

**RUC-Niederschlagsintegrität (neuer QA-Kandidat, keine Fast-/Produktionsfreigabe):** Der ursprüngliche Worker und seine beiden Byte-Spiegel unterscheiden native fehlende/negative 5-/15-Minuten-Niederschlags- und Phasenwerte von realer 0. Ohne vollständige native drei 5-Minuten-Termine wird kein 5-Minuten-Peak behauptet; der Modellinitialisierungstermin ist kein abgeschlossenes Akkumulationsintervall. Die kanonische Kurzfristfusion überspringt fehlende RUC-Mengen vollständig und überschreibt damit keine valide Leitprognose trocken; eine optionale RUC-Phasenaufteilung setzt gleichzeitig verfügbare Regen- und Schneewasseräquivalente voraus. Radarvorrang, amtliche Warnprovenienz und UTCI bleiben unverändert. Echte Originaldaten-/CI-/Release-Gates bleiben erforderlich.

**Performance/Privacy:** Das optionale Pollen-Stylesheet wird bedarfsgeladen und im Offline-Shell vorgehalten. Frühere getrennte QA-Produktionmessung #42819990890: JS 1.491.413/1.500.000 B und initiales CSS 1.755.595/1.760.000 B, kein Beleg für diesen neuen Build. PostHog bleibt Web/PWA-opt-in ohne Standort-, URL- oder Formulardaten und ohne persistente Nutzerkennung; für optionale Events wird eine zufällige, pro Einwilligungssitzung neu erzeugte `distinct_id` übertragen; bei fehlerhafter Einwilligung oder fehlender sicherer ID ist Capture untersagt, keine echte Livezustellung behauptet.

**Sicherheitsabgrenzung #740 (11.11.2026):** Die in PR #745 vorgeschlagene zusätzliche Review-GraphQL-Gateintegration und deren neue Workflow-Prüfdateien sind im Releasekandidaten #752 ausdrücklich **nicht enthalten**: ihre nicht-atomare Merge-Zeit-Sicherung ist nicht als Verbesserung freigegeben. Stattdessen bleiben `ci/github/workflows/agent-source-release.yml` und `.github/workflows/agent-source-release.yml` SHA-identisch mit dem veröffentlichten, bewährten Stable-Bot-Workflow (Blob `8ce47e9135d98d809a4ba9f091028edfb756aabd`). Bestehende GitHub-Rulesets, Reviewpflichten, Source-PR-Gate, kontrollierter SHA-Bot-Merge, Server-ZIP, Installer sowie Worker-/Pages-/Stable-Gates bleiben unangetastet. #740/#745/#749 werden als gesonderte, offene Sicherheitsqualifikation mit Original-Threads erhalten, nicht als behoben oder als neue verpflichtende Repository-Regel ausgegeben. Die zusätzlichen Versionsvorschläge und Workflow-Hygienetests sind rein lesend; sie autorisieren keinen Merge.

**Veröffentlichungsbedingung:** Exakter v0.9.85.455 Source-PR-HEAD, vollständige Core-/Heavy-/Browser-/Originalmeteorologie-/Security-/Version-/Budget-Regressionsgates, regulärer SHA-Bot-Merge, serverseitiges ZIP, unabhängiger Installer, Worker-/Pages-Gates und Stable-Promotion müssen nachgewiesen erfolgreich sein. Reale iPhone-/iPad-/VoiceOver-Abnahmen und produktive PostHog-Eventzustellung bleiben gesondert zu belegen; Browserchecks ersetzen sie nicht. Kein Bypass, kein kostenträchtiger Dienst.

# MID v0.9.85.454 · RUC Pages-Provenienzdiagnose (SHA-gebundener Source-Kandidat)

**Quellbasis:** `main=mid-stable=ba4901932c33e584167c31c310fb11601e77b6df` (veröffentlicht `v0.9.85.453` zum Integrationszeitpunkt). Diese Änderung übernimmt die vier exakt verifizierten QA-Originaldateien aus [PR #732](https://github.com/MeteoMartini/MID/pull/732) HEAD `e2fe7d832b1514d29f29b110df6d01f40eb24e38`. Weitere RUC-PRs #727/#738, Karten, AI-Router und sonstige Parallelbereiche bleiben unangetastet.

**Fachumfang:** ausschließlich streng sanitisiertes, read-only Pages-/Worker-Probejournal um den *tatsächlich beobachteten* kanonischen UTC-Modelllauf und das bekannte Speicherprofil. Keine Änderung an meteorologischer Originalquelle, 27h/EPS20, 5/15min-Fast-Lane, Veröffentlichungszeitleiste, Rückfall, amtlichen Warnungen, App/Widget/Export oder Cloud-Konto. Sicherheitsinvarianten und bestehende Tests unverändert.

**Nachweise:** [13/13 explizite negative Diagnose-Tests](https://github.com/MeteoMartini/MID/actions/runs/42808191010) PASS und [vollständige MID-Revision](https://github.com/MeteoMartini/MID/actions/runs/42808190991) nach einem unveränderten Runner-Setup-Retry `completed/success` auf exakt `e2fe7d832b1514d29f29b110df6d01f40eb24e38`. Diese historischen Tests sind keine Source-Gate-/Installer-Freigabe für die neue Versions-HEAD.

**Veröffentlichung:** SHA-exakt synchronisierte Versionsspiegel von `0.9.85.453` auf `0.9.85.454` bereits im Source-Commit, plus `docs/releases/MID_RELEASE_NOTES_0.9.85.454.json`; `npm run sync-version` muss auf unverändertem Checkout idempotent sein. *Kein* Direktmerge oder vorweggenommener Produktivstatus: nur Quell-PR-Gate → SHA-Bot-Merge → serverseitiges ZIP → `install-mid.yml` → betroffene Worker-/Pages-Gates → erfolgreiche `mid-stable`-Promotion.

# MID v0.9.85.453 · unabhängige DWD-Saisonkarten nach WXCharts-Parametervergleich [Integrationskandidat]

**Basis:** `main=mid-stable=d8852f672a40d26348d214dc85e9a3a1b9d79c1f` / v0.9.85.451 zum Integrationszeitpunkt. **Umfang:** Winter & Berge (1-h-Gesamtniederschlag + 2-m-Isothermen) und Sommer (1-h-Gesamtniederschlag + Böen-Isolinien), jeweils zwei Originalfelder aus demselben ICON-D2-Modelllauf und gültigen Termin mit identischem Raster und NoData-Schnittmenge. Vorhandene MID-Kartennavigation, Zeitachse und Quellen bleiben erhalten. Vollständiger kombinierter PNG-/SVG-Export und beide Ortswerte. Feldmatrix/Lizenzen/ausdrücklich nicht freigegebene Schneehöhen-, CAPE-, Bulk-Shear- und Blitzprodukte: `docs/implementation/MID_WXCHARTS_SEASONAL_MAP_MATRIX_2026_11_10.md`.

**Source-Draft, keine Produktivfreigabe durch diese Dokumentation.** Ausschließlich erfolgreicher etablierter Pfad: Source-PR-Gate → kontrollierter SHA-Bot-Merge → serverseitiges ZIP → `install-mid.yml` → betroffene Worker-/Pages-Gates → Stable-Promotion. Keine WXCharts-Inhalte, GPL-Reader oder amtlichen Warnungen; NoData nie als Null.

# MID v0.9.85.451 · vorläufige Korrektur des Installer-JS-Rohbudgets [nicht veröffentlicht]

Der vollständig grüne Source-Gate-Lauf der .450 (42568701822) rechtfertigte den regulären Bot-Merge PR #722. Der Installer 42570011322 zeigte danach einen neuen echten JS-Größenbudgetfehler (1.500.098 B > 1.500.000 B), während CSS bei 1.759.965 B knapp innerhalb 1.760.000 B blieb. Main ist noch unveröffentlicht .450; `mid-stable` verbleibt bis zur gesicherten Promotion auf .449. Diese .451-Reparatur erhält die .450-Fachfunktionen und optimiert ausschließlich identische JSX-Literale ohne neue Meteorologielogik. Ein neuer Originalbuild, alle Core-/Heavy-Gates und Installer-/Stable-Promotion sind vor einer Freigabe obligatorisch. Keine unmittelbare App-/Serverfreigabe durch diesen Dokumentstand.

# MID v0.9.85.450 · geprüfter Integrationskandidat für Wochenentwicklung und Bergwetter-Zeitsemantik

**Quelle:** Die 0.9.85.450-Integration wird aus der am 09.11.2026 frisch überprüften veröffentlichten Stable 0.9.85.449 (`main=mid-stable=a7c4f432b3b21c24a876527a585fe423a55dcdbe`) vorbereitet. Die Original-Drafts #718 (Subseasonal-Modellpräferenz) und #719 (Bergwetter-Originaloffset) werden SHA-/Blob-genau, mit unveränderten Pflichtregressionen, gezielt vereint. **Diese Versionsbeschreibung ist keine Freigabe.** Erst der erfolgreiche vollständige etablierte Source-/Bot-/ZIP-/Installer-/Worker-/Pages-/Stable-Gate-Pfad darf v0.9.85.450 als veröffentlicht markieren. Die tatsächlich promotete Stable-SHA bleibt allein maßgeblich.

Keine amtlichen Warnfarben/-stufen, DWD-/RUC-Originalwerte, Quellenfelder, Modelllaufzeiten, Pseudoperzentile, Klimareferenzen oder geographische Regionen aus diesem Sammelkandidaten verändert. Missing, echte 0, Anbieter-Fixoffset und IANA-Ortskalender bleiben ausdrücklich getrennt. Konkrete Änderungs-/Test-/Blockernachweise siehe `MID_BUILD_CHANGELOG.md` und die Ausgangs-PRs #718/#719. 

## Archivierte ältere Versionsabschnitte (historische Entwicklungsstände, keine aktuelle Release-Statusanzeige)

# MID v0.9.85.449 · Bergwetter-Ensemble-UTC und unsicherheitsgerechte Darstellung

**Status des Quelltextes ist kein Release-Gate:** Dieser versionierte Abschnitt dokumentiert die anstehende v0.9.85.449 Source-Integration. Zuvor erfolgreich freigegebene Basis v0.9.85.448: `main=mid-stable=fd1fb594bc2b82913156ef0f8e82e22089379164`, Installer #42498549995 `completed/success`. Der neue Release gilt ausschließlich nach Source-Gate, geschützt SHA-gebundenem Bot-Merge, servergeneriertem ZIP, vollständigem Installer, Worker-/Pages-Gates und erfolgreicher Stable-Promotion als veröffentlicht. Maßgeblich ist anschließend der tatsächlich verifizierte `mid-stable`-SHA, nicht die historische Statusformulierung.

**Fachbereich:** Alpine Open-Meteo-Ensemble-UTC-Zeitachsen, gültige Stunden-/Tageshorizonte, NoData-Fallback der Mittelmodell-Abfragen und wissenschaftlich ehrliche Näherungsbänder; keine Anpassung amtlicher Warnungen, DWD/RUC-Originaldaten oder Karten-/Worker-Logik. Originalprovenienz aus PR #703 und externe Stichproben im Dokument `docs/implementation/MID_C449_MOUNTAIN_UTC_NO_DATA_QA_DRAFT.md`.

## Archivierte ältere Versionsabschnitte (historische Entwicklungsstände, keine aktuelle Release-Statusanzeige)

# MID v0.9.85.448 · RUC-P4-Pre-Download-Vertragsprüfung

**Source-Kandidat, nicht alleinige Freigabe:** Ausgangspunkt `main=mid-stable=568e45be3f4efcffaf52a87ec82784a7ea4db2f4` (v0.9.85.447); endgültige .448-Veröffentlichung ausschließlich über Source-PR-Gate → SHA-Bot-Merge → serverseitiges ZIP → Installer → betroffene Worker-/Pages-Gates → Stable-Promotion.

Der SHA256-Fingerabdruck wird nach vollständiger Versiegelung ausschließlich im authentifizierten Prepare-Job aus demselben Source-Contract erneut geprüft und als geschützter GitHub-Joboutput weitergereicht. Der aktuelle Stable-Vertrag wird im vorhandenen `mid-pages`-Lock **vor** dem großen RUC-Artefaktdownload verglichen. Nur eine belegte Differenz erlaubt den schadlosen Abbruch `superseded-contract`, ohne den bestehenden Last-Good-Pointer zu ändern. Fehlende/gefälschte Provenienz darf keinen positiven Befund erzeugen; explizite Legacy-Wiederverwendung geht unverändert durch die vollständige späte `admit()`-Prüfung.

**Ein gleicher Hash ist kein meteorologisches Freigabesignal.** Artifact-ID/Digest, 27h/20 EPS, UTC-/Run-/ValidTime-/Akkumulationsfelder, Bitmap/NoData ≠ 0, alle Originalbytes, Full-Codec/JS, 900-MB-Budget, aktueller Stable-Guard, Rollback, Pages- und Worker-Health bleiben zwingend. Keine amtlichen Warnungen, Modelle oder Endclient-Einheiten geändert.

**Separat offene #541-Nachweise:** P1 Original-DWD-Erstverfügbarkeit mit zensierungsrichtiger mehrtägiger P50/P90/P95-Serie; P2 produktiver atomarer 0–6h-Fast-Pointer; P3 identisches reales Native-Input-A/B; P4 globales CAS/Fencing mit Negativ-Races; P5 reale Pages→Worker→App/Widget/Export-/Geräteabnahme. 168 Stunden sind keine pauschale Versionswartezeit und ein ungemessener 60-min-P95 darf nicht als PASS gelten.

## Bisheriger historischer Source-Stand

# MID v0.9.85.447 · Source-Release-Governance und Agenten-Routing

**Statusprüfung ist live:** Diese versionierte Source-Aufzeichnung ist selbst weder CI-Gate noch Beleg einer erfolgreichen Veröffentlichung. Der dokumentierte, zuletzt erfolgreich promotete Vorgänger war v0.9.85.446, `main=mid-stable=5e25ab60b365950a54a7d113483e8bf519911113`, Installer #42468176962 `completed/success`. Der zusätzliche v0.9.85.447-Kandidat aus den Original-Drafts #702 und #687 wird ausschließlich durch vollständige Source-/Bot-/Installer-/Worker-/Pages-/Stable-Gates freigegeben; nach erfolgreicher Promotion ist der GitHub-`mid-stable`-SHA maßgeblich, nicht dieses Textdokument.

**Geltende Governance:** Dokumentierter Draft→Ready→Source-Gate-Einstieg und SHA-Bot-Releasepfad; eindeutiges bedarfsgebundenes Routing zwischen GitHub/ChatGPT/Copilot/Kilo/Replit. WMO/DWD-Standards, amtliche Warnungen, meteorologische Daten, bestehende Regeln, Secrets und Qualitätsgates bleiben unverändert. Historische Pilotevidenz ist keine aktuelle Berechtigungsfreigabe. Quellen, Dateien und offene Prüfungen: `docs/implementation/MID_C447_GOVERNANCE_BUNDLE_2026_11_08.md`.

## Archivierte ältere Versionsabschnitte (historische Arbeitsstände, keine aktuelle Release-Statusanzeige)

# MID v0.9.85.446 · RUC-/Karten-Sammelkandidat (vor Source-/Installer-Abnahme)

**Stand: QA-Integrations-DRAFT, NICHT veröffentlicht.** Freigegebene Basis ist weiterhin v0.9.85.445 SHA b6526e7c5c24035bd1a75b87b77e7bb8e821c334. Der neue kurzfristige autorisierte Integrationsbranch vereinigt fünf auf derselben Basis geprüfte, dateipfad-disjunkte Kandidaten (#700, #684, #695, #698, #685); komplette Ursprungs-SHAs und Blockermatrix in docs/implementation/MID_446_BUNDLED_INTEGRATION_REVIEW.md. Der Versionsspiegel v0.9.85.446 beschreibt nur die angehende App-Kandidatenversion; er ist ohne Source-PR-, Installer-, Worker-/Pages- und Stable-Promotion keine Live-Freigabe.

Erweiterungen: echter RUC-EPS20-Index-Negativguard mit begrenzten DWD-GETs, Signal-/Pages-Freshness-Schutz, native Originaldaten-QA, Healthgate-Härtung und zell-/zeitgenaue synoptische Niederschlagsphase mit Nachweis von Modell-/Datenlücken. 168h-/P95-RUC-Betriebsziel, P4-atomarer Writer, P5-Endclient sowie echte Phasen-Live-Readbacks und unabhängige Code-Reviews weiter separat verbindlich. Alle 1083+ Pflichtregressionen, 4 Core-, 6 Heavy-, Responsive-/Browser-/iOS-Shell-, Worker-/Pages- und offiziellen Source-/Installer-Gates nach Zusammensetzung erneut ausführen. Keine Aussage über physisches iOS oder amtliche Warnautorisierung.

# MID v0.9.85.445 · RAF-sichere Kartenwechsel und .444-Recovery

Freigegebene Basis .443 fda79a1683ec78cdf602416b2a5486a9f9512a9a; vollständig Source-geprüftes .444 über PR679 und Bot2845fb6ec6eba39d88bef5110e0e4aab9bbfab11, serverseitiger ZIP-Stand5164a325cc88507afa1b5b1a569b12bbd9b21e3e. Installer42313498206 meldet im unveränderten Karten-Speicherzyklus einen Timeout bei zwei statt einer Rasterebene. Deterministisch reproduziert: Timer vor ausstehendem RAF lässt überlappende Fades ihre Frame-Liste überschreiben. Neue Installation wartet auf tatsächliches Fade-Ende, keine reine Uhrzeitannahme. Bestehende Regression um den echten Timer/RAF-Grenzfall erweitert; strenge Browsermatrix,20 Speicherzyklen und30s-Bedingung unverändert. Alle .444-Handoff-Änderungen und vollständige Source-/Installer-Gates bleiben erhalten; keine direkte Stable-Promotion. Technischer Nachweis docs/implementation/MID_C445_IMAGE_FADE_RECOVERY.md.

# MID v0.9.85.444 · begrenzter Copilot-Handoff

Basis main=mid-stable .443 fda79a1683ec78cdf602416b2a5486a9f9512a9a. PR679 transportiert ausschließlich den SHA-fixierten AP1b-Kandidaten über Gitobjekte und Issue; lesender automatischer Empfang mit Stable-Checkout, vollständiger Tree-/Blob-/Absenderprüfung, keine Ausführung fremden Codes. Kein neuer Token, keine Rechteausweitung oder Releaseumgehung. Kandidat/Original-Patch und drei DWD-Läufe weiterhin nicht eingegangen bzw. NOT VERIFIED. Technischer Nachweis docs/implementation/MID_COPILOT_HANDOFF_2026_11_07.md. Veröffentlichung ausschließlich nach vollständigem Source-/Bot-/Installer-/Worker-/Pages-/Stable-Pfad.

# MID v0.9.85.443 · Copilot-Anweisungen

Selektive Integration der elf Dokumentationsdateien aus PR673 @99b4882edfb89fe7e23d2f999bc8f71b7e1a178f auf bestätigter .442 da169558948f8fe9d5073a1a60efd5eafbf01eea. Keine zusätzlichen Rechte oder Workflows. Vollständige reguläre Source-/Installer-Gates bleiben zwingend. Copilot-Laufzeitpilot nicht verifiziert.

# MID v0.9.85.442 · Temperaturreferenz und Diagnoseauswahl

Basis .441 a35a19a89fb6f4418b001263895f8b1d699f482b. Zusätzliche absolute 0-°C-Referenzen in Kurzfristprofil, gemeinsamem Temperaturfaden, Meteogramm und Klima; keine Änderung an Anomalieachsen oder Daten. PostHog-Einwilligung unabhängig von Sendebereitschaft speicherbar; Versand bleibt unverändert fail-closed. Vollständige Source-/Installer-/Worker-/Pages-/Stable-Gates erforderlich.

# MID v0.9.85.441 · Wolken- und Modellwetterübergänge

Basis `main=mid-stable` v0.9.85.440 SHA `8292806f7c53ccc6117d72a9592c8033189dfd4f`; Revisionsrun42230802636 erfolgreich. Der wolken-/WW-spezifische ImageQuadRenderer stellt bisher nach HTML-onload sofort ein neues Raster bereit und startet den 350-ms-Fade, obwohl MapLibre-Source und GPU-Render noch nicht fertig sein können. Der neue Stage/Source-Readiness-Guard behält den vorherigen vollständigen Frame bis zum tatsächlich gerenderten Nachfolger, kein deckender Platzhalter beim Erstanzeigen, keine stale Folgeframes, Fehler behalten gültigen Stand, Reduced-Motion-Wechsel bleibt schnell. Dynamische Pflichtregression zum tatsächlichen Quell-/Render-Lebenszyklus erweitert; NoData, Feldprovenienz, Warnungen, Modell-/Run-/Zeitsemantik und RUC unverändert. Technischer Nachweis `docs/implementation/MID_C441_CLOUD_GPU_READY_CROSSFADE.md`; vollständige Source-/Installer-/Worker-/Pages-/Stable-Gates und Browserabnahme verpflichtend, kein Vorab-Grün.

# MID v0.9.85.440 · Automatische MID-Revision nach Ubuntu-26.04-Runnerdrift

Basis `main=mid-stable` v0.9.85.439 SHA `b4a28cb18fdd486bb49e93a9b3b552783f655212`, Installer #42214653385 erfolgreich. Revision #42216840169 belegte den Playwright-1.56.1-Browserinstallationsfehler auf ubuntu-26.04 in allen zehn Shards. Die vier browserabhängigen Revisionsjobs werden in kanonischem Workflow und aktivem Spiegel auf unterstütztes ubuntu-24.04 festgelegt; die übrigen drei Jobs und sämtliche Pflichtgates bleiben erhalten. Eine neue negative Runner-Regression erweitert das Pflichtinventar auf 1082. RUC-Pages/Worker-Einzellauf 11:00 UTC am 06.11.2026 erfolgreich, aber Original-GRIB/168h/Client-Adoption/P95 weiterhin ausdrücklich nicht qualifiziert. Technischer Nachweis: `docs/implementation/MID_C440_REVISION_PLAYWRIGHT_RUNNER.md`. Dieses Commit selbst ersetzt weder Source-Gate noch Installer/Worker/Pages/Stable-Promotion; der anschließende neue MID-Revisionslauf auf dem promotierten SHA ist gesondert zu prüfen.

# MID v0.9.85.438 · Kartenrand, Kurzfristtext und Wetterlagenkontext

Basis main=mid-stable .437 1301b311f4b17841569d0ab0bbcbd6cdb5deedbe, Installer42172316849 vollständig success. Pointerfokus ohne blauen Kartenrahmen, neutraler Bildrand, Tastaturfokus erhalten. Kurzfrist-Teilabdeckung knapp formuliert; Schutz vor unbelegten24h-Aussagen bleibt. DWD-WLK nur als separater großräumiger Kontext in erweitertem46d-Trend, alle40 Originalklassen und native UTC-Vorläufe bis168h geprüft. Global gecachter additiver Worker-Endpunkt, keine Favoritenkoordinaten, keine Fusions-/Warnänderung. ECMWF-Originalzugang ohne erfundene numerische Wahrscheinlichkeiten. 1081 Pflichtprüfungen einschließlich zusätzlicher Browsermatrix. Nachweis docs/implementation/MID_C438_WEATHER_REGIMES.md; volle reguläre Source-/Installer-/Worker-/Pages-/Stable-Kette zwingend.

# MID v0.9.85.437 · Kartenwechsel und Radarphasen

Basis main=mid-stable .436 85876b67e9e11b6085bdf11178a18b055d2a5d0a. Native/Cloud-ImageQuad bleibt beim Terminwechsel erhalten; GDPS hält vollständige Kombinationen. Lauf-/Modellgrenzen, echte Bildzeit, Abbruch und Fehlerstatus bleiben explizit. Deckende Phasenplättchen ausschließlich über aktiviertem Radar mit geprüfter OPERA-Echomaske: fest/gemischt/gefrierend; kein Regen-/Gewitter-only-Marker. Dynamischer echter ImageQuad-Lifecycle-Test mit verzögerter Bildankunft, Fehler, schnellem Wechsel, Reduced Motion und Unmount. Nachweis docs/implementation/MID_C437_MAP_TRANSITIONS.md. Sämtliche regulären Source-/Installer-/Worker-/Pages-/Stable-Gates zwingend; keine physische iOS-Abnahme behauptet.

# MID v0.9.85.436 · C56 Bedienung und Bildfehler

Basis Stable .435 8b4d311227090ae7b38022173899b5be412f81ec. Gemeinsamer Kandidat #669: compositor-feste iOS-Navigation, semantische Einstellungsüberschriften und DWD-Bildfehlerstatus/Retry. Kein Meteorologie-, Datenquellen-, Warnschwellen- oder CSS-Farbumbau. 1080 Pflichtinventar; vollständiger Source-/Installer-/Worker-/Pages-/Stable-Pfad zwingend. Physische iOS-/VoiceOver-Abnahme und vollständiges Gesamtaudit weiterhin offen, keine umfassende WCAG-Konformität behauptet. Nachweise docs/implementation/MID_C56_UI_UX_PROGRESS.md.

# MID v0.9.85.435 · evidenzgebundene Kurzfristaussagen

Basis: vollständig promotierter Stable .434 `994ea3bcf1ab20e7036f50a92b7033b44b538804`. Geprüfter Original-PR #668 @6245531ac82a6fb083d7110ddc725ba8cef93e67. Uneingeschränkte24h-Negativaussage nur bei lücken-/überlappungsfreier absoluter Zeitdeckung, maximal stündlichen finalen Buckets und endlichen nichtnegativen Mengen UND Böen in allen Buckets. Teilabdeckung ausdrücklich markiert, echte Signale bleiben priorisiert. Bestehende Originalregression um unabhängige Grenz-/Negativfälle verstärkt; vollständige Source-/Installer-/Worker-/Pages-/Stable-Gates bleiben zwingend. Keine amtliche Entwarnung und keine Änderung an Warnungen, Datenbezug oder Meteorologiefarben. Weitere7d-/Nowcard-/Nebel-/PoP-Auditpunkte sind nicht durch diesen begrenzten Fix erledigt.

# MID v0.9.85.434 · UI-Ergonomie, ruhige Ladeflächen und vollständiges Webbudget

Verifizierte Basis main=mid-stable .433 `5a12f7204b8b2a9305be0a9adefa3862648a3101`, vollständiger Installer42065087192 success. Parallele PostHog-Integration und Konfigurationsneubau #666/#667 erhalten. #663/#664/#665 integriert: 44px-Griffe mit passender Gridspalte, Pfeile und gemeinsame kompakte/Coarse-Pointer-Ziele; Pointer-Abbruch-/Unmount-Bereinigung, Positionsstatus, eindeutiges Mehr-aria-current und neutrale Ladeflächen einschließlich reservierter Kartenhöhe. Historischer CSS-Golden unverändert, zehn exakt geprüfte autorisierte Änderungen. Ausschließlich zwei unreferenzierte native Masterkopien entfallen aus generiertem Web-Dist; Quellen/iOS/PWA-Icons unverändert. Vollständiges Budget ohne angehobene Grenzen grün, 125 beibehaltene Dateien im A/B-Build bytegleich. 1079 Pflichtprüfungen, davon lokal1070 unterschiedliche Core erfolgreich und drei Chromiumfälle umgebungsbedingt blockiert. Sämtliche regulären Source-/Installer-/Worker-/Pages-/Finalize-Gates auf endgültigem SHA bleiben zwingend. Nachweis: `docs/implementation/MID_C55_UI_434_QA.md`.

# MID v0.9.85.433 · erneuter PostHog-EU-Build nach Einrichtung der Projektvariablen

Stabile Basis .432: `218d07bf290b5beff3c0643f3cc61852bab3156f` (main=mid-stable), Quellrelease #666/Installer 42059293729 regulär erfolgreich. Die beiden GitHub Actions-Konfigurationsvariablen waren beim ursprünglichen Web-Build noch leer; der Nutzer hat sie inzwischen eingerichtet. Der neue Build .433 übernimmt ausschließlich die bestehende optionale PostHog-EU-Konfiguration und erhält Opt-in, Datenminimierung, native Deaktivierung sowie alle fachlichen MID-Funktionen und Release-Gates. Die eigentliche Aktivierung ist erst durch SHA-geprüften Installer, Worker/Pages und erfolgreiche Stable-Promotion belegt. Nachweis: `docs/implementation/MID_POSTHOG_REBUILD_CONFIG_0.9.85.433.md`.

# MID v0.9.85.432 · freiwillige EU-PostHog-Telemetrie (Quellkandidat, noch kein Release)

Basis main=mid-stable 77de0e326d586274d5f42f0ea63827a887d1b147 (v0.9.85.431). Opt-in Web/PWA, keine native Erfassung, keine permanenten Personenkennungen, keine Orts- oder Freitextdaten. Nachweis: docs/implementation/MID_POSTHOG_OPTIN_0.9.85.432.md. Release ausschließlich nach vollständigen SHA-Gates und erfolgreicher Stable-Promotion.

# MID v0.9.85.431 · verifizierter AROME-Sunset und gewichtete Open-Meteo-Quoten

Basis freigegebenes .430 main=mid-stable `e9b798a42d7e0e55e07d83858c92a6eaa04a96a9`, Installer41985965407 vollständig success. Heute dokumentierter AROME-Sunset sperrt aktive Metadaten-/Hyperlokal-/Bergwetter-/Fusions-/Phasenabrufe vor Netzwerkzugriff; historische Identitäten und andere aktive Quellen bleiben erhalten. Gültige gewichtete Quotenheader pausieren weitere Abrufe vor Slot-Freigabe, erhalten erfolgreiche Bodies, Retry-After, Abort-/Cache-/Budgetverträge und unabhängige Anbieter. 53 deterministische Header-/Queue-/Workerfälle plus ausgeführte echte Selektor-/Retirement- und vorhandene Regressionen. Kein neuer Modell-/RUC-Publisher, keine C-LAEF-/RRFS-/RUC-P0–P5-Freigabe. Technischer Nachweis: `docs/implementation/MID_OPENMETEO_RETIREMENT_QUOTA_0.9.85.431.md`. Freigabe weiterhin ausschließlich vollständige reguläre Source-/Installer-/Worker-/Pages-/Stable-Gates; #658 ist auf ausdrücklichen Nutzerauftrag mit seiner separat geprüften passiven Handoff-Utility,14 isolierten Positiv-/Negativfällen und Qualitätsbriefing integriert. Die erste vollständige Kilo-Live-Nutzungsabnahme bleibt gesondert offen; kein Handoff autorisiert automatische Freigaben.

# MID v0.9.85.430 · UI-P0 und Cache-QA-Release-Recovery

Stable .428 6f08117ed0862c1573fec5c48844136b83e22bd5; fehlgeschlagener .429-Installer41926760038, verifizierter main bb3407178d225fe8e8143048438446b1b6c92543 (zwei Commits ahead, kein Verlust). Vorhandene UI-P0-Quellen vollständig erhalten. Node22.16.0 reproduziert den originalen Fehler actual1/expected0; instrumentierter CacheStorage-Mock zeigt Response.clone Body consumed. Neue bytebasierte Fixture besteht12 Wiederholungen mit22 Fällen; Löschfehler, genau ein isoliertes Cache-Drop und leeres Ergebnis weiterhin zwingend. Keine produktive Cache-/Fachlogik, kein Budget/Timeout geändert. Nur vollständiger Source-/Bot-/ZIP-/Installer-/Worker-/Pages-/Stable-Pfad erlaubt Freigabe. #658 bleibt getrennt.

# MID v0.9.85.429 · Mobile UI-P0 als freigabepflichtiger Source-Kandidat

Original Kilo-Commit `c68a7778a6a785ed34e8a3dc7da89159d7260c04`, Stable-Parent `6f08117ed0862c1573fec5c48844136b83e22bd5`; UI-Korrektur liegt in kanonischer CSS-Quelle. Veröffentlichung ausschließlich über vollständige Source-/Installer-/Worker-/Pages-/Stable-Gates. Technischer Nachweis: `docs/implementation/MID_KILO_UI_P0_0.9.85.429.md`.

# MID v0.9.85.428 · gesicherte Kartenbausteine integriert (Draft-Kandidat)

Basis main=mid-stable .427 `4d3051f80a17a180c3952c83bf5afa51623b1eb3`. Drei Originalbausteine aus MID18.2.73 anhand unveränderter ZIP-/Datei-SHAs gesichert und aus passenden Stable-Dateien abgeleitet. Fehlerhafter Exportanker am tatsächlichen Original korrigiert; keine Rekonstruktion aus Chattext. Begrenzter SHA-Feldcache mit frischem Pointer vor Wiederöffnung, Budget-/TTL-/Abort-/Korruptionsvertrag; pseudo-only Modell-Wolkenbild; gemeinsame Modellcode-Zeichen/Legenden/Exporte; dauerhafte Legacy-Konturkeys und strikte Modell-/Run-/Time-Parität. Kein neuer RUC-Publisher, keine neue GeoSphere-Quelle oder Gewichtung. Nachweis docs/implementation/MID_C53_MAP_COMPONENTS_428.md; Originale docs/handoffs/MID_18_2_73_originals. Vollständige Source-/Bot-/ServerZIP-/Installer-/Worker-/Pages-/Stable-Gates bleiben erforderlich; Draft ist keine Veröffentlichung.

# MID v0.9.85.427 · PWA-Marken und Budget-Dateinachweise (Releasekandidat)

Verifizierte Stable-Basis .425 / 7e998730daaa4a409cd3e15d4f4cf0f70efaaeda. Selektive Sammelintegration #652 @ 999aa5601d06431b5c4f568d97afa86080f2efe4 und #653 @ 11f63707d4d231ac7626ca006b2b5e1362636307. Reale Registrierungsupdate-Abnahme .425→.427 einschließlich Waiting/Activate/Controllerchange/Healthy, Offline-Alias-/Theme-Decodes, Rollback und beschädigtem Update bestanden. Reproduzierten Aktivierungsdeadlock behoben: Client-Navigation wird vor Abschluss des activate-Events beauftragt, ihre Antwort jedoch nicht innerhalb dieses Events abgewartet. Budget-Dateireport und CI-Artefakte erhalten; keine Budgetgrenze verändert. Nachweis: docs/implementation/MID_PWA_BUDGET_INTEGRATION_0.9.85.427.md. Erst reguläre Source-/Bot-/Installer-/Worker-/Pages-/Finalize-/Stable-Gates erlauben eine Veröffentlichungsbehauptung.

# MID v0.9.85.425 · Niederschlagsintervalle konsistent dargestellt

Skybar und Profildetails verwenden dieselben tatsächlichen Akkumulationsintervalle. Beispielsweise werden 0,2 mm in 15 Minuten in beiden Ansichten mit 0,8 mm/h ausgewertet. Der Release enthält außerdem die Zielzeitzonen-Korrektur der Regionalensembles aus .424.

# MID v0.9.85.424 · Ortszeit für Regionalensembles

Regionalensemble-Prognosen werden nach dem verifizierten Kalender des Zielorts ausgewertet. Die Tagesmengen berücksichtigen Zeitumstellungen mit 23 bzw. 25 Stunden. Die ursprünglichen UTC-Zeitpunkte und die Datenherkunft bleiben nachvollziehbar. Abgeleitete Caches berücksichtigen die Zielzeitzone.

# MID v0.9.85.423 – Karten und 7-Tage-Vergleich

Kartenexporte werden erst bei Bedarf geladen. Die Karte hält beim Laden ihren Platz. Der 7-Tage-Vergleich lässt sich per Tastatur horizontal scrollen.

# MID v0.9.85.417 · KI-gestützte Qualitätskorrektur für Warnhinweise und Skybar

**GitHub-Source-of-Truth bei Integrationsstart:** `main=mid-stable` SHA `2f9806fe1349e9b35001f8aa313e127f888dee91`, v0.9.85.416; fünf aktive Rulesets, 38 normative Verträge, 1.064 Pflichtregressionen. Parallele PRs, insbesondere #634 (älterer Draft derselben Skybar-Fachlösung) und die unabhängigen RUC-PRs, bleiben erhalten; keine direkten Änderungen an main/mid-stable, Schutzregel- oder Gate-Umgehung.

**P0 Schnee-Hinweise:** Nur Ereignisbeginn innerhalb 168 echten Stunden im MID-Warnbereich; bis +72h ausgedehnte Daten dienen ausschließlich dem späteren Prognosekontext, NICHT zur Schwellenqualifikation des sieben Tage langen MID-Hinweisfensters. Nur vollständig verfügbare Akkumulationsfenster innerhalb 168h dürfen eine Warnklasse oder Mengenanzeige begründen. Ein 0,2cm-Ereignis an Tag7 darf durch 25cm an Tag10 weder als 25cm/72h ausgewiesen noch zu einer höheren Warnstufe hochgestuft werden. Bisher ließ ein 72h-Quellfenster einen Schneefall an Tag9 als „Tag6–7“ erscheinen und erzeugte aus unter1cm eine „bis zu3cm“-Obergrenze. Neue MID-eigene Langfristrelevanz erst ab mindestens 1cm (unter 24h) bzw. mindestens 3cm (24h und mehr), wenn lead>=120h, und nur für die niedrigste Modellwarnstufe; höhere echte Gefahren werden nicht unterdrückt. Dynamische Tage, eigene Rohwerte, echte Unbekannte, 72h-Summen und kurze Ereignisschwerpunkte strikt getrennt. Amtliche DWD/CAP-Warnungen und dessen originale Schwellen bleiben unberührt. Der Hinweis entsteht aus derselben finalisierten `displayHours`-Prognose wie der Nutzercockpit.

**P0 Skybar:** Einheitliche bekannte Wolkenhimmel-Klassifikation, ab 50% Wolken grau, darunter gelbe Wolkenlücken (100%-Wolken), 45% Wolken 55% Lücken → 1/4 Gelb, egal ob unabhängige Sonnenscheindauer 100% beträgt. Volle Vierstufenleiter 2.4/3.6/4.8/6px, 50/62.5/75/87.5% Schwellen; Sonnenminuten separat, direkte Ersatzquelle bei fehlendem Wolkenanteil gekennzeichnet. Getrennte amtliche WMO-Wettercodes, Tag/Nacht, Niederschlag, NoData unverändert; alle App-Konsumenten teilen den bestehenden Skybar-Core und Renderer.

**Entwicklungs-/Releasevertrag:** 1.065 Pflichtregressionen inklusive adversariellem Langfrist-/Mengen-/Skybar-Test; v0.9.85.417 synchron in Quellspiegeln, iOS Build 418. Vollständiger Source-PR-Gate → SHA-Fenced Merge-Bot → serverseitiges ZIP → install-mid.yml Core/Heavy Worker/Pages Finalize → Stable-Promotion. Erst nach belegtem Erfolg als veröffentlicht melden; Browser-QA nicht als echte iOS/VoiceOver-Abnahme ausgeben.

# MID v0.9.85.416 · nach Originalbildern korrigierte Layoutstruktur

**Bildreferenzen:** MID Design-WE (02.11.2026), `image-gen-1(20261102-215747).png`, `image-gen-2(20261102-215750).png`, `image-gen-3(6).png`, `MID Wetter-App: 14-Tage-Redesign.png`. Bildbeispiele sind nur visuelle Referenzen und keine Wetterdaten. 7d Original-Skybar unverändert vor der Modusansicht, darunter kompakte Tageszeilen, fünf gestapelte Diagramme bzw. echte Vergleichsmatrix. 14d DOM: authentischer Temperatur-/Unsicherheitsgraph vor beiden Wochenstreifen, Wetterphasen nachgeordnet; vier Diagramme und Vergleichsmatrix erhalten. NoData, Ensemble, Warnungen, Modellläufe und vollständige Detailzugänge unverändert. Externe alte Changelog-Einträge beider Spiegel vollständig aus SHA-geprüftem Stable wiederhergestellt.

**Freigabegrenze:** Erst vollständiger Source-PR-Gate inkl. Core/Heavy und regulärer Installer Core/Heavy/Worker/Pages/Finalize → Stable; reale iOS- und VoiceOver-Prüfung separat.

# MID v0.9.85.416 · konsistentes 7d-/14d-Design

**Quellbasis:** veröffentlichter SHA `c96c35531e44a868a71705f9244c6be83ff45213`, v0.9.85.415. Die unmittelbar sichtbare Ansichtsumschaltung und die neu integrierten 7-/14-Tage-Details verwenden die unveränderte MID-Inter/System-Schriftfamilie sowie die zentralen Text-, Flächen- und Fokus-/Touchkontrakte. Auswahl ausschließlich „Übersicht“, „Diagramme“, „Tabelle“; A/B/C-Kennungen aus der Entwurfsphase sind kein Bestandteil der neuen UI. Persistente interne Modusschlüssel bleiben unverändert.

**Unveränderte Funktionen:** ursprüngliche durchgehende 7d-Skybar, Forecast-Kurven, opt-in Tages-/Stunden-/Quellendetails, zwei horizontal scrollbar erreichbare 14d-Wochenstreifen, Ensemble-Spannen, gewählte Wind- und Temperatureinheiten, Light/Dark-Varianten, 44px-Touchziele. Kein Fallback von fehlenden Wetterwerten auf 0, keine Änderung an WMO/DWD-Warnungen, Modellen, UTC/Tagesakkumulationen oder RUC-/D2-/Fast-Ausgabe.

**Releasegrenze:** Ein Quellkandidat ist nicht automatisch veröffentlicht. Der verbindliche Weg bleibt der vollständige Source-PR-Gate auf dem exakten Commit → MID Release-Bot-Merge → serverseitiges Release-ZIP → `install-mid.yml` mit Core/Heavy, Worker/Pages/Finalize → bestätigter `mid-stable`-SHA. WebKit-/Chromium-Screenshots sind Browser-QA und kein Nachweis für echtes iOS oder VoiceOver.

# MID v0.9.85.415 · vollständiger Design-WE-Sammelrelease 7d/14d A/B/C

**Verifizierter Release-Ausgangspunkt:** `main=mid-stable` SHA `b2b9bb3c3eab78fac117bd0b0d2110b1ce127b66`, v0.9.85.414; 5 aktive Rulesets, 38 normative Contracts, 1.063 bisherige Regressionen. Die zuvor getrennten .415-Sichtbarkeitsarbeiten aus PR #633 wurden als SHA-vorwärtskompatibler Design-WE-Folgeentwurf (PR #635) erweitert; die vollständige Designarbeit bleibt **dieselbe nächste tatsächliche App-Version .415**, solange kein zwischenzeitliches Stable-Release erfolgt.

**7d:** Originale kontinuierliche Skybar und ursprüngliche Kurvenübersicht bleiben erhalten; früher A/B/C-Schalter vor der Skybar, Inhalte darunter. A ist kein bloßer Hilfetext oder eine Wiederholung sieben großer Legacy-Karten, sondern sieben responsiv ausgearbeitete Tage mit Wetterpiktogramm, Tmin/Tmax, Tagesmenge, Wahrscheinlichkeit, Wind/Böen und Sonne/UVI. Nur ein explizit gewählter Originaltag wird mitsamt Stundenprofil, 7d-Detail-Skybar und echten Ensemble-Spannen **direkt unter der jeweiligen A-Karte** angezeigt. A-Tap toggelt, C→A öffnet immer. B fünf getrennte Parameterdiagramme, C vollständige tabellarische Tagesvergleichsansicht.

**14d:** Drei beschreibende Phasen und zwei barrierearm horizontal scrollbar zugängliche Wochenstreifen aus 14 Tageskarten, Wetterpiktogrammen, Temperaturen, Tagesmenge/PoP, Wind/Böen und authentischen Ensemblegrenzen, ergänzt durch Original-Temperatur-/Unsicherheitskurve. B vier fachlich unabhängige Diagramme, C Tagesmatrix. Vollständiger Prognose-Kompass und alle bisherigen 14 Tagesdetailkarten bleiben verfügbar. Tagesauswahl fokussiert und zeigt die echte Originalkarte mit Rücksicht auf reduzierte Animation.

**Meteorologische Vertragsgrenze:** keine Änderung an amtlichen Warnungen, Modellen, RUC/D2/Fast, UTC-/Tagesdefinition, Quellen-/Modellläufen, kalibrierten Werten, originalen Ensemblefeldern oder Produktions-Freigaben. NoData bleibt Missing, echte 0 bleibt 0; PoP ist keine Tagesmenge; Ensemble-Quantile nur aus verfügbaren und plausiblen Daten. Die an alte Legacy-Sichtbarkeit gekoppelten Browser- und Responsivregressionen wurden auf die **neue Darstellung plus vollständigen Originaldaten-Opt-in** erweitert, nicht abgeschaltet. Browser-QA behält 96 Viewport/Theme/Windeinheit-Fälle, ergänzt neue A-Karten, Originaldetails und Styling-Harness.

**Freigabepflicht:** Neuer HEAD, vollständige TypeScript/Vite-Tests, Vitest, die 1.064 gelisteten Core-/Heavy-/Browser-/Warn-/Worker-/Pages-/Security-Gates und Release-Bot-Merge → serverseitiges ZIP → `install-mid.yml` → identische Stable-SHA → Live-Readback. Keine Aussage über reale iOS-/VoiceOver-Abnahme ohne Hardware. Screenshot-Pixelgenauigkeit gegenüber früheren Bildern ist zusätzlich abzunehmen.

# MID v0.9.85.415 · Sichtbarkeit der 7d-/14d-Design-WE korrigiert

**Basis:** Nach vollständigem Source/Installer-Release der v0.9.85.414 ist `main=mid-stable b2b9bb3c3eab78fac117bd0b0d2110b1ce127b66` verbindlicher Ausgangspunkt. Diese .415-Änderung korrigiert eine browserseitig reproduzierte UX-Verfehlung: In .414 existierten A/B/C, lagen aber bei 7d unterhalb der großen Kurvenübersicht (390×844 y≈803) und bei 14d hinter dem Prognose-Kompass. Außerdem war 7d-A durch je rund 98px Ensemble-Guide und automatisch geöffnetes Stundenprofil nicht kompakt. Der veröffentlichte Code hatte damit nicht die sichtbare Standardansicht der Nutzerentscheidung.

**Implementierung:** 7d-Skybar/Kurvenübersicht bleibt durchgehend und original, sichtbar vor dem A/B/C-Inhalt. Ein einziger, früh sichtbarer Toolbar-Schalter steuert A Tageskarten, B Parameterdiagramme und C Tagesmatrix. Tageskarten zeigen sämtliche wichtigen Parameter kompakt; historische, stündliche und quantile Werte bleiben unter zugänglichen, einzeln antippbaren Tagesdetails erhalten. 14d-A/B/C steht vor dem großflächigen Ensemble-Prognose-Kompass, der weiterhin vollständig zugänglich ist. Fehlende Wetterwerte, UVI, PoP und Tagesakkumulation behalten die WMO-/DWD- und MID-Provenienz-/Unsicherheitskontrakte.

**Prüfung:** Neue 1.064. Pflichtregression, SSR-/DOM-Strukturprüfung, bestehende 38 normative Fachverträge und fünf Rulesets. Keine Source-Gate-Ergebnisse eines alten SHA als neue Freigabe melden. Vollständig neue TS/Vite-, Core-/Heavy-/Browser-, Installer/Worker/Pages- und Stable-/Live-Readback-Kette zwingend; echte Safari-/VoiceOver-/Dynamic-Type- und Widget-/Export-Nachweise nur mit realer Evidenz.

# MID v0.9.85.414 · konsolidierte 7d-/14d-Designansichten und DWD-Originalsignatur

**Source-of-Truth bei Integrationsstart:** `main=mid-stable` v0.9.85.413, SHA `2052dc426c972bcfae8527001ce2082fab82c869`, regulärer Installer #41535864012 erfolgreich. **Koordinierter Draft-Quellstand:** ChatGPT-Integrationsbranch `chatgpt/v0.9.85.414-forecast-d2-batch`, Grundlage exakt verifizierte 13 Dateien aus Design-Draft #629 @ `d52a0996d0fdc707135edc4426a20860c19c0dff` plus drei disjunkte geschützte Signer-/Regressionsdateien aus #630 @ `836fc92b22604ffe21052b8ce341319b005ddaa9`. Die zwei Ursprungs-Drafts bleiben unverändert.

**Nutzer-/Wetteransichten:** Bestehende durchgehende 7d-Skybar und Prognosegraphik bleiben oberhalb der A/B/C-Steuerung; A kompakter Standard, B echte getrennte Tagesdiagramme für Temperatur, Menge, PoP, Wind/Böen, Sonnenschein, C horizontal zugängliche Tagesvergleichsmatrix mit Stundenrücksprung. Im 14d-Bereich A kompakte Prognoseübersicht, B fachlich getrennte Kurven/Quantile, C tabellarische Tagesdetails. Heute-Fokus Temperatur/Regen/Wind und erneutes Tippen zum Einklappen eines 90-Minuten-Punktes sind implementiert. Responsive-/Keyboard-/Light-/Dark-Tests sind zu belegen; iOS-/VoiceOver-Hardwareabnahme wird nicht aus CI behauptet. Missing ≠ 0, echte Ensemblequantile/Unsicherheit nur aus verfügbaren Daten, Originalintervalle, UTC, Wetterregime und amtliche DWD-Warnungen bleiben unverändert.

**Geschützte Original-D2-Datenevidenz:** Die unabhängige `mid-d2-original-release-approval.yml` wird weiterhin nur nach erfolgreichem Quellrelease auf geschütztem main manuell ausgeführt; eine erneute SHA-/Quellindexprüfung vor und nach Signatur und SLSA-Nachweis muss Race/Drift fail-closed blockieren. Keine selbstautorisierten Originaldaten, keine direkte Pages/R2-/Worker-Freigabe, keine Umgehung des geschützten Single-Writer-CAS/Rollback. Native 542.040-Zellen-/72-Frame-/73-Objekt-D2-Originale, originale 27h/20EPS-RUC-, eigenständige 0–6h-Fast-Lane, 168h gemessene DWD→Endclient-P95≤60min und echte Web-/iOS-/Widget-/Export-Readbacks sind gesonderte produktive Freigabegates und werden hier NICHT als abgeschlossen ausgegeben.

**Build und Release:** 1.063 Pflichtregressionen einschließlich neuem `test-design-we-forecast-modes-0985414.mjs`; 38 normative Contracts und fünf aktive Rulesets. Versionsspiegel App/Lock/Baseline/Registry/HTML/Web/Worker/Service Worker/iOS/Changelogs auf .414 synchronisieren. Nur vollständiger neuer Source-PR-Gate am exakten kombinierten HEAD → SHA-gebundener MID-Bot-Merge → serverseitiges ZIP → `install-mid.yml` Core/Heavy/Worker/Pages/Finalize → belegte Stable-Promotion. Quellfreigabe ≠ native Echt-DWD-Datenaktivierung.

# MID v0.9.85.413 · D2/RUC/Fast-Quellport auf geschütztem Design-Stable

**Kanonische Basis:** v0.9.85.412 Design-WE nach vollständigem Installer #41515302726, `main=mid-stable 8349fa89e9a66d09d320d1774c86dda4d14a4d4a`. Der D2/RUC/Fast-Quellstand aus PR #625 @ `bf07de77eca4816516cf96281da1d970daebc71b` wurde über den autorisierten .413-Draft #626 konfliktbewusst übernommen. 103 nicht überlappende Quell-/Workflow-Blobs sind SHA-identisch; die gemeinsamen Design-/Versionsdateien bleiben aus Stable erhalten. 1.062 Pflichtregressionen, 38 normative Verträge und fünf Rulesets bleiben verbindlich. Der .413-Kandidat benötigt vollständig neue Source-/Installer-Gates; frühere .412-Ergebnisse gelten nicht als .413-Abnahme.

**Sicherheits- und Fachgrenze:** 72 DWD-D2-Felder, 542.040 Zellen, originale 27h/20EPS, UTC, WMO/DWD-Einheiten und Akkumulationen, NoData≠0 und echte Extremwerte schützen. Geschützte unabhängige DWD-Originalsignatur, 73-Objekt-Pages-Admission, globaler Pages/R2-Single-Writer-CAS/Rollback, öffentliche Fast/D2-Worker-/Web-/iOS-/Widget-/Export-Readbacks, 168h Endclient-P95≤60min und reale Safari/VoiceOver-Abnahme fehlen. Keine vorgezogene D2-/Fast-Produktivaktivierung oder neue kostenpflichtige Dienste.

# MID v0.9.85.412 · Design-WE 1.1: kompakteres Heute-Wetterprofil

**Freigabegrenze:** Quellkandidat auf Grundlage der am 02.11.2026 live verifizierten Stable v0.9.85.411 (`main=mid-stable` SHA `9bf44c3354f98937fa058aac5d6dceb5895d29e5`), fünf aktive Rulesets. Erst die vollständig erfolgreiche Source-PR-Gate → SHA-gebundener Bot-Merge → serverseitiges ZIP → `install-mid.yml` Core/Heavy/Worker/Pages/Finalize → Stable-Promotion veröffentlicht diesen Build. Dieser vorab verfasste Vertrag behauptet keine durchgelaufenen Gates.

**Änderung:** Design-WE-Kombination B+A+C für „Heute“: Skybar und Bewölkung oberhalb von Temperatur/UTCI; unveränderter 24-h-Zeit-/Wolken-/Hazard-Vertrag; optische Parameterbetonung ohne Datenfilterung; kompakte ausgewählte Stunde und vollständige aufklappbare Werte. Auf Smartphones bleiben sechs 15-min-Wetterkacheln erhalten, mit antippbarer PoP-/Niederschlags-/Winddetailzeile. Responsive-C27-Toolbar-Spezifitätskonflikt korrigiert, 44px-Touchziele und Theme-/Reduced-Motion-Verhalten vertraglich geprüft. Keine Änderung an amtlichen DWD-Warnungen, Modellfusion, Radar-/RUC-Produktionsdaten, Akkumulation, Warnschwellen oder nativen Modellkarten. Fehlend ≠ 0.

**Tests:** Obligatorisches neues Source-Skript `scripts/test-design-we-today-compact-0985412.mjs` als 1.062. Regression; `tests/unit/designWeToday.test.ts` prüft TSX-Syntax mit gepinntem `typescript-strada`, PostCSS-Parsing und NoData-/Layout-Verträge. Read-only Vitest/Coverage #41509136061 und RUC-QA #41509136110 waren am Vorläufer-HEAD `a797962dadead35e702d2005eedaa8fdad78d73b` erfolgreich; für den jetzigen Versions-HEAD sind Source-/Installer-Ergebnisse separat nachzuweisen. Echte iOS-/VoiceOver- und vollständige appweite WCAG-AA-, Widget-/Export-Prüfung bleibt unabhängig.

**CSS-/Responsive-Reparatur nach realem Source-Gate:** MID-Design-WE-CSS als separater dynamischer Vite-CSS-Chunk direkt aus `ForecastCockpit.tsx`, nicht als zusätzliche Eager-CSS-Quelle. Kanonische CSS-Reihenfolge und C27-Inhalt bleiben unverändert. 320px-Classic/Next-Toolbar vollständig 44px groß, visuell kurze und semantisch vollständige Filterbezeichnungen. Das bestehende Main-CSS-Bundle-Limit 1.760.000 Byte bleibt verbindlich; kein Budget-/Golden-Bypass. Neue vollständige Core-/Heavy-Gates statt früherer Teilfreigaben erforderlich.

**Parallelarbeit:** P0–P4/RUC-/ICON-D2-Entwurf #623 ist Draft; keine Originaldaten-, 72-Frame-, Pages-/Fast-Lane- oder Freshness-Freigabe als Bestandteil dieser Designversion. Kein direkter main-/mid-stable-Schreibzugriff.

---

# MID v0.9.85.411 · Issue #523 / DA19-21/22 · Datenqualität, Zeitfenster und Codeprovenienz

**SHA-Basis und Release-Grenze:** Der am 02.11.2026 live verifizierte Stable v0.9.85.410 `f79003493f4621ea2a0d52763eb97c90674598d2` ist identisch mit `main`. Installer #41412806622 einschließlich Core-/Heavy-, Worker-, Pages- und Finalize-Gates erfolgreich; fünf aktive Rulesets; 38 normative Verträge und 1.061 Pflichtregressionen. Die sieben fachlichen Voränderungen wurden aus Draft #615 @ `08468b972becbade5d014d7a8937dc9151afbd33` auf den tatsächlich promoteten Stable portiert. Keine direkten Hauptbranch-Schreibzugriffe.

**Änderungen:** In `ForecastConfidence.tsx` wird hohe Ensembleübereinstimmung ausschließlich zusammen mit der schwächsten Datenqualität im selben Agreement-Zeitfenster ausgewiesen. `SeasonalMemberPanel.tsx` zeigt fehlende auswertbare SEAS5-Monate als Lücken, ohne 0 oder Zwischenwerte zu erfinden. In der Aktuell-Ansicht wird die Niederschlagswahrscheinlichkeit mit dem konkreten, aus der kanonischen 15min-/1h-Zeitachse abgeleiteten Modellintervall und separat gekennzeichnetem Radarbeitrag dargestellt. Die Stundenansicht dokumentiert per `precipitationPresentationProvenance()` Eingangscode **nach potenzieller Modellfusion**, finalen Darstellungscode, Roh-Endstempel, sichtbare Slotgrenzen, vorhandene/fehlende Akkumulation und soweit vorhanden den modellierten Quelllabel. Das ist noch kein verifizierter nativer Provider-WMO-Code. Mobile Zeitfenster umbrechen.

**Prüfung:** Drei existierende Pflichtregressionen erweitert: `scripts/test-designaudit19-render-confidence-navigation-0985409.mjs`, `scripts/test-horizon-seasonal-members-0985162.mjs`, `scripts/test-precipitation-radar-pollen-navigation-0985133.mjs`. Der reguläre Source-Gate → SHA-gebundene Bot-Merge → serverseitiges ZIP → `install-mid.yml` → Worker/Pages/Finalize → Stable ist zwingend; dieser Text behauptet keine vorherigen bestandenen Gates. iOS-Simulator, reale VoiceOver-Geräte, alle WCAG-2.2-AA-Kontexte, Widgets/Export und vollständige appweite Prüfung Issue #523 bleiben außerhalb dieses Releases offen.

**Nicht geändert:** WMO-/DWD-Warnstufen, aktuelle Intensitätsklassifikation, Phasenschutz, Modellläufe, RUC-Daten und die Legacy-Nullplatzhalter in numerischen Sample-Feldern mit `Available=false`. Die neue explizite Diagnose markiert diese Fälle `amountMm=null` statt als echte beobachtete Null.

---

# MID v0.9.85.410 · Open-Meteo MID Watch 02.11.2026 · GeoSphere-Auslauf und Fail-Closed-Integration

**Verifizierter Ausgangspunkt:** `main=mid-stable` v0.9.85.409 SHA `b0bedff13106502beb1566fcef96dc4b2ec4b098`; Source-PR #611 gemergt, Installer #41403550284 vollständig success, 5 aktive Rulesets, 38 unveränderte normative Fachverträge.

**Öffentliche Canary-Evidenz 02.11.2026:** `geosphere_claef_austria` Wien und Innsbruck HTTP 400 (MultiDomains invalid String value); `geosphere_arome_austria` Wien HTTP 200 mit Tages-/Stundenwerten; `geosphere_seamless` Wien HTTP 200. Official Upstream PR open-meteo/open-meteo#2258 gemergt 01.11.; öffentliche GeoSphere API Doku listet aber noch AROME und Seamless. Upstream-Angabe AROME-Datenende 04.11.2026. Ein GitHub-Merge ist **kein** gesichertes Produktionsrollout.

**Vollwertiger P1 Ausfallpfad:** Alle AROME-Abfragen werden als optionale Quelle aus dem MultiDomains-Batch gelöst, sodass ein abgekündigtes Modell den Hauptabruf nicht sabotiert. Der Verfügbarkeitsstatus benötigt nach erfolgreicher API-Antwort zusätzlich **nachgewiesene** Laufinitialisierung aus `/data/geosphere_arome_austria/static/meta.json`. Zulässig sind höchstens 12h Laufalter und maximal 30min in die Zukunft: 3h Kadenz und gemeldete ~4h35 Verzögerung mit konservativer Toleranz, ohne Verwechslung von Forecast-Gültigkeit mit Modelllauf. Fehlende/unplausible/veraltete Metadaten schließen AROME aus dem gewichteten Konsens aus und löschen seine Zeitreihen im Fusionsresultat; andere verfügbare Familien, Best Match und Warnungen bleiben. Im UI-Metadatenkatalog wird AROME ab 12h Laufalter nicht mehr als aktueller Modellstand akzeptiert.

**Weitere Watch-Befunde:** Upstream #2282 betrifft möglicherweise falsch doppelt addierte Modellhöhe in AROME-`snowfall_height`; keine pauschale Korrektur, keine aktive Worker-Fusionsabfrage dieses Felds. Upstream #2289 behebt Taupunkt bei 0% RH, #2287 erklärt wieder HTTP-400-Datumsfehler, #2268 korrigiert BBox-Mischzellen; kein belegter Breaking Change für MID-Punktprognosen. C-LAEF bleibt bis zum öffentlichen API 200 und mehrtägiger Feld-/Akkumulations-/NoData-Qualifikation inaktiv; kein stilles Fallback als zusätzliche unabhängige ECMWF-Stimme.

**Quell-/Testnachweis:** `scripts/test-openmeteo-geosphere-arome-retirement-0985410.mjs` in beiden inventarisierten Baselinelisten (1.061). Produktionsdateien `worker-src/00-core-observations.js`, generierte Worker-/App-Weather-Mirrors und Versionsspiegel `0.9.85.410`; iOS Build 411; Nutzer-Changelog, Serviceworker-Cache, source-of-truth synchron. Keine 0-Füllung bei fehlenden Modellen. Der tatsächliche Source-/Installer-Release nach normalem vollständigen Gate, SHA-Bot-Merge, serverseitigem ZIP, Core/Heavy/Worker/Pages/Finalize und `mid-stable`; keine Vorabfreigabe.

**Ausgeschlossen:** D2-RUC-Vollgebiet #446/#606 ist aufgrund Original-TOT_PREC-Grenzfällen separat blockiert; paralleler RUC P1-P5 #541/#612 nur read-only. 
---

# MID v0.9.85.409 · DA19-03/08/15 Karten-Rendererstatus, Ensembleprovenienz und Einstellungen

**SHA-Basis:** am 02.11.2026 verifiziertes v0.9.85.408 `main=mid-stable` `17b2bb99e3935fe494400d95a79ff18b5ed01e4a`, Installer #41363977058 success, fünf aktive Rulesets; 38 normative Verträge unverändert.

**Wesentlicher Qualitätsgewinn:** Der im Live-Designaudit belegte Widerspruch zwischen grüner „Hauptebene bereit“ und fehlendem WebGL-Renderer ist durch eine explizite Stategrenze getrennt. Die MapLibre-Konstruktion meldet `loading/ready/error` an den Legacy-MapContainer und RadarPanel; mit fehlendem GPU-Kontext und bei fatalen WebGL-Fehlern bleibt die Statusplakette nicht grün. Der Benutzer kann die Karte manuell neu starten. Datenzeiten, Provider und Warnsignale bleiben unverändert.

**Modell- und Datenqualität:** Die bestehende Ensemblebewertung wird nicht neu kalibriert oder geglättet. Der sichtbare 14-Tage-Kompass grenzt Index von Trefferwahrscheinlichkeit ab und zeigt spezifische tatsächlich abgedeckte/erwartete/aktuelle Modellfamilien plus getrennte Qualitätsklasse. Datenlücken werden nicht als 0 gewertet.

**Einstellungen:** Alle neun existierenden Tabs werden in der Dialogkopfzeile zusätzlich als natives erreichbares Auswahlfeld angeboten; dasselbe `section`-State steuert Inhalt, Aktivmarkierung und bisherige Persistenz. Kein Modul entfernt.

**Testmatrix:** `scripts/test-designaudit19-render-confidence-navigation-0985409.mjs` führt den reinen Renderer-Vertrag über sechs adversarielle Zustände aus und prüft Propagation, Quell-/Modellabdeckungssemantik und native Einstellungswahl. Beide unabhängigen Regressionstestlisten identisch mit 1060 Einträgen. Vollständige Core-/Heavy-Regression, Build/Types, Browser-WebGL sowie echte iOS/VoiceOver-/320–1920px-Light/Dark- und Widget-Tests nur nach protokollierter Ausführung als bestanden markieren.

**Freigabe:** Dieses Dokument im Quell-PR ist zunächst Kandidat, kein Stable-/Produktionsbeweis. Normaler Weg ohne Abkürzung: finaler nicht-Draft Source-PR und Gate → SHA-gebundener Merge-Bot → serverseitiges Release-ZIP → `install-mid.yml` Core/Heavy/Worker/Pages/Finalize → erfolgreiche `mid-stable`-Promotion. Paralleles D2/RUC-Draft #606 bleibt unabhängig und aufgrund Original-TOT_PREC-Fehlern gesperrt.

---

# MID v0.9.85.408 · Audit 1.9 NoData, Zeit- und responsive Forecast-Bedienung

**Ausgangs-SHA:** nach erfolgreich beendeter v0.9.85.407 Releasekette (Source-PR #604, Installer #41358613904) `main=mid-stable` `bcf75d001f8973f54203fccb24d94353226d2de7`. Fünf aktive Rulesets, 38 normative Verträge, 1059 Pflichtregressionen. **Dieser .408-Text ist zunächst ein geprüfter Quellkandidat, noch keine bestätigte Stable-Promotion.**

**Fachänderungen:** Originalwahrheit gegen falsche Nullen in Current-PoP 1–5 %, Kurzfrist-PoP, Windrichtung/Wind/Böen im Stundenfallback, Event-Metrik/Weather-Piktogramm und Berg-/Schneefallgrenzen; bei fehlenden Werten explizit Unbekannt statt trocken, echter Nullwert bleibt intakt. Appweiter Wetter-Code- und WMO-/DWD-Warnvertrag bleibt unverändert.

**UX:** schmale Forecast-Workspaces benutzen vertikalen Seitenscroll, horizontale Datentimelines separat, Safe Area/Bottom-Bar/Focus-Schutz. README-Link auf den veröffentlichten Versionsspiegel. Vollständige iOS-/Screenreader-/PNG-/SVG-/Widget-/WebGL-Freigabe ist mit einem CSS-Source-Test NICHT bewiesen.

**DA19-16:** Die Theme-Wahl behauptet keine WCAG-AA-Vollkonformität ohne Geräte-/Komponentenprüfung; sichtbarer Name „Hoher Kontrast“. 1059 Prüfungen bleiben verbindlich.

**Auditrest:** WMS-/D2-Vollgebiet einschließlich native TOT_PREC, RUC P1–P5, 90min/24h DST-/Intervallmatrix, 7d/14d/46d/SEAS5-Konfidenz und Wetterphasen, Quellen/Provenienz im gesamten Export und echte responsive WCAG 2.2 AA/Geräteabnahme offen. Nicht abschließen oder publizieren ohne Gate-Nachweise.

**Veröffentlichung:** ausschließlich kompletter finaler nicht-Draft Source-PR → automatisierter SHA-gebundener MID-Merge → server-ZIP → unabhängiger vollständiger Installer Core/Heavy/Worker/Pages/Finalize → belegte `mid-stable`-Promotion. Keine Ruleset-/Test-Abkürzung oder Direktwrite.

---

# MID v0.9.85.407 · Designaudit 1.9: echte NoData statt falscher Trockenheits- und Nullangaben

**Freigegebene Basis:** v0.9.85.406, `main=mid-stable` SHA `5ebac2e7d62efb92dfdebb406d4125964057a1ba`, Installer #41354077136 `completed/success` (Attempt 2). 5 aktive Schutzrulesets, 1059 Pflichtregressionen, 38 normative Verträge. **Diese .407-Quelle ist vor ihrer eigenen vollständigen Gatekette kein Stable-Release.**

**Produktumfang:** Missing/null/NaN in aktuellen Niederschlagswahrscheinlichkeiten, Favoriten-Wetterregeln, Eventplanung und gespeicherten Wasserprofilen werden nicht als tatsächliche Nullwertwetterlagen verwendet. Der „trocken“-Darstellungsstatus verlangt ausdrücklich einen belegten endlichen PoP, einschließlich echter numerischer 0. ARIA-Heading im Mehr-Drawer. Drei bestehende Pflichttests regressionsgestützt erweitert.

**Provenienz:** Exakte Quell- und Testpfade aus Draft #603 HEAD `83ac75fe1f964b7c31ff0081133897786fb98618` auf neue .406-Stable kopiert, weitere NoData-Fehlerbehebung und Negativtests isoliert ergänzt. Keine amtlichen Warnungen, RUC-Pipeline oder Modellproduktionsfelder berührt.

**Offen:** D2-/RUC-Vollgebiet (#446 / PR #600), fehlende DWD-Zell-Akkumulationsadmission, komplette RUC-Frische P1–P5 (#541), ganze Hardware-/VoiceOver-/WCAG-Matrix und Endnutzer-P95. Keine Aktivierung von Pilotfeldern oder Fast-Lane. Neue Source-PR erst nach vollem 1059+ Core/Heavy-Gate, kontrollierter MID-SHA-Bot-Merge, Server-ZIP, vollständigem Installer mit Worker/Pages/Finalize und bestätigter Stable-Promotion freigeben. Kein direkter Hauptbranch-Write.

---

# MID v0.9.85.406 · RUC-Datenintegritäts-/Archiv-Sammelrelease

**Ausgangsbasis:** v0.9.85.405, main=mid-stable SHA `6410cf049f097b1d0518beac601e1baa08583f4a`, Installer #41346300018 erfolgreich. Die folgende .406-Version wird erst nach kompletter Source-, Installer-, Worker-/Pages- und Stable-Gatekette maßgeblich.

**RUC P1/P3/P4/P5-Bausteine:** sichere SHA-authentische Snapshot-Wiederverwendung über reine QA-/Log-Audit-Quellunterschiede; lückenbewusstes Original-GitHub-Beobachtungsarchiv nach historisch mehr als 6400 Repository-Artefakten; zusätzliche adversarielle Vertragstests der schon vorhandenen gemeinsamen MID/RUC-Pages-Publikationssperre. 27h/20 EPS und bisherige native 5/15-min Produkte bleiben fachlich unverändert; Missing ≠ 0, Original-GRIB-Geometrie und WMO-/DWD-Standards unverändert.

**Nicht abschließend gelöst:** #541 P1 168h echte DWD-Originalwerte/erstes Publikationsintervall; P2 unabhängige fertig abgenommene native 0–6h-Fast-Lane samt App/Widgets/Exporten; P3 SHA-identisches A/B mit RAM/CPU/Bytebudget; P4 globales Cross-Provider CAS/Fencing und P5 reale App/Widget/Export-Datennutzung mit mehrtägigem <60-min-P95. Drafts #600/#602 D2-Vollgebiet bleiben extern, keine kosmetische Scheinfreigabe.

**MID Gate:** finaler nicht-Draft Source-PR mit 1059+ Tests/alle Heavy → kontrollierter SHA-Bot-Merge → serverseitiges ZIP → vollständiger Installer Core/Heavy/Worker/Pages/Finalize → mid-stable-Promotion. Keine Direct-Writes oder alte Chat-Artefakte.

---

# MID v0.9.85.405 · Designaudit 1.8 Tag-3–7-Extremwetter: Ladepfad und Missing-Integrität

**Eindeutige Ausgangsbasis:** `main=mid-stable` v0.9.85.404 SHA `8cf0c99ecc0a4c6502c188a9ca108466b53bb128`, Installer #41339459410 vollständig grün einschließlich Core/Heavy, Worker, Pages, Finalize und Stable-Promotion. Fünf Rulesets aktiv, 1059 Pflichtregressionen, 38 normative Verträge. Der vorliegende Integrationsstand ist bis zum nachgewiesenen .405-Release nur ein Source-Kandidat.

**Ursprung und Parallelabgleich:** isolierter Draft #595 HEAD `5385616d01a59790b4a793cd042c55bb1c6eab82`, ursprünglich von .403 abzweigend. Fachdaten- und Testdateien waren auf .404 teilweise blobidentisch zur alten Stable-Basis; die geänderte .404-Extremwetter-ARIA-Kartenregion und .404-Worker-Version werden nachweislich bewahrt. Parallele RUC-/D2-Drafts #596/#597 bleiben unangetastet und nicht Teil dieser produktiven Änderung. Unveränderte gemeinsame WMO-/DWD-/MID-Meteorologieschwellen und amtliche Warnabgrenzung.

**P1 Ladezeit:** Begrenzte 2er-Request-Parallelität für das originale 16-Punkte-ICON-EPS-Raster und getrennten ECMWF-Böenfallback. Keine Änderung an Datendienst/Ensembleanzahl/Feldinhalt; erforderliche gemeinsame UTC-Laufachse und 65-%-Coverageschranke nachgewiesen. Validierter Stale-First-Cache mit echten Berechnungszeitstempeln statt Speicherzeit; nicht-blockierendes Aktualisieren und Mobile-Retry. Echte fehlende Einzelhazards und abgeschnittene +48…+168-h-Horizonte bleiben explizit fehlend und sind niemals Entwarnung.

**Auditdetails:** `docs/design/MID_DESIGN_AUDIT_1_8_EXTENDED_DAY3_7_LOAD_2026-11-01.md`; weiterhin offene A0–A5-, WMS-Original-, responsive Endgeräte-, Screenreader-/WCAG-, Kartenstart- und 24h-Warn-Zeitprüfungen nicht als abgeschlossen ausgeben.

**Freigabe:** Exakter finaler SHA, grüner Source-PR-Gate, kontrollierter Bot-Merge, serverseitiges ZIP, vollständige `install-mid.yml`-Gates, Worker/Pages/Finalize, Stable-Promotion. Bei Drift oder unbekanntem Prüfergebnis fail-closed.

---

# MID v0.9.85.404 · gebündelter Karten-, Extremwetter- und RUC-Read-only-Quellrelease

**Geprüfter Quellvorgänger:** GitHub `main=mid-stable` v0.9.85.403 SHA `e908b767a9db09df6f07afef86e471978807b5bb`; Source-PR #588 und vollständiger Installer #41331015688 (Core/Heavy/Worker/Pages/Finalize/Stable), fünf aktive Schutz-Rulesets, 1059 obligatorische Regressionen. Die `.403`-Stable bleibt maßgeblich bis zur vollständig erfolgreichen nächsten Promotion. Ausgangs-SHAs stets nochmals live prüfen.

**Karten und Designaudit A0–A5:** Der Fach-/Test-Batch aus Designaudit-Branch `chatgpt/v0.9.85.404-designaudit18-batch` Head `d9aecda53fba39d722b517f6c4db62ef98d52337` enthält 7 disjunkte Dateien, davon die exakt verifizierten früheren Karten-Idle-Preload-Blobs aus #589, ohne dessen veraltete `.403`-Spiegel. Nur im Browser-Leerlauf nach vorhandenem Ortsforecast werden die bestehenden JS-Chunks vorab angefordert. Diese reine Codeoptimierung erzeugt keine neuen Wetter-/WMS-/RUC-/Cloudflare-Requests und respektiert Data Saver, 2G, Offline, verborgenes Dokument sowie offene Suche/Drawer. Timer/Idle-Tasks abbrechbar, direkte Nutzer-Navigation unverändert.

**Weitere priorisierte Kartenbedienung:** Quellblobs aus eigenständigem Karten-Draft #594 HEAD `95d097434c6980b77e5bbf82d3190169f0e3d4fb`, auf identischer Stable-Basis für vier bislang unberührte UI-/CSS-Dateien SHA-identisch übernommen. Der bestehende obligatorische C14-Pflichttest enthält die fachlichen Assertions aus beiden alten Drafts (Idle-Preload UND Map-first/Legende). Absolute und relative Gültigkeitszeit und Mess-/Prognosephase stehen nun zusammen im bestehenden Legenden-Toggle; das zweite absolute MapLibre-Overlay wird nicht mehr gerendert. Beobachtungen/Parameter/Modelle und alle Sekundärfunktionen bleiben bedienbar; die Karte rückt vor die ausgeklappten technischen Optionen. Echte iOS-/VoiceOver-/WebGL-/Ladezeit-E2E-Prüfungen weiter offen.

**Stabiler Modell-Schalter für assistive Technik:** Der visuell kompakte `Modell an/aus`-Schalter behält den zugänglichen Namen `Modell / Messraster` und `aria-pressed`. Der originale Playwright-Bedienungstest bleibt unverändert und muss statt einer Abschwächung erneut vollständig auf dem aktualisierten Release-HEAD erfolgreich sein. Eine positive C14-Source-Assertion dokumentiert diesen Vertrag. Zuvor an dieser Bedieninteraktion gescheiterte Heavy-Shards sind ausdrücklich keine freigegebenen Tests.

**Extremwetter und NoData:** Ein einpassiger, memoisiert verwendeter Rasterstatus ersetzt mehrfaches Filtern und unterdrückt unnötige Kontur-/GeoJSON-Arbeit bei ungenügender Datenabdeckung. Das bestehende 65%-Langfrist-Admission-Kriterium bleibt unverändert, echte Null bleibt 0 und fehlende Wahrscheinlichkeiten sind Missing. Kein neues numerisches Ensemblemodell, keine Extremglättung und keine Veränderung an DWD-Warnungen/MID-Gefahrenabgrenzung. Die bestehenden obligatorischen Regressionsscripts C14 und Extreme-Modelled-Areas wurden um echte TS-Ausführung und negative Datenfälle ergänzt.

**Zusätzliche Fach-/Accessibility-Härtung:** Aus dem zweiten, parallel gespeicherten A0–A5-Designaudit-Release-Draft #592 HEAD `a21e20d3e1dec1469d26ef20c629c5a4391522fb` wurden vier strengere Fach-/Testblobs SHA-identisch übernommen. Als belegte Wahrscheinlichkeitsabdeckung gelten ausschließlich vollständige, vierstufige, finite numerische Vektoren von 0–100; Null ist zulässig, kaputte/fehlende/NaN/Infinity/-1/120-Werte sind Missing. Die weiterhin interaktive MapLibre-Karte wird als barriereärmer benannte Region statt als unzugängliches Ganzbild ausgezeichnet. Zusätzliche Negativtests im bestehenden Pflichtregressionspfad, keine veränderten Modell-/Warnwerte. WCAG 2.2 AA und VoiceOver auf realer Hardware weiterhin nicht attestiert.

**RUC-P3 Beobachtung:** Fünf ausschließlich lesende QA-/Workflow-/Dokument-Quellblobs aus PR #591 Head `702f0947ad89125d84f382ac9f78dd49eb3c4f68`. Native EPS20-Logphasen werden auf Herkunft, Vollständigkeit und Plausibilität geprüft, ohne Data Writer, DWD-Originale, 27h/20EPS-Ausgaben oder Produktiv-Flags anzupassen. Die offenen 168h-/GRIB-/Budget-/SLO-Qualifikationen bleiben offen und dürfen nicht als bestanden ausgegeben werden.

**Version und Rückwärtskompatibilität:** Quellcandidate v0.9.85.404, Xcode Build 405, alle verbindlichen Spiegel und externen/internen Hinweise konsistent. Altes Replit/ZIP/Chatmaterial nicht übernommen. 1059 Pflichtregressionen und Testshards bleiben verbindlich; kein Safety-/Releasegate reduziert. Performancezahlen aus dem früheren Firecrawl-Browser (~3s sichtbare Kartenkomponente ohne WebGL-Canvas) sind nicht als echte vollständige Kartenrenderzeit oder iOS-Feldmessung zu interpretieren.

**Freigabe:** Source-PR-Gate am letzten HEAD vollständig success → kontrollierter SHA-gebundener MID-Bot-Merge → serverseitiges Release-ZIP → `install-mid.yml` mit Core/Heavy/Worker/Pages/Finalize → Stable-Promotion. Kein generischer PR-Completion-Merge, kein direkter Schreibzugriff auf `main`/`mid-stable`, keine Force-/Admin-Umgehung, keine neue Paid-Service-Aktivierung. Dieser Abschnitt ist vor abgeschlossenem Installer **keine Erfolgsmeldung**.

---

# MID v0.9.85.403 · RUC P1-Observer-Fallback und P3-EPS20-Phasenmessung

**Freigabebasis:** verifizierte v0.9.85.402 auf `main=mid-stable` SHA `1888cb97149855aa8d63f74fecad9c4f245ee02d`, Source-Gate #41324209698 erfolgreich und Installer #41325206572 vollständig erfolgreich mit Core, Heavy, Worker, Pages und Finalize. Fünf aktive Rulesets und 1059 registrierte Pflichtregressionen.

**Originales P1-Quellmaterial:** Draft PR #586, Head `2a89bd2c7f1f20dad07c1bfd487af8886ed8ec4e`, exakt 3 Fach-/Test-/Workflow-Dateien blobidentisch und auf unveränderter .402-Dateibasis. Der ausschließlich lesende Observer akzeptiert erfolgreiches Watchdog-upstream-`schedule` oder `workflow_run`, fordert weiter `head_branch=main`, Herkunft aus demselben Repository, `conclusion=success`, vorhandenes Pipeline-Flag und Stable/Main/Checkout-SHA-Konsens. Keine Produktionsschreibrechte.

**Originales P3-Quellmaterial:** Draft PR #587, Head `d764d949710faf4e9ec84b0e1aab9fda25b03ad3`, exakt 4 Fach-/Test-/Workflow-Dateien blobidentisch und disjunkt zu #586. Unveränderter EPS-Writer mit getrennter `time.perf_counter`-Messung für Mitglieder-Packing, `eps_summary` und Summary-Packing; neue AST-/Originalpacker-Testfälle einschließlich Missing, echter 0, Chunk-Grenzen und exakt gleicher Ausgabebytes. Beide kanonischen/aktiven CI-Workflow-Spiegel jeweils bytegleich.

**Bereits erfolgreiche Fach-QA:** #586 P1/P5-QA #41322736069 und Telemetrie #41322736116, #587 EPS20-Quell-/Produktionspacker-Byteparität #41323676614 und Vitest #41323676702. Diese isolierten Tests sind KEIN Ersatz für die vollständigen neuen SHA-gebundenen Source-PR- und Installer-Gates.

**Unveränderte Meteorologie:** stündlicher deterministischer +0…+27-h-Kern/20 EPS, native 5-/15-min-Quellen, originales Raster, GRIB2-Bitmap-/Units-/Lead-/Akkumulations-/Missing-Gates, ungeschmälertes Extremwetter- und NoData-Verhalten, unter 900.000.000 Byte Pages-Budget, vorhandener Rollback und amtliche DWD-Warnungen. Keine Aktivierung eines zweiten Producers, der Fast-Lane, alternativer EPS-Quantile oder neuer Worker-/Client-Realtime-Pfade.

**Offen nach #541:** P1 mindestens 168 h originale, zensierte DWD-Erstverfügbarkeitsdaten; P2 unabhängige +0…+6-h-Fast-Lane samt vollständiger Echtdatenadmission; P3 SHA-identischer 27-h-/EPS20-/542040-Punkte-GRIB-A/B mit CPU-/RAM-/Budgetbelegen; P4 globales CAS-/Fencing-Single-Writer für jede zusätzliche Publikation; P5 tatsächliche Endgeräte-/Widget-/Export-Adoption und 60-Minuten-P95. Weiter `publicationAuthorized=false`, `productionEnabled=false` für Fast-Staging.

**Versionsspiegel:** v0.9.85.403 in Paket/Lock, MID_BASELINE (1059 Pflichtregressionen unverändert), Vertragsregister, Web-/Service-Worker-/Worker-/iOS-Status, Xcode CURRENT_PROJECT_VERSION 404, Nutzer- und technischem Changelog sowie Releasehinweisen.

**Release-Grenze:** Dieser Integrationsquellstand ist bis zum Abschluss der Pflichtgates nur ein Kandidat. Freigabe ausschließlich nach Source-PR-Gate auf exaktem Head → kontrollierter SHA-gebundener MID-Bot-Merge → serverseitiges ZIP → `install-mid.yml` mit Worker/Pages/Finalize → erfolgreiche Stable-Promotion. Niemals PR-Completion-Generic-Merge, Direktwrite nach main/mid-stable oder Gate-Umgehung.

---

# MID v0.9.85.402 · Designaudit 1.7 + kompakter Kartenarbeitsraum

**Release-Vorgänger:** vollständig erfolgreicher MID Installer #41319782471; `main=mid-stable` v0.9.85.401 SHA `00639856b5c1598cbccb837a3b63fbe57cc5d566`. Fünf aktive Rulesets, 1059 registrierte Pflichtregressionen. Nur SHA-verifizierte, disjunkte Source-/Testblobs von Audit-PR #580 (`edda2b400f1dc581da3c443bb3e968381527cab4`) und Karten-Draft #583 (`e359aa18dce94f1f4c98816539bc5e01edd43d4c`) übernommen.

**A1/A2:** Modellierte MID-Warnhinweise für mehrstündigen Regen, Schnee, Schneeverwehung, Frost und starke Wärme benötigen lückenlose vorhandene Stundenwerte und stimmige Zeitstempel. Fehlende Windrichtung bleibt unbekannt; echte 0° bleibt Nord. Eigene MID-Hinweise bleiben ausdrücklich getrennt von amtlichen DWD-Warnungen.

**A3/A4:** Karten-Workspace-Altpräferenzen werden ohne Datenverlust migriert; die relative Zeit wird durch eine lokale absolute bestätigte Gültigkeitszeit ergänzt; Beobachtungs- und Modellsteuerung wird kompakt mit vollständig erreichbaren Optionen, fokusfähigen Disclosures und 44px-Touchzielen angeordnet. Viewport-Gating wärmt Karte sinnvoll vor, belegt aber ohne HAR/TTFP keine gemessene Geschwindigkeit.

**Extremwetter-Performance:** Identische, SHA-verifizierte Quell- und Testblobs aus PR #585 HEAD `8eb408100e24e96c4645e9652b389339c134a088` vermeiden die doppelte Erstellung derselben Konturgruppe innerhalb eines unveränderten Datenobjekts. Separate Gefahr/Periode/neue Datenidentität rechnen neu; Schwellen, Wetterwerte, Warnsemantik und Missing bleiben unverändert.

**Laufzeitgate:** Run `41322391419` bestand alle acht Fälle von Heavy 2/3, aber überzog die 13-Minuten-Schrittgrenze. Die verpflichtenden 24 echten MapLibre-Browserfälle wurden verlustfrei auf die vorhandenen drei Pflicht-Shards 9/7/8 aufgeteilt. Der bestehende verpflichtende Regressionstest prüft disjunkte Vollständigkeit und 20 Memory-Zyklen. Kein Release-Gate entfernt oder weichgestellt; ein neuer voller Source- und Installer-Gate-Lauf ist zwingend.

**Gates:** Versionsspiegel `.402` (Xcode Build 403), User-/Internal-Changelog, QA und Fachverträge konsistent. Source-/Heavy-/Releasegates, Browsermatrix, echte Provider-WMS-/RUC-Originalklassennachweise, physisches iOS/VoiceOver sind nur dann bestanden, wenn gesondert SHA-gebunden erfolgreich protokolliert. Der Quellkandidat darf ausschließlich über den bestehenden kontrollierten MID-Pfad freigegeben werden.

---
# MID v0.9.85.401 · RUC P1/P5-Evidenz und inaktive P3-Quantil-Qualifikation

**Quellbasis:** v0.9.85.400 main=mid-stable SHA `a6c644fef9762ffad1f4f48a8ddfdf77d4fe2fe7`, erfolgreich veröffentlichter Installer #41311115993, fünf aktive GitHub-Rulesets, 1059 Pflichtregressionen. Diese Beschreibung ist ein SHA-gebundener Source-PR-Kandidat und kein Beweis der .401-Promotion.

**RUC-Vertragsgrenze:** Der 27h-/EPS20-MID-Produktionsalgorithmus, die amtlichen DWD-Warnungen und vollständigen NoData-/Bitmap-/Geometrie-/Einheiten-/Zeit-/Akkumulationsgates sind unverändert. PR #577 liefert ausschließlich SHA-authentifizierte, zensierte GitHub-Originalartefakt-Telemetrie und lesende Observer-Fallbacks; echte 168h-P95 und vollständige Echtdaten-Messabdeckung bleiben unbewiesen. PR #581 liefert ausschließlich einen inaktiven, byteparitätsgeprüften EPS20-Quantilkandidaten, dessen Full-GRIB-/542040-Rasterpunkt-, CPU-/RAM-/900MB-A/B-Parität noch nicht belegt ist. Die 0–6h-Fast-Lane bleibt `publicationAuthorized=false`; ein globales CAS/Fencing-/Single-Writer-Protokoll ist nicht freigegeben. Keine produktive Fast-Lane-/Worker-/R2-/Cloudflare-/Pages-Datenpfadmutation durch diese Änderung.

**Quellherkunft:** 18 anfänglich einzeln und untereinander nicht überlappend SHA-identisch übernommene Source-/Test-/Workflow-/Dokumentdateien aus PR #577 HEAD `b4f8ca34dd4b432978d661ca7b6ace864d5d97d4` und PR #581 HEAD `2fc42bb84b168b478cb82c88e319c9b042abd7eb` zunächst als identische Git-Blob-SHAs überführt. Danach wurden ausschließlich der neue Observer-Collector und seine Negativtests in diesem Integrationsbranch für gebündelte GitHub-REST-Artefaktseiten, API-Ratenlimits, 15min-Schedule-/Watchdog-Deduplizierung und tatsächliche Ereignisprovenienz gehärtet; diese Dateien haben deshalb nun bewusst eigene nachvollziehbare Git-Blob-SHAs. Parallele RUC- und D2-PRs einschließlich #578 bleiben unangetastet. Der eigene .401-Integrationsbranch benutzt ausschließlich autorisierte `chatgpt/v*`-Refs.

**Freigabegrenze:** Der Source-PR muss am letzten Head sämtliche Pflichtgates einschließlich 1059 Regressionen erfüllen, anschließend nur MID SHA-Bot-Merge, serverseitiges Release-ZIP, `install-mid.yml`, Worker/Pages/Finalize und Stable-Promotion. Weder generisches PR-Completion-Merge noch direkte Schreibrechte auf `main`/`mid-stable` autorisiert. Echte 168h-Frische, 60-Minuten-P95 und eine produktive P2/P3/P4-Freigabe dürfen vor Vorliegen der unabhängigen Datenbeweise nicht behauptet werden.

---

# MID v0.9.85.400 · Designaudit 1.6: persistierter Prognosehorizont und NoData-sichere Miniverläufe

**Quelle:** v0.9.85.399 `main=mid-stable` SHA `bba6006f50b5c279aebc0c5a40a812dc21c5d500`, Quelle PR #575, Installer #41305710537 vollständig `completed/success`; fünf aktive GitHub-Rulesets, 1059 Pflichtregressionstests, 38 registrierte Verträge. Der Quellkandidat steht ausschließlich auf `chatgpt/v0.9.85.400-audit16-horizon-nodata`. Kein Direktwrite auf `main`/`mid-stable`, keine Änderungen an RUC- oder Kartenarbeiter-Drafts.

**A3 Persistenz (#508):** Die bisherige `ForecastCockpit`-Ausweichwahl bei vorübergehend fehlenden 7-/14-Tage-Daten wurde durch ihren Speicher-Effekt als dauerhafte Benutzerentscheidung überschrieben. Der neue `forecastHorizonPreference.ts`-Vertrag trennt explizite Nutzer-/Navigationswahl von lediglich vorübergehend gerendertem Fallback. Nur eine ausdrückliche Auswahl persistiert; bei Datenwiederherstellung und ohne widersprechende gültige Navigation wird die präferierte Ansicht zurückgebracht. Invalid/blocked Storage kann diese Stelle nicht abstürzen lassen.

**A1/A2/A3 meteorologische Darstellungsintegrität (#523):** Miniverläufe für Kurzfrist-/7d-Temperatur bauen SVG-Pfade nur aus endlichen Werten. Bei missing/NaN/Infinity bleibt eine sichtbare Pfadlücke statt falscher Verbindung oder ungültiger Koordinate; fehlende Temperaturpunkte erzeugen weder Marker noch `NaN °C`-Tooltip. Regenmengen/Warn-/RUC-/Ensemble-Originaldaten bleiben unverändert. Saisonmodell-Legenden dürfen bei `ensembleMembers=0` nicht „Ensemble-Mittel“ behaupten.

**Nachweisgrenze:** Die bestehende obligatorische Return-State-Regression testet die tatsächlich kompilierten zwei neuen TS-Helfer und App-/Chart-Verdrahtung. Quell-/Build-/CI-Behauptungen erfolgen nur für konkret erfolgreiche GitHub-Gates auf finalem SHA. Vor Produktivfreigabe Pflicht Source-PR-Gate → SHA-gesteuerter Merge → serverseitiges ZIP → Installer → Worker/Pages/Finalize → Stable. Echte Hardware-iOS-/VoiceOver-/WCAG-AA-Zertifizierung sowie eine vollständige A0–A5-Matrix fehlen weiterhin.

---

# MID v0.9.85.399 · Designaudit 1.6: Wasserwetter-Missing-Intervalle, originale Saisonlinien und resiliente Tagesdetails

**Verifizierter Vorgänger:** v0.9.85.398 `main=mid-stable` @ `adf2a832bd7d66a9bb7c16ec6d9f4dcdedeff855`, Installer #41300031208 vollständig `completed/success`, fünf aktive Rulesets, 1059 bestehende Pflichtregressionen. Der anfänglich blockierte Integrationsversuch aus dem Vorgängerturn hat keine Branch-/PR-Refs verändert. Danach wurden auf erneuter, identischer Stable-Basis ausschließlich ein autorisierter `chatgpt/*`-Branch und Draft-PR #575 mit nachverfolgbaren Commits geschaffen. Keine konkurrierenden RUC-/DWD-/iOS-/Release-/Warnbranches geändert.

**Korrektur A0/A4 Wasserwetter:** `WaterSportsPanel.tsx` wertete bisher `finite(...).reduce(...,0)` bei fehlenden 1-/3-Stunden-Werten fälschlich als gemessene Niederschlagsmenge 0 mm. Der neue reine `sumCompletePrecipitation`-Guard erhält echte Null, weist ausdrücklich unverfügbare Komponenten ab und erfordert endliche nichtnegative Zahlen sowie fortlaufende stündliche Epochen. Für fehlende Teile ergibt der Guard NaN; die bestehende Niederschlagsformatierung zeigt `–` statt `0` und der sichtbare Intervallhinweis erklärt die Datenlücken. Keine geänderte WMO-Code-/DWD-Warnlogik oder unangemessene Glättung.

**Korrektur Linien und Zustandsintegrität:** Saisonvergleichs-Legenden tragen mittels SVG dieselben vier originalen Dasharrays wie ihre jeweiligen Modellkurven; keine rein farbliche Unterscheidung erforderlich. Der Tagesdetail-Einstieg wird bei blockiertem `localStorage` durch einen geschützten Read stabilisiert; Legacy-Key, 0/1-Status und stündlicher fester Aufklappmodus bleiben bestehen. Der initiale Layoutmodus und das Lesen der Favoritenreihenfolge sind ebenfalls gegen verweigerten Browser-Speicher geschützt, einschließlich Test des echten transpilierbaren Quellcodes. Bestehende obligatorische Regressionen `test-water-tide-matrix-081815.mjs` und `test-display-return-states-0985364.mjs` erweitert um ausgeführte TS-Helper-Qualifikationen, keine Testinventarverkürzung.


- **RUC-Workflow-Kompatibilitätskorrektur:** Der zusätzliche P1–P5-Evidenzjob war in beiden kanonischen/aktiven Workflow-Spiegeln versehentlich auf **exakt** v0.9.85.398 fest verdrahtet. Der positive Versionsvertrag akzeptiert nun nur eine vierteilige Version **ab** .398, weiterhin mit unveränderter Baseline-/Contract-Version-Synchronität, ≥1059 Pflichtregressionen, byteidentischen Workflow-Spiegeln, unveränderten Native-RUC-Negativtests und dem unveränderten `git diff --exit-code`/sauberem Arbeitsbaum. Keine Abkürzung von SHA-, Veröffentlichungs- oder Datenqualitätsgates; aktuelle PR-Checks müssen auf dem finalen SHA neu erfolgreich sein.

**Freigabegrenze:** v0.9.85.399 bleibt **Quellkandidat**, bis exakt sein letzter PR-SHA vollständig grüne Pflicht-Source-Gates, kontrollierter SHA-Bot, serverseitiges Release-ZIP, Installer mit Worker/Pages/Finalize und bestätigte Stable-Promotion belegt sind. Vor Abschluss dieser Kette weder produktive Version noch WCAG-2.2-AA-/iOS-/VoiceOver-Abnahme behaupten. Die Auditissues #523 und #508 bleiben für A0–A5 End-to-End-Abnahme, Provider-Originalklassen und echte responsive Geräteprüfung offen.

---

# MID v0.9.85.398 · RUC Data 1.3: P1–P5 gesicherte Evidenz, inaktive native 0–6h-Qualifikation

**Freigegebene Quellbasis:** v0.9.85.397 `main=mid-stable` SHA `9627f7a6fc1d71a4ca328f7c3f257c0fac7d0362`; Installer #41296481176 vollständig erfolgreich, einschließlich Core/Heavy, Worker, Pages und Finalize. Fünf aktive GitHub-Rulesets, 1059 obligatorische Regressionstests. Die .397-Missing-/NoData-Korrektur aus PR #572 einschließlich `src/extremeEvidenceNumeric.ts` bleibt erhalten, wird weder aus einem alten Draft überschrieben noch verändert.

**Exakte Portierung:** Fach-, Test- und die inaktiven Qualifikationsworkflow-Dateien aus gesichertem Draft #571 Head `ab327404f6f38aa12629242a4001c39fb2263386` wurden selektiv und per Git-Blob-SHA mit Ziel-Readback verifiziert. Ursprung #571: fachlich übernommene RUC-Drafts #565 (P2), #569 (P1/P3/P5), #542 (P4), alte Branches unangetastet; kein Reset/Rebase/Force-Push. Alle alten .397-Versionsspiegel/-Changelogs des Drafts wurden nicht übernommen; dieser Build hat eine frisch synchronisierte .398 Version.

**P1/P5 Observer-Korrektur:** Die viertelstündliche indexbasierte, lesende DWD-Verzeichnisprobe und ein separater Pages-/Worker-Readback liefern ein ausschließlich beobachtendes Ergebnis. Der Observer archiviert `ruc-observer-status-<run>-<attempt>.json` mit SHA-Konsens, tatsächlichen Stichproben und explizitem `release-drift-or-unverified-lineage`-Status. Der neue Fallback erzeugt auch beim Auschecken eines noch älteren Stable-Commits, auf dem das neue Statusmodul fehlt, ein konservatives **Nicht-Beobachtet**-Dokument, ohne synthetische Daten. Die Originalverzeichnisbeobachtung bestätigt weder GRIB-Feldwerte noch den exakten ersten DWD-Veröffentlichungszeitpunkt. P5 168-Stunden-Auswertung behandelt unbekannte/links-/rechts-/intervallzensierte Run-Slots und Lücken explizit, ohne ein SLO zu autorisieren.

**P2 bleibt strikt inaktiv:** Kein Scheduler, R2-/Cloudflare-Schreibrecht, Pages-Deploy oder Worker-/App-Konsument für die neue Fast-Lane. Die manuelle `mid-ruc-fast-lane-qualification.yml` verlangt aktuelle `main=mid-stable`-SHA und lädt originalen nativen DWD +0…+6h nur zur lokalen Python-/ecCodes-Qualifikation; stündlicher 12-Feld-Kern, native 5min TOT_PREC (73 Zeitpunkte) und 15min CAPE/CIN (25 Zeitpunkte), native Gitter-/Leadtimes-/Quell-SHA-/Einheits-/Bitmap-/Missing-/Budget-Abnahmen. Das lokale `ruc/fast/latest.json`-Staging ist `publicationAuthorized=false`, `productionEnabled=false`, `realtimeConsumerEnabled=false`; es darf nicht in die produktive `ruc/latest.json` oder den Worker/Fusion-Pfad gelangen. Das GitHub-Default-Branch-`workflow_dispatch` ist erst **nach** vollständiger .398-Promotion aufrufbar. Ein realer GRIB-E2E-Test muss danach gesondert dokumentiert werden.

**P3/P4:** Echte zeitliche GitHub-Wall-/Step-Lücken bleiben als **unattributed** ausgewiesen; SHA-identische DWD-GRIB A/B/CPU/RAM-Proben sind noch offen. P4-Qualifikationslogik ist rein lesend und sperrt jede bekannte laufende Produktion, auch wenn ein neuerer Lauf angekündigt ist, und ungültige Inventar-Fingerprints; sie ist **nicht** der geforderte gemeinsame authentifizierte Produktions-Lock/CAS/Fencing-Protokoll. Die produktive 27h-/20-EPS-Pipeline und ihre Rollback-/Warn- und Wahrheitsverträge sind unverändert.

**Qualifikations- und Releasegrenze:** Erst auf exaktem .398-PR-Head erfolgreich ausgeführte Fachtests/Source-Gates, 1059 Pflichtregressionen, normierte Verträge und alle MID-Bot-/ZIP-/Installer-/Worker-/Pages-/Finalize-/Stable-Gates erlauben die Bezeichnung als veröffentlicht. Weder 168h echte DWD-GRIB-/EPS20-Werte noch App-/Widget-/Export-Adoptionsbeobachtungen oder ein empirisches 60-min-P95 sind derzeit nachgewiesen. Kein Hintergrunddienst wird ohne eigenständige spätere Entscheidung aktiviert.

---

# MID v0.9.85.397 · Designaudit #523 P0: Keine fehlenden Extremwetter-Evidenzen als 0 anzeigen

**Verifizierte Source-Basis:** vollständig erfolgreich veröffentlicht v0.9.85.396, `main=mid-stable` SHA `d32201fbb541f4c5189e549c1250de0964bd61d1`, Installer #41292437081 completed/success und fünf aktive Rulesets. Alte Design-Draft #566 und parallele D2-/RUC-/ECMWF-Entwicklungen unangetastet.

**Meteorologische Fachkorrektur:** Der bisherige Extremwetter-Panel-Renderer enthielt `Number(metric.X)||0`, `Number.isFinite(Number(null))` und ähnliche Fallbacks, welche nicht vorhandene RUC-/EPS-/Gefahrenmetriken, Bodenerhebungen und teilweise Zeitfenster wie reale Nullwerte darstellten. Ein neuer rein lesender `src/extremeEvidenceNumeric.ts`-Guard unterscheidet einen echten endlichen 0-Wert strikt von `null`, `undefined`, leerem String, Boolean, NaN und Infinity. Wetterbeträge und Wind sind nichtnegativ, signierte Werte wie CIN bleiben möglich. Ohne verifizierte positive Akkumulationsdauer zeigt MID `Zeitraum nicht verfügbar`, nicht 1/6h. Fehlender Terrainwert wird nicht als 0 m oder ungeprüft als Tiefland etikettiert. Meteorologische Modellwerte, amtliche DWD/WMO-Warnungen, Wahrscheinlichkeiten, Worker/RUC-Pipelines und Extreme bleiben unverändert; keine Nullsubstitution oder Glättung.

**Qualität/Veröffentlichung:** Zwei Fachquellen und die bestehende obligatorische Extremwetter-Testdatei `scripts/test-extreme-outlook-startup-format-09661.mjs` mit real transpilierten Helperprüfungen. Keine neue externe Datenquelle oder Kosten. 1059/1059 Pflichtregressionen und 38 Normverträge unverändert. Vollständige SHA-gebundene Source-Gates → kontrollierter MID-Bot → serverseitiges ZIP → `install-mid.yml` → Worker/Pages/Finalize → Stable-Promotion erforderlich; bis dahin Quellkandidat, nicht Produktivversion. Browser-/CI ist kein realer iOS-/VoiceOver-Getest.

---

# MID v0.9.85.396 · Designaudit #523/#508 – WMS-Originalkartenexport und sichere Widget-/Kartenpräferenzen

**Source of truth:** v0.9.85.395 `main=mid-stable` SHA `bda6e60d37f2cac31b36e9993f5d6c045355d6ed`, fünf aktive Rulesets; erfolgreich veröffentlicht aus PR #564 durch Installer #41288744774. Exakt neun Fach-/Testblobs aus dem gesicherten Design-Draft #566, Head `1fa4e35ff970c7bb0dc68c737aec3123c2330932`, ohne Rebase, Reset oder Überschreibung fremder Arbeiten. Sechs gemeinsame ältere Fachpfade hatten dieselben Git-Blob-SHAs auf .394 und .395. RUC-/ECMWF-/Schneemodelle, Warnungen, produktive KNMI-Produkte und parallele Drafts sind unberührt.

**Echter A3-Export:** Das klassische sowie das gemeinsame Kartenmodul exportieren ein originales, einzelnes WMS-GetMap-PNG der im MapLibre sichtbaren geographischen Bounds mit dem angezeigten DWD-/ECCC-Layer, Stil, Modelllauf, gültigen Termin und Niveau, in derselben EPSG:3857-Projektion wie die bestätigten Kartenkacheln. Die dazugehörige Original-GetLegendGraphic-Abbildung wird verlangt und in der PNG-Datei unter Angabe von Quelle und Lizenzbezeichnung eingebettet. Maximal 1100×900 / 990000 Requestpixel, 12 MB pro Anbieterbild und 15 s Timeout, Abbruch bei geänderter Auswahl, fehlendem PNG oder Kartengeometriefehler. Keine aus Bitmap interpolierten Zahlen, keine fälschliche gemeinsame Basiskarte/Radar/Satelliten-/Warnkartenmontage, kein SVG-Vektorversprechen. Transparente Stellen sind nicht als reale 0 zu interpretieren.

**A4/A3 Persistenz:** Zehn Widgetoptionen schreiben bei tatsächlicher Wahl in den bewahrten v5-Legacy-Schlüssel und werden über lokale/tabübergreifende Events synchronisiert; alte Nutzerwerte einschließlich false, Wahl der Ansicht/Tage, Altschema-Migration und fehlgeschlagener Storage bleiben funktional. Automatische Widget-URL-Exporte speichern keine Nutzerdarstellung. Klassische Wetterkarten verwenden bestehenden `mid:weather-maps:v2`-Schlüssel sofort bei Auswahl für Modell, Produkt, Level, Basemap und Deckkraft, mit Cross-Tab-Sync und explizitem Missing-Level-≠-0. Kein zweiter konkurrierender Master-Store.

**Regressions-/Freigabegrenze:** 1059/1059 Pflichtinventare und 38 Normverträge weiterhin vorhanden; die beiden bereits verpflichtenden Tests `scripts/test-unified-map-layers-0985167.mjs` und `scripts/test-widget-ensemble-selector-098414.mjs` führen neue adversarielle reale TS-/Storage-Qualifikationen aus. Nachweis echter Source-Gate-/Core-/Heavy-/Browser-/Installer-/Worker-/Pages-/Finalize-Erfolge **erst nach Ausführung auf dem exakten Source-/Release-SHA**. Browser/Simulatorprüfungen sind keine echte iOS-/VoiceOver-Abnahme. Live-Provider-GetMap-/Legend-Readbacks, barrierefreie numerische Originalklassentabellen und vollständige Responsive-/A5-Matrix unter #523/#508 weiterhin offen.

---

# MID v0.9.85.395 – abgestimmter Cleanup und Zustandsintegrität (#564)

**Quellbasis:** v0.9.85.394 `main=mid-stable` `d3e8446673488dc23d104b86d376c918524fa0be`; fünf aktive Rulesets; letzte nachweislich vollständige Installer-Kette #41284233444. Alle 33 ersten Quelländerungen stammen von SHA-geprüften, auf der Stable-Basis unveränderten Source-Blobs aus Draft #543 @ `ce1d5b5aa8958c5cb0eb462ad3af94ec0f3692d4` und Draft #563 @ `1ccd4fb712b7912d2b64d1ba2cfea8d7cbefe638`; die alten Drafts bleiben intakt. Das RUC-Vollgebiet #561 und die KNMI-P4a-Produktivdekodierung bleiben unberührt.

**Änderungen:** Veraltete direkte Main-/Stable-Installations-/Analytics-Aktionspfade und KNMI-Diagnose-/Archivexperimente werden mit beiden kanonischen/aktiven Workflow-Spiegeln entfernt; Branch-Bereinigung auf Schutz-/Abstammungsprüfung, negative Pflichtregressionen und öffentliche read-only KNMI-Statusqualifikation gestützt. Klimafavoritenname/Saisonmetriken werden als dauerhafte UI-Auswahl ohne überschreibende Mount-Effects gespeichert, `false`/0 bleibt erhalten; Routenwetter-Toggles erhalten korrekte ARIA-Semantik. Keine WMO/DWD-, Modell-, Warnungs-, RUC-, Worker-Daten- oder physikalische Wertänderung.

**Releasegrenze:** PR #564 ist nicht automatisch freigegeben. Alle 1059 Pflichtregressionen, Source-Core-/Heavy-/Browser-/Build-, Versions-/Workflow- und Installer-Worker-/Pages-/Finalize-Gates müssen für den *exakten neuen .395-HEAD* tatsächlich erfolgreich sein, bevor `mid-stable` als .395 gelten darf. SHA-Fixierung, kein generischer PR-Merge, kein Admin-/Force-Bypass. Browser-Simulationen sind keine echte iOS-/VoiceOver-Abnahme.

---

# MID v0.9.85.394 · RUC-P3 Native-Downloader-Beschleunigung ohne Netzparallelitätszuwachs

**Verifizierte Source-Basis**: v0.9.85.393, `main=mid-stable` SHA `43cb36c07531b8d93418061aa1f075df5f6ac0fc` und alle fünf aktiven Rulesets. Der bisherige P3-Entwicklungszweig #557 war nicht veröffentlicht; nur sieben geprüfte Fach-/QA-Dateien auf dem neuen Source-Tree eingebracht. Parallele Drafts #542/#551/#554/#560/#561 nicht überschrieben.

Das bestehende vollständige 27-Stunden-RUC- und 20-EPS-Paket bleibt zwingend. Nur optionale Parameter können in zwei Gruppen unter unverändertem globalem Downloadthreadlimit laden. Alle DWD ecCodes-Kernwert-/Zeit-/Bitmap-/Geo-/NoData- und Native-Intervallabnahmen bleiben unverändert; optionale Fehlerdaten werden vollständig entfernt. HTTP-Pooling pro Thread, nicht über Threadgrenzen, mit Exit-Close; reale Phasendauern werden protokolliert. Der Produzent legt weiterhin nur lokal Kandidaten ab; kein neuer Datenpointer, kein Fake-Zeitpunkt, keine Warnungsänderung. Der alte 0–6h-Fast-Lane-Draft #542 bleibt unabhängig und nicht in Produktion.

**Source-/Release-Gate**: Erst nach tatsächlich grüner Quellprüfung am neuen SHA und vollständigem MID-Bot/Installer/Worker/Pages/Finalize erfolgreich veröffentlicht. Kein numerisch bewiesener Beschleunigungsgewinn ohne echte identische DWD A/B-Samples; keine 60min-P95-Zusage.

---

# MID v0.9.85.393 · echte GeoSphere-Schneemessungen: Missing ≠ 0

**Verifizierte Quelle:** v0.9.85.392, `main=mid-stable` SHA `74f39cc3ea371e8e1ddae5d09d16e77241864a32`. Vorgänger-Release Source-PR #556, Installer #41279397041 vollständig erfolgreich (Core/Heavy/Worker/Pages/Finalize); fünf Rulesets. Alte .392-Snow-PR #558 @ `fbd497ea87cb63a435aa15b6eed992466ebe8140` wurde wegen paralleler .392-Design-Promotion NICHT auf main gemergt. Code- und Testblobs selektiv, vollständig SHA-geprüft und ohne Rebase/Reset auf neuen Stable-Tree portiert.

**Ursache:** `Number(response.valueCm)` wandelte JSON-`null` aus einem `available:true`-GeoSphere-Worker-Response in 0 cm. Fehlende Stationshöhe/-Distanz konnte ebenfalls 0 vortäuschen; zukünftige Messzeitpunkte wurden nicht sicher abgegrenzt. Der neue Produktionshelfer `src/mountainSnowObservation.ts`, Blob `bfe059888f6fef1bb6b1eaca76b18ce59d3681d1`, akzeptiert nur echte endliche numerische Werte, reale 0 cm und eine valide Stations-ID. Stationshöhe und Höhendifferenz müssen tatsächlich vorliegen und innerhalb 2 m konsistent sein; Entfernung höchstens 25 km, Höhenunterschied ±350 m, Messzeit höchstens 3 h alt bzw. 15 min in der Zukunft. Lücken bleiben nicht verfügbar, nie 0.

**Tests:** Dieselben 32 dynamischen adversariellen Parserfälle sind im bestehenden obligatorischen `scripts/test-mountain-data-quality-0985110.mjs` verankert. Der isolierte Legacy-Loader `scripts/test-mid-079901-fixes.mjs` liest die echte Helper-Quelle statt eines ungeprüften Mocks. Der frühere .392-PR #558 bestand Source-Run #41279299993 vollständig mit 12 Pflicht-Gates, aber **dieses Ergebnis wird ausdrücklich NICHT für den neuen SHA wiederverwendet**. Vor .393-Veröffentlichung erneut komplette 1059 Source-/Core-/Heavy- und Installer-Gates, reale Worker-/Pages- und Stable-Promotion. Kein echtes iOS-Geräte-/VoiceOver- oder neuer TAWES-Live-Provider-Readback aus den Tests behauptet.

**Abgrenzung:** DWD-RUC, ICON-D2-Vollgebiet, ECMWF 0,1°, INCA/C-LAEF, weitere Schneestationen und Skybar bleiben unverändert; Warnungen amtlich getrennt. Technische Produktionsveröffentlichung ausschließlich über kontrollierten Source-PR → SHA-Bot → serverseitiges ZIP → Installer/Worker/Pages → Stable.

---

# MID v0.9.85.392 · Designaudit #523/A3: WMS-Legenden, Zugänglichkeit und Exportprovenienz

**Verifizierte Ausgangsbasis:** v0.9.85.391, `main=mid-stable` SHA `79b3a8cb995f780c863d6f4b1762155f80e09a15`, PR #553 / Source-Gate #41275254803 / Installer #41276158578 vollständig erfolgreich. Fünf Schutzrulesets. Parallele Drafts #555/#551/#554 und weitere RUC/Designarbeiten nicht überschrieben.

**Änderung:** Die beiden Kartenansichten behalten ausschließlich bestätigte DWD-/ECCC-WMS-Legenden für Produkt, Stil, Lauf, Zeitpunkt und Niveau. Das Originalbild kann über den gemeinsamen allowlist-geschützten Proxy separat in voller Größe betrachtet werden (44px-Touchziel, sichtbarer Tastaturfokus, kein `window.opener`). Bildfehler sind URL-gebunden. Die UI behauptet weder numerische Barrierefreiheit einer Bitmap noch eine vollständige WMS-PNG-/SVG-Exportfunktion. Native Modellkarten- und Exportdaten, RUC, DWD-Warnungen und meteorologische Zeitsemantik unverändert.

**GetLegendGraphic-Vertrag:** Der bereits existierende Proxy übersetzt die internen `layers/styles` bei echtem `GetLegendGraphic` in `layer/style` (Singular) und verhindert einen stillschweigenden Default-Stil. Diese bereits korrekte Transformation wird ab .392 durch denselben obligatorischen Kartenregressionstest geschützt. Die offizielle GeoMet-WMS-Dokumentation schreibt `STYLE` im Singular vor.

**Regressionen und Grenzen:** 1059 Pflichtregressionen in beiden Inventaren ungekürzt, 38 Vertragsregistereinträge. Echte DWD-/ECCC-Readbacks, verifizierte numerische Originalklassen, WMS-Exportparität und echte iOS-/VoiceOver-/Browser-/Viewport-Abnahme bleiben offen. Vollständiger Source-PR-Gate → kontrollierter SHA-Bot → serverseitiges Release-ZIP → `install-mid.yml` → Worker/Pages/Finalize → Stable-Promotion weiterhin zwingend; bis dahin kein Produktivrelease.

---

# MID v0.9.85.391 · Designaudit #523/A3: echte WMS-Anbieterlegenden in beiden Kartenansichten

**Live freigegebene Ausgangsbasis:** v0.9.85.390, `main=mid-stable` SHA `8a886b3695ca0ae6ae94e7c18b1bfeb790ddb0a2`; vollständig erfolgreiches Source-Gate #41244176018, SHA-gebundener PR #550 und Installer #41245171750 (Core/Heavy/Worker/Pages/Finalize). Fünf Rulesets aktiv.

**Geschützte Herkunft:** Fachliche Draft-Arbeit in PR #552 @ `5cbfa528680fbd0a23e07d63d039df4e80f7eecc` aus .389 stammt von sechs Git-Blobs; zur Integration auf aktuelle .390-Stable werden Änderungen gezielt, ohne Cherry-Pick der veralteten Basis, erneut angewendet. Insbesondere der .390-`weatherMapFrameReady`-Vertrag und die zugehörigen Negativtests bleiben erhalten. Zusätzliche Parität: `WeatherMapsPanel` zeigt die identische Anbieterlegende ausschließlich nach tatsächlich abgeschlossener WMS-Kacheldarstellung; ein Wechsel von Modell, Lauf, Gültigkeit oder Niveau verbirgt zuvor bestätigte Legenden bis zur neuen Kachelbestätigung.

**WMS-Provenienz:** `GetLegendGraphic` über bestehenden DWD-/GeoMet-Worker-Proxy ausschließlich für freigegebene Wetterkarten-Layer und syntaktisch gültige gewählte WMS-Styles. Keine externen Direkt-URLs, keine synthetischen Farb-/Wertklassen, keine Umdeutung als amtliche Warnungen. Provider-Fehler werden sichtbar als fehlende Legende statt als Nullwert behandelt. Nativer Raster-/Export-Skalenvertrag bleibt unverändert.

**Regression & Restabnahme:** Bereits verpflichtendes `scripts/test-unified-map-layers-0985167.mjs` erweitert um ausgeführte URL-/Allowlist-/Style-Tests und beide UI-Verkabelungen; unverändert **1059/1059** Pflichtregressionen einschließlich .390-WMS-Lauf-/ValidTime-/Level-Fällen und 24-Fälle-Browsermatrix. Echte provider-spezifische GetLegendGraphic-Readbacks und barrierefreie numerische Klassenbeschriftungen sind eigene Restpunkte: nicht als WCAG-2.2-AA- oder iOS-/VoiceOver-Abnahme aus Unit-Tests ableiten.

**Veröffentlichung ausschließlich nach** vollständigem Source-PR-Gate → kontrolliertem SHA-Bot-Merge → serverseitigem Release-ZIP → `install-mid.yml` → Worker/Pages/Finalize → `mid-stable`. Bis dahin Kandidat, kein Produktivrelease.

---

# MID v0.9.85.390 · Designaudit A3: WMS-Modelllauf-, Gültigkeits- und Höhenflächen-Gate vereinheitlicht

**Verifizierte Quelle:** v0.9.85.389, `main=mid-stable` @ `6e449be3baf13e9c33ec206864189dd4b580d482`; PR #549 und Installer #41240348162 vollständig erfolgreich mit Core, Heavy, Worker, Pages, Finalize. Fünf aktive Rulesets und 1.059 Pflichtregressionen erhalten.

**Ursache und fachliche Abgrenzung:** Die Legacy-Wetterkartenansicht verwendet `weatherMapFrameReady` und verweigert unbestätigte WMS-Metadaten, unbekannte Lauf-/Gültigkeitszeiten und nicht gelistete Vertikalniveaus. `UnifiedWeatherMap` verwendete bisher nur Layergleichheit, ausgewählten Termin, Lauf-String und URL, wodurch unvollständig qualifizierte WMS-Kachelanfragen möglich waren. Die vereinigte Ansicht verwendet jetzt **denselben** vorhandenen Validator, einschließlich korrekter akkumulativer Mindestvorlaufzeiten. Kein synthetischer Nullwert, keine automatische Fallback-Karte und keine Änderung der amtlichen Warnsemantik.

**Test:** Der bestehende verpflichtende `scripts/test-unified-map-layers-0985167.mjs` führt aus der echten TypeScript-Quelle transpilierte WMS-Validatorfälle für korrekten/fehlenden Lauf, Termin, Layer, Höhenfläche, Providerfehler und 6h-Niederschlagsfenster aus und erzwingt den korrekten Renderpfad in `UnifiedWeatherMap`. Beide Pflichtinventare unverändert **1059**. Echte Browser-/iOS-/VoiceOver-Gates dürfen erst nach konkreter Durchführung grün genannt werden.

**Releasegrenze:** `v0.9.85.390` ist erst nach vollständigem Source-PR-Gate, SHA-Bot, serverseitigem ZIP, Installer, Worker/Pages und Stable-Promotion veröffentlicht. Keine direkten Hauptbranch-Schreiboperationen.

---

# MID v0.9.85.389 · Designaudit #523: Modell- und Parameterauswahl bei Karten-Navigation erhalten

**Provenienz:** Ausgangsbasis ist veröffentlichte v0.9.85.388, `main=mid-stable` SHA `11c56661b371bf9c0da49d0836fcb548d46bf46f`, Installer #41236833866 vollständig erfolgreich. Die Quell-/Testblobs des auf .387 basierenden Drafts #547, Head `a73b9009172e0f778604314ecca7ea8bed53d8f1`, werden auf die danach freigegebene Stable neu integriert; unveröffentlichte Branches und weitere parallel laufende RUC-/KNMI-Arbeiten werden nicht umgeschrieben.

**Fehlerursache:** Der historische Wetterkarten-Einstieg löst `view:'models'` aus. Der bisherige Handler wertete dies wie den ausdrücklichen Summen-Einstieg aus, forderte `icon-d2-precipitation-totals` an und ließ `UnifiedWeatherMap` die Nutzerwahl auf `parameter:'totals',modelId:'icon-d2'` persistieren. Der neue Handler bewahrt bei `models` die vorhandene Wahl; nur `totals` fordert ein Summenprodukt an. Legacy-Migration wird auf einen tatsächlich gespeicherten `totals`-Wert ohne vorhandene Unified-Map-Einstellung beschränkt.

**Regressionsschutz:** Bereits obligatorischer Test `scripts/test-map-workspace-handoff.mjs` erweitert um aus TypeScript transpilierten Initializer-/Event-Handler-Test für Modell-/Summeneinstieg, Radar-Negativfall, historische Migration und vorhandene ICON-EU/Wind-Wahl. Beide bisherigen vollständigen Testinventare enthalten unverändert je 1059 Tests. Keine RUC-, Wetterwarnungs-, Zeit-/Feld-, Export- oder Worker-Produktionsänderung. Quell-/Unit-Prüfung ersetzt keine unabhängige Browser-/iOS-/VoiceOver-/Viewport-Abnahme.

**Freigabe:** Erst nach vollständigem Source-PR-Gate, SHA-gebundenem Bot-Merge, serverseitigem Release-ZIP, `install-mid.yml`, Worker/Pages und Stable-Promotion. Bis dahin ausschließlich Kandidat.

---

# MID v0.9.85.388 · DWD-RUC-Verfügbarkeit und Pages-/Worker-Frische lesend beobachten

**Ausgangsbasis:** `main=mid-stable` v0.9.85.387 bei SHA `83d5c1d9e7c0ce082242e71aec855d8319340169`, `install-mid.yml` #41232575766 vollständig `success`. Der unabhängige RUC-Entwicklungs-Draft #542 mit Head `a75716f567e4cf321cfc648de7ba1c8375ea3368` lieferte SHA-identische DWD-/Pages-/Worker-Beobachter-, Shadow-Qualifikations- und Testdateien. Die neue reine Messinfrastruktur wird auf dem bestätigten Stable-Code integriert; P2/P4/P5-Produktivteile verbleiben auf Draft.

**Meteorologische Korrektheit:** Verzeichnisanzeige belegt nicht die amtliche DWD-Erstpublikation. Poll-Abstände, lückenhafte GRIB-/EPS-Aussagen, tatsächliche Seiten-/Worker-Sichtbarkeit und nachgewiesene Endnutzer-App-Adoption sind getrennt; fehlende Daten werden niemals zu 0/„trocken“ umgedeutet. Die Diagnostik darf keine Warnungen, Modellfusion oder Fast-Lane-Pointer beeinflussen.

**Sicherheit:** Der neue 15-Minuten-Beobachtungsworkflow besitzt ausschließlich `contents: read`, schreibgeschützte Fremddatenproben, maximal 14 Tage Retention, keine eigenen Secrets, keine Workflow-Dispatch-, Worker-/Pages- oder Stable-Schreiboperation und gibt ausdrücklich kein ≤60-min-Produktions-SLO frei. Die bestehende 27h-/20-EPS-RUC-Produktion bleibt unverändert.

**Unverändert offene Aufgabe:** P2 echte aktive Fast-Lane-Atomizität/Rollback/Client-Parität; P4 authentische datengetriebene und doppeltabgeglichene Single-Flight-Steuerung einschließlich bereits extern gesperrter Tests; P5 168h historische Livebeobachtungen, P50/P90/P95 und App-/Widget-/Export-Adoption. Kein Source-Gate darf diese separaten Freigaben ersetzen.

**Releasepfad:** Nur SHA-gebundenes Source-PR-Gate → MID-Release-Bot → serverseitiges ZIP → `install-mid.yml` → Worker-/Pages-Prüfung → Stable-Promotion. Keine parallelen Design-PRs überschreiben; alle 1.059 bestehenden Regressionen bleiben verpflichtend.

---

# MID v0.9.85.387 · Designaudit A3: vollständige Tagesintervalle und PoP-NoData (Source-Kandidat)

**Verifizierte Basis:** v0.9.85.386 `main=mid-stable` SHA `b6eba7bea8a42bc78841955b3eeac8a392510d12`, Installer #41218322192 vollständig erfolgreich. Separater `chatgpt/v0.9.85.387-design-a3-precipitation-integrity`-Integrationskandidat; bis nach vollständig erfolgreicher Promotion **keine veröffentlichte Stable-Version .387**. Der parallele RUC-.387-Draft #542 bleibt gesichert und bedarf vor einem eigenen Release einer neuen Versions-/Stable-Koordination.

**Meteorologischer Vertrag:** A3-Tagesdetail verwendet für 3h-Niederschlag und PoP ausschließlich vollständige, gültige beitragende Intervalle; Missing bleibt Missing. Ersatz-Tagesprodukte aus stündlichen Werten benötigen lückenlose Originalintervalle zwischen echten lokalen 23h/24h/25h-Kalendertaggrenzen. PoP-Linien werden bei fehlenden Werten segmentiert, auch Tooltip, Stundenliste und ausgewählter Marker stellen 0 % nur bei gültiger Null dar. Die kanonische Tagesquelle bleibt vorrangig. Amtliche Warnfarben, WMO-Codes, Quell-/Modelllauf, Karten/WMS und RUC unverändert.

**Regressions- und Releasegrenze:** Neuer Pflicht-Test `scripts/test-design-a3-precipitation-integrity-0985387.mjs`; bisherige 1058 pro Inventar vollständig erhalten, jetzt 1059. Vollständiges Source-PR-Gate, SHA-gebundener Bot, serverseitiges Release-ZIP, `install-mid.yml`, Worker-/Pages- und Stable-Promotion bleiben zwingend; keine reale Geräteabnahme allein durch Quell-/CI-Prüfungen. Designaudit #523 bleibt für A1–A5, Widgets/Exporte und echte Accessibility-/Viewport-Nachweise offen.

# MID v0.9.85.386 · Designaudit A1/A2: bekannte Null von fehlenden Niederschlagsdaten trennen

**Quellenbasis und Integration:** v0.9.85.385 auf `main=mid-stable` SHA `1ade69f46b9bf77e9adaa360353ffacc7a0b967c` nach vollständig erfolgreichem Installer #41197737906. Feature-Herkunft: Design-Draft #538 SHA `f93203729414b8f706691fb5dce52008cbed99a4`, ausschließlich über geprüften Stable-basierten Integrations-PR #540. Die parallele Cleanup-Arbeit PR #543 und RUC-Shadow-PR #542 sind nicht Bestandteil dieses Quellstands.

**Meteorologischer Vertrag:** Die 90-Minuten-/24h-/7d-/14d-Darstellungen unterscheiden bekannte 0 mm / 0 % explizit von unbekannten/fehlenden Werten. Mengen und PoP müssen zum selben Vorwärtsintervall gehören; nicht endliche bzw. lückenhafte 24h-Beitragsintervalle sind unvollständig und dürfen nicht als trocken erscheinen. Fehlende 7d-Stundenmengen erhalten ein dezent gestricheltes Missing-Symbol statt Nullbalken. Die 14d-Ens-Visualisierung verwendet für unbekannten Niederschlagsstatus ein neutrales Markerzeichen; kein amtliches Warnsymbol.

**Release-Sicherheitsgrenze:** MID_BASELINE.json erhält alle 1.057 bestehenden Pflichtregressionen einschließlich `scripts/test-revision-parallel-matrix-0985385.mjs` und ergänzt `scripts/test-precipitation-availability-0985386.mjs` in beiden Inventaren auf jeweils 1.058. Vor Veröffentlichung sind vollständiger Source-PR-Gate, SHA-gebundener Bot-Merge, serverseitiges Release-ZIP, `install-mid.yml`, Worker/Pages und Stable-Promotion zwingend. Light/Dark-/Viewport-, iOS- und VoiceOver-Prüfungen dürfen ausschließlich mit tatsächlicher Evidenz als bestanden gelten. Designaudit #523 bleibt für appweite Seiten-/Export-/Widget-Checks offen.

# MID v0.9.85.385 · vollständige parallele CI-/Nightly-Revision mit SHA-Pin

**Geprüfte Ausgangsbasis:** Vor Änderungen waren `main` und `mid-stable` auf v0.9.85.384, SHA `4901049d973b14015959ee576ede49a9de6a6489`, identisch; fünf Rulesets aktiv. Der neue, ausschließlich auf `chatgpt/v0.9.85.385-revision-parallel` entwickelte Stand trennt die bisher 1056/1056 seriell im einen Job gestarteten Revisionstests nach Aufnahme des neuen Matrix-Vertragstests in 1057 verpflichtende Regressionen und zehn isolierte Runner-Gruppen: `core-1/4` bis `core-4/4`, `heavy-browser-state`, `heavy-native-map`, `heavy-mountain-visual`, `heavy-unified-map` mit 1/3 bis 3/3. Das bestehende disjunkte Inventar sowie alle 24 Browserfälle und die 20-Zyklen-Speicherprobe bleiben vollständig.

**Sicherheit und Geltung:** Der neue read-only SHA-Pin prüft bei zeitbezogenen Stable-Revisionen `main=mid-stable` und für Stable-Pushes den identischen Event-SHA. Alle Matrixjobs checken denselben Quell-SHA aus und verwenden den unveränderten Lockfile-/Build-/Browser-/VITE-Vertrag. GitHub-Matrix `fail-fast:false`; CI-/Nightly-Endprüfung verlangt alle Pflichtjobs `success`; keine Umdeutung übersprungener, ausgefallener oder unvollständiger Tests. Kanonische Datei `ci/github/workflows/mid-code-revision.yml` und aktive `.github/workflows/mid-code-revision.yml` bleiben bytegleich. Der neue Pflichtregressionstest `scripts/test-revision-parallel-matrix-0985385.mjs` schützt die Matrix gegen Auslassung und schwache Erfolgsbedingungen. Die sonstigen Source-Gate-, kontrollierten Merge-, serverseitigen ZIP-, Installer-, Worker-/Pages-, Stable-, Signatur- und Reuse-Gates bleiben unverändert. Der alte, nicht genutzte `task=install`-Altpfad wird nicht als Freigabe genutzt und bleibt gesondert zu bereinigen.

**Abnahme:** Die bisherige Push-Revision v0.9.85.384 #41190759637 dauerte 48:52, davon die vollständige Regressionssuite 2851,1 Sekunden mit dem Einzeltest `test-unified-map-layers-0985167.mjs` allein 1442,7 Sekunden. Frühere echte Source-PR-Matrixjobs bestätigten die Ausführung aller drei Map-Browsergruppen in separaten Runnern. Eine reale Verringerung der post-release Push- und Nightly-Laufzeit auf etwa 15–20 Minuten ist zunächst nur Hypothese und erst nach vollständig bestätigtem neuen Release plus mehrmaligem SHA-identischem A/B-Benchmark als Erfolg zu melden. Keine Freigabe von signiertem Artefakt-Reuse (#526) durch diese Beschleunigung.

# MID v0.9.85.384 · schreibgeschützte SHA-Prüfung der vollständigen Releasekette (Issue #526)

Verifizierte freigegebene Basis vor diesem Branch: `main=mid-stable` v0.9.85.383 @ `f14d4dc1b2bb4f75ba9fe45347415d2682225073`; fünf GitHub-Rulesets aktiv. Der ausschließlich lesende `tools/ci/release-chain-integrity.mjs` prüft bei **unabhängig aktuell beschafften** GitHub-Daten die exakten Source-PR- und Bot-Referenzen, Source-Jobpfad, PR-Base-/Merge-Parent, ZIP-only-Paketcommit, Installer-Run/Attempts, vollständige Core-/Heavy-/Worker-/Pages-/Stable-Gates, Stable-Parent sowie nicht doppelt gezählte GitHub-Wallzeiten. Bei unvollständigen/fremden/duplizierten Ergebnissen fail-closed; Tests mit negativen Provenienzfällen im obligatorischen `scripts/test-release-timing-0985376.mjs`-Pfad. Reproduzierbarer Vertrag: `docs/implementation/MID_RELEASE_CHAIN_OBSERVATION_384.md`. Keine Änderungen an produktiver Wetterlogik, RUC, UI, Worker- oder GitHub-Releaseworkflows.

**Klare Grenze:** Diagnostik ist keine unabhängige GitHub-Provenienz-Authentisierung, keine echte Sigstore-Signatur, keine Build-/Testartefakt-Gleichwertigkeit, keine Test- oder Releaseberechtigung. `signatureVerified=false`, `releaseAuthorized=false`, `reuseAuthorized=false` bleiben. Issue #526 bleibt für echten geschützten Signer-/Verifier-Lauf sowie signierte A/B-Ein- und Ausgaben mit voller Installer-/Worker-/Pages-/Stable-Gate-Parität offen. Kandidat darf erst über den regulären Source-PR-Gate, SHA-gebundenen Bot, serverseitiges ZIP, Installer und nachweisliche Stable-Promotion veröffentlicht genannt werden.

# MID v0.9.85.383 · RUC-Publikationsreadback gegen exaktes geprüftes 27h/20-EPS-Manifest

Verifizierte Stable-Basis `main=mid-stable` v0.9.85.382 @ `e539d4b0db4e84587af3aeef4fbc5c32e160142c`. Der DWD-RUC-EPS-Frühcheck aus .382 verwirft unvollständige Modellkandidaten bereits vor weiteren Downloads. Ergänzend prüft der RUC-Publish in .383 exakt die 28 stündlichen ValidTimes der vier Quellenachsen, die 20 Ensemblemitglieder und die unveränderte native Rastergeometrie gegen den bereits SHA-geprüften Snapshot auf Pages und im Worker. Fehlende, verkürzte oder typfalsche Zählungen sind nicht mehr anhand von Mindestzahlen zulässig. Der unabhängige meteorologische Vollbuilder, Codec/NoData, Retrybudget und vollständige Releaseketten bleiben unverändert. Reproduzierbar: `docs/implementation/MID_RUC_HEALTH_MANIFEST_PARITY_383.md` und `tools/ruc/test_ruc_health_check.py`. Keine produktive Freigabe vor vollständig bestandenem Source-/Installer-/Pages-/Stable-Pfad.

# MID v0.9.85.382 · DWD-RUC-EPS-Metadaten vor der teuren Modellaufbereitung prüfen

Quellbasis: `main=mid-stable` v0.9.85.381 @ `f91696cb3468730a4b4473c5ff1cc86b0ab57869`. Nach dem nachgewiesenen EPS-Mitgliederausfall des 04Z-Laufs am 31.10.2026 erfolgt die vollständige native Headerprüfung des DWD-RUC-EPS zuerst. Das verhindert nur unnötige Folgearbeit bei bereits im Header unvollständigen Kandidaten, ersetzt nicht den unabhängigen, vollständigen meteorologischen/NoData-/Bitmap-/Worker-/Pages- und Stable-Prüfpfad. Konkrete Negativtests und Grenzen: `docs/implementation/MID_RUC_EPS_EARLY_PREFLIGHT_382.md`. Sourcekandidat bis vollständig belegter regulärer GitHub-Releasekette.

# MID v0.9.85.381 · CI/CD-Phasenmessung und A/B-Nachweisgrenzen

Verifizierte veröffentlichte Basis `main=mid-stable` v0.9.85.380 @ `e6d70e1104bee5980ac5153fc99f59775756014e`, Installer 41123191600 vollständig success. Die bisher rein lesende Release-Timing-Diagnose erhält eine systematische sekundengenaue, parallele Intervalle nicht mehrfach addierende Aufschlüsselung für Queue, Setup, npm, Build, Core, Heavy, Bot, Releasepaket, Worker, Pages und Stable. Tatsächlich ausgeführte Runnersekunden, Vereinigungswallzeit und Spannweite inklusive Leerlücken bleiben auseinandergehalten. Pro Workflow/Phase werden nur vollständig beobachtete erfolgreiche Läufe in P50/P95 aufgenommen, Missing/Skips/Retries explizit getrennt. Adversarielle Node-Regressionsbelege werden im bereits verpflichtenden `scripts/test-release-timing-0985376.mjs`-Pfad ausgeführt. Keine Tests entfernt, keine neue Releaseberechtigung, keine Artefakt-/Prüfungswiederverwendung, keine Produktmeteorologie geändert. Dokumentiert unter `docs/implementation/MID_CICD_PHASE_OBSERVATION_381.md`; Phase-2-Sigstore-Live-Abnahme und Phase-4-echte identische-Tree-A/B/Reuse-Gleichwertigkeit aus #526 weiterhin offen. Kandidat bis vollständig bestätigter regulärer Source-PR/Installer/Stable-Pfad.

# MID v0.9.85.380 · geschützte Signaturbeobachtung unabhängig gegenprüfen

Quellbasis `main=mid-stable` .379 @ `c4fd1c79d0b7272b7998c79cd88d445b5681e81d`, Installer 41118131439 vollständig erfolgreich. Der bisher nur manuelle geschützte Source-Signaturpilot bekommt einen zweiten, ausschließlich lesenden Signaturverifikationsjob, der erst nach bestandenem Signing GitHub-Artefaktbytes, echte Sigstore-/SLSA-Signaturidentität, Run-/Attempt-/Workflow-/Main-SHA, vollständige Pflicht-Source-Jobs, PR-/Tree-/Stable-Provenienz und 24h-Gültigkeit anhand frisch abgerufener GitHub-Daten prüft. Ein unvollständiger, überholter, doppelter oder fremder Beleg führt immer zu einer Ablehnung. Originaler Signierer und unabhängiger Verifier halten strenge getrennte minimale Rechte. Keine Source-/Installer-/Worker-/Pages-/Stable- oder meteorologische Regression wird ausgelassen. Die unveränderte Pflichtparitätsregression lädt neue adversarielle Negativtests. `releaseAuthorized=false` und `reuseAuthorized=false` bleiben zwingend. Ein realer Signaturlauf nach Promotion sowie identische-Tree A/B-Artefakt-/Test-Wiederverwendungsqualifikation sind ausdrücklich weiter offen (#526); dies ist kein Freigabenachweis für produktiven Reuse. Technische Evidenz: `docs/implementation/MID_PROTECTED_SIGNATURE_VERIFICATION_380.md`. Sourcekandidat bis vollständiger regulärer Releasekette.

# MID v0.9.85.379 · isolierter geschützter GitHub-Source-Attestierungs-Pilot

Verifizierte Basis `main=mid-stable` v0.9.85.378 @ `745ee5945fd90a11614400016efb78965da08d71` mit Installer 41106636347 vollständig success. Selektive SHA-gebundene Übernahme von neun ausschließlich diagnostischen CI/Sicherheits-Qualifikationsdateien aus Draft #530 Head `b043b9348171f0b2af2cbbd6b6f5bc4f963a8881` auf eigenständigem `chatgpt/v0.9.85.379-protected-attestation-pilot`, ohne Draft-History-Änderung. Signatur-Pilot nur manuell auf echtem geschütztem `main`; die offizielle voll-SHA-gepinnte `actions/attest`-Aktion attestiert einen unabhängig mit read-only GitHub-API überprüften Run-/PR-/Quellbaum-/Jobbeobachtungsbericht, kein PR-Code wird ausgeführt. Der signierende Job allein besitzt minimales `id-token:write` und `attestations:write`; kein Releasezugriff. Versuchsweise signierte Beobachtung ist **nicht** die vollständige vertragliche Artefakt-/Build-Attestierung, darf keine Tests/Worker/Pages/Stable-Checks ersetzen und schaltet weder Build- noch Test-Reuse frei. Vertrag, Fachlogik und Designs unverändert; Version, iOS-/Worker-/PWA-/Web-Spiegel synchron. Details und Negativtests: `docs/implementation/MID_ARTIFACT_REUSE_QUALIFICATION_378.md`; offene Sicherheits-/A/B-Kriterien: Issue #526. Release nur über SHA-gebundenen Source-PR-Gate → botgeschützten Merge → Server-ZIP → unabhängigen Installer → Worker/Pages → Stable-Promotion.

# MID v0.9.85.378 · appweite Diagrammlinien und NoData-Zeichnung

Verifizierte Stable-Basis `main=mid-stable` .377 @ `44f5d02b0374b275e423e43233addff91d4eeb82`, vollständige Release-Gates der .377 bestätigt. Selektive Codeübernahme aus bestehendem Design-Draft #524 nur für SHA-identische, seit .373 nicht geänderte Verbraucher; die ursprünglichen Draft- und Attestierungs-Branches bleiben unangetastet. Gemeinsame Linien-/Farbsemantik für 24h/7d und kumulierte Niederschlag-Datenlücken in 14d: Missing niemals als 0, keine synthetisch durchgehenden Linien, echte 0 mm erhalten, Modell-/ENS-/Zeitsignale nicht umgeschrieben. Dateien, zweifache obligatorische Regression und Provenienz in `docs/design/MID_PARAMETER_LINE_AUDIT_0.9.85.378.md`. Alle Version-/Worker-/PWA-/iOS-Spiegel für .378 synchron. Nur Source-Kandidat bis vollständiger Source-PR-Gate → SHA-Bot → Server-ZIP → Installer → Worker/Pages → Stable-Nachweis. Kein Design-Draft wird vorzeitig selbst veröffentlicht.

# MID v0.9.85.377 · Build-Parität und reproduzierbare Laufzeitdiagnose

Basis main=mid-stable `.376` @ `c8ec5614a5d2b6833b87029e59d048ef90029c2d`. Installer 41074944208 vollständig erfolgreich, Worker-Smokegate mit unverändertem produktivem .372-Worker, Pages und exakte Stable-Promotion belegt. SHA-gesicherte getrennte Eingänge Draft #527 `093f112cdcbb93104aa5b31d7cfc497f9cff9e72` und Draft #528 `6d2a4c317226af60747ffcd8b8176ab59de192f3`; vollständige gemeinsame .377-Versionierung und Baseline erst im Integrationszweig. Design-Draft #524 unverändert.

Belegter Source-Cache-Engpass (605–606s, account-egress-Limit) durch explizites package-manager-cache:false am unveränderten Node-/Action-Pin entfernt; npm ci und alle Tests bleiben verpflichtend. Laufzeitdiagnose lädt frühere Run-Versuche, erkennt zwischenzeitlichen Attempt-/Head-/Statuswechsel und zählt tatsächlich identische Jobausführungen nur einmal. Skipped-Zeitstempel und unvollständige Messungen dürfen keine künstlich kurzen Perzentile erzeugen. Runnerzeit ist gemessene Jobzeit, keine Kostenabrechnung. Nach erfolgreichem Installer erfolgt eine rein lesende Diagnose. Ein isolierter Doppelbuild vergleicht alle Dateien und Größen sowie Source-/Tree-/Lockfile-, Node-/npm-/Runner-/VITE-Fingerprints. Vor-/Nachprüfung schützt Source- und Umgebungsbindung; Pfad-/Duplikat-/Symlink-Gegenproben. Zeitabhängige Build-Identität separat gegen Source und vollständigen Asset-Digest validiert; vollständige Bytegleichheit und zusätzliche Nutzinhaltgleichheit explizit getrennt ausgewiesen. Kein signierter Attestierungs- oder Testsprungvertrag und keine Wiederverwendungsfreigabe aus einem Fingerprint. Der Source-Bot erhält die dokumentierte queue:max-Warteschlange; bestehende Installer-Supersession und alle SHA-/Worker-/RUC-/Pages-/Stable-Gates bleiben unverändert. Nachweis docs/implementation/MID_RELEASE_QUALIFICATION_377.md. Nur Kandidat bis vollständiger Source-/Installer-/Stable-Abnahme; #526 bleibt für attestierte Wiederverwendung und echte A/B-Serien offen.

# MID v0.9.85.376 · Installer-Core parallel, Updatepakete sicher planen

Sourcekandidat auf verifizierter freigegebener Basis `main=mid-stable=.373` @ `05798c4134431a5fb0455ef5f71441b4a7051e38`. Draft #524 `.374` @ `3eabc7c53ccf2dfe71f359ae22598692c19555b9` bleibt separat; `.375-ensemble-nodata-a11y` zeigt auf unveränderte Stable-Basis und enthält zum Prüfzeitpunkt keine eigene Änderung. Keine dieser Arbeiten wird überschrieben oder integriert. .376 ist die eindeutige Versionskennung dieses unabhängigen CI-/Diagnosekandidaten, keine behauptete Veröffentlichung.

Vier vollständige disjunkte Installer-Core-Shards verwenden dieselben bisherigen unveränderlichen SHA-/Manifest-/Byte-Snapshots. Separater Build/Audit/Worker-Syntax/iOS-Core und sechs Heavy-Jobs bleiben Pflicht; Install/Worker/Pages/Stable benötigen alle erfolgreichen Verifikationsgruppen. Rein lesende Laufzeitmessung und Release-Train-Vorprüfung ergänzen den Prozess ohne neue Rechte. Explizites `candidateMode: draft-planning` erlaubt SHA-gebundene Inventarisierung geschützter Drafts, ohne deren Ready-Status zu verlangen oder irgendeinen Merge zu autorisieren. Dateiumbenennungen, vollständige Inventare, Branchfamilie und erneute Remoteprüfungen schützen die Planung. Der Provenienzpilot prüft eindeutige Job-IDs, Head-SHAs, konkrete Run-Attempts und erneute Ref-/PR-/Run-Metadaten. Keine attestierte Build-/Testergebniswiederverwendung und keine Testsprünge aktiviert. Nachweis und verbleibende A/B-/Artefaktqualifikation: `docs/implementation/MID_RELEASE_EFFICIENCY_376.md`, Issue #526.

Veröffentlichung nur Source-PR-Gate → SHA-Bot → Server-ZIP → install-mid.yml → betroffene Worker/Pages → Stable. Vor jedem Ready/Release den live Stable-/Parallelstand erneut prüfen; bei tatsächlichem Drift neu integrieren und vollständig prüfen. Keine gemessene neue P50/P95 oder physische Geräteabnahme behaupten.

# MID v0.9.85.373 · RUC-Snapshot-Wiederverwendung SHA- und quellvertragsgebunden vorab prüfen

Basis: bestätigtes main=mid-stable v0.9.85.372 @ `e8e8c60ecc36447dbd21cde239fac06d58314a7d`. Der RUC-Workflow 41040092625 scheiterte korrekt am unveränderten strengeren Snapshot-Kompatibilitätsvertrag, weil ein .371-Producer über Release .372 mit geändertem Worker-Vertrag erneut zugelassen werden sollte. Der vorgeschaltete `tools/release/ruc_resume_preflight.py` vergleicht beim identitätsgesicherten Kandidaten nun die **gleichen quellrelevanten Git-Dateipfade** wie `prepared_snapshot.compatibility`, einschließlich voller Worker-Unterteile, Daten-/Codec-/RUC-Code, ForecastFusion, RUC-Workflowvertrag und Abhängigkeits-Lockfile. Nur originalvertraglich normalisierte reine Versionsspiegel dürfen abweichen. Quelle nicht als Git-Ahn oder Historie/Quelle unklar bedeutet keine Wiederverwendung, sondern regulären Rebuild. Bestehender vollständiger `prepared_snapshot.admit`-Validator, Freshness, NoData/Bitmap, SHA, verlustfreier End-to-End-Codec, 900-MB-Budget sowie Worker/Pages-Stable-Gates werden nicht geändert. Vollständiger Nachweis `docs/implementation/MID_C53_RUC_RESUME_PREFLIGHT_373.md`. Keine Datenfrische- oder Produktionspublikation ohne eigenen erfolgreich absolvierten RUC-Run behaupten.

# MID v0.9.85.372 · WMS-Kartenkombinationen an veröffentlichte Quellen gebunden

Quellbasis `main=mid-stable=v0.9.85.371` @ `76fef22a9f10af06faa0566a01a93df150f2cdf9`. MID prüft für beide Modellkarten-Auswahlansichten die WMS-Layer und vorhandenen Zeit-/Lauf-/Höhenebenen in einem Worker-GetCapabilities-Snapshot je Anbieter. Nur ein authentifiziert erfolgreicher Providerkatalog darf einen Layer als `absent` oder aktuell ohne unverzichtbare Felddimension qualifizieren; Fehler bedeuten `unchecked`, erhalten gespeicherte Auswahl und native Raster. Die Kartenzeichnung für zeitgebundene WMS-Prognosen erfolgt erst bei nachweislich passendem Layer, Modell-INIT, ValidTime und ggf. Level. Ereigniszeitbezogene Nowcast-Karten bleiben fachlich unabhängig vom Modelllauf; leere Gefahrensignale und NoData sind keine Nullen. Die bestehende physikalische/geografische ICON-D2/RUC-Gebietsprüfung #446 wird nicht umgangen; generische WMS-Katalogverfügbarkeit ist kein Nachweis flächendeckender Pixel. Technische Evidenz `docs/implementation/MID_C53_MAP_AVAILABILITY_372.md` und neue Production-Regression im Pflichtinventar; ergänzender, explizit optionaler Live-GetMap-Auditor. Jede Veröffentlichung ausschließlich Source-PR-Gate → SHA-Bot → Server-ZIP → Installer → Worker/Pages → Stable.

# MID v0.9.85.371 · aktuelles deterministisches Open-Meteo BOM ACCESS Global stillgelegt

Basis `main=mid-stable` .370 `e27f5256c3c5d41348adbb3a7b85c22c9d473a5a`. Offizielle Open-Meteo-Quellen dokumentieren nach 26.06.2025 18 UTC keine weiteren Datenläufe für `bom_access_global`. Das Modell wird aus aktuellen deterministischen Forecast-Kandidaten und dem Worker-Fusions-/globalIds-Pfad entfernt. Modelle der unabhängigen Familien, BOM Ensemble `bom_access_global_ensemble`/`bom_access_global_ensemble_mean`, saisonales ACCESS-S2 und historische Provenienz bleiben unverändert. Vollständige kanonische Quellen und generierte Worker-/Frontend-Spiegel auf v0.9.85.371 synchron; neuer Selektions- und Quellenvertrag `scripts/test-openmeteo-bom-retirement-0985371.mjs`, Nachweis `docs/implementation/MID_C53_OPENMETEO_BOM_371.md`. Keine Modellgewichtung, meteorologischen Parameter, amtlichen Warnungen, RUC-Daten oder Wetterphasen geändert; GeoSphere AROME/C-LAEF-Umstellung weiterhin fachlich zu qualifizieren. Veröffentlichung ausschließlich über Source-PR-Gate, kontrollierten SHA-Bot, Server-ZIP, Installer, Worker/Pages und Stable-Promotion.

# MID v0.9.85.370 · begrenzte RUC-Wiederaufnahme im Watchdog

Basis main=mid-stable .369 `1470dc1ec3cf740ffec56e05e895aa92dfaf2bdb`, Installer40966776369 vollständig erfolgreich. #352: Der Watchdog wählt bei tatsächlichem Datenrückstand aus höchstens zehn jüngsten, maximal90min alten authentifizierbaren Producerläufen ein vollständig aufbereitetes unveränderliches Artefaktpaar. Der bestehende resolve_reuse-/reuse_run_id-Pfad bleibt einzige Zulassung; keine Neuberechnung, kein neuer Publishpfad. Frühere Wiederaufnahmeversuche bilden eine konservative Barriere gegen Wiederholungsschleifen. Aktive Läufe,18min-Cooldown, Main/Stable-Gleichheit, volle Byte-/Frische-/Vertrags-/Decoder-/Pages-/Worker-Abnahme bleiben unverändert. Sourcekandidat bis vollständiger Releasekette; tatsächlicher Betriebsnachweis separat. Nachweis docs/implementation/MID_C53_RUC_RESUME_370.md.

# MID v0.9.85.369 · Schnee-Summenfenster und Ereigniszeit trennen

Basis main=mid-stable=.368 `22ff7dc962378ebebe03d1a0e572585a8b4239f7` nach erfolgreichem Installer40961989406. Selektive Integration der fachlichen Änderungen aus Draft #516; dessen veraltete .367-Versionierung wird nicht übernommen. #515: Schnee-Gültigkeit an tatsächliche Schneestunden binden, keine erneute probabilistische Vorverlängerung, trockene Kalendertage schützen. Kanonisches Weather-Fragment und Aggregat synchron. Produktionshelper-, vollständige Hazard-/EPS- und tatsächliche Profilselektor-Regression in test-snow-exposure-0985369.mjs. Keine geänderten Mengen, Warnschwellen oder amtlichen Warnungen. Sourcekandidat bis vollständiger MID-Releasekette. Nachweis docs/implementation/MID_C52_SNOW_EXPOSURE_369.md.

# MID v0.9.85.368 · Anzeigepräferenz und Datenverfügbarkeit

Verifizierte Basis `main=mid-stable=317a07ecb842d40de82d67c04abfb25ecfc8eaf0`, veröffentlichtes .366. #508: 250-m-Nutzerwunsch getrennt vom aktuellen frischen, ortsgebundenen Datenangebot; kein automatischer persistenter Reset bei Metadata-/Netzfehlern. Gemeinsame Kartendetail-Snapshots mit atomaren Teiländerungen, synchroner Speicherung und Abonnements; 24h-Profillegende nutzt gemeinsamen dauerhaften Präferenzvertrag mit Legacy-0/1-Vorgabe. Modelllinien-Disclosure dauerhaft. Keine meteorologische Mengen-/Gewichts-/Warnänderung. Parallel-Draft #516 (.367 Schnee) unverändert erhalten; keine überlappenden Änderungen übernommen. Technischer Nachweis `docs/implementation/MID_C52_DISPLAY_AVAILABILITY_368.md`. Nur Sourcekandidat bis Source-Gate → SHA-Bot → ServerZIP → Installer → Worker/Pages → Stable.

# MID v0.9.85.366 · kanonische Karten- und Ensembleanzeige

Verifizierte Stable-Basis `v0.9.85.365` `723ef0e11f87963a47aee8a9df8a3c757d07d7ae`, bei Beginn `main = mid-stable`; offene Draft- und Abhängigkeits-PRs geprüft. Nur der Integrationsbranch `codex/v0.9.85.366-display-state-integrity` wird verändert, kein ZIP und kein direkter Schreibzugriff auf main/stable. Vollständiger fachlicher Nachweis: `docs/implementation/MID_C51_DISPLAY_DURABLE_366.md`.

`mid:composite-settings:v3` ist die kanonische Quelle; ein veraltetes `mid:composite-layers:v3` darf eine gültige explizite Auswahl `false` nicht überschreiben. RadarPanel synchronisiert gleichzeitige Ansichten und speichert Patches gegen aktuellen Stand, UnifiedWeatherMap verwendet die dauerhafte Lesebrücke statt stale Mount-Snapshot. Ensemble-UI-Präferenzen bleiben von löschbaren Wetterdaten-Caches getrennt. Keine Änderung der Meteorologielogik, der amtlichen Warnsemantik, RUC-Gewichte oder Produktiv-Schneedaten. Jeder Release benötigt erfolgreichen Source-Gate → Bot-SHA-Merge → serverseitiges ZIP → Installer → Worker/Pages → Stable.

# MID v0.9.85.365 · Sourcekandidat / Recovery nach blockiertem .364-Installer

Freigegebene Basis bleibt .363 `f0ccf4a448b5281a7bfc795d687544c06439104b`; bekannter main-Kandidat .364 `11733c934f8ac60ff109f8b7f175d5bf4fc6f9ef` hat zwei Installer-Core-Fehlschläge ausschließlich beim Chromium-Start. .364 wurde nicht veröffentlicht. Der .365-Branch beginnt auf Stable .363 und übernimmt den exakt geprüften .364-Source-Tree `007001fd25e5973c42e32e62f01f5e708c716b55`, ohne ZIP. Bestehender Source-Gate prüft ausdrücklich das Main-Alt-ZIP fehlgeschlagener Installer separat. Bekannte Lineage, kein unbekannter Drift oder direkter main/stable-Schreibzugriff.

Zusätzliche konkrete Rückkehrzustände in Bergwetter/Radar/Stundenliste/Pollen und Entfernung automatischer Präferenz-Resets. Ortssuche übernimmt validierten Mountain/Push-Browserstartvertrag: maximal zwei frische Profile, begrenzte45s-Startphase, unveränderte12s-UI-Waits/volle12-Fall-Matrix und Fault-Injection gegen fälschlich grüne Tests. Details `docs/implementation/MID_C51_DISPLAY_INVENTORY_RECOVERY_365.md`. Keine meteorologische Quelle oder Gewichtung geändert. Veröffentlichung erst nach vollständigem neuem Source-/Bot-/ZIP-/Installer-/Worker-/Pages-/Stable-Nachweis.

# MID v0.9.85.364 · Ansichts- und Parameterkontinuität

Verifizierte freigegebene Basis .363 `f0ccf4a448b5281a7bfc795d687544c06439104b`, main=mid-stable. Gemeinsame Präferenzen mit stabilen Objekt-Snapshots, sofortigen Writes und aktueller Quelle bei parallelen funktionalen Updates. Stunden-/Tagesdetails getrennt, bestehende Legacy-Parameter validiert, weitere Auswahlzustände in Klima/Karten/Extremwetter/Wasser/Route/Langfrist erhalten. Nachweis und QA-Grenzen `docs/implementation/MID_C51_DISPLAY_RETURN_STATES_364.md`. Keine meteorologische Quelle oder RUC-Gewichtung verändert. Nur Kandidat bis vollständigem Source-/Bot-/ZIP-/Installer-/Worker-/Pages-/Stable-Nachweis.

# MID v0.9.85.363 · dauerhafte Anzeigeauswahl

Basis .362 `7ced6f011d14e42b6bc9e79ccbb7cd237abbc9f8`. Validierte sofortige Speicherung zuvor flüchtiger Ensemble-/Karten-/Trend-/Pollen-/Klima-Schalter. Technische Abnahme und offene App-Gesamtinventur: `docs/implementation/MID_C51_DISPLAY_PREFERENCES_363.md`. Keine neue meteorologische Quelle, keine Gewichtänderung. Nur Kandidat bis vollständigen Source-/Installer-/Worker-/Pages-/Stable-Gates.

# MID v0.9.85.362 · gemeinsame native Plugin-Patchqualifikation

Verifizierte Stable-Basis: .361 `3b158eaf9634faa70c5c290da2171248dbf923bc`, main und mid-stable identisch. Sechs kompatible Capacitor-Plugin-Patches aus #474 werden mit neu erzeugtem Lockfile, strikten Versionsverträgen, ausführbaren Adapterprüfungen und nativer Synchronisierung gemeinsam qualifiziert. Core/iOS/CLI, React, MapLibre, Lucide und meteorologische Fachlogik bleiben unverändert. Nachweis: `docs/implementation/MID_C50_NATIVE_PLUGINS_362.md`. Kein physischer Geräte-/Signierungsnachweis. Source-Kandidat bis vollständigem Source-Gate → SHA-Bot → Server-ZIP → Installer → Worker/Pages → Stable.

# MID v0.9.85.361 · transaktionale First-Writer-Sicherheitsdiagnostik

Verifizierte Stable-Basis: v0.9.85.360 `c59004ec6a0858f4111d68abc716b5fb5c66b4be`. `scripts/lib/secure-diagnostics.mjs` behält den exklusiven 0600-First-Writer-Claim bei, schreibt sofort ein gültiges strukturiertes JSON und stellt die finale Diagnose über ein privates Stage-Verzeichnis und atomaren Rename bereit. Fehlgeschlagene Collector-Promises, zyklische/fehlende Payloads werden in datensparsame Fehlerflags statt in leere Dateien oder ungefilterte Fehlermeldungen überführt. `scripts/test-security-diagnostics-0985347.mjs` prüft parallele Schreiber, laufenden Claim, Symlinks, Screenshots, Dateirechte und Timing-Artefakte. Technischer Nachweis `docs/implementation/MID_C53_SECURITY_DIAGNOSTIC_0.9.85.361.md`. Der WebKit-CSS-Paritätsbefund im ersten Source-Gate führte zusätzlich zu einem begrenzten Animationsframe-/Layout-Stabilitätsnachweis vor den unveränderten computed- und Pixel-Assertions in `verify-fourteen-css-production-0985339.mjs`; bei weiterhin unterschiedlichem Layout bleibt das Gate rot und meldet den ersten DOM-Knoten. Keine CSS-Produktivänderung. Kein meteorologischer Algorithmus, keine Datenquelle und kein Gate gelockert; Alert-Instanzen #490 bleiben ohne konkreten Scanstatus offen. Release erst nach vollem Source-Gate → SHA-Bot → ZIP → Installer → Worker/Pages → Stable.

# MID v0.9.85.360 · datensparsame, vollständige Widget-CDP-Netzwerkdiagnose

Basis: veröffentlichtes `mid-stable` .359, SHA `f2400bdf8dbf1f8371451cf01cda13930bdf4707`. Der Widget-Capture startet mit privatem Browserprofil auf `about:blank`, aktiviert die CDP-Network-Domain und navigiert dann zur Widgetseite. Dadurch wird auch der erste Wetterabruf im Diagnosefenster erfasst. `tools/widget-export/network-diagnostics.mjs` verarbeitet Request, HTTP-Antwort, Fertigstellung, Fehler und Redirects, behält aber nur fest begrenzte kategorisierte Summen. URLs, Koordinaten, Zugriffstokens, Header und Bodies werden nicht gespeichert. Der exklusive Erstfehlerbericht bleibt unverändert geschützt. `scripts/test-widget-network-diagnostics-0985360.mjs` prüft 429, 504, DNS, Timeout, Abbruch, Redirect, Bufferlimit und Datenleck-Gegenfälle. Keine meteorologischen Quell-/Feld- oder Worker-Algorithmen verändert. Veröffentlichung erst nach komplettem Source-PR-Gate, SHA-Bot-Merge, neuem serverseitigem ZIP, Installer-Regressionen, Worker/Pages und `mid-stable`-Promotion. Keine echte reproduzierte Provider-Timeout-Ursache oder Geräteabnahme behauptet.

# MID v0.9.85.359 · zusammengefasste Actions-Wartung

Basis: veröffentlichte .358 `53198841d90c9e4cbbe4b5eb53b39cd1e64693da`. PRs #475–#477 werden selektiv über kanonische Workflowquellen und synchronisierte Spiegel integriert. Vollständige SHA-Pins, unveränderte Berechtigungen, Snapshot-/Release-Gates und erforderliche Tests. Keine Wetter-/Browser-Timeoutänderung. Veröffentlichung erst nach vollständiger regulärer Releasekette.

# MID v0.9.85.358 · farbreines Skybar-Grundband

Basis: freigegebene .357 `a9bc9b7e429e4d0d10d67e0ebc4d8e35d1d2caf1`. Der gemeinsame Renderer erhält für Gelb und Grau vollständig deckende Grundfarben; die Ausprägung bleibt ausschließlich an den unveränderten vier Balkendicken erkennbar. Direkte Sonnenscheindauer und Wolkenlücken bleiben in den Titeln fachlich getrennt. Quadrat-Klassenfarben, Sonnenränder, Missing und Niederschlagslagen bleiben erhalten. Nachweis: `docs/implementation/MID_C50_SKYBAR_COLORS_358.md`. Nur Source-Kandidat bis vollständigem Source-Gate → SHA-Bot → Server-ZIP → Installer → Worker/Pages → Stable.

# MID v0.9.85.357 · astronomische Skybar-Zustände in hohen Breiten

Basis: freigegebene .356 `4595367c3439639b25c7decd23d39d57ab66ed92`. Polartag/-nacht ohne tägliche Ereignisse, einseitige und über Mitternacht angeordnete Sonnenereignisse werden im gemeinsamen Astronomiekern und der Kurzfristinterpolation bestimmt. Kein erfundener Sonnenzeitstempel, kein meteorologischer Mengen-/Schwellenwechsel. Nachweise und Abnahmegrenzen: `docs/implementation/MID_C49_SKYBAR_POLAR_357.md`. Veröffentlichung erst nach vollständigem Source-Gate, SHA-Bot, Server-ZIP, Installer, Worker/Pages und Stable-Promotion.

# MID v0.9.85.356 · ECMWF-Originaldatenqualifikation

Basis: veröffentlichte .355 `48c4016d0b98244cb08aa560aa42b14d6c6754a7`. Selektive Integration des lesenden #433-Piloten mit drei Zyklen und vollständigem Zell-/Bitmap-/Geometrienachweis. Keine Produktivaktivierung; Source-, Installer-, Worker-/Pages- und Stable-Gates bleiben erforderlich.

# MID v0.9.85.355 · Installer-Recovery und Bergwetter-Klickvertrag

Basis: veröffentlichter Stable `c53dc8442abe4038fbc039e1b88432fdace831b7` / .353. Reparaturzweig vom früheren .354-Source-Merge `a0ce578e6ec439d30ef3affb48a228d8face0cea` (direkter Stable-Nachfolger), nicht vom installerroten Main-ZIP-Commit `ed25c9c4853cefef50bcba4f90e81e50a1a11805`. Neue echte CDP-Hit-Tests, Renderframes, Fehlermeldungen und Wind-Einheiten-Persistenz bei unveränderten Wetterdaten. Zusätzlich SHA-gebundener Source-ZIP-Provenienzguard, echte Git-Negativproben, byteidentische Release-Notiz unter docs/releases/ sowie isolierter zweiter Chromium-12s-Startversuch für unverändert vollständige Push-UI-Browsermatrix. Vollständiger Nachweis: `docs/implementation/MID_C53_RELEASE_RECOVERY_0.9.85.355.md`. Veröffentlichung ausschließlich nach Source-Gate, SHA-Bot, Server-ZIP, Installer, Worker/Pages und Stable-Promotion. Bis dahin unveröffentlichter Kandidat.

# MID v0.9.85.354 · Skybar: Quelltypen vor der Darstellung validieren

Basis: freigegebene v0.9.85.353, `main = mid-stable = c53dc8442abe4038fbc039e1b88432fdace831b7`. Im produktiven `src/detailSkyBar.ts` konnten `Number(false)`, `Number(true)`, `Number([])` und `Number([0])` einen tatsächlich fehlenden Bewölkungs-/Sonnenscheindauerwert als 0/1 deklarieren. Der zentrale `skybarFiniteMeasurement`-Prüfer akzeptiert ausschließlich finite Zahlen und nichtleere numerische Strings. Gemeinsame visuelle Renderpfade, Niederschlags-Tooltip-Sonnenbezug und `detailSkyBarHourCells` verwenden dieselbe Validierung. Echte 0, Schwellen, Werte/Intensitäten, Epoch-Intervalle, Solarpartitionen und Niederschlags-Overlays bleiben unverändert.

`scripts/test-skybar-invalid-observation-0985354.mjs` prüft produktiven Code über esbuild, einschließlich Missing/Bool/Array/Objekt, echter 0 und 65 % Bewölkung, Sonnenschein, Regen-Overlay, 15-min-Slots und DST. Kein Live-Geräte-/VoiceOver-/PNG-Gate aus Unit-Tests abgeleitet; #374 bleibt offen. **Nur Source-Kandidat**: Veröffentlichung ausschließlich über SHA-gebundenes Source-PR-Gate → kontrollierten Bot-Merge → Server-ZIP → Installer → Worker/Pages → mid-stable.


### Fachlich abgegrenztes Browser-/Release-Zuverlässigkeitspaket (weiterhin .354)

Der vollständige Source-Core des ersten .354-Kandidaten zeigte drei **veraltete Quelltext-Vertragsassertions** zur bisherigen direkten Cloud-/Sunshine-Konvertierung; die produktive meteorologische Logik und alle fachlichen Klassen bleiben unverändert. Alle drei Tests prüfen jetzt die einheitliche Typvalidierung einschließlich fehlender Werte. Der Core erzielte im zweiten Source-Lauf 1027/1028 Tests vor dem Fehler in `test-weather-profile-skybar-pills-097723.mjs`. Das Mountain-Heavy-Gate scheiterte in diesem Lauf vor dem UI-Test, weil Chromium seinen vorher reservierten und bereits wieder freigegebenen CDP-TCP-Port nicht rechtzeitig erreichte. Die Browserprüfung `scripts/test-mountain-visual-acceptance-18213.mjs` verwendet jetzt `--remote-debugging-port=0`, `DevToolsActivePort`, `browserStartDiagnostics`, zufällige private Profile und `localCdpEndpoint` für Loopback-Endpoint-Validierung. Der echte Bergwetter-Screenshot-/Touch-/Overflow-/Zeit-/Saison-/Wettertest bleibt vollständig erhalten. `scripts/test-mountain-browser-cdp-startup-0985354.mjs` schützt sichere Portsemantik, ungültige Portdateien, stderr-/Prozessexitdiagnostik und die vollständige Browsermatrix. Das Paket ersetzt keinen echten erfolgreichen CI- und Geräte-Test. Keine dynamischen Wetterdaten, Modellwarnungen, Original-Extremwerte, Produktions-Runner-Timeouts oder MID-Releasepfade wurden geändert.

**Sicherheits-QA-Gate-Konsolidierung (weiterhin .354):** Im vollständigen dritten Core-Lauf auf `c6b70a380963f721f3f315bbe9019ebca233a3e2` waren 1028/1029 Tests erfolgreich; nur die ältere Security/Pollen-Regression `scripts/test-security-pollen-maintenance-0985128.mjs` verlangte noch die inzwischen bewusst entfernte `reserveLoopbackPort`-Vorreservierung und verbot gleichzeitig jede `DevToolsActivePort`-Auswertung. Der korrigierte Sicherheitsvertrag bewahrt die strukturierte `Runtime.callFunctionOn`-Argumentübergabe, erzwingt Browser-eigene Port-0-Bindung, explizites Loopback, Isolation und Startdiagnostik und führt **ausführbare Negativtests** für acht manipulierte CDP-URLs (fremde Hosts, Ports, Credentials, Pfade, Query und TLS-Fehlprotokoll) sowie sechs ungültige Porttypen/-grenzen gegen das unveränderte `localCdpEndpoint` aus. Die Weiterentwicklung ist weder Lockerung noch ersatzweise Abschaltung eines Sicherheitstests: Sie testet die tatsächliche neue Sicherheitsinvariante statt den alten Quellstring. Der neue Source-Gate-Lauf muss weiterhin vollständig grün sein, bevor gemergt oder veröffentlicht wird.

**Vollständige CI-Zuverlässigkeitsreparatur (v0.9.85.354):** Der bisher monolithische Core-Regressionsteil überschritt auch nach SHA-identischem Retry die bestehende 15-Minuten-Step-Grenze, obwohl bis zu 950/1029 Regressionen keine Assertion fehlschlug. Statt Grenzwerte anzuheben oder Prüfungen zu überspringen, laufen nun sämtliche **1030 Core-Regressionsskripte** in vier disjunkten, isolierten GitHub-Actions-Jobs mit je unverändert streng begrenztem Teststep (13 Minuten). Der getrennte Source-Core prüft weiterhin Dependencies, RUC-GRIBs, Produktionsbuild, Worker, iOS-Hülle und Release-ZIP; alle sechs bisherigen Heavy-Jobs bleiben verpflichtend. Der finale SHA-gebundene Gate-Aggregator verlangt zusätzlich den Erfolg **aller vier Core-Subshards**, Source-Core und Heavy; fehlende, abgebrochene oder gescheiterte Teile verhindern jede Veröffentlichung. Die lokale Komplettprüfung `MID_REGRESSION_SHARD=core` bleibt erhalten. `scripts/test-core-regression-isolated-matrix-0985354.mjs` prüft die verlustfreie Zuordnung sämtlicher **1036** Skripte, die Spiegelgleichheit der Quellworkflows und das Fail-closed-Gate. Der neue 20-Minuten-Jobrahmen deckt Node/Python-Installation und Build ab, ohne die 13-Minuten-Teststep-Grenze zu erhöhen. Keine amtlichen Quellen, Warnstufen, meteorologischen Werte oder Release-Berechtigungen werden verändert; Produktivfreigabe bleibt an vollständige Source-/Installer-/Worker-/Pages-/Stable-Nachweise gebunden.

**Abnahme- und Browserstart-Resilienz des vollständigen CI-Pakets:** Der erste tatsächliche Vierer-Core-Lauf bestätigte 3/4 disjunkte Core-Gruppen vollständig; in Gruppe 4 meldeten zwei bestehende Tests noch die alten Quelltextverträge `MID_REGRESSION_SHARD=core` beziehungsweise das kombinierte Source-Core-Zeitbudget. Beide Prüfungen sind nun ausdrücklich auf die neue Architektur umgestellt: SHA-gebundene vierteilige Abnahme, unveränderte RUC-20-min- und Source-Build-15-min-Grenzen, einzelner Core-Regressionsteststep mit 13 Minuten, Pflicht-Python-Umgebung und negatives Fail-closed-Verhalten bei fehlenden Subshards. Der unabhängige Bergwetter-Heavy-Test traf erneut einen sporadischen Chromium-CDP-Starttimeout **vor** seiner UI-Ausführung. Er verwendet deshalb maximal **zwei kontrollierte Chromium-Startversuche mit jeweils eigenem sauber zurückgesetztem privatem Browserprofil**, selbst gewähltem Loopback-CDP-Port, jeweils 45 Sekunden Startup-Budget und Exit-/stderr-Diagnose. Ist auch der zweite Versuch fehlerhaft, bleibt der Heavy-Test rot; alle nachfolgenden sechs Viewports, Light/Dark, NoData-, Einheiten-, Wetter-, Overflow- und Touch-Assertions müssen unverändert vollständig ausgeführt werden. Der gezielte negative Browser-Startup-Vertrag wurde entsprechend ergänzt. Keine meteorologischen Werte, Tests, Security-Rulesets, Release-Bot- und Installer-Authority-Gates werden gelockert. Diese Vorbereitungen erfordern ein erneutes vollständig grünes Source-/Installer-Gate; zuvor keinerlei .354-Veröffentlichung behauptet.

# MID v0.9.85.353 · originale Niederschlags-Zeitstempel gegen boolesche und leere Quellfelder absichern

Basis: veröffentlichte v0.9.85.352, `main = mid-stable = 5eb42a39c1d6051ea6201b014b61696896f2ad37`. Die allgemeine `src/precipitation.ts::precipitationSampleIntervalSeconds` nutzte bislang `finiteOrNaN`, das `false` und Whitespace-Strings über `Number(...)` zu `0` umwandeln konnte. Eine einzelne unvollständige Startgrenze bei gültigem Endzeitstempel konnte daher als mehrstündige Akkumulation statt als fehlende Quelle behandelt werden. Dies ist besonders bei 15-min- gegenüber 60-min-Stufen und der DWD-konformen Einordnung von Regen relevant. Der epoch-spezifische Prüfer akzeptiert nun nur finite Zahlen und nichtleere numerische Strings. Gültige vollständige Originalintervalle behalten Vorrang; unvollständige Grenzen verwenden weiterhin den vertraglichen Fallback (default 3600 s, von Aufrufern bei Bedarf explizit gesetzt), aber niemals eine erfundene 1970-Startzeit. Der allgemeine `finiteOrNaN` für andere physikalische Messgrößen bleibt unverändert.

`scripts/test-precipitation-invalid-interval-epochs-0985353.mjs` testet beide Zeitgrenzen inklusive `false/true/null/undefined/Whitespace/NaN/Infinity/Objekte`, 15-/60-Minuten-Quellen, gültigen Epoch-0-Zeitpunkt, echte Nullmenge, WMO-Regenintensität, nachgewiesene Fallback-Semantik und 23-/25-Stunden-DST mit den echten Produktionsfunktionen. Keine Änderung an DWD-Warnungen, offiziellen Datensätzen, RUC-Codierung, Icons, CSS, Widgets oder Exportformaten; weder Intervalle noch Mengen/Extreme werden geglättet. Die noch ausstehende reale Device-/VoiceOver-Prüfung ist getrennt unter #374 dokumentiert. Veröffentlichungsfreigabe nur nach vollständigem Source-PR-Gate, SHA-gebundenem MID-Bot, Server-ZIP, Installer, Worker-/Pages-Gates und Stable-Promotion.

# MID v0.9.85.352 · Skybar: unvollständige Zeitintervalle nicht als 1970 behandeln

Basis: veröffentlichte v0.9.85.351, `main = mid-stable = 6cc5a8df4d1184ac7a918df60dff31fa49f5a0f8`. Die gemeinsame `detailSkyBar.ts`-Intervallbewertung lässt die JavaScript-Konvertierung `Number(null)` oder `Number('')` derzeit `0` ergeben. Bei nur einseitig vorhandener Intervallgrenze kann das ein unzulässiges Sechsstundenmaximum statt des tatsächlich gelieferten 15-/60-Minuten-Abstands verursachen. Die zentrale Epoch-Validierung akzeptiert jetzt nur finite numerische/nichtleere Stringwerte, verwendet explizite Akkumulationsintervalle nur bei vollständig validen Grenzen und ansonsten vorhandene Original-Nachbar-Epochen. Die gleiche Validierung schützt gezeitete und solar geclippte Teilstücke vor 1970-Falschanfängen. Meteorologische Werte, echte Nullen, Intensitätsgrenzen, Nacht-/Tagesklassen und originale vollständige Intervalle bleiben unverändert.

Der neue Produktionsrenderer-Regressionstest `scripts/test-skybar-partial-timestamp-0985352.mjs` deckt Null/Empty/Undefined/False-Startfelder, 15/60-Minuten-Provenienz, gültige explizite Intervalle, fehlendes Ende, echte NoData/Cloud, 23-/25-Stunden-DST und Geometrie-/Overlay-Parität ab. Vollständige SVG-/Browser-/Widgets-/WKWebView- und physische iOS-/VoiceOver-Abnahmen aus Issue #374 bleiben offen. Keine DWD-/ECMWF-Originaldaten- oder RUC-Lauf-Gates verändert.

Dies ist nur eine Kandidatenbeschreibung: Erfolg und Veröffentlichung erst nach vollständigem Source-PR-Gate, kontrolliertem SHA-gebundenem Bot-Merge, Server-ZIP, `install-mid.yml`, Worker-/Pages-Gates und tatsächlicher Stable-Promotion bestätigen.

# MID v0.9.85.351 · Start-CSS-Größenbudgets mit gebauten Einstiegsassets verbinden

Basis: veröffentlichte v0.9.85.350, main = mid-stable = `aed2fbcef692fe1c744c13a73abe05091c8ac041`. Der erfolgreiche Installer #1938 zeigte ein initiales `index-zGVL3eqU.css`-Asset mit 1.757,93 kB roh. Der frühere, dokumentierte CSS-Coverage-Stand aus #344 betrug 253.294 B gzip-9 / 178.104 B Brotli-6; diese historischen Werte dürfen ausdrücklich nicht als aktueller Netztransfer oder Paint-Zeitwert ausgegeben werden. Die für .351 qualifizierten Grenzwerte müssen im vollständigen Source- und Installer-Build auf der tatsächlichen aktuellen Artefaktausgabe bestanden werden; bei Scheitern weder Limits lockern noch Tests auslassen.

Die vorhandene `scripts/check-build-budget.mjs` berechnet bereits alle aus `dist/index.html` direkt referenzierten CSS-Summen. `MID_PERFORMANCE_BASELINE.json` macht zusätzlich zur verschärften gzip-Grenze auch die bereits berechneten Roh- und Brotli-Kennzahlen zu harten Limits. `scripts/test-initial-css-budget-contract-0985351.mjs` prüft getrennte Assets, Duplikate, dynamische Ausschlüsse und Missing-/External-Fail-Closed. Keine produktive CSS-Kaskade oder Meteorologiedaten geändert.

Offen bleiben Browser-Parität, echte Lade-/Render-Latenzmessungen und Modul-CSS-Split aus #344, Skybar #374, Security-CodeQL-Status #490, RUC #352 und Originaldaten-/Budgetgates DWD/ECMWF #446/#434. Kein Release-Nachweis vor SHA-gebundenem Source-PR-Gate → Bot-Merge → ZIP → Installer → Worker/Pages → Stable.

# MID v0.9.85.350 · 7-Tage-Skybar: echte Solarpartitionen statt fester Segmentzahl

Basis: veröffentlichte v0.9.85.349, `main = mid-stable = 51043685a263393fcb72a6275f8c59a31e72202f`. Nach der publizierten Wochen-Solarfenster-Reparatur (.342) prüft die erweiterte Bestandsregression `scripts/test-skybar-week-solar-0985342.mjs` exakt 168 unveränderte einstündige Quellintervalle, 14 reale Sonnenereignisse und ihre 182 tatsächlichen geometrischen Teilintervalle; `SkyBarSegmentsSvg` behält auch bei identisch zusammenhängendem Farbband jeden Einzel-Tooltip. Zusätzlich werden 168 Niederschlagsakkumulationen unverändert übernommen, Missing bleibt sichtbar fehlend, klares Tagesgrundband übermalt keine astronomische Nacht, und beim DST-Herbstwechsel bleiben beide Stunden einschließlich korrekter Sonnen-Teilungen erhalten. Der Test prüft Produktionsrenderer-Funktionen; das Produkt selbst bleibt identisch.

Die Regression darf nicht durch eine pauschale Annahme „ein Segment je Stunde“ ersetzt werden. Vollständige reale Touch-/Accessibility-/Export-/WKWebView-Abnahmen bleiben unter Issue #374 separat offen. Die Originaldaten- und Budgetgates für DWD-Vollgebiet (#446) und ECMWF (#434) bleiben ebenfalls unverändert; kein Pilot wird aktiviert.

**Freigabegrenze:** Dies ist vor Source-/Installer-Gates nur ein Kandidat; keine Behauptung eines bestandenen Tests oder einer erfolgten Promotion. Release ausschließlich über den SHA-gebundenen MID-Bot, Server-ZIP, `install-mid.yml`, Worker/Pages und Stable.

# MID v0.9.85.349 · Security-/Quality-Testkorrekturen

Basis: veröffentlichte .348 e7fbc07dd319e3589924e841d15eeca88ee0edd4. CDP-Testwerte werden als Argumente statt durch Quelltextinterpolation übergeben; Chromium übernimmt die Portzuweisung. Bounded Startdiagnostik erhält Exit/Signal/Stderr ohne längere Wartebudgets. CSS-Regelnutzung wird ausschließlich in vorhandenen Entwicklungsfixtures gemessen; beide Bergwetter-Seiten müssen vor dem unveränderten Referenzvergleich die Datenanreicherung abgeschlossen haben. Keine produktive CSS-/Daten-/Worker-Fachänderung oder Pilotaktivierung.

# MID v0.9.85.348 · Diagnose-Sicherheitskorrekturen

Basis: veröffentlichte .347 f4360f6e573f78c2be6e20d1c40d9540fd7cb1ea. Exklusives Anlegen von Widget-Erstberichten und Diagnosebildern, private mkdtemp-Verzeichnisse für Browserprofile und Regressionstimings; beide Installer-Uploadpfade werden synchron migriert. Kein Daten-/Worker-Fachpfad geändert. CodeQL-Alertstatus erst nach erneuter Analyse bewerten; #490 bleibt für weitere Befunde offen.

# MID v0.9.85.347 · Browserpflichtprüfungen in der MID-Code-Revision

Ausgangsbasis: veröffentlichte v0.9.85.346, `main = mid-stable = 34563d9f31b0d5a04bf242498841a23e424ab9a2`. Automatischer MID-Revision-Push-Lauf 40503871329 scheiterte beim vorhandenen `scripts/test-fourteen-css-lazy-0985339.mjs` nach erfolgreichen Chromium-Fällen, weil die gepinnte WebKit-Laufzeit `webkit-2215/pw_run.sh` fehlte. Der Browser- und CSS-Test selbst wird nicht verändert. Der bestehende separate, versionierte Browser-Preflight aus dem Release-Installer wird nun auch im regulären CI- und im nächtlichen Revisionsworkflow vor `npm run verify` ausgeführt. Die Pflichtprüfungen werden weder deaktiviert noch abgeschwächt. Die Revision meldet gescheiterte Browserinstallation gesondert; beide GitHub-Workflow-Spiegel sind identisch. App-, Worker-, Daten- und RUC-Algorithmen bleiben unverändert.

Die Freigabe für v0.9.85.347 ist bis zum erfolgreichen Source-PR-Gate, SHA-gebundenem Release-Bot, `install-mid.yml`, betroffenen Worker-/Pages-Gates und exakter Stable-Promotion ausdrücklich ausstehend; diese Beschreibung behauptet keine bereits bestandenen Gates.

# MID v0.9.85.346 · Kartenintegrität und Modellstand

Die Modellstandsanzeige zeigt verifizierte Einzelmodelle als Anzahl und unterscheidet Teilverifikation von fehlenden Nachweisen. Best Match wird als Sammelquelle separat erläutert; überfällige Läufe bleiben sichtbar.

Die lokalen ICON-D2-Karten unterscheiden fehlende Werte wieder von trockenem Wetter. Ungültige Wettercodes werden nicht gerundet; echte Nullwerte und gültige Extremwerte bleiben erhalten. Jeder Rasterpunkt wird vor der Darstellung mit der gemeinsamen Gültigkeitszeit abgeglichen. Fehlende oder zeitlich unpassende Zellen bleiben transparent.

Basis: freigegebene .345, main = mid-stable = afc0fcbde19ca468ecd2d3701cba5a750713b4ca. Neuer Source-Kandidat .346; Source-/Installer-/Worker-/Pages-/Stable-Gates ausstehend. Kein Vollgebiets- oder ECMWF-/Symbolik-Pilot aktiviert.

# MID v0.9.85.345 · Modellphasen und Tablet-Zeitleiste

Die Modellstandsanzeige berücksichtigt eine verifizierte Bereitstellungszeit und den Quellrhythmus statt ausschließlich das Alter seit Initialisierung. Fehlende oder widersprüchliche Metadaten werden nicht grün.

Tempoauswahl und Zeitschieberegler liegen auf Tablets wieder in getrennten, bedienbaren Zeilen.

Das Radar-Phasenraster erhält fehlende und ungültige Niederschlagsmengen sowie Wettercodes als fehlende Werte. Echte trockene Nullen bleiben erhalten. Nicht angeforderte Schauerwerte werden nicht mehr als gemessene Nullmenge ausgegeben. Radar-Echos, Phasenschwellen, RUC-Horizonte und amtliche Warnungen bleiben unverändert.

Basis: veröffentlichte .344, main = mid-stable = 3199af000d03e1a90e8708db52ecd743f249134e. Source-/Installer-/Worker-/Pages-/Stable-Gates für .345 ausstehend. Keine Übernahme der unqualifizierten Symbole aus Draft #480.

# MID v0.9.85.344 · RUC-Aufbereitung und Releasewechsel entkoppeln

RUC-Berechnung und Aufbereitung erhalten getrennte, nachvollziehbare Laufzeiten und einen geprüften Zwischenstand. Eine fehlgeschlagene Aufbereitung kann dadurch ihren vorhandenen Berechnungsstand weiterverwenden. Bereits vollständig geprüfte, aktuelle RUC-Daten können nach einem kompatiblen App-Update erneut zugelassen werden; Herkunft, Datenvertrag, sämtliche Objektbytes und Decoder werden erneut geprüft. Die Veröffentlichung verwendet die aktuelle freigegebene App und verhindert die Rückkehr zu einem älteren RUC-Lauf. Wetterwerte, Ensemble, Extremwerte und Prognosezeiträume bleiben unverändert.

Basis: veröffentlichte .343, `main = mid-stable = 132256654286671e9a6aa30b7183d255562fc896`. PR #486 und Installer `40416048972` vollständig erfolgreich, einschließlich aller Pflichtgruppen, Worker, Pages und exakter Stable-Promotion. .344 ist ein neuer Source-Kandidat; Source-/Installer-/Pages-/Stable-Freigabe ausstehend. Kein manueller Merge oder Stable-Push.

# MID v0.9.85.343 · Browserprüfung und Offline-Entwicklung absichern

Die 14-Tage-Entwicklung bleibt gezielt nachgeladen und steht nach vollständiger Installation der App-Shell auch beim ersten Offline-Aufruf bereit. Die Vorbereitung von Chromium und WebKit erfolgt im Release nun als eigener Schritt mit getrennten Laufzeit- und Abbruchmeldungen. Alle visuellen, funktionalen und meteorologischen Pflichtprüfungen bleiben erhalten.

Basis: main = mid-stable = `5883c7a5284014c8d427994914bd6dfe023b02be`, veröffentlichte .342. Neuer Source-Kandidat; Source-/Installer-/Pages-/Stable-Freigabe ausstehend. RUC-Zeitdiagnose und Snapshot-Wiederverwendung sind separate folgende Pakete.

# MID v0.9.85.342 · 7-Tage-Skybar: Sonnenauf- und -untergänge vollständig

Der Wetterstreifen der 7-Tage-Kurvenübersicht ermittelt die astronomischen Tages- und Nachtgrenzen nun für alle angezeigten lokalen Kalendertage. Auch Freitag, Samstag und Sonntag erhalten damit ihre tatsächlichen Sonnenauf- und -untergänge statt einer künstlich bis zum Wochen-Ende verlängerten Nacht. Die Tageskarten und die Kurvenübersicht verwenden dieselbe astronomische Berechnung; auch 14- und 46-Tage-Zeiträume sowie 23-/25-Stunden-Tage beim Zeitwechsel werden abgesichert. Niederschlagswerte, Wolken, Sonnenscheindauer, RUC-/Modellfusion und amtliche Warnungen bleiben unverändert.

# MID v0.9.85.341 · Browser-Release-Diagnostik absichern

Die RUC-Frischegrenztests und die gezielte 14-Tage-CSS-Auslagerung aus v0.9.85.340 bleiben unverändert erhalten. Die vollständige Chromium-/WebKit- und Responsive-Parität bleibt Pflicht; deren einzelne Fortschritts- und Fehlermeldungen werden im Installer nun während der Ausführung angezeigt statt erst nach Testende. Dies ermöglicht die Behebung des noch offenen Installer-Zeitlimits ohne übersprungene Tests. Wetterberechnung, Warnungen, Modellwerte und Quellenverträge bleiben unverändert.

## Herkunft und Freigabegrenze

Kanonische Stable-Basis .338 `ed934fb0e755e54e0e4a553b8c47d44f7a59c262`. Geprüfte und per Source-Gate übernommene .340-Fachbasis des PR #483 `740cef46e07037ec8ee2c7fa0f3b7b7629bc435a` (direkter Nachkomme der .338 Stable über die vollständig belegte .339/.340 Releasekette). Noch unveröffentlichtes, fehlerhaftes .340 ZIP auf `main` SHA `02b88500e31f55e10c50c9097e7a47a572608d42`; keine direkte Main-/Stable-Korrektur. .341 übernimmt den unveränderten .340 Source-Merge und verbessert ausschließlich Diagnoseausgaben der verpflichtenden CSS-Paritätsprüfung. Vollständige Source-, Heavy-, Installer-, Worker-/Pages- und Stable-Freigabe bleibt erforderlich.

# MID v0.9.85.340 · RUC-Frischeprüfung und Release-Stabilität

Der bisher nicht veröffentlichte 14-Tage-CSS-Ladeschritt aus .339 bleibt vollständig erhalten. Die RUC-Quellenprüfung unterscheidet auch an der erlaubten Fünf-Minuten-Uhrentoleranz zuverlässig gültige und unzulässige Modellläufe; Wetterwerte und RUC-Gewichtung bleiben unverändert. Die verpflichtende CSS-Browserprüfung für Chromium und WebKit erhält kontrollierte Start-/Zeitdiagnosen, ohne die visuellen, funktionalen oder Zugänglichkeitsprüfungen abzuschwächen. Ein tatsächlicher Release erfolgt erst nach erneutem vollständigem Source-/Installer-/Pages-/Stable-Gate.

## Recovery-Provenienz (26.10.2026)

Kanonisch Stable .338 SHA `ed934fb0e755e54e0e4a553b8c47d44f7a59c262`. Erhaltener .339-Source-Merge PR #482 SHA `60ae85ed0513dc7e6bc25008e9c3c263ecbcd429` ist dessen direkter Nachfolger und Ausgangspunkt des autorisierten `chatgpt/v0.9.85.340-release-recovery`-Branches. Der alte installerrote main-Snapshot `addd4c124ea10a5acc503624544f4443e1e4a913` besteht aus diesem Source-Merge plus dem serverseitigen `.339`-ZIP und bleibt unverändert. .340 ist ein eigener Maintenance-Kandidat ohne mitgeführtes ZIP. Das neue Release-ZIP erzeugt ausschließlich der MID Agent Release-Bot nach vollständigem Gate. Keine unterbrochene .339-Promotion als Erfolg ausgegeben.


# MID v0.9.85.339 · 14-Tage-Entwicklung gezielt nachladen

Die Entwicklungsübersicht der 14-Tage-Prognose wird mit ihren eigenen Styles erst beim Öffnen geladen. Wetterwerte, Ensemble-Spannen, Diagramme und Bedienung bleiben erhalten. Dies ist der erste abgegrenzte Schritt der CSS-Auslagerung.

Basis: veröffentlichte .338, ed934fb0e755e54e0e4a553b8c47d44f7a59c262. Ausschließlich der letzte, auf FourteenDayDevelopment begrenzte Kaskadenabschnitt wird gemeinsam mit dem unveränderten Renderer dynamisch geladen. Größere CSS-Pakete und Draft #463 bleiben getrennt. Source-/Installer-/Stable-Gates stehen aus; noch nicht veröffentlicht.

# MID v0.9.85.338 · Dunkles horizontales MID-Logo

Der Startbildschirm verwendet das bereitgestellte dunkle horizontale MID-Wortbild. Die übrigen Logos und App-Icons bleiben erhalten.

Basis: Stable .336, d080fe240d5a59a5a77467c783aba59a33957ddc. Selektive Übernahme der Asset-/Hashänderung aus PR #472; keine Übernahme seiner alten Versionsspiegel. Source-/Installer-/Stable-Gates für .338 stehen aus. .337 bleibt dem separaten SYNOP-Draft #480 vorbehalten.

# MID v0.9.85.336 · Kanonische RUC-Laufabdeckung (Source-Kandidat)

Verifizierte Basis main = mid-stable = 3908e1c7e6c8475278ae07e5cfbd5a4780822e95, v0.9.85.335. RUC-Karten +27 h wurden bereits in .305 nachgewiesen; hier werden gemeinsame Stundenfusion und voraggregierte EPS-Wahrscheinlichkeiten laufbezogen erweitert. Die bestehenden Rapid-/Extrem-/Eventgrenzen bleiben erhalten. Native Vollprüfung, 14-h-Bytepräfix, vollständiger Codec, Rohrollback und Kartenbudget sind eigenständige Nachweise. Die Qualifikationshistorie liegt in #478; die vollständige27h-Paketabnahme ist nun auf diesem Migrationsbranch zusätzlich im finalen regulären Source-Gate verbindlich. Kein veröffentlichter .336-Stand behauptet.

Siehe MID_DWD_RUC_PIPELINE_CONTRACT.md und docs/implementation/MID_C46_RUC27_BUILD_PROOF.json, MID_C46_RUC27_PREFIX_PROOF.json, MID_C46_RUC27_CODEC_PROOF.json. CSS-Coverage #463 und Logo #472 bleiben eigenständige parallele Arbeiten. Normaler MID Source-/Heavy-/Bot-/Installer-/Worker-/Pages-/Stable-Weg bleibt verbindlich.

# MID v0.9.85.335 · Fusionsabruf nach Hintergrund-/Netzrückkehr (Source-Kandidat)

Basis: verifiziertes Stable .333, dfe92422c32971fc18df088e3d5417e228903768. Paralleler Logo-PR #472/.334 bleibt eigenständig; sein Logo ist in diesem Fusionsfix nicht enthalten. Vor Freigabe erneut Refs und Parallelstände prüfen.

Foreground-Refresh mit 5/15/60-s-Fehlerbackoff, danach maximal alle fünf Minuten, mit bestehendem Fusionscache. Sichtbarkeit, online, pageshow und MID-Runtime-Resume starten den versäumten Abruf nach. Keine parallelen Abrufe innerhalb des Effekts, Abort und Schutz vor verspäteten Antworten bei Ortswechsel/Unmount. Modellstand ohne Fusion explizit als nicht verifizierte Übernahme beschrieben. Keine Änderung meteorologischer Werte oder Workerlogik. Nachweis: docs/implementation/MID_C45_FUSION_RESUME_0.9.85.335.md.

Zusätzlich: vorhandene begrenzte selectedDetailIndex-Auswahl auch für sämtliche Tagesdiagramm-Markierungen verwenden. Reproduktion des vorherigen epoch-Absturzes im echten Browser; anschließend unveränderter Bergwettertest mit sechs Viewports × zwei Themes lokal erfolgreich.

Source-/Heavy-/Installer-/Worker-/Pages-/Stable-Gates stehen aus; noch nicht veröffentlicht.

# MID v0.9.85.333 · Karten-Popup-Kontrast (Source-Kandidat)

- Verifizierte Ausgangsbasis: `main = mid-stable = 3887ebc31dc93fc33b51ad87b55284671e4d4224`, v0.9.85.332; Installer 40218239133 erfolgreich einschließlich Core/Build/Audit/iOS, aller Heavy-Shards, Same-Origin-Smoke, Pages und Fast-Forward-Promotion.
- Leaflet-Popups (KONRAD3D, Blitz, NowCastMIX, Standort) übernehmen nun die MID-Themefarben für Fläche und Text. Zentrale MapLibre-Popups erhalten eine eigene Themeklasse; bewusst anders gestaltete Sonderkarten bleiben davon getrennt.
- Popup-Schließen erhält sichtbaren Fokus und auf Touch-Geräten eine 44-px-Zielfläche. Keine Änderung an Kartendaten, Layer-Reihenfolge, Meteorologie, Worker oder Provider.
- Regression `scripts/test-map-popup-theme-0985333.mjs`; technische Prüfung `docs/implementation/MID_MAP_POPUP_THEME_0.9.85.333.md`. Das CSS wird zusammen mit den Kartenmodulen geladen und erhöht nicht das initiale CSS-Budget.
- Source-PR-/Bot-Merge-/ZIP-/Installer-/Pages-/Stable-Gates für .333 stehen aus. Noch keine Veröffentlichung oder Stable-Promotion für diesen Kandidaten.

# MID v0.9.85.332 · Vite-Wartungsupdate (Stable-Stand)

Der Source-PR #469 wurde am 25.10.2026 nach erfolgreichem Source-Gate vom MID-Release-Bot für den exakt geprüften Head `676b04440e2f167fd9ec0947537910ab8e7da852` aus Stable .331 (`447890032ce1b1d9103bc76811061b790b26f328`) gemergt. Der Release-Installer `40215524340` schloss Build, Audit, Core- und Heavy-Regressionen, iOS, unveränderten Worker-Pfad, Same-Origin-Smoke, Pages-Deployment und Fast-Forward-Promotion erfolgreich ab. `main = mid-stable = 253b365fb916c1e104e04f1c594f5c027dfd9bbf`.

Vite wurde von 8.2.4 auf 8.3.5 aktualisiert; @vitejs/plugin-react blieb bei 6.1.2. React/React DOM/react-is blieben bei 19.2.8, React-Typen auf 19.2.x und MapLibre GL JS bei 6.7.0. Capacitor 8.5.3, PostCSS 8.5.31 und Pako 2.2.0 blieben unverändert.

# MID v0.9.85.332 · Ursprünglicher Breitenkandidat (zurückgestellt, nicht veröffentlicht)

Der anfängliche Qualifikationsplan kombinierte React/React DOM/react-is 19.3.1, React-Typen 19.3.0, Vite 8.3.5 und MapLibre GL JS 6.15.0. Die Regression zeigte Überschreitungen der unveränderten harten ReactVendor- und MapLibreCore-Feature-Chunk-Budgets. Dieser Kandidat wurde deshalb nicht veröffentlicht; die Budgets wurden nicht gelockert. Ausschließlich Vite 8.3.5 ging in Stable .332 ein.

# MID v0.9.85.331 · Isoliertes Capacitor-Patchupdate (Source-Kandidat)

Verifizierte Stable-Basis .330: `84d52042521fe087bef490d8a8966ffe72295c1d`. Capacitor Core, CLI und iOS werden gemeinsam von 8.5.2 auf 8.5.3 aktualisiert; andere Capacitor-Plugins und React/Vite/MapLibre/PostCSS/Pako bleiben unverändert. npm erzeugt das Lockfile regulär neu. Vollständige Installations-, Audit-, Build-, Regression-, iOS- und MID-Release-Gates sind erforderlich.

# MID v0.9.85.330 · Isoliertes React-Vite-Plugin-Update (Source-Kandidat)

Verifizierte Stable-Basis .329: `85f98cc3a347657071eef0a18aee4f0345d26ed7`. `@vitejs/plugin-react` wird isoliert von 6.1.1 auf 6.1.2 aktualisiert; React, Vite, Capacitor, MapLibre, Pako und Produktionsabhängigkeiten bleiben unverändert. Das Lockfile aktualisiert ausschließlich die Plugin-Version, Integrität und optionale Oxc-Peer-Anforderung. Upstream nennt einen HMR-Fix für Compound Components. Lokale Installation, vollständige Regressionen, Produktions-CSS-Byteparität und alle MID-Release-Gates bleiben verpflichtend.

# MID v0.9.85.329 · Isoliertes PostCSS-Wartungsupdate (Source-Kandidat)

Verifizierte Stable-Basis .328: `7b7d94447d584dc7b7ee4bad7549150ad19c916c`. PostCSS als direkte exakte Entwicklungsabhängigkeit 8.5.28 → 8.5.31; neu erzeugtes Lockfile aktualisiert nur zusätzlich `nanoid` 3.3.18 → 3.3.20. `source-map-js` bleibt 1.2.2; keine Produktionsabhängigkeiten oder sonstigen Framework-/Capacitor-/Karten-/Pako-Versionen ändern sich. Offizielle Context7/PostCSS-Referenz beschreibt u.a. Kommentarverarbeitung in `list.split()` seit 8.5.29 und SourceMap-/SafeStringifier-Korrekturen bis 8.5.31. Produktionsbuild gegen .328 ist byteidentisch: `index-CuuPtrVL.css`, 1.759.985 Bytes roh, SHA-256 `2d31d276bde4453a367251cd5e8efc999807cdf50ac609d1cdeddb883b1ce4cd`; kein CSS-Split, kein Runtime-/Kaskaden-/Theme-/Widget-/Exportwechsel. Vollständige Types-/Build-/Audit-/Regressionen sowie bestehende Source-/Heavy-/Installer-/Worker-/Pages-/Stable-Gates sind Pflicht.

# MID v0.9.85.328 · Wiederverwendung von Renderberechnungen unter „Aktuell“ (Source-Kandidat)

Ausgangsbasis veröffentlichte v0.9.85.327 SHA e5f509cce4e9f345392b24c7f800d84efc5f8837. Der vollständige Ortsstundenindex ist an unveränderliche Prognosestunden und Zeitzone gebunden; die Echtzeitauswahl der aktuellen Epoche wird pro Render neu ausgewertet. Temperaturwerte, Achsenticks, vollständige stündliche Basis-Skybar und Sonnenfenster werden nur bei geänderten Eingaben neu berechnet. Viertelstunden-Niederschlag und Beobachtungsfrische bleiben unmittelbar an `solarNow` gebunden. Keine fachlichen Wetterwertänderungen. DST-Doppeluhrzeiten, +05:45-Ortsstundenwechsel, Missing/ungültige Daten und geänderte Eingaben sind gegen den historischen Algorithmus geprüft. Lokaler synthetischer React-Profiler: Median 34,1 → 25,1 ms (11 Updates, ca. 26 %), kein Geräte-/Produktionsleistungsversprechen. Nachweise `scripts/test-hour-window-formatter-0985327.mjs`, `scripts/test-complete-calendar-day-current-skybar-0985285.mjs` und `docs/implementation/MID_C42_CURRENT_RENDER_0.9.85.328.md`. Zwingende Source-/Heavy-/Installer-/Worker-/Pages-/Stable-Gates vor Veröffentlichung. Unabhängige CSS-Coverage #463 bleibt Draft und ohne CSS-Split.

# MID v0.9.85.327 · Lokale ICU-Zeitzonenformatierung in der laufenden 12-h-Ansicht (Source-Kandidat)

Ausgangsbasis veröffentlichte v0.9.85.326 SHA f32e100842e434909f2fcd2154a885b2a3b36f56. Einmalige ICU-DateTimeFormat-Instanz nur innerhalb des einzelnen `currentFullHourWindow`-Aufrufs; keine dauerhafte Memoisierung, keine geänderten meteorologischen Werte, Zeitintervalle, UTC-Epochen oder Beobachtungs-/Sonnenzeitfrische. 23/25h-Tage und unvollständige Stundenserien bleiben unverändert. Deterministischer Golden-Test mit echtem TS-Helfer unter `scripts/test-hour-window-formatter-0985327.mjs`; ausführlicher Nachweis `docs/implementation/MID_C49_HOUR_FORMATTER_0.9.85.327.md`. Erst nach Source-/Heavy-/Installer-/Worker-/Pages-/Stable-Gates freigeben. Unabhängiger CSS-Diagnose-Draft #463 nicht übernommen.

# MID v0.9.85.326 · Sonnenzeit-Timer unter Aktuell nur im Vordergrund (Source-Kandidat)

Verifizierte Stable-Basis v0.9.85.325 SHA 3fa82c38920a44bcee383e3f5fa857d6354183e4. Der Sonnenzeit-Timer unter „Aktuell“ wird bei hidden sofort abbestellt; sichtbare/fokussierte Dokumente aktualisieren sofort per aktueller Epoch, ohne falsche DST-Kalenderannahme. Sonnenauf-/untergangsgrenzen bleiben auf 250-ms-Guard und reguläre 30-s-Grenze begrenzt. Neuer fachkernneutraler, deterministischer Timer-Regressionstest. Kein geänderter Wetterwert, RUC/Nowcast, Warnstatus, CSS, Workerkern oder Sicherheitsvertrag. Vollständige Source-/Heavy-/Installer-/Worker-/Pages-/Stable-Gates erforderlich. Andere P1-Punkte CSS-Coverage und gezielte Memoisierung werden aufgrund fehlender Last-/Kaskadenmessung separat behandelt.

# MID v0.9.85.325 · Vollständige laufende Niederschlagsstunde unter Aktuell

Basis veröffentlichtes .324 `cd50ee899c8bfc38799c396a9ba38c41702e5df6`. Die 12h-Anzeige erhält die vollständigen nativen Intervalle der laufenden Stunde; spätere Live-Anpassungen bleiben erhalten. Keine rückwirkende Projektion aktueller Messanker. Allgemeine IANA-/Epochlogik für 23/25h-Tage bleibt unverändert, zusätzliche dynamische Fälle für Berlin 2027/New York 2026. Nachweise: docs/implementation/MID_C41_CURRENT_HOUR_0.9.85.325.md. Source-/Heavy-/Installer-/Worker-/Pages-/Stable- und Live-Nachweis vor Veröffentlichung erforderlich.

# MID v0.9.85.323 · Dezente numerische Hilfskonturen und Niederschlagssummen (Source-Kandidat)

Basis: main=mid-stable=30fa3817db2a3cfba2ff57c7f437e26a5c65ac5a (v0.9.85.322). Skalare Raster-Isolinien werden schmaler, transparenter und unter geografischen Referenzgrenzen gerendert. Für ICON-D2-Modellsummen und DWD-RADOLAN-Stundensummen zeigt der gleiche Algorithmus echte Gitterkonturen in mm; -1/NoData bleibt NaN, gültige Null bleibt Null, Zeit-/Akkumulationsfenster und Datenherkunft bleiben unverändert. SVG-/PNG-Export und umschaltbare Darstellung entsprechen der Kartenansicht. Die dokumentierte Deutschland-Beschneidung von ICON-D2/RUC wird NICHT durch eine fiktive Vollgebietsausdehnung ersetzt; Issue #446 und Original-GRIB-Pilot #449 bleiben gesonderte Gates. Vor Release sind alle Source-, Browser-, Heavy-, Installer-, Worker-, Pages- und Stable-Gates erforderlich.

# MID v0.9.85.322 · Isolierte native RUC-Seitenschritte (Source-Kandidat)

Verifizierte Ausgangsbasis main=mid-stable=205d4c6bf8f9799c9f4ef38f31d20b7940470ced (.321). RUC-Lauf 40088804651 beendete sich nach der Storage-Audit-Ausgabe mit SIGABRT/Exit 134: double free or corruption. Getrennte Python-Prozesse für ICON-D2-Summen, RADOLAN-H5, Modellkarten und Synoptik begrenzen native Bibliothekslebenszyklen; nicht erwartete Exceptions und native Signalabstürze blockieren unverändert jede Veröffentlichung. Kein Codec-, SHA-, Missing-/NoData-, DWD-, 900-MB-, Security- oder Release-Gate wird umgangen. Vollständige Codec-/Pages-/Worker-/Fusion-Produktivabnahme steht noch aus.

# MID v0.9.85.321 · RADOLAN-Abhängigkeiten im Pages-Pfad

Basis freigegeben .319 4c092751208c437a152eb8fcdf87fd8301a537cb, fast-forward auf vollständig source-geprüften Main-Kandidaten 78db20da51104bb2104e06fbe2f7d18f750247f8 (.320). RUC-Job 120826278775 scheiterte nach erfolgreicher Rohaufbereitung an fehlendem h5py: requirements-pages.txt enthielt anders als requirements.txt keine ODIM-Abhängigkeiten. Ergänzt h5py/pyproj im Lean-Pfad, kein awscli, kein neuer Dienst, keine Daten-/Gate-Abschwächung. Kontur-Hilfetext präzisiert. Release-/Live-RADOLAN-Nachweise noch erforderlich.

# MID v0.9.85.320 · Gleichmäßige Konturintervalle

Druckkonturen verwenden je Zoomstufe ein einziges arithmetisches Raster (5/2/1 hPa); lokale spacingKm-Filter dürfen keine Einzelwerte entfernen. Native skalare Flächen zeigen den bestehenden gemeinsamen numerischen Konturpfad einschließlich Export. Geometrie und Missing-Werte bleiben unverändert. Basis 4c092751208c437a152eb8fcdf87fd8301a537cb (.319).

# MID v0.9.85.319 · Radar-Nowcast-Intensität, Szenario-Signalisierung und RADOLAN ODIM-H5 (Source-Kandidat)

Verifizierte Basis `main=mid-stable=1835fd4fda68916620f2518dbbab7d1b379bfb3c` (v0.9.85.318, 24.10.2026). 5-Min-Radarbalken farblich nach Rate in mm/h kategorisiert (leicht ≤0,5, mäßig >0,5–4, stark >4 mm/h; konsistent mit appweiter Regenintensität); eigenständig von der Wahrscheinlichkeit: nur tatsächlich verfügbare unkalibrierte Hit-Szenarioanteile erzeugen graduierte Schraffur/Transparenz, fehlende Werte nie 0/100. Beobachtung voll, Umfeld-Echo besonders markiert, Datenlücke grau. Keine offiziellen Warnstufen. RADOLAN RW im aktuellen DWD Live-Verzeichnis nur als ODIM-H5, bestehender reiner BZ2-900x900-Import scheiterte nachweislich im RUC-Lauf 40061926315 mit `RADOLAN sums unavailable: no fresh aligned RW hour`. Ergänzt h5py/pyproj WGS84 polarstereographische 1200x1100 H5-Ablage mit expliziten Quelldaten-/Projektion-/Stunden-/ACRR-/NoData-Gates; unveränderte historische BZ2-Rastertrennung. Unvollständige Fenster bleiben unverfügbar, keine Messung wird als null/trocken deklariert. Tests und Nachweise: `docs/implementation/MID_C40_RADAR_NOWCAST_RADOLAN_0.9.85.319.md`. Dieser Branch ist ein **noch NICHT freigegebener** Releasekandidat; kein Build/Installer oder Live-DWD-H5-Healthcheck ist damit vorweggenommen. Zwingender regulärer Source-/Heavy-/RUC-/Pages-/Worker-/Stable-Releasepfad, keine parallelen Piloten #449/#433/#425 übernehmen.

# MID v0.9.85.318 · Anbieterzeit und lokale Kalendertage (Source-Kandidat)

Verifizierte Basis main=mid-stable=b34dcea88c84acacdbba24ac3e051bbb00ed0cfc (.317). Getrennter Anbieter-Fixoffset-Parser, eindeutige lokale DST-Labels, unveränderte Rohendstempel, strenge 23/25h-Tagesrekonstruktion, Ensemble-/Event-Kohärenz und Cachemigration. Fachlicher Umfang und Nachweise: docs/implementation/MID_C39_PROVIDER_TIME_0.9.85.318.md. Vollständiger Source-/Heavy-/Installer-/Pages-/Worker-/Stable-Nachweis vor Release erforderlich; keine physische iOS-Abnahme. Piloten #449/#433/#425 bleiben unabhängig.

# MID v0.9.85.317 · Sichtbare Kartenextremwerte (Source-Kandidat, noch NICHT veröffentlicht)

Verifizierte freigegebene Basis: `main=mid-stable=1eca0e0de84abda59d693f6ce69592f3709c7536`, v0.9.85.316. Das bestehende PR451-Feature zur Rasterextrem-Anzeige wird im autorisierten Branch `chatgpt/v0.9.85.317-viewport-extrema` auf tatsächlich sichtbare MapLibre-Kartenbereiche umgestellt: numerische gültige Raster-Zellzentren, dezente weiße Werte ohne sichtbaren Min/Max-Text, NoData/Null und Gleichstände zuverlässig getrennt, Aktualisierung bei Pan/Zoom/Resize, gemeinsamer Pfad NativeModelMap/UnifiedWeatherMap. Unveränderte numerische Originaldaten, Modellprovenienz, Druckzentren, WMO-Standards und sonstige UI-Funktionen. Der PNG/SVG-Export zeigt weiterhin seinen EIGENEN vollständigen Exportbereich, nicht einen fälschlich angenommenen UI-Zoom. Dokumentation: `docs/implementation/MID_18_2_47_VIEWPORT_EXTREMA_WIP.md`; regressionstest `scripts/test-map-scalar-annotations-0985316.mjs` erweitert. Nur echte numerische ICON-D2/RUC-Raster, nicht aus Bildern erfundene WMS-Extreme. P1-Vollgebiet #446 und DWD-GRIB-Pilot #449 bleiben separat offen. App-/Worker-Versionen und Changelogs sind für die geplante .317 synchronisiert, aber die Quelle ist **kein** Build, kein Gate-Nachweis und keine Stable-Freigabe. Release ausschließlich über vollständigen Source-/Heavy-/Browser-/Budget-/CI-Gate, SHA-MID-Bot, Server-ZIP, `install-mid.yml`, Worker/Pages und Stable-Promotion.

# MID v0.9.85.316 · Parameterlinien, Rasterextreme und runde 24-h-Achsen (Source-Kandidat)

Verifizierte freigegebene Basis: main = mid-stable = 48692e0cd168302f1dd035f5d79200a4812a00a6, v0.9.85.314. PR448, Source-Gate 39916972847 und Installer 39920562049 einschließlich Pages/Worker-Prüfungen und Stable-Promotion erfolgreich. PR443/445/447 wurden nach selektiver Integration über #448 als überholt geschlossen; Branches bleiben erhalten. Die volle DWD-Geometrieinventur #449/.315 bleibt unabhängig und wird nicht als produktiv freigegeben behandelt.

PR451 ergänzt native parameterbezogene beschriftete Skalarlinien ohne räumliche Ausdünnung, Min-/Max-Markierungen jeder verfügbaren Rasterzelle einschließlich Rändern, gemeinsame Anzeige-/PNG-/SVG-Daten und runde Wind-/Niederschlagsticks in der gewählten Anzeigeeinheit im 24-h-Profil; das Tagesdetail nutzt dieselbe Windskala. Fehlende Zellen bleiben fehlend, Wettercodes sind keine skalaren Extremwerte, und die Anzeige behauptet keine volle native Modellgebietsabdeckung. Bestehende adaptive Isobaren, Quellen-/Lauf-/Terminbindung und T/H-Konvention bleiben erhalten. Alle Warnlinien bleiben verfügbar; nur kollidierende Schwellentexte werden entzerrt. Native Prozentwerte folgen weatherValueFormat.

Lokale Abnahme: frisches npm ci; 1018/1018 Regressionen, Build/Types/Budget, 24 Unified-Map-Fälle, native responsive Karten-/Exportprüfung, 48 tatsächliche 24-h-Einheiten-/Theme-/Viewportfälle sowie 96 7-/14-Tage-Fälle grün. Produktionsaudit ohne Findings; 0 High/Critical im Gesamtaudit, 3 bekannte moderate Entwicklungsbefunde. Das bestehende PNG-Logo wurde pixel- und metadatenidentisch um 90.170 B komprimiert; kein Budget erhöht. Fachlicher Nachweis: docs/implementation/MID_C39_MAP_ANNOTATIONS_0.9.85.316.md. Tatsächliche Veröffentlichung ausschließlich nach vollständigem aktuellem Source-Gate, SHA-gebundenem MID-Bot, Server-ZIP, Installer, Pages/Worker-Prüfung und Stable-Promotion; der Source-Kandidat allein ist kein Release.

# MID v0.9.85.314 · Konturen-/Audit-Konsolidierung (historischer Source-Kandidat; inzwischen freigegeben)

Verifizierte Basis main=mid-stable=7cabe4ca23d86dbf3aadccdb03aa3fc0dbf20885 (.311). Nutzerfreigabe zum separaten gemeinsamen Release der geprüften Konturenkorrekturen #445 (6d8fa7f777df565c64e4293235f754445814a774) und des gehärteten rein lesenden Auditors #447 (13e0f384981652271d5e54556da470cc638531da). Alle .309-/ .311-Fixes erhalten. Vollgebiet #446 bleibt offen und ist kein Erfolg dieses Releases. Keine neue Datenquelle, keine Crop-Erweiterung, kein experimenteller Pilot, keine ungeprüften Dependency-Upgrades oder zusätzlichen Workflows. Version/Changelog synchronisiert; tatsächlicher Release erst nach vollständigem Source-/RUC-/Heavy-/Browser-Gate, SHA-MID-Bot, ServerZIP, Installer, Worker/Pages und Stable-Promotion. Implementierungsnachweis docs/implementation/MID_C39_CONSOLIDATED_RELEASE_0.9.85.314.md.

# MID v0.9.85.309 · Extremwetterpolygone – georeferenzierter Ersatzmodus (Source-Kandidat)

Neuer unabhängiger Geometrienachweis im Draft .309: verschachtelte GeoJSON-Inseln ab fünf Konturringen wurden bisher in ancestor-weiten Queues doppelt ergänzt. Korrigierte parent-lokale Hole→Island-Rekursion und verschärfter vorhandener Pflicht-Test erhalten genau einen Outer-Ring bzw. ein Loch je Originalkontur. Ein erfolgreicher reiner Canvas-Browserpixeltest auf .308 bestätigte Füllung/Lochtransparenz, ist jedoch keine WebGL-/Live-Gefahrenkartenabnahme.

Basis main=mid-stable b57f07081a2b92ae763af9c909aa3f65b9e211ac (.307). PR #440 (.308), ECMWF #433 und bestehende RUC-/Warnverträge bleiben unangetastet. Source-Kandidat ohne Releasebehauptung; Issue #441 und Belege in docs/implementation/MID_18_2_45_POLYGON_FALLBACK_0.9.85.309.md. Nach Failures der nativen GeoJSON-Kartenebene können vollständige modellierte Konturen georeferenziert degradiert gerendert werden. Keine Veränderung meteorologischer Felder, Wahrscheinlichkeiten oder Warnstufen. Echte Browser-Pixel-/Source-/Worker- und Responsive-Prüfungen vor Freigabe zwingend.

Abgleich 21.10.2026: Die zwischenzeitlich vollständig freigegebene RUC-Erweiterung v0.9.85.308 ist unter Stable-SHA 3420d2b7f7afca80783ed90799234310820c9f3e im selben Integrationscommit erhalten. Die Polygon-Reparatur ergänzt die aktuelle Stable-Basis ausschließlich im eigenen Draft; insbesondere nativer WW-/GRIB-Provenienzpfad, bestehende Source-/ZIP-/Worker-/Pages-Gates und alle .308-Regressionen bleiben unverändert.

# MID v0.9.85.308 · RUC-Komposit und sichtbare Vorhersagestunden (Source-Kandidat)

Verifizierte Basis main=mid-stable=b57f07081a2b92ae763af9c909aa3f65b9e211ac (.307), erneut geprüft am21.10.2026. Parallel-PR439 ist veröffentlicht; dessen RADOLAN-/Ensemble-Extremwert- und unabhängige Referenzverifikation bleiben vollständig erhalten. PR440 führt die RUC-Arbeit fort; Parallel-Drafts einschließlich ECMWF433 und Extrempolygon442 bleiben unberührt. Native RUC-Zusatzquelle mit neun oder zehn GRIB-Komponenten und vollständiger Synoptikachse0..27, separater SHA-Index, ursprüngliche Core/EPS-/Codec-Objekte unverändert. Bei ausschließlich fehlender WW-Analyse beginnt Wolken/Wetter mit dem echten Prognosetermin+1; kein erfundener WW0. Bestehender RUC-Produzent und Source-Gate erweitert, keine neue Workflow-Datei oder Release-Aktion. Live-/Browser-/Release-Nachweise und offene Echtdatenprüfung: docs/implementation/MID_C38_RUC_COMPOSITES_0.9.85.308.md. Noch keine .308-Stable-Veröffentlichung behauptet.

# MID v0.9.85.307 · P1-Datenintegrität (Source-Kandidat)

Stable-Basis .306 a1f40fb42ea45bd3c695583a49a1310e0fc853fc verifiziert; parallele ECMWF-/RUC-Drafts unangetastet; vorhandene Workflownamen und Freigabepfade unverändert.

Szenario-Ausreißerfilter und 6%-Sichtbarkeitsschwelle entfernt; RADOLAN nicht mehr bei 250 mm hart begrenzt, ungültige Daten uncovered.

Lokale Güte- und Lernverifikation: nur measured/private-sensor, >=18h Deckung und Qualität >=0,55 aus ausschließlich Messquellen, jeweils >=12 Temperatur-/Niederschlagsproben; kein beobachtetes Regime rückwirkend als Ausgabe-Regime.

Drei dynamische Pflichtregressionen zum gesamten Bestand hinzugefügt (1013); Source-, Installer-, Worker-, Pages-Gates noch nachzuweisen. Historische Archive bleiben erhalten; keine empirische 90-Tage- oder iOS-Gerätefreigabe behauptet.

# MID v0.9.85.306 · Vorhandene Revisionsprüfungen und Vite-Sicherheit

Verifizierte Basis main=mid-stable=88c04410de7275010cdcf9ff14b2c26ca35479d1 (.305). #435/#436 sind ausschließlich über vorhandenen Source-Gate, Bot, ZIP und Installer39557997892 veröffentlicht. Produktiver RUC-Lauf08UTC21.10.2026 in39574875111: mapHours27/coreHours14, admitted=true,410534246Bytes, unveränderte Quelle/Codec-Proof und bestätigte Pages-/Worker-Frische. Keine physische Geräte-Abnahme behauptet.

Revisionslauf39570739442 erkannte fehlendes numpy im bestehenden Revisionsworkflow sowie HIGH im gebündelten launch-editor von Vite8.2.2. Alle vorhandenen vollständigen Core-Einstiege erhalten dieselbe Python3.12-/requirements-pages-Umgebung; vorhandene Workflow-Namen/Trigger und Releaseweg bleiben. Bestehende bisher unverwaltete Revision-/Analytics-Workflows werden kanonisch gespiegelt, keine zusätzliche aktive Workflow-Datei. Bootstrap-Regression prüft jetzt jeden Core-Job. Kompatibler Vite-Patch8.2.4 mit Registry-Lockfile und aktualisiertem exaktem Upgrade-Vertrag; bekannte moderate uuid-Dev-Abhängigkeit separat, kein force-fix. Release-Kandidat .306 benötigt vollständige Gates. Implementierungs-/Produktionsnachweis: docs/implementation/MID_C38_REVISION_SECURITY_0.9.85.306.md.

# MID v0.9.85.305 · RUC-Kartenintegration (Source-Kandidat)

Verifizierte Basis main=mid-stable: 438bfb7838a727ad8753940872c8b8ab140bb7c2 (.304). Auf den gehärteten Kartenpilot #431 (af75157ee858d6c5e45e1bd213dfc46f73cc0d49) aufgebaut. Eigenständiger Integrationsbranch; #425/#431/#432/#433 bleiben unverändert. Separate native Kartenachse bis +27h; Kern/EPS/Fusion weiterhin14h, Budget900MB und Raw-Rollback unverändert. Prüfbelege/Restpunkte: docs/implementation/MID_C38_RUC_MAP_INTEGRATION_0.9.85.305.md. Keine Releasebehauptung vor Source-/Installer-/Stable-Nachweis.

# MID v0.9.85.304 · Natürlicher 7-Tage-Kurztext und korrekt zugeordnete Sonnenscheinintervalle (Source-PR-Kandidat)

- Nutzerergänzung: 7d-Telegrammstil durch vollständige, natürlich verbundene Aussagen ersetzen. Tatsächliche Beispieldaten ergeben „Heute regnet es; auch in der kommenden Nacht kann es regnen. Ab Donnerstag ist mit Regen zu rechnen.“ DWD-Primärbeispiele recherchiert; keine neue Wetterursache, Verbreitung, Dauer oder Trockenpause erfunden. Semantische Familienmetadaten verbinden nur dasselbe Tag-/Folgenachtpaar; Hazard-Rangfolge, Ereignislimit, Daten und Unsicherheit erhalten.
- Zweite neue Pflichtregression test-seven-day-natural-language-0985304.mjs in beiden Inventaren: tatsächliche Summary-Funktion, unveränderte Eingaben, Phasen-/Nachtwechsel, Singular/Plural/Artikel, Missing und markante Hinweise; zusätzlich 19 Adjektivbezeichnungen und13 Nomen/Gegenbeispiele gegen den tatsächlichen privaten Formatter. Drei historische Wortlaut-Assertions für Bewölkung, Mischwetter und Adjektivliste werden auf die bewusst neue Grammatik aktualisiert; ihr meteorologischer Schutz bleibt erhalten. Implementierungsbericht MID_C37_NATURAL_SUMMARY_0.9.85.304.md.

- Verifizierte Basis main=mid-stable=6c3137426f332fb86369ac8f82783180a8b2f296 (.303), Installer39410945206 und alle fünf Heavygruppen erfolgreich; Pages-Versuch1 erfolgreich, Stable-Promotion bestätigt. Parallel-Draft425 unverändert.
- Tatsächliches mapHours reproduziert 3100 statt1000 Sekunden: Viertelstunden mit gleichem Stundenpräfix enthielten zukünftige Akkumulationen. Die kanonische Stundensumme verwendet jetzt ausschließlich vier eindeutige native Endstempel T−45/30/15min und T. Vollständigkeitsprüfung verhindert Lücken-/Dubletten-/Offgrid-Scheinerfolge; Stunden-Fallback und Missing bleiben erhalten.
- Neue Pflichtregression test-sunshine-quarter-intervals-0985304.mjs in beiden Inventaren, mit tatsächlichen mapHours/mapMinutely15, expliziten Offsets, DST-/Mitternachts-/Halb-/Viertelstundenoffset-Fenstern, Rohdaten-Unveränderlichkeit und Fehlerfällen. Gemeinsamer Sunshine-Pfad erreicht die bestehenden App-/Widget-/Exportverbraucher. Fachvertrag präzisiert; Anbieter-DST-/Cache-/Daily-Migration #428 bleibt offen.
- Release ausschließlich Source-Gates → bestehender SHA-Bot → ServerZIP → Installer/Worker/Pages → Stable. Noch kein .304-Release behauptet. Nachweise im Implementierungsbericht MID_C37_SUNSHINE_INTERVALS_0.9.85.304.md.

# MID v0.9.85.303 · Skybar-Dickenstufen am solaren Tagesrand (Source-PR-Kandidat)

- Ausgangsbasis main=mid-stable=20872a05b80b94824219b20fbf97d3e9441ce98e (.302), Installer39402717597 erfolgreich; Parallel-Draft425 unverändert. Nutzerauftrag: alle gelben/grauen Dicken und Tag-/Nachtübergänge intensiv prüfen.
- Reproduziert: In einem 60-min-Slot mit 15min möglichem Tageslicht wurde relative Sonnenscheindauer gegen60min klassifiziert und dadurch ein falscher Wolkenlücken-Fallback bzw. eine falsche gelbe Stufe gewählt. Ausschließlich der Nenner des solaren Grundband-Renderers wird auf den vereinigten tatsächlichen Tageslichtanteil des Originalslots umgestellt und im Tooltip benannt. Keine Änderung von Sonnenminuten, Wetterwerten, Intervallgrenzen, Niederschlag oder vier Klassen.
- Neue Pflichtregression `scripts/test-skybar-daylight-levels-0985303.mjs` prüft tatsächlichen gemeinsamen SVG-Renderer, alle4gelben/grauen Stufen,15/60min-Dämmerung, Nachtüberlappungen, Missing und unveränderten Niederschlag. Bestehende Sonnen-/DST-/Skybar-Regressionen bleiben unverändert. Präzisierter Darstellungsvertrag und Bericht `docs/implementation/MID_C37_SKYBAR_LEVELS_0.9.85.303.md`.
- Nicht jede Wetterlage enthält jede Klasse; keine künstliche Klassenverteilung. #428 bleibt für Anbieter-Fixoffset/DST separat offen. Keine physische iOS-/WKWebView-Abnahme oder vollständige Livefehler-Erklärung ohne Evidenz behaupten.
- Veröffentlichung nur über vollständigen Source-Gate → bestehenden SHA-Bot → ServerZIP → Installer/Pages/Worker → Stable. Dieser Kandidat ist noch nicht veröffentlicht.

# MID v0.9.85.302 · Explizite UTC-/Offset-Zeitpunkte erhalten (Source-PR-Kandidat)

- Verifizierte Ausgangsbasis main=mid-stable=f17226dea646193a43c78e29198886d7f3601254, v0.9.85.301; Installer 39391396433 erfolgreich. Parallel-Draft #425 bleibt unverändert.
- Beide gemeinsamen Zeitparser ignorierten vorhandene ISO-Zonenangaben. Die Red-Fixture reproduziert u. a. eine Verschiebung der ersten Berliner Herbst-Doppelstunde um eine Stunde. Gemeinsamer Helper `src/explicitIsoInstant.ts` wahrt ausdrücklich angegebene Instants vor jeder IANA-/Offset-Fallbackbehandlung; fehlerhafte explizite Suffixe werden nicht als lokale Zeit umgedeutet.
- Offsetlose IANA-Ortszeiten und bestehende Fixoffset-Aufrufer bleiben unverändert. Keine Änderung an Open-Meteo-Abfragen, Cacheformat, Tagesprodukten, Akkumulation oder Modellwerten. Der größere Open-Meteo-DST-Adapterfehler bleibt offen; keine vollständige DST-Datenmigration behaupten.
- Pflichtregression `scripts/test-explicit-time-offsets-0985302.mjs` in beiden Inventaren: explizites Z, ±Offset mit/ohne Doppelpunkt, Bruchteile, Herbst-Doppelstunde, Frühlingslücke, ungültige Suffixe, Lokal-/Zulu-Darstellung und unveränderte offsetlose Pfade. Technischer Nachweis `docs/implementation/MID_C37_EXPLICIT_TIME_0.9.85.302.md`.
- Freigabe ausschließlich über Source-Gates → SHA-gebundenen MID-Bot → serverseitiges ZIP → Installer → Worker/Pages → Stable. Noch kein Veröffentlichungsbeleg für diesen Kandidaten.

# MID v0.9.85.301 · Direkter Extremwetterabruf: abgebrochene Folgeabfragen verhindern

- Ausgangsbasis: main=mid-stable=589d0bc41860cebf6cbec1591ad1c0644f557097, v0.9.85.300; Issue #345. Parallel-PR #425 ist ein eigenständiger Draft-RUC-Provider-Canary und wird nicht verändert.
- Einziger Fachcode-Fix: `scripts/build-maintenance-aggregates.mjs` bekommt einen sofortigen Parent-Abort-Check vor `guardedOpenMeteoFetch`, innerhalb des vorhandenen try/finally. Das daraus erzeugte `src/extremeWeatherOutlookDirect.generated.js` erhält denselben Guard. Kein geänderter Wetterwert, Warnstatus, Cache-Key, Retry-Limit, Provider oder Datenmodell.
- Neue Regression `scripts/test-direct-outlook-abort-isolation-0985301.mjs` registriert in `MID_BASELINE.json` (beide Inventare). Sechs Fälle mit zwei konkurrierenden Kontexten, bereits abgebrochenen Startpfaden und simulierten unabhängigen HTTP-429-Fehlern. Basisversion/Versionsspiegel, Release Notes und Changelogs synchronisieren.
- Historische isolierte Node-v22-Red-/Green-Fixture bestand; das vollständige Source-Gate und der reguläre Installer sind die verbindlichen Freigabestufen. Reale Netzwerk-429, Browser/WKWebView/VoiceOver und Geräteparität nicht als durch lokale Tests bewiesen ausgeben.
- Nach grünen Source-Gates ausschließlich kontrollierter MID Agent Source Release → serverseitiges ZIP → install-mid.yml → betroffene Worker-/Pages-Gates → mid-stable-Promotion. Kein direkter Merge oder manuelles Deployment.

# MID v0.9.85.300 · Skybar-NoData: fehlende Niederschlagsmenge nicht als 0 mm kennzeichnen

- SHA-verifizierte Ausgangsbasis: main=mid-stable=8b3759960ef78e758d7c19d2603f4acde052522f, v0.9.85.299, install-mid Run #39295438835 erfolgreich. Verträge AGENTS.md, MID_BASELINE.json und bestehende WMO-/Skybar-Regressionen maßgeblich.
- Reproduzierter Fehler: detailSkyBarHourCells() zeigte bei einem 15-Minuten-Slot mit WMO-Code 61 und precipitation=null den falschen Text „0 mm“ bzw. „0.0 mm/15 min“. Das verletzt die Unterscheidung fehlend vs. tatsächlich 0.
- Fix ausschließlich in src/detailSkyBar.ts: validierte Mengenfelder, ursprünglicher WMO-Code als Hinweis bei fehlender Gesamtmenge, getrennte physikalisch bekannte Teilkomponenten ohne erfundene Gesamtmenge. Keine Modell-/Warnverarbeitung oder numerische Akkumulation verändert. Echte Nullwerte bleiben echte Nullwerte; Code 82 behält extreme Intensität.
- Neue kanonische Regression scripts/test-skybar-precipitation-nodata-0985300.mjs; vorhandene Skybar-/Solar-/15-Min-Regressionen werden unverändert mit ausgeführt. Version 0.9.85.300 samt Spiegeln und Changelog synchronisieren.
- Fachlicher Umfang und Teststand: docs/implementation/MID_C42_SKYBAR_PRECIP_NODATA_0.9.85.300.md. Browser-/WKWebView-Parität, produktive Warndaten und übriges CSS-Paket #344 sind nicht mit dieser Korrektur als nachgewiesen anzusehen. Neues Release erst mit Source-PR-/Installer-Gates.

# MID v0.9.85.299 · Bundle-Budget-Integrität bei unvollständigen Build-Artefakten (Source-PR-Kandidat)

- Verifizierte Stable-Basis: main=mid-stable=a21791cea8e51546ba568d9fedaf3729ae069dab, v0.9.85.298; Installer 39277116386 erfolgreich. Kein Branch-Drift zum Beginn.
- Die bisherige `scripts/test-bundle-budget-098594.mjs` meldete ein vorhandenes, aber nur teilweise gefülltes `dist/assets` als bestanden (Main-Asset fehlte und wurde als `0` Byte angezeigt). Die Prüfung verlangt jetzt bei vorhandenem `dist/assets` mindestens ein Main-JS- und ein Main-CSS-Asset; die alten 1.500.000/1.760.000-Byte-Grenzen bleiben hart unverändert.
- Regression `scripts/test-bundle-budget-missing-assets-0985299.mjs` deckt source-only-Prebuild, leeren Build, JS-only, CSS-only, vollständigen Build und zu große CSS/JS-Bundles ab. Bestehende 1.001 Regressionen bleiben erhalten.
- **Kein behaupteter CSS-Performancegewinn**: Die große Start-CSS-Datei bleibt unverändert; #344 braucht Browser-Coverage und Layoutparität. Keine Änderungen an Meteorologie, Datenquellen, PWA-/iOS-Assets, Warnlogik oder Workerberechnung.
- Test-/Source-/Installer-Gates und neue Stable-Promotion gelten erst nach tatsächlichem Nachweis, ausschließlich über den MID-Releasepfad. Technischer Bericht: `docs/implementation/MID_C42_BUNDLE_BUDGET_0.9.85.299.md`.

# MID v0.9.85.298 · RUC-Freshness-Guard für komprimierte Veröffentlichungen (Source-PR-Kandidat)

- Verifizierte Basis: main=mid-stable=9bb0670fbc37d042cd77625672a319aa3dbf3f1e, v0.9.85.297, Installer 39260114652 erfolgreich.
- RUC-Produktionsnachweis: GitHub-Actions 39262472403, Pages-Profil pages-lossless-v1, RUC-Lauf 2026-10-19T13:00, 2252 vollständig verifizierte Teile und erfolgreicher Worker-/Pages-Codec-Healthcheck; ursprüngliche Rohdaten als Rollback-Artefakt erhalten.
- Die günstige Scheduler-Vorprüfung validiert beim produktiv aktiven verlustfreien Transport: Profil und Proof, vollständige positive Objekt-/Bytebilanz, SHA-256-Format, eindeutige sichere Pfade sowie lückenlose, widerspruchsfreie komprimierte Records. Bei ungültigem Manifest folgt der vorhandene fail-open-Neuaufbau statt eines irrtümlichen Freshness-Skips. Rohprofil, Wetterwerte, DWD-Warnungen und Kompression unverändert.
- Erweiterte Python-Regression: tools/ruc/test_ruc_schedule_guard.py, einschließlich mutierter aktiver Manifeste, Recordlücken und Raw-Kompatibilität. Test-, Source-, Release- und Pages-Gates gelten erst nach bestätigtem Abschluss. #352 bleibt für Langzeit-Frische und weitere echte RUC-/Modellkarten offen.

# MID v0.9.85.297 · MID-C37 Detailzeitachse (Source-PR-Kandidat)

- Basis main=mid-stable=e00b41ead6a0aed3a90eb20e9dde26c43455dfc6, veröffentlichte .296.
- Klassische Forecast-/Hourly-Details: gemeinsame lokale Kalender-Epochachse, echte 23/24/25h, solare Nachtbänder/Marker aus kanonischer Astronomie; Band aus unveränderten stündlichen Vorwärtsslots statt 3h-Mittelbewölkung. Keine neue Meteorologie oder Warnschwelle.
- 3h-Gruppen erhalten tatsächliche Intervallenden, brechen an fehlenden Stunden; Stundenquadrate erhalten alle Stunden. Kalendertag bleibt ortslokal auch bei UTC-Anzeige.
- Prüf-/Releasebelege: docs/implementation/MID_C37_DETAIL_SOLAR_0.9.85.297.md. Noch keine Veröffentlichung; ausschließlich bestehender Source-/Bot-/Installer-/Stable-Pfad. #374 bleibt für appweite Live-/Geräteabnahme offen; #352/#405/#411 separat.

# MID v0.9.85.296 · Extremwetter-Tag-3–7: Worker-/Cache-Fix (Source-PR-Kandidat)

- Freigegebene Ausgangsbasis: `main=mid-stable=369cde0bbbe61e52cc422038e4d1dd94ff16099e`, v0.9.85.295; Installer 39169042660 erfolgreich.
- Langfristpfad nicht mehr vom Chunk `extremeWeatherOutlookExtendedFallback` abhängig: frische validierte Browserkopie → Worker (ein Versuch, Open-Meteo-Limit wird respektiert) → lazy direkte ICON-EPS-Berechnung → nur vollständiger Stale-Cache → klarer Fehlerstatus. Vollständige +48–168-h-Perioden und Fachmetadaten werden validiert, keine Missing-zu-Null-Konvertierung.
- Bei echten JS-Importfehlern bietet die Oberfläche einen expliziten Seiten-Neuladevorgang; kein automatischer Retry-/Reload-Loop. Wetterprognose bleibt von amtlichen Warnungen getrennt. Bestehende Regression `scripts/test-extreme-outlook-extended-resilience-0985154.mjs` an die geänderte Architektur angepasst; neue dynamische Regression `scripts/test-extreme-outlook-module-recovery-0985296.mjs` deckt Worker-Erfolg, fehlendes Chunk, geprüften Stale-Cache, fehlerhafte Zeitfenster, Abort und Tageslimit ab.
- Änderungen ausschließlich auf `chatgpt/v0.9.85.296-extended-extreme-recovery`. CI, Browsermatrix, Installer und Stable-Promotion erst nach tatsächlich bestätigtem Grün dokumentieren; keine physische iOS-/VoiceOver-Abnahme behaupten. #352/#374/#405/#411 bleiben unabhängig offen.

- C36-Reparatur: qualifizierter Strada-Testimport, aktiver Meldungsvertrag, unbenutzter Wrapper entfernt, nutzergeeigneter Chunkfehler bis zum Reloadknopf erhalten; null-/lückenhafte Cacheformen verworfen. Lokaler Nachweis: docs/implementation/MID_C36_EXTREME_RECOVERY_0.9.85.296.md. Neue Remote-Gates weiterhin erforderlich.

# MID v0.9.85.295 · Prägnante 7-Tage-Kurzinterpretation (Source-PR-Kandidat)

- Freigegebene Ausgangsbasis: main=mid-stable=b0cf607c45746239ed6246ba1e473ee41877a96d / v0.9.85.294, Installer 39164220384 erfolgreich.
- Tagessegmente, modellierte Gefahren und Ereignisse der Folgendenacht werden gemeinsam priorisiert und nach Tagesindex/Tagesphase chronologisch ausgegeben. Höchstens drei kurze markante Aussagen; keine nachträglich angehängten früheren Ereignisse oder unbelegte Trockenprognosen.
- Neue dynamische Regression scripts/test-seven-day-significant-timeline-0985295.mjs; Nachweis docs/implementation/MID_C36_SEVEN_DAY_0.9.85.295.md. Fachmodelle, amtliche Warnungen und Missing-Werte bleiben unberührt.
- Source-/Release-/Pages-/Stable-Gates für .295 stehen aus; Browser-/Simulatorprüfungen nicht als physische iOS/VoiceOver-Abnahme ausgeben.

# MID v0.9.85.294 · Aktuell-Skybar: exakte Sonnenübergänge (Source-PR-Kandidat)

- Verifizierte Basis main=mid-stable=5ad8be1fbafbcbfbc9d1aeda451b3e642a947617 (.293), erfolgreicher Installer39158231540 attempt2.
- Der gemeinsame zeitgebundene Adapter erhält optional dieselben solaren Nachtintervalle wie der aktuelle 12h-Hintergrund und bewahrt deren Teilsegmentgrenzen beim Epoch-Mapping und Viewport-Clipping. Niederschlag, Masken, Sonnenparameter und diskrete Stundenquadrate unverändert.
- Regression scripts/test-skybar-solar-epoch-split-0985278.mjs erweitert; Nachweis docs/implementation/MID_C36_CURRENT_SOLAR_0.9.85.294.md. Kein physischer iOS-/VoiceOver-Nachweis.
- #374 bleibt für die klassische Detailachse und vollständige appweite Abnahme offen; #352/#411/#405 bleiben separat. Veröffentlichung ausschließlich über bestehendes Source-Gate → SHA-Bot → Server-ZIP → Installer → Worker/Pages → Stable.

# MID v0.9.85.293 · Freie Ortssuche und verlässliches Schließen (Source-PR-Kandidat)

- Freigegebene Ausgangsbasis main=mid-stable=7cfa80f16c7779e14a4b81ec8a060c46a39a9d09 (.292), Installer 39135094553 erfolgreich; ausgelieferte Version und Buildidentität HTTP 200 bestätigt.
- Suchzustand im gemeinsamen App-Elternteil: Standortleiste und Body-Portal der unteren Navigation werden nur während geöffneter Suche entfernt; Nav-Zustand bleibt erhalten. Keine asynchrone Antwort oder Query-Wirkung darf nach Schließen wieder öffnen.
- Selektiv übernommener UI-Diff aus gesichertem Commit 63f0378; Warnungsimplementierung aus PR #414 vollständig beibehalten. Getrennte Pflichtregression scripts/test-location-search-layers-0985293.mjs, Browsermatrix in CI zwingend.
- Belege und Grenzen: docs/implementation/MID_C35_LOCATION_SEARCH_0.9.85.293.md. Kein physischer iOS-/VoiceOver-Nachweis. #411/#352/#374/#405 bleiben offen.
- Nur regulärer Source-PR → SHA-Bot → Server-ZIP → Installer → Worker/Pages → Stable; noch kein Releasebeleg für diesen Kandidaten.

# MID v0.9.85.292 · Allgemeine Warngeometrie und CAP-Lebenszyklus (Source-PR-Kandidat)

- Ausgangsbasis main=mid-stable=fbe9c758599928f4b5ba776de670505018750dbb (.291); PR #414 @79bd72caa7c652cdf684776c4dbcc2b05b6d3df2 selektiv vervollständigt. Kein Hardcode für Barcelona/Gemeinderadius.
- Amtliche Kartenpolygone plus CAP-Geometrie/identische amtliche Sprach-Gebietscodes, vollständige Gebietsnamen, transitive CAP-Update-/Stornoketten vor semantischer Deduplizierung. Quelle docs/implementation/MID_C35_WARNING_COMPLETION_0.9.85.292.md.
- Gesicherter echter 22er-Live-Fall vom 18.10. und erneuter Liveabruf liefern mit Geometrie vier örtliche Warnungen. Dies ersetzt NICHT den fehlenden Einzelmeldungsnachweis des ursprünglichen 26er-Falls. #411 bleibt offen.
- Suchleisten-Fix separat gesichert in lokalem Commit 63f0378; nicht Teil dieses Warnungs-PR. Vollständige Source-/Releasegates stehen aus. Nur regulärer geschützter MID-Releasepfad.

# MID v0.9.85.291 · Strikte API-NoData-Prüfung (Source-PR-Kandidat)

- Ausgangsbasis .289/67b289988ed0ce8433b266c8f2055f070133ffe5. Der funktional unabhängige API-Prüfer wird gegen diese weiterhin aktuelle freigegebene Basis geprüft; paralleler PR #412/.290 bleibt ausdrücklich Draft und unintegriert. Vor dessen späterem Release neue Stable-Basis/Version berücksichtigen.
- scripts/api-contract-series.mjs erkennt fehlende Werte strikt und bewahrt gültige Null/Extremwerte. Min/Max-Unterschiede benötigen zwei echte Werte am selben Index. Pflicht-/Optional-Grenze und Retry bleiben unverändert.
- Pflichtregression scripts/test-api-contract-nodata-0985291.mjs; Nachweis docs/implementation/MID_C35_OPEN_METEO_NODATA_0.9.85.291.md. #405 bleibt für neue Modelle/Live-Rollout/historische Regime offen.
- Noch kein Releasebeleg: nur Source-Gate → SHA-Bot → ZIP → Installer → Worker/Pages → Stable. Keine physische iOS-Abnahme.

# MID v0.9.85.289 · Anzeigeidentische Kurzfrist-Ereignisse und kompakte Karten (Source-PR-Kandidat)

- Freigegebene Ausgangsbasis main=mid-stable=e54c237b2d21859638cf3b21b50a842d2f0f222d nach erfolgreichem Installer #39111144520, v0.9.85.288. Kein Parallelprodukt-PR zum Entwicklungsstart.
- #408: Die Textmeldung im Heute-Kurzfristbereich verwendet ausschließlich die korrigierten sichtbaren Profil-Stundenintervalle; abweichende native Unterstunden-Starts dürfen die Angabe nicht vorziehen. Es gibt nur belastbare Niederschlagshinweise und signifikante Böen >50 km/h; Missing/DST/Zeitzonenvertrag gewahrt. MID-Heuristiken sind keine amtlichen Warnungen.
- #409: Next-Karten mobil: maximal einzeiliger Status und verkleinerte geschlossene Legende, bestehende Produktzeit/Kartennavigation und vollständige Attribution bleiben verfügbar. Keine Zeit- oder Modellfelder verändert.
- Test `scripts/test-short-term-brief-chart-0985289.mjs` verpflichtend in beiden Baseline-Listen. Ergebnis ist erst nach tatsächlichem CI-Gate als bestanden zu bewerten. Web/iOS-Version .289 synchron; keine physische iOS-Abnahme.
- Veröffentlichung nicht allein durch diese Dokumentation; nur Source-PR-Gate → kontrollierter SHA-Bot-Merge → serverseitiges ZIP → Installer → Worker/Pages → Stable-Promotion. Replit/Governance blockiert, Issues #352/#374/#405 separat.

# MID v0.9.85.288 · Sichtweiten-NoData-Grenze (Source-PR-Kandidat)

- Ausgangsbasis main=mid-stable=ffcc37e37c6a143ff73a714494c3e9c52eea987c, v0.9.85.287 nach erfolgreichem Installer/Stable-Promotion #39108469858.
- Ergänzung aus Open-Meteo/ICON-Prüfung #405: an der exportierten Sichtweitenklassifikation dürfen providerseitige JSON-null/blank/booleans/NaN/Infinity niemals gemessene 0 m Sicht oder 0 % relative Feuchte darstellen. Gültige echte Zahlen einschließlich 0 bleiben unverändert. Modell- und METAR-Phänomene bleiben quellengetrennt, WMO/DWD-Schwellen unverändert.
- Neue verpflichtende Regression `scripts/test-visibility-nodata-0985288.mjs` in beiden Baseline-Testinventaren; detaillierter Nachweis `docs/implementation/MID_C39_VISIBILITY_NODATA_0.9.85.288.md`.
- Source-PR-Kandidat ist noch nicht veröffentlicht. Erst aktuelle grüne SHA-gebundene Source-/Release-/Worker-/Pages-/Stable-Gates dürfen v0.9.85.288 freigeben. Kein physischer iOS-/VoiceOver-Nachweis. Andere offene #352/#374/#362 und neue native Modell-IDs #405 bleiben unabhängig.

# MID v0.9.85.287 · Tagesniederschlags-Quellgültigkeit (Source-PR-Kandidat)

- Freigegebener Ausgangsstand main=mid-stable=394ff6f999accb5c4211490d44f52275faefa61c (v0.9.85.286), WIP-Provenienz ef34de34dd153d42ae6c9dfe267a99a5be440b36. Keine produktive Stable-Divergenz zum Start.
- #397: Fehlende providerseitige Tagesakkumulationen bleiben Missing statt 0. Das gilt für Adapter, Kalender-/Modellfusion, probabilistische Zusammenfassung, Cache, Widget-Feeds und native optionale Masken. Gültige 0, unabhängig gültige Komponenten/Wettercodes und 23/24/25-h-Vollabdeckung bleiben erhalten. Regen in mm und Schnee in cm dürfen nicht zu einer fehlenden Gesamtmenge addiert werden.
- Neue Pflichtregression test-missing-daily-source-0985287.mjs in beiden Baseline-Listen; aktuelle CI-Ergebnisse dieses Branches stehen noch aus. Vorherige lokale WIP-Proben nicht als grünes Source-Gate ausgeben.
- Version und Quell-/Worker-/PWA-/iOS-Spiegel v0.9.85.287. Der Source-Kandidat ist **nicht veröffentlicht**. Nur PR-Gate → SHA-gebundener Release-Bot → serverseitiges ZIP → install-mid.yml → erforderliche Worker/Pages-Gates → Stable-Promotion.
- #352 RUC-Kompression, #374 Low-Cloud-Skybar und #405 Open-Meteo Upstream bleiben separate Prüf-/Entwicklungspakete.

# MID v0.9.85.286 · Push-Präferenzen und Bestätigung (Source-PR-Kandidat)

- Verifizierte freigegebene Basis: main=mid-stable=e8c3e4e61eff028797120fcecc6f3be58f993911, .285; Installer 39075158905 erfolgreich. Normaler Basis-Merge, keine publizierte Historie überschrieben.
- #400: vollständige Registrierungsmutationen geordnet, aktuelle Auswahl beim tatsächlichen POST, fehlertolerante Queue und 1,1s Schreibabstand. Status bestätigt nur den konkret angenommenen Modus; alte Antworten und lokale Speicherfehler werden abgegrenzt.
- Scheduler-Rückschreibungen bewahren neueste lesbare Registrierung und Zeitstempel; keine Wiederherstellung abgemeldeter Geräte. Prüfung vor jedem Trigger. KV bleibt eventual consistent, kein globales CAS versprochen.
- Belege/Grenzen: `docs/implementation/MID_C38_PUSH_CONFIRMATION_0.9.85.286.md`. Beide neuen Regressionen in beiden Baseline-Inventaren; Browsermatrix muss in CI tatsächlich laufen. Kein physischer iOS-/VoiceOver-/Push-Nachweis.
- Nur Source-PR → SHA-Bot → serverseitiges ZIP → Installer → Worker/Pages → Stable. #397 bleibt separates unveröffentlichtes Datenpaket.

# MID v0.9.85.285 · Kalendertage und aktuelle Skybar (Source-PR-Kandidat)

- Freigegebene Basis: main=mid-stable=16b6c87906370b62315e0046dec64506304abcc4, v0.9.85.284.
- #401: Nur vollständige 23/24/25 reale Stunden, gültiges Folgestunden-Akkumulationsende und echte Rohwerte dürfen Tagesniederschlag/-anteile aus finalisierten Hour-Objekten neu berechnen. Vorhandene gültige Tageswerte haben bei lückenhafter Stundenfolge Vorrang; vergangener Niederschlag wird nicht durch „ab jetzt“ ersetzt.
- Meteodatenzeit: Epoch/TZ und echte lokale Mitternachtsgrenzen statt einer heuristischen Mindestzahl (18h); Sunshine-Daily-Fallback bei unvollständigen Stunden.
- Aktuell-Skybar: native, volle aktuelle Modellstunden für Basis, getrenntes zukünftiges 15-min-Nowcast für Niederschlag. Keine künstlichen Beobachtungen oder akkumulierten Mengen.
- Pflichtregression: `scripts/test-complete-calendar-day-current-skybar-0985285.mjs` für echtes 0, null/NaN, Tageslücken, 23/24/25h, 17:45 nach Morgenregen. Alle bisherigen Gates weiterhin verbindlich.
- #397 (Provider-Tagessumme vollständig missing), #352 (RUC Transport), #374 (Skybar bei niedriger Bewölkung) werden nicht still als erledigt ausgegeben. Keine echte iOS-/VoiceOver-Abnahme behauptet.
- CI-/Coverage-Härtung und Nachweise: `docs/implementation/MID_C38_CALENDAR_REGRESSION_0.9.85.285.md`; Tages- und Resttagesmenge sind im `MID_PRECIPITATION_INTERVAL_CONTRACT.md` ausdrücklich getrennt.
- Nur Source-PR → SHA-Bot → Release-ZIP → Installer → Worker/Pages → Stable; dieser Kandidatenkopf ist kein Veröffentlichungsbeleg.

# MID v0.9.85.284 · Kartenkontrollen und freie Kartenfläche (Source-PR-Kandidat)

- Ausgangspunkt: main=mid-stable=532f56a95a6d47a5cb2218146aaa038d7a74384c, freigegebene .283; bei Beginn kein konkurrierender Produkt-PR.
- Kleine Displays: statt permanenter Ebenen-/Modellsteuerung ein zugängliches aufklappbares Panel mit aktiver Datenquellenbeschriftung. Direkte Kartenzeitwahl sowie die gemeinsame Zeitleiste bleiben durchgehend verfügbar. Mobile Linienfarbensteuerung wird auf einen kleinen anklickbaren „Linien“-Schalter reduziert.
- Wettermodellkarten zeigen Modell-/Produktwahl weiterhin unmittelbar; Kartenbasis wandert in „Darstellung & Ebenen“, Modell- und Gültigkeitsstatus unter die Kartenfläche. Die Darstellungsfläche wird erhöht, einschließlich Landscape.
- „Isobaren“ und „Isohypsen“ tragen in Steuerungstexten und direkt entlang der Kartenlinien keine redundanten Einheiten. Gemeinsame MapLibre-Linienbeschriftung nutzt das numerische Level, das Komposit dieselben Werte ohne Suffix; in Legenden/Details bleiben hPa/gpdm, Modell, Druckniveau, Gültigkeit und Quellen unverändert.
- Gemeinsame Popover-Positionierung beobachtet Größenänderungen (ResizeObserver) und berechnet die Position im sichtbaren Viewport neu; 844×390-Browserfall bleibt streng auf Überlauf geprüft. Neue verbindliche Regression scripts/test-map-canvas-mobile-0985284.mjs. Responsivität, echte Auswahl, Zeitleiste, Datenstatus, Bildexporte, Hell/Dunkel, Fokus und Warnungsabgrenzung vor Veröffentlichung prüfen. Kein physischer iOS/VoiceOver-Nachweis behauptet.
- Veröffentlichung erst nach grünem Source-PR-Gate, kontrolliertem SHA-Bot, serverseitigem Release-ZIP, install-mid.yml, Worker/Pages und Stable-Promotion. Dieses Dokument ist **kein Releasebeleg**.

# MID v0.9.85.283 · Schnellstart/Netzwerkresilienz (Source-PR-Kandidat)

- Verifizierte Stable-Basis `main=mid-stable=b02d1b018882807fbce114cf6816f520f52339d1`, v0.9.85.282 nach erfolgreichem Installer #39038958909. Issue #398; keine konkurrierenden offenen Produkt-PRs bei Arbeitsbeginn.
- Ortswechsel dürfen ausschliesslich orts-/höhen-/zeitzonenexakte Best-Match-Cache-Prognosen bis 45 Minuten als gekennzeichneten temporären Stand sofort anzeigen; keine ortsfremden oder unvalidierten Daten. Neue Netzdaten aktualisieren weiterhin standortgebunden.
- Höhen-Best-Match wird nicht mehr durch ein optionales Regionalmodell aufgehalten. Regionalmodelle aktualisieren nur nach erfolgreichem Schema-/Zeitabgleich; Abbrüche erhalten einen begrenzten vollständigen Retry mit gleichen Variablen und strikter 429-/Cancel-/Missing-Abgrenzung.
- Pflichtregression `scripts/test-location-mountain-resilience-0985283.mjs` wird zur Baseline aufgenommen. Kein Release ohne grüne Source-, Install-, Worker-, Pages- und Stable-Gates; dieses Dokument selbst belegt keine Veröffentlichung.

# MID v0.9.85.282 · Vollständiger lokaler Kalendertag für Tages-Skybar und Tagessummen (Source-PR-Kandidat)

- Freigegebene Source-Basis: `main = mid-stable = 5153a43979a5b995008e554d1ee8bf111c8dbe5a`, MID v0.9.85.281, Installer #39029978638 nach vollständigen Gates erfolgreich. Issue #395; Screenshot mit im Tagesverlauf abgeschnittenem Wetterstreifen.
- `daySkybarCalendarWindow(date,timezone)` verankert die Skalen für Tageselemente auf realen lokalen Tagesgrenzen, unterstützt echte 23/25h-Zeitumstellung. `daySkybarTimelinePositions`, Stundenenden und Missing-Zeiten verhindern Dehnung ab erstem Reststundenwert und Wetter-/Niederschlagsaussagen ohne Daten. Widgets/Exports verwenden dieselbe Tagesquelle. Sonnen-/Nachtgrenzen bleiben an astronomische Zeiten gebunden.
- `SevenDayForecastSummary` berücksichtigt Tagessignale einschließlich verfügbarer vergangener Stunden. Volle Niederschlags-/Sonnenschein-Tagesmenge stammt aus `Day`, nicht aus der nach „Jetzt“ abgeschnittenen Hour-Reihe. Nowcast und rollierende 24 Stunden werden nicht zum vollständigen Tagesfenster umdefiniert.
- Baseline enthält Test `scripts/test-full-calendar-skybar-0985282.mjs` zusätzlich; 986 erforderliche Regressionen. Keine unbekannten Werte als 0 und keine nicht belegten historischen Stunden rekonstruieren. **Noch kein Release: Source-PR-Gate, SHA-Bot, ZIP, Installer, Worker/Pages und Stable-Promotion vorgeschrieben.**

# MID v0.9.85.281 · Pseudo-Sat-Land/Wasser (Source-PR-Kandidat)

- Verifizierte freigegebene Basis: `main = mid-stable = 9bb12c712cce0d6a5f73460cbe76c4a498c9a01c`, v0.9.85.280 nach Installer 39023811560. Keine offenen konkurrierenden Produkt-PRs beim Start. Vor Release erneut Drift/CI prüfen.
- Schematische Modellwolken erhalten in heller Ansicht eine geografisch geprüfte ruhige Land-/Wasserkarte aus bestehender OpenFreeMap-Quelle. In der separaten ICON-D2-Karte bleibt das Wolken-Wetterraster über der Kartenbasis. SVG/PNG benutzen dieselbe Palette und Natural-Earth-Country-Ringe samt 16 Bundesländerflächen; transparente Clear-/Missing-Pixel bleiben unverändert. Keine Änderung echter Satellitenbeobachtungen, amtlicher Warnungen oder meteorologischer Zahlen.
- Neue gezielte Regression `scripts/test-pseudo-satellite-basemap-0985281.mjs` mit Küsten-/Inland-/Meerproben. Zwei historische Export-Aufruf-Verträge werden nur an die zusätzliche Geometrie-Übergabe angepasst. App- und Worker-Versionsspiegel werden gemeinsam auf .281 gehoben.
- Quelle und Tests sind **kein Release-Nachweis**. Erst Source-Gate, Bot-Merge, serverseitiges ZIP, Installer, Worker/Pages und Stable-Promotion erlauben Veröffentlichungsaussagen.

# MID v0.9.85.280 · Pushzeit-Darstellung und modellgetreue Isobaren (Source-PR-Kandidat)

- Verifizierter Ausgangspunkt `main=mid-stable=afceb2d0b770a7f7c337cc1b9e69359dcfee19d6`, freigegebene v0.9.85.279; Issue #392. Keine konkurrierende Produkt-PR.
- Regen-/Schnee-Vorwarnzeit wird nur für die Anzeige gerundet. Absolute Anzeigen basieren auf dem UTC-Ereignisbeginn und einer validierten Orts- bzw. Geräte-IANA-Zeitzone mit Tageswechsel/DST; unzuverlässige Zeitanker führen zum relativen Fallback. Vorwarnung, Schwellen, Ereignisdeduplizierung und Nachrichtensperren bleiben identisch.
- Synoptische Modellkarten mit eigenen Druckkonturen (auch GFS/IFS) besitzen eine gespeicherte MSLP-Isobaren-Umschaltung. Wolken-/Wetterkarten bleiben auf bestätigte CLCT-/WW-Paarungen begrenzt; kein GDPS-Fallback oder erfundene Konturen.
- Änderungen werden erst nach Source-PR-Gate, kontrolliertem SHA-gebundenem Bot-Merge, serverseitigem ZIP, Installer, Worker/Pages und Stable-Promotion als veröffentlicht gewertet.

# MID v0.9.85.279 · Geprüfte Pseudo-Sat-Kartenkonturen und Ortswechsel-Recovery (Source-PR-Kandidat)

- Ausgangsbasis `main=mid-stable=ee2c00bfd0db42cf0f48715bccd0dbff1e221c42` als freigegebene v0.9.85.278, keine konkurrierende Produkt-PR.
- Ortssuche-Timeout wird nach direktem/Worker-Ausfall ohne vorhandenen passenden Cache nur einmal pro unverändertem Ort automatisch nachgefragt; Ergebnis der alten Ortssuche niemals übernehmen; manuelles Retry verfügbar.
- Schematisches Wolken-/Wetterbild bleibt lokal gespeichert. Pseudo-Layer zeigt dunklere geografische Kartenbasis ausschließlich in Light und nur bei echten Modell-Terminen. Neue Konturauswahl ergänzt MSLP-Isobaren (hPa) um bestätigte 500-hPa-Isohypsen (gpdm); strikt gleicher Modelllauf und Gültigkeitszeitpunkt für Karte/PNG/SVG. Kein GDPS-Fallback oder Radiometrie-Fiktion.
- Keine neuen kostenpflichtigen Datenprodukte, keine Änderung an RUC-Kompression, WMO-Code, fehlenden Wetterwerten oder amtlichen Warnungen.
- Einträge beschreiben einen Source-PR-Kandidaten und dürfen nicht mit erfolgreicher Produktion verwechselt werden, bis kompletter ZIP-/Install-/Pages-/Worker-/Stable-Release abgeschlossen ist.

# MID v0.9.85.278 · Exakte Skybar-Sonnenzeit-Segmente (Source-PR-Kandidat)

- Verifizierter Ausgangspunkt `main = mid-stable = 6754d25358c809966a3e1d026c88f500a1699d69`, v0.9.85.277. Laufende RUC-/Revisions-/Widgetaktionen bleiben separate, nicht zu überschreibende Pipelines. Kein Repo-Handoff aus dem alten Replit-Workspace.
- Der gemeinsame kontinuierliche Skybar-Helfer splittet bekannte Tages-/Nachtteilintervalle ausschließlich an `solarTimelineWindow`-Epochen; Bewölkung und echte Sonnenscheindauer bleiben verschiedene Größen. Keine gelben Bänder in bekannter Nacht, keine meteorologischen Zwischenbilder und keine angenommene Sonnenmessung. Stundenquadrate bleiben diskret.
- Der originale precipitation-/phase-/amount-Slot bleibt unverändert; bei fehlendem Zeitanker gilt die bewährte frühere Darstellung statt frei erfundener Solargrenzen.
- Veröffentlichung erst nach vollständigem Source-PR-Gate, kontrolliertem SHA-Bot-Merge, serverseitigem ZIP, Installer, betroffenen Worker-/Pages-Gates und `mid-stable`-Promotion. Bis dahin ausdrücklich kein bestätigter Release.

# MID v0.9.85.277 · Beobachtungs→Modell-Kartenübergang, Isobaren

- Ausgangsbasis main=mid-stable=ff30648863744759aca9b28c524662e3f65ba496 (v0.9.85.276) und Issue #386. Modell-Wolken/WW-Layer nur auf bestätigten Modellframes der vorhandenen gemeinsamen Zeitachse; Beobachtungen und Nowcast behalten Originalzeit und Quelle, keine fake Frames oder echte satellitenähnliche Radiometrie.
- Zusätzlich umschaltbare MSLP-Isobaren (hPa) für ICON-D2, ICON-EU und ICON Global nur aus den jeweils eigenen verifizierten Druckkonturen mit identischem Modell, Lauf und Termin; GDPS ohne eigene passende Druckquelle bleibt ohne Linien. Gemeinsame dauerhafte Auswahl und gleiche Konturlinien auf Karte sowie PNG/SVG.
- Meteorologische Werte, Warnungen, RUC-Kompression, native Satellitenprodukte und Zeitachsenkern bleiben unverändert. Neue Regression test-pseudo-satellite-isobars-0985277.mjs; Release nur nach vorgeschriebener automatischer Gatefolge.

# MID v0.9.85.276 · Modell-Wolkenbild, Phase A

- Quelle: main=mid-stable=2879b8437123017bfc98bafcf54ec9e9b68a5b50, freigegebene v0.9.85.275, Issue #386. Schematisches Modell-Wolkenbild aus echten paarigen DWD CLCT+WW-Rasterwerten als optionaler Darstellungsmodus. Einheitliche Projektion/Farben/WMO-Zuordnung und identische Karten-/Exportdaten. Keine neue Satellitenradiometrie, kein meteorologischer Zahlenwert und kein erfundener Prognose-Frame. Fehlend ist niemals gleich 0.
- Der bereits bestehende Pseudo-Satelliten-Zeitachsenvertrag bleibt gültig; Phase B (Beobachtungs→Modellübergang) wird hier ausdrücklich nicht vorweggenommen.
- Veröffentlichung nur nach Source-PR-Gate, Bot-Merge, serverseitigem Release-ZIP, Installer, Worker/Pages und Stable-Promotion.

# MID v0.9.85.275 · Isolierte Extremwetter-Direct-Fallback-Abbrüche

- Verifizierte Stable-Basis `fabed02f7f42d4a430ba9478c33aadc0d0f98c25`, Version .274. Issue #345: Modulglobales `directRequestSignal` kann bei überlappenden Direktabrufen den Abbruch der anderen Auswertung übernehmen. Jeder direkte Auswertungsvorgang erhält nun einen eigenen lexikalischen Signal-Kontext. Der generierte Client und der kanonische Generator sind synchron; die meteorologische Worker-Quelle und die bekannten Cache-/Datenverträge bleiben unverändert.
- Deterministischer Test für parallel laufende Produkte, eigene spätere Teilabrufe, Abbrüche und vollständig unabhängig weiterlaufenden zweiten Vorgang in der bestehenden Required-Regression. Cancelled work darf nicht als erfolgreicher neuer Live-Stand ausgegeben werden.
- Source-PR/Review/Gates, kontrollierter Merge, serverseitiges ZIP, `install-mid.yml`, Worker-/Pages-Health und `mid-stable`-Promotion vor einer Freigabe strikt erforderlich.

# MID v0.9.85.274 · Modellstand-Sammelindikator kalibrieren

- Ausgangspunkt `main = mid-stable = 1b842f210c6f817693c8f117c91e4ee867248650`, freigegebenes `v0.9.85.273`. Die bei Einzelmodellalter streng beibehaltenen RUC-/MOSMIX-/Ensemble-Schwellen werden für den **Sammelindikator** differenziert aggregiert: kein globales Rot bei nur einem veralteten von mehreren berücksichtigten Läufen; gelb meldet dies ausdrücklich im Detail. Ab ≥2/3 überfälligen Mitwirkenden bleibt Rot. Unbekannte Werte niemals grün.
- Nur `usedInCanonical=true` oder mangels expliziter Benutzung als aktiv/geladen belegte Modelle; `usedInCanonical=false` wird ausgeschlossen. Aktive `fallback`-Ensembleläufe werden berücksichtigt. Keine Umdeutung des Status zu Prognosegüte oder amtlicher DWD-Warnstufe.
- Nicht als veröffentlicht betrachten, bevor PR-Source-Gate, unveränderlicher serverseitiger ZIP-Release, Installer, Worker, Pages und Stable-Promotion nachweislich erfolgreich sind.

# MID v0.9.85.273 · Modellstand-Aktualität auf einen Blick

- Gegen GitHub-`mid-stable` `1a7eedbe49e35445619131d390d3991e218c164a` und den sauberen vorbereiteten .273-Integrationscommit geprüft. Die bestehende Model-Freshness-Pille wird in Kurzfrist-, 7-Tage- und 14-Tage-Ansichten konsistent mit grün/gelb/rot/grau, Statuspunkt und Screenreadertext ergänzt. Unbekannte Laufzeit- oder Intervallmetadaten bleiben unbekannt; Laufalter ist kein Modell-Skill und keine amtliche Warnung.
- Die bestehende 60-Sekunden-Statusaktualisierung, Modellinit-/Cadence-basierte Regeln, differenzierten MOSMIX-Grenzen und Datenquellenprovenienz sind Teil des Regressionstests. Wetterwerte, Modellfusion, RUC-Kompression und meteorologische Warnungen werden nicht geändert.
- Dieser Source-Stand muss vor Produktivfreigabe den vollständigen Source-PR-/SHA-Bot-/ZIP-/Installer-/Worker-/Pages-/Stable-Promotion-Pfad erfolgreich durchlaufen; eine vorbereitete Branchversion allein ist kein öffentlich bestätigter Release.

# MID v0.9.85.260 · RUC-Nachweise und Open-Meteo-Prüfstand

Diese Entwicklung basiert auf dem erfolgreich veröffentlichten MID .259,
main = mid-stable = 9c0cd7cd0da3dcbd1d6cd72fc9ec1ad90311b021.
Sie ergänzt explizite laufgebundene Codecdiagnostik im bestehenden RUC-Health-CLI
und konsolidiert frühere Open-Meteo-Prüfungen samt Originalquellen in
`docs/implementation/MID_OPEN_METEO_RUC_AUDIT_0.9.85.260.md`.
Rohdaten, meteorologische Berechnungen, API-Modelle, Rollback und Releaseweg
bleiben erhalten. Entwicklungsstand und erfolgreiche Stable-Promotion sind
unterschiedliche Belege; Source-Gate und Installer müssen erst erfolgreich sein.

# MID v0.9.85.256 · RUC-Kompression sicher für Browser und Worker vorbereiten

- Der neue Prüfschritt kann künftig verlustfrei komprimierte RUC-Wetterdaten in JavaScript wieder exakt in ihre ursprünglichen Werte umwandeln. Dabei werden auch fehlende Werte korrekt erhalten.
- Ein zusätzlicher automatisierter Test prüft alle 65.536 möglichen 16-Bit-Muster und echte Python-Kompressionsdateien. Beschädigte, verkürzte oder unerwartete Daten werden zurückgewiesen.
- Die Messung eines vollständigen RUC-Laufs zeigt für Byteplane-gzip rund 70,8 Prozent theoretisches Einsparpotenzial beim bisher veröffentlichten Datenbestand. Das ist eine Messung, noch keine aktivierte Speicherreduktion.
- Die bisherige RUC-Veröffentlichung, Wetterberechnungen, Karten und das bestehende Datenformat bleiben unverändert, bis Web-/Worker-Dual-Read, echte Leistungsprüfungen und die alten App-Caches sicher getestet sind.

# MID v0.9.85.255 · Kartenprüfung bei hoher Browserlast zuverlässiger

- Die regelmäßige Qualitätsprüfung der Wetterkarten verteilt gleichzeitig geöffnete Kartenfenster schonender. Dadurch wird die Software-Grafikdarstellung weniger stark überlastet.
- Alle 24 Bildschirmgrößen-, Design- und Hell-/Dunkel-Prüffälle bleiben erhalten. Die Anzeige der ICON-EU-Isobaren muss weiterhin tatsächlich funktionieren; eine fehlende Karte bleibt ein Fehler.
- Sollte die Prüfung scheitern, zeigt der Bericht jetzt deutlicher, welche Displayvariante, Modellkarte und Kartenlayer betroffen waren.
- An Wetterberechnungen, Modelllaufzeiten, Farben, Karteninhalten und der Bedienung ändert sich nichts. RUC-Datenformate und Speichergrenzen bleiben unverändert.

# MID v0.9.85.254 · Veröffentlichte Modellkarten wieder vollständig erreichbar

- Ein Fehler im Kartenkatalog wurde behoben: Gültige zusätzliche ICON-D2-Wolken-/Wettertermine bei +13, +14, +16 und +17 Stunden führten bisher dazu, dass die App den gesamten Synoptik-Katalog ablehnte. Die bereits veröffentlichten Karten von ICON-D2, ICON-EU, ICON, GFS und IFS sind dadurch wieder auswählbar.
- Die Prüfung bleibt streng: Zusatzstunden gelten ausschließlich für ICON-D2. Lauf, Gültigkeitszeit, Modellhorizont, Größe, Datenformat und Prüfsummen müssen weiterhin stimmen. Fehlende Karten werden nicht geschätzt oder künstlich ergänzt.
- Automatische Kartenprüfungen verwenden auch beim vollständigen Revisionslauf die bestehenden vollständigen Teilgruppen. Alle 24 Größen-/Theme-/Designfälle bleiben erhalten; die Zeitgrenze pro Teilgruppe wird nicht erhöht.
- Neue Regressionen prüfen den tatsächlich veröffentlichten Katalog und zusätzliche Kartenstunden. Wetterberechnungen, Darstellung, Speicherbudget und das RUC-Datenformat bleiben unverändert.

# MID v0.9.85.253 · Sicherheitsprüfungen mit eindeutigem Datenstatus

- Eine hohe Sicherheitslücke im Build-Werkzeugpfad wurde durch den kompatiblen Patch von `source-map-js` auf 1.2.2 behoben.
- Die Prüfung der Produktionsabhängigkeiten unterscheidet jetzt ein geprüftes Ergebnis von einem unbekannten Zustand bei ausgefallenen Prüfdiensten. Ein unbekannter Zustand wird nicht mehr als „keine hohen Sicherheitsbefunde“ bezeichnet.
- Prüfzeit, geprüfter Paketstand und verwendete Quelle werden nachvollziehbar dokumentiert. Bei Dienstausfällen wird eine notwendige Nachprüfung ausgewiesen.
- Unvollständige oder ungültige Antworten gelten nicht als erfolgreiche Prüfung. Bestätigte hohe und kritische Befunde blockieren weiterhin die Freigabe.
- Wetterdaten, Modellkarten und Darstellung bleiben unverändert. Die bestehende Regel für reine externe Dienstausfälle und die unabhängigen Release-Prüfungen bleiben erhalten.

# MID v0.9.85.252 · Modellkarten bei echten Datenlücken besser erreichbar

- Bei geöffneten Modellkarten wählt die gemeinsame Zeitleiste zum Einstieg einen tatsächlich vorhandenen Modelltermin statt eines reinen Radar-/Beobachtungszeitpunkts. Das reduziert leere Synoptik-Komposite bei ungleichmäßig verfügbaren Modellzeiten.
- Bei „Wolken und signifikantes Wetter“ kann ICON-D2 für einzelne fehlende Termine ein schon vorhandenes, zeitgleiches natives Wolken-/Wetterfeldpaar nutzen. Fehlende oder unpassende Felder werden weiterhin nicht ergänzt oder geschätzt.
- Zusätzliche Regressionen prüfen die Terminwahl und stellen sicher, dass nur gemeinsam verfügbare Modellfelder verwendet werden.
- Modellberechnungen, Warnschwellen, RUC-Datenformat, Speicherschutz und die Bedienung anderer Wetterkarten bleiben unverändert.

# MID v0.9.85.251 · Zuverlässigere RUC-Veröffentlichungsprüfung

- MID prüft nach dem Hochladen neuer RUC-Wetterdaten etwas länger, ob der neue Modelllauf tatsächlich an der öffentlichen Adresse angekommen ist. Dadurch führen verzögerte Pages-Aktualisierungen seltener zu unnötigen Fehlalarmen.
- Die Überprüfung bleibt streng: Ein älterer oder ungültiger Modelllauf wird weiterhin nicht als erfolgreich bestätigt. Auch der Worker muss den richtigen Lauf und vollständige Daten melden.
- Zusätzliche automatisierte Tests simulieren sowohl eine verspätete Aktualisierung als auch dauerhaft veraltete oder ungültige Daten. Der Kontrolllauf dokumentiert jetzt die einzelnen Wiederholungsversuche verständlicher.
- Das Wettermodellangebot, die Berechnungen, das Datenspeicherbudget und die App-Oberfläche bleiben unverändert.

# MID v0.9.85.250 · RUC-Datenaktualisierung wieder absichern

- Ein Fehler im neuen internen RUC-Kompressions-Prüfmodul wurde korrigiert. Er hatte zuletzt die Veröffentlichung neuer RUC-Wetterdaten verhindert, obwohl die eigentliche Datenaufbereitung bereits erfolgreich war.
- Vor dem zeitaufwendigen Laden der DWD-Modellfelder kontrolliert MID jetzt alle Python-Programme der RUC-Pipeline auf Syntaxfehler. Zusätzlich ist diese Prüfung im Entwicklungs- und Freigabetest verankert.
- Die eigentlichen RUC-Modellwerte, das Speicherbudget, die Modellkarten und das bisherige Datenformat bleiben unverändert; eine produktive verlustfreie Kompression folgt erst nach eigenen Decoder- und Leistungstests.
- Die App-Oberfläche und ihre Bedienung ändern sich durch diese Fehlerbehebung nicht.

# MID v0.9.85.249 · RUC-Speicheroptimierung sicher vorbereiten und CSS-Startlast messen

- MID prüft neue verlustfreie RUC-Kompressionsverfahren jetzt mit einem zusätzlichen Sicherheitscheck. Dabei bleiben sämtliche 16-Bit-Werte einschließlich fehlender Wetterdaten unverändert; beschädigte und zu große Datenpakete werden im Test erkannt.
- Der Qualitätscheck misst nun die beim App-Start direkt eingebundenen CSS-Dateien auch in gzip- und Brotli-Größe. Das schafft eine Grundlage für gezielte Ladezeitverbesserungen ohne Layoutverlust.
- Noch keine Änderung der tatsächlich ausgelieferten RUC-Datenformate oder des Wetterkartenangebots: Eine produktive Kompressionsumstellung erfolgt erst nach Web-, Worker-, iOS- und Frischeprüfung.
- Prognosen, Warnungen und das gewohnte App-Design bleiben unverändert.

# MID v0.9.85.248 · Zusätzliche ICON-D2-Karten nur bei freiem Speicherbudget

- Für „Wolken und signifikantes Wetter“ versucht MID vier zusätzliche stündliche ICON-D2-Termine (+13, +14, +16 und +17 Stunden), sofern passende Originalfelder tatsächlich vorliegen.
- Die neuen Zeiten werden nur dann veröffentlicht, wenn nach allen bisherigen Karten und RUC-Prognoseprodukten genügend Platz verbleibt. Bestehende Kartentermine werden dafür nicht entfernt, und eine Sicherheitsreserve bleibt bestehen.
- Die CSS-Aufteilung wurde hinsichtlich tatsächlicher Ladewege und späterer Überschreibungen weiter untersucht. Die globale Darstellung bleibt bewusst unverändert, bis die ausgelagerten Styles in allen Größen und Darstellungsmodi nachweislich gleich aussehen.

# MID v0.9.85.247 · Prognose-Radar und klarere Modellkarten

- Das Prognose-Radar prüft auch Favoriten, die nicht geöffnet wurden. Fehlgeschlagene Prüfungen werden bei sichtbarer, verbundener App früher erneut versucht; die regelmäßige Kontrolle erfolgreicher Favoriten bleibt erhalten.
- Im Radar werden Fehler beim Wetterabruf und beim Speichern im Gerät jetzt getrennt angezeigt. So ist besser nachvollziehbar, warum noch keine Prognosebasis vorhanden ist.
- Modellwetterkarten zeichnen Länder- und Verwaltungsgrenzen als eigene Kartenlinien über den Wetterflächen. Ortsnamen bleiben ebenfalls sichtbar; die bereits funktionierenden Kompositkarten sind unverändert.
- Zusätzliche ICON-D2-Stunden werden aus Sicherheitsgründen noch nicht aktiviert: Die RUC-Datenveröffentlichung nutzt bereits nahezu das gesamte 900-MB-Speicherbudget. Vor einer Ausweitung müssen Speicherbedarf und Frische nachweislich abgesichert werden.

# MID v0.9.85.246 · Startlast der Darstellung messbar

- MID erfasst beim Qualitätscheck jetzt getrennt, wie groß die unmittelbar beim App-Start benötigten Gestaltungspakete sind. Damit lassen sich kommende Geschwindigkeitsverbesserungen zuverlässig überprüfen.
- Die Größen für komprimiertes CSS werden mitgemessen, ohne später geladene Ansichten fälschlich zum Startpaket zu zählen.
- Wetterdaten, Piktogramme und das gewohnte Layout bleiben unverändert. Die eigentliche Verkleinerung des Haupt-CSS folgt nach belastbaren Vergleichsmessungen.

# MID v0.9.85.245 · Robuste Wetterdatenabfragen

- Geschlossene Karten-Info-Dialoge geben den Tastaturfokus nur zurück, wenn inzwischen kein anderes Bedienelement ausgewählt wurde. Dadurch bleiben Deckkraftregler und Kartentermin unabhängig bedienbar.
- Identische gleichzeitige Wetterdatenabfragen werden weiter gemeinsam ausgeführt, ohne dass der Abbruch einer Ansicht andere aktive Ansichten beeinträchtigt.
- Bei Orts- und Ansichtswechsel werden nicht mehr benötigte Abfragen beendet, weiterhin benötigte Daten jedoch zuverlässig geladen.
- Explizite längere Wartezeiten von Open-Meteo werden eingehalten; unnötige erneute Versuche bei einer längeren Sperre werden vermieden.
- Zusätzliche automatische Tests sichern gemeinsame Abfragen, unabhängige Abbrüche und die Behandlung von Rate-Limits ab. Wettermodelle und Vorhersageberechnung bleiben unverändert.

# MID v0.9.85.244 · Temperaturspanne und verlässliche Radar-Basis

- Aktuelles zeigt Minimum und Maximum aller angezeigten 12-h-Stundenwerte statt einer Differenz zwischen Anfang und Ende. Fehlende Werte werden ausgewiesen.
- Prognose-Radar speichert Best-Match-Eingänge unabhängig vom Aufklappen. Favoriten werden bei sichtbarer, verbundener App alle 30 Minuten mit höchstens zwei parallelen Abrufen geprüft. Keine Hintergrund-Aufzeichnung bei geschlossener App.
- Anzahl gespeicherter Stände, letzter Stand und letzte Prüfung machen unveränderte Eingänge, Datenlücken und Fehler sichtbar. Fehlende Ensemble-Werte werden nicht als Nullen verglichen.
- Doppelte Kartenbeschreibungen konsolidiert hinter zugänglichem Info-Button; Legende, Quellen, Lauf, Termin und Fehlermeldungen bleiben erreichbar bzw. sichtbar. Auch Ortsvergleich, Radar-Methode und Prognosehinweis verwenden das gemeinsame Info-Popover.

# MID v0.9.85.243 · Orte sortieren und verständliche Wetterwerte

- Prognose-Radar unter Vorhersage eindeutig benannt. Die erweiterte Ensembleanalyse im Prognose-Cockpit zeigt dieselbe Auswertung nicht doppelt; eigenständige Ensembleansichten und Änderungsbenachrichtigungen bleiben erhalten.
- Die Mehrort-Übersicht folgt standardmäßig deiner Favoritenreihenfolge in den Einstellungen. Sortiere alternativ nach Ortsname, Warnlage, Temperatur, Niederschlagsmenge, Böen oder Entfernung. Deine Wahl bleibt gespeichert.
- Übersicht und „Wetterfenster vergleichen“ haben klar unterschiedliche Aufgaben: kompakte Wetterkarten gegenüber einer Rangliste mit hervorgehobenen passenden Stunden und konkreten Trockenphasen.
- Ganzzahlige Temperaturen in der Ortsübersicht; gleiche gerundete Minima und Maxima werden nur einmal angezeigt.
- Einheitliche parameterabhängige Anzeigepräzision: keine Hundertstel bei Niederschlagswerten, ganzzahlige Windwerte auch in m/s, Sichtweiten in fachlich passenden Stufen. Kleine positive Niederschläge bleiben als „<0,1 mm“ sichtbar.
- Neuer verbindlicher Präzisionsvertrag unterscheidet SYNOP-Berichtsregeln von MID-Prognosedarstellung. Die unveränderten Originalwerte bleiben Grundlage für Berechnungen und Vergleiche.

# MID v0.9.85.242 · Meine Orte und korrektes Desktop-Wetterprofil

- Eigene Favoritenseite „Meine Orte“ über die Ortsleiste und Mehr: Mehrort-Übersicht, fairer Ortsvergleich und vorhandene Favoritenverwaltung. Die Seite lädt unabhängig von der Prognose des gerade ausgewählten Orts; Zeitraum, Profil und Umkreis bleiben gespeichert.
- MID Prognose-Radar ist direkt bei der Vorhersage als „Prognoseänderungen“ erreichbar. Die Ansicht lädt beim Öffnen und merkt ihren geöffneten Zustand; bestehende Modellhistorie und gemeinsame Gültigkeitstage bleiben maßgeblich.
- Behebt das im Screenshot sichtbare Desktop-Raster des 24-h-Wetterprofils: Überschrift über beide Spalten, breite Grafik links, kompakte Einzeldaten rechts. Der gemeinsame Profilrenderer gilt auch für Widgets und Exporte.
- Update-Meldung mit lesbarer Textbreite, korrekt markierter Aktuell-Navigation und direkt geöffneten Planermodulen. Neue Eventtermine berücksichtigen die Zeitzone des Zielorts.
- Fehlende WebGL2-Unterstützung zeigt eine wiederholbare Kartenmeldung, statt die ganze App abzubrechen. Gleiche Temperatur-Minima/Maxima erzeugen keine doppelten Diagrammmarkierungen.
- Responsive Browserprüfungen umfassen breite Desktopansichten, Favoritenseiten-Navigation, Zustandswiederherstellung und Grafikfehler. Physische iOS-Geräte und deren Grafiktreiber sind damit nicht geprüft.

Die bisherigen Navigations-/Kernmodultests behalten alle geschützten Bereiche und ergänzen Meine Orte; die alte feste Modulzahl wird ausdrücklich von 18 auf 19 geändert. Die ursprüngliche .169-CSS-Kaskade bleibt unverändert.

# MID v0.9.85.241 · Sicherer Profilstart am Tag-/Nachtübergang

- Behebt den im veröffentlichten Browser reproduzierten Startabbruch bei einer Kurzfrist-Stundengruppe, die den Sonnenaufgang überschreitet.
- Das zusammengefasste Wetterpiktogramm verwendet denselben Tag-/Nachtstatus wie der sichtbare Intervallbeginn. Fehlende zivile Zeitfelder lösen keinen Startabbruch aus.
- Sonnenaufgang, Sonnenuntergang, fehlende Zeitfelder und unveränderte Niederschlagsintervalle werden mit dem echten Profilrenderer geprüft.

# MID v0.9.85.240 · Orte vergleichen und Prognoseänderungen verstehen

- Neuer gemeinsamer Bereich „Orte & Prognose“ unter Aktuell: Mehrort-Übersicht, Ortsvergleich 2.0 und MID Prognose-Radar.
- Alle Favoriten im gleichen kommenden 6-/12-/24-Stunden-Fenster, Trockenfenster, Regenrisiko, Temperatur und Böen; Profile und 30-/100-km-Filter werden gespeichert. Fehlende oder veraltete Daten erhalten keinen Spitzenplatz.
- Mehrort-Übersicht priorisiert amtliche Warnungen, Datenlücken und relevante Wetterlagen. Ensemble-P25/P75-Spannen werden gezielt ergänzt und nur für vollständig abgedeckte Stunden ausgewiesen.
- Prognose-Radar nutzt den vorhandenen Drei-Tage-Modellvergleich: Bisher/Jetzt, Relevanzfilter, Datenkontext und bis zu sechs Prognosestände für denselben Gültigkeitstag. Derselbe Renderer wird im Ensemblebereich verwendet.
- Regenbeginn wird mit absoluten Zeitstempeln abgesichert; abgelaufene Ereignisse und neu ins rollende Fenster kommende Termine werden nicht als Prognoseänderung ausgegeben. Ursachen ohne archivierte Eingangsevidenz bleiben ausdrücklich unbestimmt.
- Daten laden erst beim Öffnen, mit begrenzter Parallelität und Abbruch bei Orts-/Ansichtswechsel. Keine zusätzlichen kostenpflichtigen Quellen.

# MID v0.9.85.239 · Beobachtungen merken und kompakte Wetterphasen

- Beobachtungen lassen sich gemeinsam aus-/einschalten; die gewählten Einzellayer bleiben gespeichert. Direkte Bedienaktionen speichern sofort, unveränderte alte Karteninstanzen überschreiben keine neuere Auswahl.
- Höhenkonturen: 8/4 gpdm. Druckkonturen: 5/2/1 hPa nach Zoom und numerischem Gradienten; neue 1-hPa-Geometrie wird aus dem Modellfeld erzeugt. Ältere unveränderliche Dateien behalten ihre vorhandenen Linien bis zum nächsten passenden Datenlauf.
- Feinere ICON-D2-Isobaren werden einmal im Bodendruckfeld gespeichert; andere native Karten und Exporte nutzen die exakt lauf-/terminpassende Druckgeometrie. T/H bleiben ausschließlich in reinen Bodendruckkarten.
- Der Wetterphasenbereich wird im aktiven Stylesheet kompakt dargestellt: drei kurze Zeilen auf Smartphones, drei Spalten auf größeren Bildschirmen. Werte, Ensemble-Spannen und Quellen bleiben unverändert.

# MID v0.9.85.238 · Adaptive Konturen und klare Ortsanzeige

- Numerische Isobaren/Isohypsen werden beim Zoomen mit 16/8/4 hPa bzw. dam sichtbar; veröffentlichte Daten bleiben unverändert. Isobaren unter 1013 hPa sind gestrichelt, auch im ICON-D2-Export.
- T/H erscheinen ausschließlich in reinen Bodendruckkarten, nicht im Synoptik-Komposit.
- Die Ortszeile erhält eine deckende, isolierte und untransformierte Darstellung; responsive Browserprüfungen berücksichtigen Bottom-Tabs und Nachkomma-Scrollpositionen.
- RUC-Speicheraudit ergänzt einen verlustfreien Delta-/Byteplane-Kandidaten mit vollständiger Byte-Rückprüfung. Keine produktive Codec-Aktivierung, Genauigkeitsreduktion oder Budgetänderung.

Details: docs/implementation/MID_C28_ADAPTIVE_CONTOURS_0.9.85.238.md. Echte iOS-/WKWebView-Abnahme bleibt offen.


# MID v0.9.85.237 · Karten merken sich die Auswahl, mehr ICON-D2-Stunden und Druckzentren

- Die gespeicherte Modellwahl bleibt auch erhalten, wenn ein Modell vorübergehend nicht im Katalog verfügbar ist. Radar-/Satelliten-Layer werden beim erneuten Öffnen wiederhergestellt; die gemeinsame Karte überschreibt keine alte Synoptik-Auswahl.
- Native ICON-D2-Karten erhalten echte Termine für jede Stunde von +1 bis +6. Zusätzliche Synoptik-Termine werden aus demselben Lauf geprüft und im Speicherbudget vor verzichtbarer späterer Dichte erhalten.
- Bodendruckkarten und Synoptik-Komposit zeigen modellgestützte Hoch-/Tiefzentren mit H/T und Druckwert. Markierungen werden nur aus passenden numerischen Druckdaten desselben Laufs und Termins erzeugt. ICON-D2-Exporte enthalten dieselben Zentren.
- Speichergrenzen, Prüfsummen, Mess-/Prognoseunterscheidung und fehlende Daten bleiben verbindlich. Tatsächlich verfügbare Termine richten sich nach Quelle und erfolgreicher RUC-Veröffentlichung.

Technischer Nachweis: docs/implementation/MID_C28_MAPS_0.9.85.237.md. Basis main=mid-stable 7ff4f362da6742b90c5ac20f95cfe56bf5b7dc48. Vollständige echte iOS-/Langzeit-/Wissenschaftsabnahmen bleiben offen.

# MID v0.9.85.236 · Ortsanzeige und verlustfreie RUC-Deduplizierung

- Die ausgewählte Ortsleiste bleibt beim Scrollen über dem Suchkopf scharf lesbar. Der überlagernde Kopf-Blur wird bei sichtbarer Ortsleiste abgeschaltet; Karten-/Einstellungsgrenzen und Dialoge bleiben erhalten.
- Bytegleiche RUC-Chunks werden nach Hash, Größe und vollständigem Bytevergleich einmal gespeichert. Der Worker unterstützt geprüfte Chunk-Aliase sowie unverändert ältere Snapshots. Missing, trockene Nullen, Zeitachsen und Datengenauigkeit bleiben bitidentisch.
- Gemessener Lauf2026-10-11T05:00:899950367 Objektbytes,20103168 Duplikatbytes. Der tatsächliche Gewinn jedes neuen Laufs fließt vor der Synoptik-Budgetierung ein und erhält damit mehr validierte Modelltermine, sofern verfügbar.1MB Reserve plus exakte Manifestprüfung schützen das unveränderte900MB-Budget.
- Gzip/Byteplane-Kompression bleibt Messkandidat bis vollständige Lauf-/Decoder-/Performance-Evidenz vorliegt. Keine zusätzlichen Felder oder Modelle werden zur Einsparung gestrichen, kein kostenpflichtiger Speicher aktiviert.

Details: docs/implementation/MID_C27_STORAGE_LOCATION_0.9.85.236.md. Offene echte Geräte-/Werte-/SLO-Abnahmen bleiben unverändert.

# MID-C27 · 0.9.85.235 · kompakter Profilkopf und Ortskontext

Basis: main = mid-stable fd6890ef73d7f70f8dff962f48042994801fd7f0 (.234); keine überlappenden MID-Source-PRs (nur Dependabot 260/253/252).

Legende und Info stehen im gemeinsamen ShortTermRibbon-Profilkopf. Die bestehenden Funktionen und persistierte Legendenauswahl bleiben erhalten; aria-expanded informiert über beide Zustände. Keine zusätzliche Toolbar-Zeile; Touchflächen mindestens 44px. Classic/Next und sämtliche gemeinsamen Profilverbraucher nutzen dieselbe Komponente.

SelectedPlaceBar verwendet den kanonischen displayLocationName einschließlich Favoritenalias. Die kompakte Ortszeile bleibt beim Scrollen am sicheren oberen Rand sichtbar. Bei Kartenarbeitsbereich, geöffneten Einstellungen, fehlendem Ort und eigenständigem URL-/PNG-Export entfällt sie. Der bisherige Header scrollt mit, um zwei übereinanderliegende Sticky-Köpfe zu vermeiden. Lange Ortsnamen werden visuell gekürzt, vollständiger Name bleibt im Text/Accessibility-Baum und title.

Orientierung: Apple Weather dokumentiert Ort vor Temperatur/Stundenprognose (https://support.apple.com/guide/iphone/check-the-weather-iph1ac0b35f/26/ios/26); meteoblue dokumentiert orts-/höhenbezogene Meteogramme mit Ortsinformation oberhalb der Aktualisierung (https://content.meteoblue.com/en/private-customers/website-help/forecast/meteograms). Daraus folgt unser eigener Ortskontext, keine Aussage über intern verwendete Kompressionsverfahren anderer Apps.

RUC-Lauf 38114988882, prepare 114398002184, erfolgreich: 2026-10-11T04:00, 899950726/900000000 Bytes, nur 49274 Bytes Reserve, 1216 Objekte. Checkout erfolgte vor .234-Stable-Promotion; deshalb noch kein neuer storage-audit-Bericht. Nicht als Kompressionsmessung ausgeben.

Storage-Audit misst jetzt zusätzlich reversible int16-Byteplanes + gzip6 gegen direktes gzip6. Jedes Sample wird vollständig zurückdekodiert und byteweise geprüft, einschließlich Missing-Bitmustern. Lookup wird separat behandelt; bereits komprimierte Kartenobjekte werden nicht erneut komprimiert. Der Produktionsaudit misst sämtliche geeigneten binären Chunks bis2MB vollständig und rückdekodiert; nur die Detailausgabe ist auf drei Stichproben pro Produkt begrenzt. Exakte Kandidatensummen zählen andere Objekte unverändert. Keine Extrapolation. Produktion und 900MB-/950MB-Grenzen unverändert.

Priorisierte Alternativen: (1) verlustfreies gzip bzw. Byteplanes+gzip mit versioniertem Manifest, Roh-/Wire-Hashes, Decode-Limits und echtem Worker-CPU-/Latenznachweis; (2) Content-Dedup identischer Chunks, falls der echte Manifest-Duplikatwert relevant ist, ohne Dekompressionskosten; (3) ortsbezogene Chunk-Ladevorgänge beibehalten, keine Vollgitter im Client; (4) separates Objekt-Backend für vollständige EPS-Member/zusätzliche Rapid-Felder, mit konkreter Kosten-/Retentionprüfung. Keine neue Präzisionsreduktion, keine räumliche oder zeitliche Ausdünnung. R2-Retention allein löst den Pages-Snapshotdeckel nicht. Transportkompression allein löst gespeicherte Bytes nur, wenn tatsächlich komprimierte Objekte gespeichert werden. Keine Aktivierung ohne gemessenen vollständigen Payload und Decoder-/Performanceabnahme.

Offene Gesamtabnahme: numerische Reprojektions-/Kachelnähte, vollständige optionale Datenverträge, langfristige SLO-/Alarmzustellung und echte physische iOS-/WKWebView-/VoiceOver-/Geräteperformance. Browseremulation ersetzt diese Evidenz nicht. GDPS-Uhrzeitkorrektur und CW-Budgetarbeit .233/.234 bleiben bestehen.

# MID v0.9.85.234 · MID-C27 GeoMet-Zeitformat und RUC-Speichermessung

Basis main=mid-stable d4ddd72445abf2e67ee38e814c8d650a52188d32 (.233). GeoMet lehnt .000Z in GetMap-Zeiten mit HTTP200/XML-NoMatch ab. Ausschließlich GeoMet-Relay normalisiert ganze UTC-Sekunden ohne Änderung des Epoch-Werts; Bruchteile werden abgewiesen. Read-only RUC-Inventar misst Produktbytes, Restbudget, deklarierte Duplikate und begrenzte hashgeprüfte gzip-Roundtrips; echte publizierte CW-Stunden werden geloggt. Keine Budget-/Decoder-/Datenänderung. Details docs/implementation/MID_C27_STORAGE_GEOMET_0.9.85.234.md. Veröffentlichung nur regulärer Source-/Installerpfad; offene echte Geräte-/Langzeit-/vollständige Wissenschaftsabnahme bleibt offen.

# MID v0.9.85.233 · MID-C27 Kartenbudget und GDPS-Neuladen

Basis dd9e501f1ae58bab43f2f1e66c3827f388999434, main=mid-stable .232. Live-Katalog bestätigt Budget-Pruning als Ursache einzelner CW-Termine. .233 priorisiert stündliche CW vor optionaler Synoptikdichte und protokolliert Kürzungen bei unverändertem900MB-Gate. GDPS-Retry erhält neue Quellenidentität. Details docs/implementation/MID_C27_CLOUD_BUDGET_0.9.85.233.md. Veröffentlichung nur regulärer Source-/Installerpfad; echter Geräte-/Langzeit-Audit weiter offen.

# MID v0.9.85.231 · Missing bleibt fehlend in RUC-Phasen und Radar-Thermik

Ergänzter freigegebener Scope: Wolken und signifikantes Wetter als gemeinsame Karte mit derselben persistierten sigwx-ID. D2 kombiniert native CLCT/WW mit gleichem Lauf/Termin/Raster; EU/Global optional direkt aus verifizierten DWD-GRIB-Produkten und nur bei cloudWeather-Katalogbeleg. GDPS kombiniert verifizierte Wolken-/Instant-Niederschlagsart-Kacheln mit gemeinsamem Lauf/Termin und eigener Legende, ohne Anspruch auf vollständige Nebel-/Gewitterdiagnostik. Gemeinsame Ortswerte/Exports, keine Kategorieninterpolation. Wissenschaftliche Primärbelege und Einschränkungen: docs/implementation/MID_CLOUD_WEATHER_2026-10-10.md.

Basis main=mid-stable116cc09e9fdd9605cfbc5154e6e84c4065793b78 (.230), Installer38070923765 vollständig erfolgreich. Builder ersetzt fehlende Graupelreihe durch NaN statt0; Packing erhält -32768. Worker-Phasegrid entfernt Number(null)-Coercion und zählt nur echte endliche Werte. Overlay verwirft null/leere/boolesche Werte statt künstlicher0°C/Höhen; echte numerische0 bleiben gültig. Zwei neue Pflicht-Pythonfälle und erweitertes reales Worker-/Overlay-Gate prüfen Packing, partielle Lücken, Trockenwerte, all-missing und Schnee-/Gefrierbeleg. Weitere Auditpunkte einschließlich neu dokumentierter RAIN_GSP-Units/accum-Frage offen; keine unbelegte Umrechnung. Details: docs/implementation/MID_PHASE_MISSING_AUDIT_2026-10-10.md. Veröffentlichung erst nach normalem Source-/Installer-Gate.

# MID v0.9.85.230 · Skybar, alphabetische Karten und optionale MU-Energieverträge

Ergänzte Release-Scope vor Veröffentlichung: Modelle werden in den beiden Karten-Auswahlrouten nach sichtbaren deutschen Labels sortiert; Parameter werden nur innerhalb ihrer bisherigen Gruppen alphabetisch/numerisch sortiert. Gemeinsame immutable alphabeticalMapOptions-Funktion, keine Änderung der kanonischen Modell-/Produktreihenfolge für Fallbacks oder persistierter IDs. Unit-/echte Karten-Browserprüfungen schützen Reihenfolge, Mitgliedschaft und kompatible Auswahl.

Offener wissenschaftlicher Audit: normalize ließ cape_mu/cin_mu bislang ohne Energieeinheitenprüfung passieren; grib_metadata hatte für beide keine feste Produkt-/Schichtmatrix. Vier reale DWD-Header des Laufs2026-10-10T15:00 bei+0/+1h kalibrieren J kg-1, discipline0/category7/number6 bzw7, FirstFixedSurface193/0 (MU), Second255, instant. OPTIONAL_MU_CONTRACTS werden separat von den unveränderten Kernverträgen geführt und im Source-Manifest ausgewiesen; gleiche native Grid-/UTC-Bounds-Gates. CIN-Betragsnormalisierung, Missing, Wire-Layout und ML-/MU-Cadence bleiben unverändert. Pflicht-Negativfixtures prüfen unbekannte/falsche Einheiten, ML-/MU-Verwechslung, Parameter/Processing und echte Header-Evidenz. Keine Werte-/vollständige optionale Produkt-/E2E-Abnahme daraus behaupten.

Source-Gate38067280500 des ersten offenen PR#325 scheiterte allein an C21-Browserfixture ohne neuen minutes15-Prop; alle fünf Heavy-Gates und Unit-Pilot erfolgreich. Fixture reicht jetzt eine explizit leere kanonische Minutenreihe für ihren bestehenden trockenen Stundenfall;28 Fälle lokal erfolgreich. Keine Timeout-/Budgetlockerung. Neue Head-Prüfung und regulärer Installer sind weiterhin für Veröffentlichung erforderlich.

Basis main=mid-stable b88efe2f3ba580aad5a0e692037f2c9814f69547 (.229), Source-Gate38059167998 und Installer38059674163 einschließlich Worker/Pages/Stable erfolgreich. Keine überlappende offene Source-PR. Aktuelles verlor leichte kurze Regenphasen, weil ausschließlich die endgestempelte Stundenreihe unmittelbar als vorwärts gerichtete Skybar verwendet wurde. Current erhält jetzt die finalisierten displayMinutes15 und denselben shortTermAnchor wie Heute. Derselbe buildShortTermForecast-/shortTermProfileHourlyPoints-Pfad liefert Niederschlag und Bewölkung für Band und Stundenquadrate, ohne Radar doppelt einzurechnen.

Der gemeinsame detailSkyBarTimedSegments-Renderer verortet explizite Intervallgrenzen auf der echten Epoch-Achse. Intensität bleibt aus der ursprünglichen Menge und Dauer berechnet, nur Randgeometrie wird beschnitten; fehlende Intervalle werden nicht überbrückt. Temperaturreihe und +12h-Differenz bleiben volle Stunden. Regression reproduziert positive 0,06mm bei trockener grober Reihe und prüft Aktuelles/Heute-Parität, Clipping, Lücken, Squares und Missing. Echte Komponenten werden in 48 Browserkombinationen geprüft. Der Gesamtaudit bleibt mit den unter .229 dokumentierten Einschränkungen offen.

# MID v0.9.85.229 · UTCI, 14d-Entwicklung und reale Werte-Referenz

Basis main=mid-stable ada0f6c54a7ed1faf56d4d202d8a897abf567157 (.228), Source-Gate38050995420 und Installer38051448345 erfolgreich; keine überlappende Source-PR. UTCI wird aus dem bestehenden kanonischen aktuellen Wert prominenter dargestellt, ohne Formel-/Einheitenänderung. Die14d-Entwicklung bündelt kompakte Wetterphasen und verbundene Tmax/Tmin-Tageswerte mit unveränderten echten Ensemblequantilen. Verbindung nur opt-in im gemeinsamen Renderer und nur bei vollständigen aufeinanderfolgenden UTC-Daten; periodische Produkte bleiben diskret.

Reale Werte-Referenz: DWD2026-10-10T09:00,66 Dateien mit zwölf Kernparametern, CLAT/CLON und20EPS-Mitgliedern bei+0/+1h. Vollständiges native Gitter542040 wurde dekodiert und vor Packing geprüft; Niederschlagskonservation maximal0mm Abweichung. 35 exakt dekodierte Zellvektoren, URLs/Hashes, Coverage und Wire-Goldens archiviert. derive_core_fields ist die unveränderte aus main extrahierte Produktionsrechnung und wird für Replay wiederverwendet. Offline-Goldens prüfen Einheiten, physikalische QC, Missing-Bitwerte und Packingfehler, keine neuen Warnschwellen. Roh-GRIBs sind nicht archiviert; Hashes ersetzen keine vollständige Rohdaten-Reproduzierbarkeit. Weiter offen: volle14h-/Rapid-/optionale Produkt-/Lookup-/E2E-Referenz, Leakage-freie Verifikation, Regridding/Nähte, Langzeit-SLOs und reale Geräte-/Kontoevidenz.

# MID v0.9.85.228 · kalibrierte Kern-GRIB- und Gitterverträge

Verifizierte Basis main=mid-stable bc7c73a818714420474b688b48b7ef3fdf2893b1 (.227); Source-Gate38047969482 und Installer38048324417 erfolgreich, Pages Versuch1. Keine überlappenden offenen Source-PRs. Kernverträge verwenden discipline/category/number und rohe Fixed-Surface-Codes mit dekodierten skalierten Werten, nicht allein Dateiname/shortName/typeOfLevel. CLCL: Druckfläche100/80000 Pa bis Boden1/0; CAPE_ML/CIN_ML: lokale Mischschicht192/0, kein zweites Level255. Legitime unknown-Anzeigenamen bleiben erlaubt. Alle dekodierten unstrukturierten Felder müssen das kalibrierte Gitter UUID c6b12daa91ad64045b26c1b6452a2a20, Nummer47, Referenz1,542040 Punkte verwenden. DWD-Gitterrevisionen erfordern explizite Neukalibrierung; gleiche Zellzahl ist kein Identitätsnachweis.

Kern-Zeitvertrag trennt UTC-Initialisierung, Vorlauf, Gültigkeit und Bounds: instant start=end; TOT_PREC accum start0; VMAX_10M max über vorangegangene native Stunde, Nullfenster am Laufstart. init+lead=valid zwingend. ecCodes-Schritte numerisch oder mit m/h/s-Suffix werden gemäß deklarierter Einheit in ganze Sekunden überführt; unbekannte/kontradiktorische Einheiten und ungültige Bounds brechen ab. Produktions-EPS erwartet explizit IDs1..20; ein über alle Termine fehlendes Mitglied darf nicht aus der beobachteten Vereinigungsmenge verschwinden. sourceGribContract in latest.json dokumentiert Quellsemantik und erwartete IDs getrennt von den unveränderten gepackten Niederschlags-Intervallmengen. Bitlayouts, Missing-Werte, Warnschwellen und Freigabegates bleiben unverändert.

Echte ecCodes-Negativfixtures prüfen falsche Parameter/Schichten/Processing, UUID-/Referenzwechsel bei gleicher Zellzahl, Dateinamenverwechslung, UTC/DST-Tag, Sub-hourly und Metadaten-Persistenz. DWD-Laufkennungen ohne Offset werden explizit UTC gelesen, nicht als Host-Lokalzeit; Subprozess mit TZ Europe/Berlin prüft den früheren Versatz. Read-only scientific_grib_contract_probe prüfte vollständig584 native Dateien des Laufs2026-10-10T06:00: zwölf Kernparameter +0..14h, CLAT/CLON, benötigte 5-/15-Minuten-Termine +0..6h und EPS1..20 +0..14h. URL/Hash/Member/Bounds/Grid archiviert; Einheiten aller584 Header separat gegen Produktionsnormalisierung geprüft. Lokal47 GRIB-/Integritäts- und3 Temperaturtests,955 App-Regressionen,14 Browserfälle, Build/Types/Syntax und Produktionsaudit0 Vulnerabilities erfolgreich. Ablagefehler einer neuen Release-Notiz durch Verschieben unter docs korrigiert; Hygiene-Regel unverändert. Keine Werte-/QC-/Packing-/E2E-/Skill-Score-Abnahme daraus behaupten. Weiter offen: feste optionale Produkt-/Levelverträge, kompletter reproduzierbarer Werte-Referenzlauf, Leakage-freie Verifikation, Regridding/Nähte, langfristige SLOs und echte Geräte-/Kontoevidenz.

# MID v0.9.85.227 · wissenschaftlicher Audit: deklarierte Kern- und Koordinateneinheiten

Verifizierte Basis main=mid-stable 6c7d493c65cf1046fc1a5ed2f89bf10b0ea3ffca (.226), Source-Gate38031626313 und Installer38032074847 erfolgreich. Gesicherte Header-Evidenz aus codex/v0.9.85.227-audit-header-evidence unverändert übernommen; keine überlappenden offenen Quell-PRs. Die Größenheuristik für CLAT/CLON wird durch deklarierte Einheiten ersetzt: Degree N/Degree E beziehungsweise degrees_north/degrees_east, oder explizite Radiant-Einheiten. Kleine Gradwerte bleiben Grad; vertauschte Richtungs-/unbekannte Einheiten brechen vor Lookup ab. Geographische Bounds und Endlichkeitsprüfungen bleiben verbindlich.

normalize prüft nun auch u10/v10/wind_gusts_10m auf m/s, cape/convective_inhibition auf J/kg und precipitation_acc auf kg/m² beziehungsweise äquivalente mm Wassersäule. Keine Rate-/Energie-/Windgrößenumdeutung anhand von Werten, keine neuen Warnschwellen, keine Missing-Auffüllung. Native ecCodes-Einheiten sind durch archivierte Header-Stichproben dokumentiert. Verpflichtende Python-Fixtures prüfen gültige Einheiten, trockene Null/Missing, unbekannte/falsche Einheiten, kleine Koordinaten und unveränderte Inputs. read_first_values bleibt für bestehende Verbraucher kompatibel.

Dieses Paket ist bewusst eine begrenzte Einheitenkorrektur, kein vollständiger GRIB-Produktvertrag: feste Parameter-/Raw-Levelmatrix, Bounds/Lead-Zeitsemantik und gemeinsame UUID-Prüfung aller Daten-/Koordinaten-/EPS-Felder bleiben offen. Ebenso vollständiger realer DWD-Referenzlauf, Verifikation/Leakage/Regridding, historische SLOs und Geräte-/Kontoevidenz. Bestehende Source-/Release-Gates unverändert; Veröffentlichung ausschließlich über die bestehende Bot-/Installer-Kette.

# MID v0.9.85.226 · wissenschaftlicher Audit, erstes Umsetzungspaket

Ausgangspunkt main=mid-stable 391ed9334c0335fb9678884f6b67354e53d24dc3 (.224). PR #319 (.225) hatte nach unveränderter Chromium-CDP-Wiederholung grünes Source-Gate und wurde vom Release-Bot zusammengeführt. main 075e0b39fa651b5da8dc7c687b8790d7cd876912 ist der serverseitige Paketcommit; Stable-Promotion war während .226-Vorbereitung wegen Installer-Browserprüfung noch nicht erfolgt. .226 integriert diesen exakt verifizierten main-Stand verlustfrei auf dem aus .224 entstandenen Arbeitsbranch; keine .225-Änderung wird rückgenommen und kein Stable manuell verändert.

Bestätigter P0-Befund: nansum wertet fehlende RUC-Niederschläge in Extremwetter-Aggregaten als 0; fehlende EPS-Mitgliedsperioden werden trocken gezählt. .226 propagiert Missing in vollständigen Periodensummen, rollierenden Fenstern, EPS-Wahrscheinlichkeiten/Quantilen, Phasen- und Kompatibilitätsfeldern. Bestehende Wetter-/Warnschwellen bleiben bestehen. Negativfälle prüfen all-missing, partielle Mitgliedsperioden, echtes trockenes Null und Input-Unveränderlichkeit.

Update-Browsergate auf .224 lokal reproduziert: CSS min-height44 wurde während der Transform-Einblendanimation als43.99999237060547 gemessen. Test wartet jetzt das Animationsende ab und behält die strikte44px-Mindestgröße;14 Browserfälle (7 Viewports×2 Themes) bestanden. Kein Testbudget gelockert.

Inventar/Referenzbaseline erfasst Quell-SHA, Worktree, Hashes der Verträge/Dependencies, Python-Pakete, native ecCodes-API, NumPy/BLAS-Build und Threadkonfiguration. Synthetische Kern-/Missing-/Mitglieds-/Integrationsfixture besitzt festen semantischen Hash. Laufzeit/CPU/RSS separat, unbekannte I/O-Zähler null. Kein vollständiger DWD-Referenzlauf oder CF-/Grid-/Leakage-/Kalibrierungs-/Geräteabschluss behauptet. Details und geordnete Folgearbeiten in docs/implementation/MID_SCIENTIFIC_AUDIT_BASELINE_2026-10-10.md. Weitere P0/P1-Anwendbarkeitsprüfungen, numerische Cross-Model-/Reprojektionsnähte, echte VoiceOver/WKWebView-Abnahme, langfristige SLO-/Alarmierung und Cloudflare-Kontoevidenz bleiben offen.

# MID v0.9.85.225 · MID-C26: Metadaten statt Werteheuristik

Basis main=mid-stable391ed9334c0335fb9678884f6b67354e53d24dc3 (.224), Installer38026620448 erfolgreich. .225 ersetzt normalize-Heuristiken für Temperatur/Druck/Bewölkung/relative Feuchte durch explizite Einheiten. Die frühere max<=1.2-Regel konnte 1 Prozent zu100 Prozent machen; Medianregeln konnten Ausreißer als Einheitenwechsel umdeuten. Explizite K/C, Pa/hPa und Prozent/Bruchteile; unbekannte Einheiten brechen fail-closed ab. Native Missing-Zellen bleiben unverändert. Gleiche physikalische Felder in verschiedenen Einheiten werden numerisch verglichen; Ausreißer bleiben für die bestehenden physikalischen Gates sichtbar.

Acht reale DWD-GRIB-Header am10.10.2026 gelesen und als docs/implementation/MID_C26_RUC_HEADER_SAMPLES_2026-10-10.json mit URL/Hash archiviert: T_2M/TD_2M K, PMSL Pa, RELHUM/CLCT/CLCL Prozent. Samples stammen aus einzelnen live verfügbaren Dateien, nicht aus einem vollständig dekodierten gemeinsamen Lauf; kein vollständiger Produkt-/Level-Vertrag daraus behauptet. CAPE_ML/CIN_ML-Metadaten ebenfalls archiviert.

Der Gesamt-Intensivaudit ist noch nicht abgeschlossen: feste vollständige Parameter-/Levelverträge, Cross-Model-/Reprojektion-/Tile-Nähte, echte Geräteperformance und VoiceOver/WKWebView/macOS, kalibrierte Missing-Grenzen und historische SLO-Auswertung/Alarmierung erfordern weitere Umsetzung/Evidenz. Kein Zugriff auf reale Geräte/macOS in dieser Umgebung. Cloudflare am10.10.2026 erneut direkt geöffnet: normales Anmeldeformular, früherer Verifikationsfehler derzeit nicht sichtbar; Konto-/Cron-Abnahme benötigt sichere Anmeldung. Aktueller Code und CI allein schließen diese Abnahmen nicht.

# MID v0.9.85.224 · MID-C26: vollständiger Kernparametervertrag

Basis main=mid-stable 4c875804953290fdf048b93c72b716c6781064d4 (.223), Installer37991713944 erfolgreich einschließlich Core/Heavy, Pages und Stable. Live-Version am10.10.2026 bestätigt. RUC38022529847 veröffentlichte tatsächlich run03:00; Publish114130462693 bestätigt Pages/Worker, LiveHealth04:56 UTC ready/fresh/schemaValid. Kanonische Standortprobe50.815/7.04 nutzt je13 RUC-/RUC-EPS-Stunden und20 Mitglieder.

Auditbefund: validate_core_fields forderte zehn der zwölf Builder-Kernfelder, pressure_msl und convective_inhibition fehlten im Pflicht-/Wertevertrag. .224 ergänzt beide und verlangt eindeutige EPS-Mitgliedskennungen. Druck in normalisierten hPa muss positiv sein; CIN nach Betrag-Normalisierung nicht negativ (0.01 Rundungstoleranz). Keine neue Missing-Quote oder erfundene obere physikalische Grenze. Tests entfernen jeden einzelnen Pflichtparameter; bestehende Dimensions-/Missing-Fixtures erhalten realistischen Druck statt bislang ungeprüfter Null.

Weiter offen bleiben feste echte GRIB-Produktverträge, numerische Cross-Model-/Einheiten-/Reprojektions-/Tile-Nähte, Geräteperformance, VoiceOver/WKWebView, dauerhafte SLO-Auswertung und Alarmierung sowie direkter Cloudflare-Kontonachweis.

# MID v0.9.85.223 · MID-C26: automatische Updates und eindeutige Wirkung

Verifizierte Basis main=mid-stable 5c52d4fc1ca3c32b9c9abd4acd6ebaf23780e4a1 (.222). Source-Gate37987384825 und Release-Bot37988004602 erfolgreich; Installer37988046040 vollständig erfolgreich einschließlich Core, fünf Heavy-Gates, Worker, Pages im ersten Versuch und Stable-Finalisierung. .221 wurde zuvor durch Installer37985757652 veröffentlicht. Alte Replit-Arbeitsfläche .195 bleibt unprivilegierter UI-Workbench-Stand, keine Veröffentlichung daraus.

Der Screenshot zeigte widersprüchliche Bereitschaft („vollständig vorbereitet“ trotz fehlender Dateien) und einen unbegrenzt deaktivierten Rückfallknopf. Codebefunde: Die Rückfall-Aktion wartete ohne Timeout auf ready/MessageChannel; der normale Knopf suchte trotz bereits neuem Controller und altem Rückfallcache nur nach einem weiteren wartenden Worker. Die automatische PWA-Aktivierung ignorierte die gespeicherte Automatik-Auswahl. Kein Beweis, welcher Einzelfehler die konkrete iOS-Sitzung ausgelöst hat.

.223 korrigiert diese Pfade: klar benannte Download-/Aktivierungsaktion, versionierter ausstehender Zustand und konkrete Fehler, expliziter Neustart des bereits geprüften neuen Caches, Navigation unter bereits bestätigtem neuen Controller, zehn Sekunden begrenzte Rückfallantwort, spätes Reply ohne Navigation, deduplizierte Versuche, Online-Recheck und sichtbares Ende des Retry-Budgets. Die Automatik-Auswahl gilt für PWA-Aktivierung und startet beim Einschalten den aktuellen Versuch. Sitzungsausblenden verhindert weitere automatische Versuche dieser Version. HTML-Metaversion, descriptor und Worker müssen übereinstimmen; aktuelle Caches ohne Gültigkeitsmarker und Aktivierung eines anders versionierten Workers werden abgewiesen. Parallele Downloader schließen vor dem Löschen eines fehlgeschlagenen Caches ab.

Touchflächen mindestens44px, Umbruch und zugeordnete Statusbeschreibung sind in einer eigenen C26-CSS-Schicht enthalten. Die geschützte .169-CSS-Kaskade bleibt unverändert; der CSS-Test erlaubt ausdrücklich die neue geprüfte Ergänzung. Der alte Wartungstest verlangte die sofortige Entfernung des Rückfallbalkens und einen Variablennamen; er prüft jetzt bestätigten Erfolg/Navigation und verspätungsfesten Abschluss. Kein Release-, Meteo- oder Performancebudget gelockert.

Lokale Fehlerfalltests führen die echten Rückfall-/Reload-/Cache-/Message-Funktionen aus: fehlender Controller, Sendefehler, verlorene/abgelehnte/späte Antworten, erfolgreicher Neustart, bereits aktiver neuer Controller, alter Controller, verworfener Cachewechsel, stale HTML/Versionsdatei, fehlender Marker und falsch adressierte Aktivierungs-Version. Finaler .223-Produktionsbuild/Types und alle955 lokalen App-Regressionen erfolgreich;31 echte ecCodes-/GRIB-Tests, Worker-/Service-Worker-Syntax und Produktionsaudit mit0 Vulnerabilities bestanden. Ein erster finaler Prüflauf endete ohne Abschlussbericht; vollständige Wiederholung mit laufender Prozesskontrolle bestätigt exit0. Reguläres Source-/Installer-Gate bleibt erforderlich. Neue Pflicht-Browsermatrix:320/390/412/844/834/1024/1440px jeweils light/dark mit Klickwirkung, ausstehendem Status, Mindest-Touchfläche, Umbruch, Seitenbreite und Sitzungsausblenden. Lokal Browserdownload möglich, Browserstart durch socket()-Umgebungsregel blockiert; deshalb keine lokale Browser- oder Geräteabnahme behaupten. CI führt diese Matrix verbindlich aus.

Fortsetzungsgrenzen des Intensivaudits: .222 misst native Missing-Zellen pro Parameter/Termin/Mitglied, setzt keine erfundene prozentuale Grenze. Archivierte feste produktbezogene GRIB-Metadatenmatrix, kalibrierte optionale Produktquoten, numerische Cross-Model-/Einheiten-/Reprojektions-/Rasternahtprüfungen, reale Geräteperformance und VoiceOver/WKWebView bleiben offen. RUC-Health am2026-10-09T20:35:14Z: run18:00, ready/fresh/schemaValid,542040 Punkte,15 Termine,20 EPS-Mitglieder; dies ist keine Aussage über spätere Aktualität. Längerfristige SLO-Aggregate/Alarmierung und gemeinsame Build-/Daten-/Render-IDs bleiben offen. Direkte Cloudflare-Konto-/Cron-Abnahme blockiert durch Login-Verifikationsfehler. Ausgeführte GitHub-prepare-Logs113938814905/113978381400 belegen cloudflare-watchdog-Dispatches, ersetzen die Kontoabnahme nicht. MID-C26 behält diese offenen Nachweise ausdrücklich als Fortsetzungsauftrag bei.

# MID v0.9.85.222 · MID-C26: differenzierte native Missing-Data-Diagnostik

Verifizierte Integrationsbasis main=mid-stable 270287e8858a2f26cd1ad02968b868baf49b7e08 (.221), Installer 37985757652 erfolgreich inklusive aller Core/Heavy/iOS-Webasset-Prüfungen, Pages im ersten Versuch und Stable-Finalisierung. Source-Gate .221 hatte zuvor einen Bergwetter-Close-Timeout; gezielte Wiederholung bestand unverändert. Keine Budgetlockerung. .222 wurde zunächst isoliert auf verifiziertem .220 vorbereitet, lokal SHA-gesichert und danach verlustfrei auf den veröffentlichten .221-Stand übertragen. .221-RUC-Metriken und Watchdog-Nachweise bleiben erhalten.

meteo_integrity verwendet die bereits berechneten Endlichkeitsmasken für Quoten je Kernparameter/Termin und EPS-Mitglied/Termin. persistentMissingCount beobachtet durchgehend fehlende Zellen; additionalMissingCount benennt zusätzliche Ausfälle. Keine Bitmap-Ursache aus Persistenz erraten, keine Werte auffüllen und keine Prozent-Freigabegrenze erfinden. Native Indexierung und trockene Nullwerte bleiben erhalten. EPS mit leerer Zeitachse wird ausdrücklich durch den Dimensionsvertrag abgewiesen. Builder schreibt schema mid.ruc.missing.v1 und UTC validTimes in vorhandene Joblogs nach erfolgreichen Gates, vor Packing/Aggregation. EPS-Messung betrifft Akkumulation, Kern-Niederschlag betrifft Intervalle. Quoten für optionale Rapid-/Spezialistfelder, kalibrierte Grenzwerte und Archivierung bleiben offen.

Neue verpflichtende ecCodes-Tests prüfen persistent/zusätzlich fehlende Zellen, exakte Bruchteile, trockene Nullen, Inf, echte Member-IDs, JSON-Roundtrip und Builder-Log mit UTC-Terminbindung, unveränderte Inputs sowie leere Dimensionen. Vollraster-Fixture: 542040 Zellen, 16968 dauerhafte fehlende Randzellen, korrekte Quote ohne zusätzliche Missing-Zellen. Lokale Abnahme: 31 echte ecCodes/RUC-Tests, 3 Temperaturdiagnosen, Scheduler-Metriktests, isoliertes npm ci, Produktionsbuild/Types, Worker-Syntax und alle 954 App-Regressionen erfolgreich; Produktionsaudit ohne Vulnerabilities. Chromium ist lokal nicht vorhanden; reale Browsermatrizen bleiben deshalb verpflichtend im Source-/Release-Gate und werden nicht als lokale Geräteabnahme ausgegeben. Kein Testbudget oder Sicherheitsgate wird gelockert.

Cloudflare-Dashboard am 09.10.2026 erneut direkt geprüft: login-Verifikationsfehler und deaktivierte Anmeldung bleiben nach einmaligem Reload bestehen. Konto-Deployment-ID/Cron dadurch nicht direkt abgenommen; GitHub-Dispatchnachweise aus .221 bleiben als separate Evidenz gültig. Keine Secrets, Anmeldung, Credentials oder Schutzregeln geändert. RUC37985156293 wurde erfolgreich aufbereitet, sein Publish wegen .220→.221-Übergang korrekt übersprungen; Erfolg des Workflows allein ist kein Nachweis eines neuen produktiven RUC-Laufs.

Weiter offen: feste echte produktspezifische GRIB-Header-/Parameterverträge, kalibrierte Missing-Freigabequoten, numerische Cross-Model-/Einheiten-/Reprojektions-/Tile-Nähte, Geräteperformance, VoiceOver und echte WKWebView/macOS-Abnahme, dauerhafte SLO-Auswertung/Alarmierung und Build-/Data-/Render-Korrelation. Keine vollständige Audit-Erledigung behaupten. Veröffentlichung ausschließlich Source-PR-Gate → bestehender SHA-gebundener Release-Bot → serverseitiges ZIP → Installer → Worker/Pages → Stable-Promotion.

# MID v0.9.85.221 · MID-C25: RUC-Aktualitätsdiagnostik und Watchdog-Nachweis

Basis main=mid-stable 42dbffde19d546eb847207409c746283e6f6c349 (.220), Installer 37978521219 vollständig erfolgreich inklusive Pages im ersten Versuch und Stable-Finalisierung. Cloudflare-Watchdog-README mit inactive-Label war veraltet: echte ausgeführte GitHub-prepare-Ausgabe nennt cloudflare-watchdog bei RUC37965530049/Job113938814905 (17:20:20 UTC) und RUC37977200345/Job113978381400 (19:00:20 UTC). Dies belegt akzeptierte externe Recovery-Dispatches; keine direkte Cloudflare-Konto-/Deployment-ID-/Cron-Abfrage, keine Aktivierung/Secrets geändert. Früheres inactive-Label nicht als Kontowahrheit weiterführen.

check_ruc_schedule_guard ergänzt mid.ruc.freshness.v1: UTC observedAt, gemeinsam angekündigter dwdRun, publishedRun, pagesMetaValid, unveränderte shouldRun/reason sowie upstreamRunAgeMinutes, publishedRunAgeMinutes und availabilityLagMinutes. Fehlende/ungültige Metriken sind null; negative Werte bleiben als Zeitstempel-/Listing-Anomalie sichtbar. JSON erscheint im bestehenden stdout, GITHUB_STEP_SUMMARY und zusätzlichem GITHUB_OUTPUT freshness_metrics. Keine neue Warn-/SLO-Grenze, keine Entscheidungsschwelle, kein zusätzlicher Netzabruf oder Scheduler. Der DWD-Verzeichnisabgleich ist keine Zusage fertig dekodierter Daten. availabilityLagMinutes ist Initialisierungszeit-Differenz, keine gemessene Discovery→Publish-Latenz.

Pflicht-Scheduler-Tests prüfen getrennte Metriken, echten Nullrückstand, unbekannten Upstream, ungültige Pages-Meta/Kalenderdaten, negative Werte, Zeitzonenidentität und JSON-Roundtrip über stdout/Summary/Output. Bestehender Node-Wrapper bindet sie im normalen Regression-Gate ein. Weitere SLO-Aggregate/Alarmierung, universelle Build-/Data-/Render-Korrelation, feste Parameter-/Member-Verträge, Missing-Quoten, numerische Nähte/Cross-Model und reale Hardware-/VoiceOver-/WKWebView-Abnahme bleiben offen.

RUC-Catch-up auf .220 vor neuem Source-PR abgeschlossen: Workflow37979807681 mit prepare113987136219 und publish113992506618 vollständig erfolgreich. Produktive Health bestätigt ready/fresh/schemaValid und Lauf2026-10-09T18:00; Standort50.815/7.04 bestätigt je13 RUC-/RUC-EPS-Stunden und20 EPS-Mitglieder. Worker meldet eigene Version.195; keine Gleichheit mit App.220 behaupten. Direkte Cloudflare-Kontoabnahme bleibt offen: Dashboard führt zur Anmeldung mit Verifikationsfehler; keine Credentials eingegeben oder Sicherheitsprüfung umgangen.

Lokale Abnahme: isoliertes npm ci, Produktionsbuild/Types, npm audit --omit=dev ohne Vulnerabilities, Worker-Syntax, direkte Scheduler-Metriktests,29 echte ecCodes/RUC-Tests und alle954 App-Regressionen bestanden. Erster App-Lauf zählte im übernommenen dist alte/neue Hauptbundles doppelt; Ausgaben gesichert und sauberer Build plus vollständige Suite danach erfolgreich. Keine Budgetlockerung. System-Python fehlte requests; RUC-Prüfung anschließend in vorhandener isolierter ecCodes-Umgebung erfolgreich.

# MID v0.9.85.220 · MID-C25: RUC-Snapshot-Transport

Basis main=mid-stable c620e672b330f4f35e2d43f7451e27f7773bdb2a (.219). Installer 37974045646: Source-/Release-Core und alle Heavy-Gates erfolgreich; Snapshot-Vorbereitung scheiterte an http.client.IncompleteRead beim CDN-Download, zweiter regulärer Pages-Versuch und Stable-Finalisierung erfolgreich. Einzelner vorbereitender Job war fehlgeschlagen; keine Behauptung eines fehlerfreien Gesamtlaufs.

restore_ruc_pages_snapshot.fetch wiederholt jetzt auch IncompleteRead innerhalb des bisherigen endlichen Retry-/Backoff-Vertrags. Neue Anfrage liest das Objekt von Anfang an; Teilbytes werden nie verkettet oder akzeptiert. Größe/SHA, Objektpfadvertrag, Workerlimit 8, atomare Ersetzung, 404-/andere HTTP-Gates bleiben unverändert. Tests reproduzieren Read-Abbruch im Response-Kontext, Recovery, endliche Erschöpfung, persistente Fehler mit Erhalt des bestehenden Snapshots, Tmp-Cleanup sowie nicht wiederholte Größen-/SHA-Fehler. Dies verbessert REL-001/Observability-Betrieb, ist kein neuer Scheduler oder meteorologischer Fallback. Lokale Abnahme: direkte Transport-/Atomaritäts-/SHA-Negativtests, bestehende Restore-Regression, 29 ecCodes/RUC-Tests, Scheduler-Guard-Tests, isoliertes npm ci, Produktionsbuild/Types, Produktionsaudit ohne Vulnerabilities und alle 954 App-Regressionen. Erster App-Lauf meldete doppelte alte/neue Hauptbundles im lokalen dist; alte Ausgaben gesichert, sauberer Build und vollständige Suite danach grün. Keine Budgetlockerung.

Aktualitätsmechanismus: Primärslots :11/:41, GitHub-Watchdog :23/:53, neuester gemeinsamer DWD-/Pages-Laufvergleich, aktive Läufe nicht abbrechen, Datenpublikation unter gemeinsamer Pages-Sperre. Externer Cloudflare-Watchdog ist im README ausdrücklich source-prepared/inactive; keine Aktivierung oder neues Credential in diesem Paket. Harte maximale Aktualitätsgarantie ist wegen DWD-Verfügbarkeit/GitHub-best-effort-Timern nicht möglich. SLO-Messung soll Run-Alter und Discovery→Publish-Latenz unterscheiden. Weitere feste Header-/Mitgliederverträge, Missing-Quoten, numerische Nähte/Cross-Model, Geräteperformance, VoiceOver, WKWebView und langfristige SLOs bleiben offen.

# MID v0.9.85.219 · MID-C25: EPS-Mitgliederabdeckung

Basis main=mid-stable e4951e420b21f96a308a9f309b79728780ae676c (.218), Installer 37970763374 erfolgreich inklusive Worker/Pages/Stable. Der bisherige EPS-Sammler konnte teilweise vorhandene Mitglieder über eine Schnittmenge still entfernen. Ein vollständig leerer Mitgliedstermin bestand die globale Endlichkeitsprüfung, solange andere Mitglieder Werte enthielten. Kein Nachweis eines tatsächlich fehlerhaft publizierten Laufs.

collect_eps verlangt jetzt dieselben tatsächlich gelieferten Mitglieds-IDs an jedem Zieltermin. validate_eps_member_coverage prüft mindestens eine endliche native Zelle je Termin und Mitglied vor Akkumulationsprüfung und Aggregation. Diagnosen nennen echte Mitglieds-IDs und maximal 24 Termin/Mitglied-Paare. Unveränderte Mindestzahl 10; keine neue feste 20-Mitglieder-Zusage, kein Erraten völlig fehlender IDs, keine prozentuale Missing-Data-Quote, keine neue Warnschwelle, kein Auffüllen. Partielle authentische Masken und trockene Nullen bleiben gültig.

Neue verpflichtende Python-Tests prüfen unveränderte maskierte Inputs, jeden leeren Mitgliedstermin, Dimensionsfehler und den echten Sammler mit 20 ungeordneten Mitgliedern: sortierte IDs, identische Intervallwerte, fehlendes Mitglied am ersten/mittleren/letzten Termin sowie leerer Termin blockieren. 29 ecCodes/RUC-Tests, 6 Bitmap-Tests, alle 954 App-Regressionen, isoliertes npm ci, Produktionsbuild/Types, Produktions-Audit ohne Vulnerabilities sowie echte Chromium-Headless-Shell-Bergmatrix (6 Viewports × 2 Themes) lokal bestanden. Weitere Missing-Data-Quoten, feste produktspezifische Header-/Mitgliedsverträge, numerische Nähte/Cross-Model, Geräteperformance, VoiceOver, WKWebView und dauerhafte SLOs bleiben offen. Echter produktiver RUC-Lauf auf neuer Stable-Version bleibt nach Veröffentlichung nachzuweisen.

# MID v0.9.85.218 · MID-C25: RUC-Terminabdeckung und gemeinsame Dimensionen

Basis main=mid-stable fb4b93c01c24b2d6ff2f1c81ed817b97a2f0c8f6 (.217), Installer 37967615851 vollständig erfolgreich inklusive Worker/Pages/Stable. Reproduziert auf dieser Basis: vollständig leere einzelne Wolken-/Akkumulationstermine sowie abweichende Wolkenfeld-Gitter/Zeitdimensionen bestehen das bisherige globale finite.any(). Abweichende Dimensionen wurden bereits später im Packer abgewiesen; sie werden nun früher durch das semantische Gate diagnostiziert. Kein Nachweis eines tatsächlich veröffentlichten dimensionswidrigen Laufs.

meteo_integrity.py prüft nun vor Packing für jeden stündlichen Kernparameter (auch Druck/CIN ohne zusätzliche physikalische Grenzwerte) identische 2D-Zeit/Gitterdimensionen und mindestens eine endliche Zelle je Termin. Akkumulationen prüfen mindestens eine endliche Zelle je Termin über die übrigen Raum-/Memberachsen. Fehler nennen maximal 24 Null-basierte Terminindizes. Keine neue prozentuale Missing-Data-Grenze, kein Auffüllen, keine Neugitterung, keine Einheitenänderung. Authentische maskierte Randzellen, gültige Extreme und trockene Nullen bleiben unverändert. Die bereits berechnete Endlichkeitsmaske wird für die bestehenden Grenzprüfungen wiederverwendet. Bestehende Origin-/GRIB-/Bitmap-/Taupunkt-/Akkumulationsgates bleiben verbindlich.

test_meteo_integrity.py ergänzt jeden Kernparameter inklusive Druck/CIN, getrennte Zeit-/Gitterabweichung, teilweise NaN-Ränder, unveränderte Inputs, trockene 2D-/3D-Akkumulation sowie vollständig fehlenden mittleren Termin. Ein synthetischer 15x542040-Fall mit16968 maskierten Randzellen bleibt gültig; ein vollständig leerer Termin wird abgewiesen. Die Tests sind bereits über test_fetch_resilience.py im verpflichtenden echten ecCodes-Gate enthalten. Lokale Abnahme: 27 ecCodes/RUC-Tests, 3 Temperaturdiagnose-Tests, 6 Bitmap-Tests, alle954 App-Regressionen, isoliertes npm ci, Dependency-Audit ohne HIGH/CRITICAL und Produktionsbuild/Types. Gemeinsamer node_modules-Symlink wurde nach dessen inkonsistentem Auditbefund durch isolierte Installation ersetzt; keine Audit-Ausnahme. Kein Workflow-/Secret-/Ruleset-/UI-/Widget-Umbau. Vollständige Parameter-/Level-Matrix, differenzierte Missing-Data-Quoten, einzelne EPS-Member-Abdeckung, numerische Naht-/Cross-Model-Prüfung, Geräteperformance, VoiceOver, echte WKWebView-Abnahme und dauerhafte SLO-Aggregate bleiben offen. Keine vollständige Audit-Erledigung behaupten.

# MID v0.9.85.217 · MID-C25: zugängliche Kartenwertanzeige

Basis main=mid-stable 77a6336554a2ceb32fdbfa3dc988d4dc7fc8012a (.216). Der gemeinsame ModelMapProbe enthält interaktive Inhalte und verwendet daher den bestehenden AppPortalPopover-Dialog mit Fokusführung, Escape und Fokusrückgabe, nicht die Tooltip-Semantik. Automatische Schließung nach sechs/zehn Sekunden entfällt; bewusstes Schließen, Außenklick und Kontext-/Kartenbewegung bleiben erhalten. Keine Daten-/Zeit-/Einheiten-/Farbänderung. Bestehende Browsermatrix prüft nun Dialog, Lesedauer, Tab/Shift+Tab und Rückkehr zum Auslöser statt des absichtlich aufgehobenen Ablaufvertrags. Keine echte VoiceOver-/WKWebView-Abnahme behauptet.

RUC-Liveprobe 2026-10-09 17:22 UTC: ready/fresh/schemaValid=true, Run 15 UTC, 542040 Punkte, 15 Zeiten, 20 EPS-Mitglieder. Niederkassel forecast-fusion: active=true, rucAppliedHours=13, rucEpsAppliedHours=13, rucEpsMemberCount=20. Health-Worker meldet .195; das ist nicht die Web-/Stable-Version .216 und wird nicht als synchronisierte Buildidentität ausgegeben. Universelle Build-/Daten-/Render-IDs, Daten-/Nahtverträge, produktive Geräteperformance, VoiceOver und echte iOS-Abnahme bleiben offen. Veröffentlichung ausschließlich durch bestehendes Source-Gate/Bot/Installer/Stable-Verfahren.

Lokale Abnahme: npm ci, Produktionsbuild/Types, Produktions-Dependency-Audit ohne HIGH/CRITICAL, alle 954 Regressionen, echte Chromium-Native/WMS/Export/Navigation-Matrix auf fünf Viewports mit Light/Dark sowie 24 echte Skybar-Viewport/Theme/Design-Fälle erfolgreich. Ein erster zusätzlicher Browserlauf öffnete nach Schließen vor der bestehenden requestAnimationFrame-Fokusrückgabe; der Test wartet nun zwei Paint-Zyklen vor dem nächsten Tastaturflow. Vollständige Matrix erneut grün, ohne Abschwächung der Fokus-/Escape-/Cancel-/Missing-Data-Prüfungen. Generierte dist-/native-Webassets gehören nicht in den Source-PR.

# MID v0.9.85.216 · Intensivaudit: Widget-Renderbereitschaft und Erstfehlernachweis

Basis: verifiziertes main=mid-stable 5dbb92411193ffecb17216952ed4e0ce9f7622f5 (.215), Installer 37888419430 erfolgreich. Keine überlappende offene Entwicklungs-PR. Bestehende Skybar-/RUC-/Karten-/Release-Verträge bleiben erhalten.

Der gemeinsame Widget-Paint-Helper wartet auf Fonts, dekodierte nicht-defekte Bilder, zwei Paint-Zyklen und sichtbare verbundene Geometrie. URL-Exporte melden bei Fehlern ausdrücklich error statt ready; auch manuelle PNG-/Clipboard-Exporte verwenden denselben Helper. Veraltete asynchrone Abnahmen werden beim Effect-Cleanup verworfen. Ready-Ereignisse führen Versions- und Zeitbereichsmetadaten mit; der Zeitbereich ist kein behaupteter Modelllauf.

Der CDP-Renderer bewahrt je Ziel den ersten Fehler in einem separaten diagnostics-Unterordner: Screenshot, begrenzte Ladefehler ohne URLs/Headers/Response-Bodies, erwartete öffentliche Version, Stable-SHA, Renderstatus und verfügbarer Datenzeitbereich. Retry/Recovery überschreiben diese Dateien nicht. Terminale App-Fehler brechen sofort ab; fehlende Bereitschaft läuft weiter mit bestehendem Timeout. Das Workflow-Artefakt wird auch nach Renderfehlern gesichert; die Publish-Stufe bleibt fail-closed. Diagnosen werden nicht in das öffentliche 12-PNG-ZIP aufgenommen. Kanonischer Workflow und aktiver Spiegel werden gemeinsam synchronisiert.

Abnahme: Produktionsbuild und Types bestanden; neue Positive-/Negative-Regression einschließlich Font-/Bildfehlern; 24 bestehende App-/Widget-Fälle mit tatsächlichem PNG; weitere 24 URL-/Widget-Fälle mit echtem Bildfehler und Recovery; echter Chromium/CDP-Erstfehler-Screenshot, unveränderte Erstdiagnose über Retry und erfolgreicher PNG-Recovery bestanden. Bestehende iOS-Webasset-/Lifecycle-Gates werden beibehalten. Keine reale Geräte-/WKWebView-Abnahme behauptet.

Die konsolidierte Widget-Golden-Prüfung erhält nur für die bewusst geänderte Widget-Deklaration einen .216-Fingerprint; 116 weitere Deklarationen, CSS-Cascade, gemeinsame Kurve und SVG-Paint-Restore bleiben unverändert geschützt.

Auditpunkt 7 ist damit für Widget-Erstfehler/Ready-Gates weiter umgesetzt; langfristige SLO-Aggregate, universelle Build-/Daten-/Render-IDs, Geräte-/VoiceOver-/WKWebView-Abnahme und weitere Meteorologie-/Performance-Abnahmen aus dem .215-Statusdokument bleiben offen. Keine vollständige Audit-Erledigung behaupten.

# MID v0.9.85.215 · MID-C24: durchgehende Skybar und konkrete Intensivaudit-Abnahme

Gleiche angrenzende Skybar-Darstellungen werden im gemeinsamen SVG-Renderer einmal gezeichnet; Originalintervalle/Titel, Datenlücken und Niederschlags-Paint-Reihenfolge bleiben erhalten. Konkrete offene Auditschritte und Abnahmegrenzen: docs/implementation/MID_C24_SKYBAR_AUDIT_STATUS_0.9.85.215.md. Basis main=mid-stable a4e0031df84d46614b7fc5889f92577236d01680 (.214). Veröffentlichung ausschließlich durch Source-Gate, bestehenden Bot und Installer/Pages/Stable-Promotion.

# MID v0.9.85.214 · Intensivaudit Phase 3b: isolierte Karten-Speicherprobe

Verifizierte Basis main = mid-stable = 19b28d9e28bb05efa6e5e690f5e224566f62c551 (.213), Installer 37882113485 erfolgreich. Paralleländerungen .207–.213 vollständig erhalten. Branch codex/v0.9.85.214-audit-map-memory.

Die bestehende vollständige 24-Fälle-Kartenmatrix bleibt erhalten. Nach ihrem Abschluss läuft im Heavy-Shard 2/3 (oder lokal ohne Shard) ein zusätzlicher, isolierter 390px/Light/Next-Fall. Zwei Warmup-Rundwechsel ICON-EU→ICON-D2 füllen beide geprüften Modellcaches; danach 20 echte Rundwechsel über dieselben sichtbaren Controls. Jeder Wechsel wartet auf den aktuellen Modellstatus ohne Ladezustand sowie genau eine Synoptik-Flächenebene. Dieselbe ursprüngliche MapLibre-Instanz und genau eine Karte bleiben Pflicht. Die zusätzliche Probe ist klar als isolated-memory-cycles gekennzeichnet, damit ihre GC-/Stress-Frametimings nicht als unveränderte Phase-3a-Baseline verglichen werden.

Chrome DevTools Protocol sammelt nach Garbage Collection H0/H5/H10/H15/H20: V8-Isolate used/allocated heap, optional ArrayBuffer/external-string backing storage sowie DOM-Dokumente/Knoten/Listener. Das ist weder gesamter Browser-/GPU-/Worker-Speicher noch ein WKWebView-Profil. Ein synthetischer Trend allein beweist keinen Leak. Ausgabe enthält absolute Proben, Deltas, strictlyIncreasingHeap als rein beschreibenden Befund und p95 der 20 Roundtrip-Laufzeiten. Keine willkürlichen Heap-/FPS-Grenzen, keine Budgetlockerung, keine User-Telemetrie. Defekte/unvollständige Pflichtmessungen oder fehlerhafte Modellwechsel bleiben fatal; fehlende optionale backingStorage-Metrik wird null statt 0.

MID_MAP_TRACE=1 schreibt einen Chromium devtools.timeline/v8/blink.user_timing-Trace ausschließlich während der isolierten Zyklen nach /tmp/mid-map-cycles-390-light-next.json. Der Trace wird auch nach einem Zyklusfehler gestoppt; CDP-Session wird per finally freigegeben. CI-Normalweg erhebt Speicherproben ohne Tracing-Overhead. Schema mid.map.runtime.fixture.v2 nennt die echte package.json-Version statt der bisher fest codierten .210. Raw-JSON bleibt in bestehenden CI-Logs und /tmp; kompakte Speicherwerte ergänzen das Step-Summary. Keine Workflow-/Secret-/Ruleset-Änderungen.

Pflichtregression scripts/test-map-memory-profile-0985214.mjs prüft 2+20 Cycles, fünf GC-Proben in richtiger Reihenfolge, wachsende/fallende Werte, fehlende/kaputte Messungen, Durchreichen von CDP-/Modellfehlern und vollständiges Browser-Wiring. Beide Baseline-Inventare verlustfrei erweitert. Bestehende Core/Heavy/Responsive/iOS/Release-Gates bleiben unverändert.

Parallelstand: RUC-Bitmap-Reparatur .213 freigegeben. Issue #305 bleibt bis zur erfolgreichen neuen echten DWD-RUC/RUC-EPS-/Pages-Freshness-Abnahme offen. Die aktuelle Repo-Synchronität allein beweist keine frischen Wetterdaten. Weitere Auditpakete: Widget-readiness/Erstfehlerdiagnostik, produktfeste GRIB-Level-/shortName-Verträge mit echten Headern, Cross-Model-/Missing-Data-Prüfungen, A11y-Kartenalternative und iOS-Simulator-Lifecycle. SEC-001 aus dem PDF war durch aktive Rulesets bereits widerlegt (.207); Schutz nicht neu/parallel umbauen.

Primärquellen: https://chromedevtools.github.io/devtools-protocol/tot/Runtime/#method-getHeapUsage ; https://chromedevtools.github.io/devtools-protocol/tot/Memory/#method-getDOMCounters ; https://chromedevtools.github.io/devtools-protocol/tot/HeapProfiler/#method-collectGarbage . Freigabe ausschließlich über Source-PR-Gate → MID Agent Source Release → serverseitiges ZIP → Installer → Worker/Pages → SHA-gebundene Stable-Promotion.

# MID v0.9.85.213 – Intensivaudit: DWD-RUC/GRIB2-Bitmap-Reparatur

## Gesicherte GitHub- und Produktivbasis
Verifizierter Ausgangsstand `main = mid-stable = e71171c0d477c0fbef51e17e9c21c399525ec94d`, v0.9.85.212. Vollständig freigegeben über PR #306 und Release-Installer. Neuer Branch: `chatgpt/v0.9.85.213-ruc-bitmap-recovery`. Offener Produktionsblocker #305.

## Ursachennachweis (nicht aus bloßer Vermutung)
Reale GitHub-Action-Protokolle, u.a. Run 37876446456: Pro `T_2M`-Vorhersageschritt genau 542.040 dekodierte Werte, Kelvin, davon 16.968 konstante 9999-K-Einträge (ca. 3,13 %) entlang des ICON-D2-RUC-Gitterrandes. Der bisherige Parser übernimmt ecCodes-`values` vor Prüfung des GRIB2-Section-6-`bitmap` direkt; seine Kelvin-Umrechnung macht daraus 9725,85 °C. Die korrekte Validierung `validate_core_fields` stoppt deshalb fail-closed mit `temperature_2m: decoded values exceed physical/semantic bounds`. Mehrere Stundenläufe nach v0.9.85.212 reproduzieren dieselbe maschinenlesbare Ursache.

## Umsetzung und semantische Grenzen
`tools/ruc/grib_bitmap.py`: Die GRIB2-`bitmapPresent`- und tatsächliche ecCodes-`bitmap`-Maske wird verbindlich angewendet, bevor die Originalwerte interpretiert oder in Einheiten normiert werden. Bitmap-Bit 0 = nicht definiertes Gitterelement (IEEE NaN). Bitmap-Bit 1 = physikalischer Modellwert. **Alle Zellen und ihre Indizes bleiben erhalten; keinerlei Kürzung, Neugitterung oder Maskenraten**. Unbekannte Indicator-Werte, fehlende/anders lange oder mehrwertige Bitmaps führen zu `MeteoIntegrityError`. Bloßer Zahlenwert 9999 ohne authentische Bitmaske darf nicht stillschweigend eliminiert werden. Auf dieselbe Funktion gehen die Kernfelder, optionalen Rapid-/Phasendaten, RUC-EPS-Member und Koordinaten-Grib. Unmaskierte CLAT/CLON bleiben unverändert.

Im bestehenden Wire-Packer werden IEEE NaN als der bereits etablierte Int16-Wert -32768 (oder bei EPS der UInt16-Wert 65535) kodiert. Unmaskierte, real falsche physikalische Werte werden weiterhin abgewiesen. Der bisherige WMO-/DWD-Phasenvertrag, native DWD-Signatur-/Provenienzprüfer, meteorologische Grenzwerte, fehlende Provider-Backups und alle RUC-Wire-Schemas bleiben unverändert.

## Tests und Abnahme
`tools/ruc/test_grib_bitmap.py`: produktive echte Zellanzahl und fehlender Randbereich, Kelvin->°C nur für gültige Zellen, native Grid-Ausrichtung, Wire-NODATA, fehlende/kaputte/mehrwertige Bitmap, kein unerlaubtes Erraten fehlender Daten bei unmaskierten 9999, physikalischer Validator weiterhin fail-closed. Die Tests sind in den verbindlichen Python-Testpfad `tools/ruc/test_fetch_resilience.py` eingebunden. Nach grünem vollständigen Source-Gate/Installer **muss ein echter vollständiger DWD-RUC-/EPS-Job inklusive Pages-Free-Veröffentlichung und Worker-Datenaktualität grün nachgewiesen** werden; vorher Issue #305 nicht schließen und niemals behaupten, die gesamte Produktionspipeline sei wiederhergestellt.

## Audit-Fortsetzung
Offene Schritte: vollständiger RUC-Probelauf samt Maskenquoten/Panel-Freshness; dokumentierte DWD-Parameter-/Level-Matrix; Karten-Timeline-Traces, mehrfache Performance-Proben, mobile Barrierefreiheit, iOS-WKWebView-Simulator. Bestehende Risiken #270 (Audit-Dependencies), #246 (alte einzigartige Branches), #176 (Agent-Broker) und PR #252/#253/#260 unverändert getrennt.

## Referenzen
DWD ICON-Modellbeschreibung https://www.dwd.de/SharedDocs/downloads/DE/modelldokumentationen/nwv/icon_d2/icon_d2_dbbeschr_aktuell.pdf ; DWD ICON-D2-RUC Open Data https://opendata.dwd.de/weather/nwp/v1/m/icon-d2-ruc/ ; dokumentierter Bitmap-Befund mit 16968 Randzellen https://github.com/KnownStormChaser/master-weather-model-list/blob/main/models/nwp_models/regional/germany/icon-d2-ruc.md .


# MID v0.9.85.212 · Intensivaudit: Karten-Themekontrast und RUC-Provenienz

Source-of-truth-Basis: main = mid-stable 055a6ead7b76b68751079935f1994fc8984bf534 (v0.9.85.211); ausschließlich chatgpt/v0.9.85.212-dark-map-ruc-audit für den Source-PR.

## I. Dark Mode, Accessibility, mobile Darstellung

Screenshotbefund: Die direkte Karten-Terminsteuerung in RadarPanel.tsx besitzt in UnifiedWeatherMap.css die Regel background:var(--card,#fff). --card ist nicht kanonisch definiert und der weiße Fallback produziert unter dunklem Theme ein kontrastarmes, sehr helles Formular mit nahezu unsichtbarer Schrift. Appweite native MID-Farbvariablen --surface, --text und --border statt nicht definiertem --card oder hartem Weiß; korrekter nativer color-scheme und Option-Hintergrund, sichtbarer Tastaturfokus, 44px Ziele, mobil <=430px Aufteilung des zusätzlichen Aktuell-Buttons auf volle Zeile. Keine JS-Zeit-/Radar-/Datenänderung.

Tests: scripts/test-map-direct-time-theme-0985212.mjs schützt CSS/Fokus/Touch-/Theme-Vertrag als Core-Regression. Die bestehende echte Chromium-/MapLibre-Matrix scripts/verify-unified-map-browser-0985167.mjs prüft für alle dort verfügbaren Viewport-/Light-/Dark-/Designkombinationen Hintergrundhelligkeit und WCAG-AA-Textkontrast >=4,5 der aktivierten Bedienelemente sowie bereits vorhandene 44px und Overflow-Prüfungen. Browserwerte stammen aus synthetischer kontrollierter Kartenfixture, nicht aus Telemetrie realer Nutzender.

## II. RUC-Integrität: ISSUE #305, bewusst offen

Lauf https://github.com/MeteoMartini/MID/actions/runs/37853501210 scheitert in prepare weiterhin an unplausibel dekodiertem T_2M; Fail-Closed-Meteorologie-Gate bleibt unverändert. Bis zur nachgewiesenen Ursache darf kein ungeprüfter Fallback in die produktive RUC-Veröffentlichung einfließen. tools/ruc/build_ruc_bundle.py protokolliert nur bei Validierungsfehlern begrenzte per-Lead-Provenienz: GRIB-Dateiname, UTC-Valid-Time, Einheiten, Anzahl und Zahl nicht endlicher Zellen, Minimum/Maximum nativer und normierter Werte, Anzahl außerhalb des bestehenden °C-Sanity-Bereichs. Kein Rohfeld, kein Geheimnis, kein vollständiges GRID-Logging; Validator wird weder abgeschwächt noch abgefangen, sondern Fehler bleiben fatal. tools/ruc/test_temperature_decode_audit.py prüft Kelvin->C, C unverändert, NaN/Sentinel-Aggregat und fortdauernde Fehler bei physikalisch ungültigen Temperaturen. Der nächste echte DWD-Preprocessing-Run muss erst Ursache (Encoding, Bitmap/Missing, Unit) belegen. Anschließend separate validierte Korrektur, erneuter vollständiger RUC-Run und Pages-Snapshot. Issue NICHT abschließen ohne Produktivbeleg.

## III. GitHub offene Arbeit geprüft, nicht überstürzt gelöscht oder gemergt

- #305 offen: blockierter DWD-RUC-Produktivlauf; .212 liefert Diagnostik, keine Ursachenbehauptung, keine Gate-Umgehung.
- #270 offen: nächtliche Revision Audit failure; Beispiel https://github.com/MeteoMartini/MID/actions/runs/37764900622 bestätigt npm-audit-Befunde uuid@7.0.3 sowie source-map-js@1.2.1. Auch im verifizierten .212-Lockfile vorhanden; @capacitor/cli steht bereits bei 8.5.2. Abhängigkeitsgraph, Advisory-Fix und CI-/iOS-Kompatibilität müssen separat nachgewiesen werden. Keine npm-audit-Ausnahmeregel.
- #246 offen: zwei alte Branches mit einzigartigen Commits, niemals ohne SHA-verifizierte Sicherung löschen.
- #176 offen: Agent-Ref-Broker ist bewusst ein dauerhaftes Steuer-/Integrationsobjekt.
- PR #260 (13 Dependencies), #252 (pako v2→v3, API-/Export-Breaking-Change) und #253 (Wrangler Action) sind aktuell mergeable=false, z. T. veraltet. Keine automatische Versionserhöhung, Rebase, manuelle Merge-Umgehung oder Workflow-Änderung. Nach getrennten Kompatibilitäts-/Security-Tests und neuem Stable-Base-Check über normalen Source-PR einarbeiten.

## Auditfortsetzung und Freigabe

Map-/Timeline-Performance-Baseline aus .210 bleibt unverändert (Phase 3a); weiterführende Profile für Speicher und Interaktion (3b) erst aus reproduzierbaren Chromium-Traces, getrennt von diesem UI-/RUC-Blocker. Vollständiges Source-PR-Gate, deterministische Regressionen, Heavy-Map/Responsive, Python/RUC, Security/Build/iOS, Agent-Automerge, Release-ZIP, Installer und Worker/Pages- sowie SHA-geprüfte Stable-Promotion bleiben verbindlich.


# MID v0.9.85.211 – Sonderprüfung WMO-Niederschlagsphase und Kurzfrist-Zeitbezug

SHA-verifizierte Basis: main = mid-stable fb289175c0eb4e414900d6d645f9c5ed814c5d44 / v0.9.85.210. WMO-4677 Codes 66/67 stehen für gefrierenden Regen, 68/69 für Regen und Schnee gemischt. Positive Lufttemperatur allein schließt gefrierenden Regen bei kalter Oberfläche nicht aus. MID prüft die modellierte warme Oberfläche >=1,5 °C sowie T2m >=1,5 °C und Feuchtkugel >=1 °C als konservative Plausibilitätskorrektur nur von unbestätigten Forecast-Codes auf gewöhnlichen Regen. Fehlende oder kalte Bodenwerte bleiben vorsichtshalber kein Widerspruch. Ein bei positiver Luft-/Feuchtkugeltemperatur verbleibendes unbestätigtes Gefriersignal wird als möglich formuliert, ohne den WMO-Code oder vorhandenes Gefährdungssignal zu verfälschen. Diese MID-Fachgrenzen sind keine amtlichen DWD-Warnschwellen. Beobachtete Phänomene werden niemals umklassifiziert. FZRA und FZDZ verwenden ein eigenes Glätte-Oberflächenzeichen statt der mit Schneeregen verwechselbaren Schneekristallmarkierung; Schneeregen bleibt Regen plus Schneekristall.

Die Kurzfristüberschrift referenziert nun dieselben aggregierten vorwärts gerichteten Stundenintervalle wie das sichtbare Wetterprofil, bevorzugt innerhalb der ersten betroffenen Stunde den frühesten tatsächlich nassen nativen 15-min-Slot und verwendet dessen Intervallbeginn. Wahrscheinlichkeit bei 0 mm ist kein sicherer Regenbeginn. Die 90-min-Kacheln zeigen keine redundante Wolken-%-Zeile; der wissenschaftliche Skybarwert und seine Erklärung bleiben erhalten. Regressionen: scripts/test-precipitation-shortterm-coherence-0985211.mjs und aktualisierter C23-Sunset-Browsercheck; bestehende Mountain-Kälte-/Regen-Gates unverändert. Kein neuer Datenprovider, kein Release-Shortcut, keine Workerfunktion oder Kosten. Vollständige Source-/Installer-/Pages-/Stable-Gates erforderlich.

Primärquellen: https://confluence.ecmwf.int/spaces/ECC/pages/45023980/WMO%2B6%2Bcode-flag%2Btable ; DWD https://www.dwd.de/DE/leistungen/pbfb_verlag_vub/pdf_einzelbaende/vub_16_gesamt_pdf.pdf?__blob=publicationFile&v=5 .

# MID v0.9.85.210 · Intensivaudit – Schritt 3a: automatische Karten-/Timeline-Laufzeitbaseline

Verifizierte Basis main = mid-stable 722ca3b96f142e96cb6e99d1b7038f48d6386fec (v0.9.85.209). Das bestehende echte Headless-Chromium-QA-Szenario scripts/verify-unified-map-browser-0985167.mjs erhält optionale, nichtproduktive PerformanceObserver- und requestAnimationFrame-Proben. In allen vorhandenen isolierten Heavy-Karten-Shards werden 390px/Tablet/Desktop sowie weitere bisherige Viewports, Light/Dark und klassisches/modernes Design durchlaufen, sofern bereits vom Shard unterstützt. Gemessen werden Zeit bis zum initialen interaktiven Kartenstatus, p95 der aufgezeichneten Frame-Abstände, Anzahl/Maximum der Long Tasks und die im Browser verfügbare letzte LCP-Zeit. Vor vorhandenen Page-Reloads und am Testende werden einzelne Phasen snapshotsicher ausgewertet. Messwerte stehen als schema-versionierte JSON-Datei /tmp/mid-map-runtime-baseline-<shard>.json und als Tabelle im jeweiligen GitHub-Step-Summary. Neue nichtproduktive Statistik-/Browser-Probe-Module: scripts/lib/mapBaselineStatistics.mjs und scripts/lib/mapBrowserPerformanceProbe.mjs; der Pflichtregressionstest scripts/test-map-runtime-baseline-0985210.mjs prüft positive/negative Perzentilfälle und das reale QA-Wiring.

Abgrenzung: Dies ist eine **synthetische Vite-/MapLibre-Karten-Fixture mit simulierten Daten** unter CI-Last, nicht Real-User-Monitoring und nicht die Feldmetrik p75-LCP/INP/CLS. Daher werden keine unkalibrierten Laufzeitgrenzwerte oder feste FPS-Regressionsgates eingeführt; bestehende harte Bundlesicherheitsbudgets aus MID_PERFORMANCE_BASELINE.json und sämtliche Produkt-/Source-/Installer-Gates bleiben unverändert. Der nächste Audit-Schritt vermisst nach mehreren stabilen CI-Durchläufen die Varianz, erstellt gegebenenfalls Chrome-Trace/Heap-Baselines für 20 Karten-Zyklen und prüft Preview-Lighthouse und mobile/Native-WKWebView separat. Keine kostenpflichtigen Angebote, keine Datenquellen-/Workerlogik- oder UI-Änderungen.

Freigabe ausschließlich über Source-PR-Gate → Bot-Merge → serverseitiges Release-ZIP → Installer → Worker-/Pages-Prüfung → Stable-Promotion.

# MID v0.9.85.209 · Intensivaudit – GRIB2-Metadatenhärtung (Schritt 2b)

Verifizierte Basis main = mid-stable 419da8d3d780a142a9b25e50ae6e210be06acddb (v0.9.85.208). GRIB-Herkunft in tools/ruc/grib_metadata.py, fetch_and_build_ruc.py und build_ruc_bundle.py gehärtet: GRIB-Edition 2 und WMO-Ursprungszentrum 78 (DWD/Offenbach) aus der tatsächlichen Nachricht prüfen, Herkunft und Initialisierung der dynamischen deterministischen, Rapid-, optionalen und Ensemble-Felder sowie deren Gültigkeitszeiten kontrollieren. Innerhalb jedes logischen Produktparameters bleiben GRIB discipline/parameterCategory/parameterNumber/typeOfLevel/level/gridType/numberOfPoints invariant; doppelte Rapid-Zeiten oder EPS-Member-Zeitpaare werden abgewiesen. Koordinaten-GRIBs prüfen Edition und Zentrum, bleiben aber aufgrund ihrer Zeitunabhängigkeit von der strikten Run-Initialisierung ausgenommen.

Neue ecCodes-Positiv-/Negativtests in tools/ruc/test_grib_metadata.py sind im bereits verbindlichen Source-PR-Python-Testpfad aufgenommen. Die meteorologischen Plausibilitäts-, Taupunkt- und Niederschlagsakkumulationsprüfungen von v0.9.85.208 bleiben vollständig erhalten. Kein Parameter darf allein aufgrund des Dateinamens als fachlich richtig gelten. Weiter offen bleiben produktfeste shortName-/Level-Abbildungen nach vollständiger Verifikation echter DWD-v1-Produktheader: die jetzige Signaturprüfung erkennt innerhalb eines Produkts gemischte Felder, aber keine vollständig gleichförmig falsch etikettierte Produktfolge. Kein Sicherheits-/Workflow-/Secret-Umbau und keine neuen Kosten.

Quellen: WMO Manual on Codes 306 (gültig 01.06.2026) https://community.wmo.int/site/knowledge-hub/programmes-and-initiatives/wmo-information-system-wis/about-manual-codes-volume-i2/latest-version ; DWD GRIB2 https://www.dwd.de/DE/leistungen/opendata/help/modelle/grib2_erlaeuterungen.pdf?__blob=publicationFile&v=1 ; DWD ICON-D2-RUC v1 https://opendata.dwd.de/weather/nwp/v1/m/icon-d2-ruc/p/ . Freigabe ausschließlich über Source-PR-Gate, Agent-Merge, serverseitiges ZIP, Installer, Worker/Pages und Stable-Promotion.

# MID v0.9.85.208 · Intensivaudit – DWD/RUC-Integrität (Schritt 2)

Verifizierte Basis main = mid-stable: 2f3cd42a56fbf6625a901d68329d388889350754 / v0.9.85.207. Neuer fail-closed-Guard in tools/ruc/meteo_integrity.py; GRIB-Datenlauf-Initiierung und doppelte deterministische Gültigkeitszeiten werden im frühzeitigen Core-Coverage-Check geprüft. Vor der verlustbehafteten Serialisierung werden physikalische Grenzen der RUC-Kerndaten und der Taupunkt/Temperatur-Vertrag geprüft. Vor allen kumulativ→Intervall-Umrechnungen werden echte negative Sprünge unter -0,05 mm erkannt, statt wie bisher ohne Befund auf 0 mm gekappt zu werden (Deterministik, Rapid/Phase, EPS). Der numerische Toleranzwert ist ausdrücklich ein MID-Validierungs-Gate und keine amtliche DWD-Warnschwelle. Test: neue Offline-Positiv-/Negativfälle einschließlich extremer gültiger Temperaturen und fehlender Daten in tools/ruc/test_meteo_integrity.py, automatisch zusammen mit dem bereits Source-Gate-pflichtigen tools/ruc/test_fetch_resilience.py. Keine neue Quelle, kein Secret, keine UI-Änderung und keine abgeschwächten Release-Gates.

Offene weitere Schritte des Audits: strikter GRIB-Parameter-/Level-Metadatenvertrag auf Basis real nachgewiesener DWD-Felder, granulare Missing-Data-Quoten, Cross-Model-Prüfung, Performance-Baselines und iOS-Simulator-Smokes. Release ausschließlich nach vollem Source-Gate, Server-ZIP, Installer, Worker/Pages und Stable-Promotion.

# MID v0.9.85.207 · Intensivaudit – Build-Identität

Intensivaudit-Schritt 1: Der Auditbefund, main/mid-stable seien ungeschützt, war falsch. GitHub bestätigt aktive MID Production Branch Guard, MID Stable Protection mit Pflichtcheck und gesonderte Agent-/Replit-Regeln. Verifizierte Basis: main = mid-stable = 541ba0b77dc932288bf68ab78b0efd7925045a47 (v0.9.85.206). Nach dem Vite-Build erzeugt scripts/write-build-identity.mjs eine dist/mid-build-identity.json mit exakter Quellversion, möglicher Quell-SHA, Build-UTC, Anzahl Dateien und SHA-256 der gebauten Assets. Fehlerhafte Versionen oder fehlende JavaScript-Assets stoppen den Build. Neue Positiv-/Negativregression scripts/test-build-identity-0985207.mjs. Build-Quell-SHA, Release-Packaging-SHA und Stable-Promotion-SHA sind verschiedene vertragskonforme Identitäten und dürfen nicht blind gleichgesetzt werden. Wetter-, Daten-, Release- und Sicherheitsfunktionen bleiben unverändert.

# MID v0.9.85.206

Die 90-Minuten-Kacheln zeigen zusätzlich den Bewölkungswert ihres jeweiligen Zeitschritts. Die Skybar erklärt ihre Schwellen und die breite Nacht-Hinterlegung. Vorhandene Werte unter den Bandschwellen bleiben als solche erkennbar und werden nicht als fehlende Daten bezeichnet.

Fehlende Bewölkungswerte werden in gemeinsamen Wetterzeichen, Periodenmitteln, Wolkenschichten und Kurzfrist-Fallbacks nicht mehr als 0 % ausgewertet. In den 3-Stunden-Details folgen trockene Wetterbeschreibung und Wetterzeichen nun demselben Bewölkungsmittelwert. Das 24-h-Profil besitzt einen korrigierten Erklärungstext und kompakter angeordnete Hinweise auf breiten Bildschirmen. Echte Nullwerte, Bandfarben und meteorologische Schwellen bleiben erhalten.

Verifizierte Basis: main = mid-stable = 5abd95581f254b2612d94612dcab73b6c8ba75ce (.205). Details: docs/implementation/MID_C23_CLOUD_AUDIT_0.9.85.206.md. Synoptikhorizonte und sämtliche Veröffentlichungsgates bleiben erhalten.

# MID v0.9.85.205 · Vollständiger veröffentlichter Kartenhorizont

Nachprüfung von MID-C23: Die feste 204h-Navigationsgrenze würde die neu gültigen IFS-/GFS-Endpunkte abschneiden. Das Kartenfenster wird daher aus dem letzten tatsächlich veröffentlichten Modelltermin abgeleitet; es erzeugt keine Termine. Verifizierte Basis main = mid-stable = fe2f97fb77fe401ae86bf8b7d2d6330c7490762b (.204), live bestätigt. Gezielte Funktionsregression und sämtliche 24 Karten-Browserfälle schützen +360/+384h, Wochentag und Rückwechsel auf D2. Die vorhandenen Quelltexttests werden auf diese ausdrücklich erweiterte Grenze präzisiert. Details: docs/implementation/MID_C23_FULL_HORIZON_0.9.85.205.md.

# MID v0.9.85.204 · Bewölkung und längere Synoptik

Das 24-Stunden-Profil verwendet für Bewölkungswerte, Wetterzeichen und Skybar denselben Stundenstand. Die 90-Minuten-Ansicht behält ihre feinere Auflösung. Nachtfelder nennen den tatsächlichen Bewölkungswert und werden bei unbekannten Daten nicht als klare Nacht ausgegeben.

Die Synoptik prüft zusätzlich ICON Global sowie modellabhängige längere Horizonte: ICON-EU bis +120 h, ICON Global laufabhängig bis +120/+180 h, IFS bis +360 h und GFS bis +384 h. Angeboten werden ausschließlich vollständige Termine desselben Laufs, soweit Daten und das unveränderte Speicherbudget verfügbar sind. Spätere Termine nutzen ein gröberes, gekennzeichnetes Übersichtsraster. Navigation und Terminauswahl zeigen den zweibuchstabigen Wochentag.

Integrationsbasis: main = mid-stable 19447694b3077dc2332784d3feb6477de06eef5c (.203), vollständig freigegeben; Refreshkorrektur erhalten. Details: docs/implementation/MID_C23_CLOUD_SYNOPTIC_0.9.85.204.md. Bestehende Gates und Budgets bleiben verbindlich.

# MID v0.9.85.203 · Synoptik-Katalog ohne Terminverlust aktualisieren

Beim Neuladen bleibt der letzte geprüfte und noch gültige Synoptikkatalog sichtbar. Modellwahl, Kartenzeitachse und manuell gewählte Gültigkeitszeit bleiben während einer verzögerten Antwort erhalten. Das angebotene Zeitfenster hängt vom bestätigten Modellkatalog ab, auch wenn der bisherige Termin außerhalb eines neu gewählten Modells liegt.

Die Kartenprüfung kontrolliert feste Gültigkeitszeiten statt veränderlicher Listenpositionen und hält die Katalogantwort gezielt zurück. Die Synoptikdarstellung, erweiterten Modelltermine und RUC-Recovery aus .202 bleiben erhalten.

Basis: main = mid-stable 7139d589f8b0c2bee94d0c64942bb78e25c22589 (.202). Details: docs/implementation/MID_C23_SYNOPTIC_REFRESH_0.9.85.203.md. Unveränderte Release-, Sicherheits-, Frische- und Datenbudgetgates.

# MID v0.9.85.202 · Synoptik-Komposit und Kartenzeitsteuerung

Theta-E 850 hPa erhält dezente graue Konturen; die Linienbeschriftung erscheint nur bei Vielfachen von 12 °C. Die blauen Feuchtelinien in 700 hPa bleiben ohne Linienbeschriftung.

Die fokussierte Wetterkarte wechselt mit den Pfeiltasten links/rechts zum vorherigen/nächsten bestätigten Termin. Eingabefelder und Regler behalten ihre eigene Bedienung.

Für ICON-EU, GFS und IFS werden zusätzlich +60 und +72 Stunden angeboten, soweit vollständige Felder aus demselben Lauf verfügbar sind und das bestehende Datenbudget ausreicht. ICON-D2 bleibt auf seinen regionalen Ausschnitt und 48 Stunden begrenzt. Der große Europa-Ausschnitt und die 6-Grad-Farbstufen aus .200 bleiben erhalten.

Basis: main = mid-stable f654bd172a7afc43f307f6dd0663e9ce00b625cb (.201). Details: docs/implementation/MID_C22_SYNOPTIC_TIMELINE_0.9.85.202.md. Bestehende Release-, Sicherheits- und RUC-Frischegates bleiben verbindlich.

# MID v0.9.85.201

RUC-Kurzfristdaten werden nach erfolgreichen MID-Veröffentlichungen automatisch auf Aktualität geprüft und bei Bedarf nachgeholt. Ein erfolgreicher Verarbeitungslauf ohne tatsächlich veröffentlichte Daten unterdrückt die Wiederaufnahme nicht mehr.

RUC-Übergabeartefakte erhalten pro Ausführungsversuch eindeutige Namen. Der bestehende Vier-Stunden-Frischevertrag, Datenbudgets sowie Release- und Sicherheitsprüfungen bleiben erhalten.

Basis: main = mid-stable c3f3abebfd5e3da86013063d7b051b05399e3876 (v0.9.85.200). Details: docs/implementation/MID_C22_RUC_RECOVERY_0.9.85.201.md.

# MID v0.9.85.200 · MID-C21 Synoptik und Bildwechsel

Verifizierte neue Basis: main = mid-stable = `5b8632355396ff1d6bf25dc20d7edd83415c021e` (.199), parallele Widget-Korrektur erhalten. Europaausschnitt, 60-kt-Pfeile, Theta-E-Stufen/RH700-Konturen, optionale vollständige Termine sowie gepufferte Bildwechsel. Details: docs/implementation/MID_C21_SYNOPTIC_BUFFERING_0.9.85.200.md. Bestehende Source-/Installer-Gates und Datenbudgets bleiben verbindlich.

# MID v0.9.85.199 · Widget-Kurvenkopf kompakt

Verifizierte Ausgangsbasis `main = mid-stable = 36110a193328b0e4a5978e742e3768a8fcd9664f` (.198). Alle Parallelstandsänderungen bis hierher bleiben erhalten. Widget-only Headerrendering via `presentationReady`; 7d-App-Ansicht unverändert. Regressionsschutz in scripts/test-widget-curve-label-spacing-0985191.mjs; reguläres Source-/Installer-/Pages-/Stable-Gate. Details: docs/implementation/MID_C21_CURVE_WIDGET_COMPACT_0.9.85.199.md.

# MID v0.9.85.198 · MID-C21 Karten und RUC-Veröffentlichung

Basis b27bd472e228c59a9cc36e7305307b775623288a (.197). Details: docs/implementation/MID_C21_MAP_RUC_0.9.85.198.md. Bestehende Source-/Installer-Gates bleiben verbindlich.

## MID v0.9.85.197 · MID-C21 Wetterkarte, Synoptik und iPad-Rückkehr

Verifizierte Basis: main = mid-stable = `55bde6e4ed20127a32403c54546379fb6e86943c` (.196). Current-UI mit Skybar über dem Graphen, eine auswählbare OSM-Topologie, native fünfteilige GRIB-Synoptik und getrennte Inhalts-/Menü-Rückkehr. Handoff grün: Run 37694186641 für Head 6e4d3fc39ace83ae17c3b5a71e6ed9c06a902030. Details: `docs/implementation/MID_C21_CURRENT_WEATHER_0.9.85.197.md`. Sämtliche Release-/Sicherheitsgates unverändert.

## MID v0.9.85.196 · MID-C21 vollständiger Handoff

Verifizierte Basis: main = mid-stable = `cd3f88d3852591a6375fb46701f11708d118b6f1` (.195). Der read-only Handoff-Gate erhält für den unveränderten vollständigen Verify-Aufruf 25 statt 15 Minuten innerhalb des bestehenden 30-Minuten-Jobrahmens. Grund: Run 37683018228 meldete bis 900/938 Tests null Fehler und wurde am Zeitlimit beendet. UI-Übernahme folgt erst nach erneut grünem Handoff auf aktueller Stable-Basis. Details: `docs/implementation/MID_C21_HANDOFF_TIME_BUDGET_0.9.85.196.md`. Sämtliche Berechtigungen, Prüfungen und Releasegrenzen unverändert.

## MID v0.9.85.194 · MID-C20 Windereignisse statt redundanter Hinweise

Verifizierte Basis: main = mid-stable = b228e682cb8ea71979b8e296a30aaf8d5ee6fd0d (.193). Inhaltlich gleiche Windhinweise werden nach der probabilistischen Fensterbildung bei zeitlicher Überlappung kanonisch zusammengeführt. Unsicherheit bleibt sichtbar; amtliche Warnungen, verschiedene Stufen/Richtungen/konvektive Risiken und kumulative Niederschlagsfenster bleiben getrennt. Der separate Stundenkurven-Screenshot ist ohne Ort/Modell/Originalstand noch nicht reproduziert und wird nicht pauschal geglättet. Details: docs/implementation/MID_C20_WARNING_EPISODES_0.9.85.194.md. Alle bestehenden Releasegates unverändert.

## MID v0.9.85.193 · MID-C20 vollständige parallele Installerprüfung

Verifizierte Basis: main = mid-stable = 9998db3dd5358101717ecd16482f7f88e4983ebb (.192). Der Installer verteilt das vollständige Regressionsinventar auf Core und isolierte Heavy-Jobs; die Unified-Map-Matrix behält alle 24 Fälle in drei disjunkten Gruppen. Ein eventgebundener Snapshot mit Manifest-/Archiv-/Datei-Hashes wird an jedem Jobübergang vollständig geprüft. Commit und Deployment benötigen den Erfolg des Core und der ganzen Heavy-Matrix. Laufzeitberichte dienen ausschließlich der Diagnose, niemals als Prüfergebnis-Cache. Alle nachfolgenden Worker-/RUC-/Pages-/Stable- und main-Race-Gates bleiben unverändert. Details: docs/implementation/MID_C20_INSTALLER_SHARDING_0.9.85.193.md.

## MID v0.9.85.192 · MID-C20 Kurvenwidget-Ortskopf

Verifizierte Basis: main = mid-stable = df7df09c167b7c482e31c27e64aefa77148bc5ad (.191). Tageskarten und Kurvenwidget besitzen einen gemeinsamen Ortskopf innerhalb der Exportfläche. Ortsname, Koordinaten, Höhe und Ortszeit stimmen damit in Vorschau, URL-Widget, PNG und Zwischenablage überein. Ensemble und sämtliche Sicherheits-/Releasegates bleiben unverändert. Details: docs/implementation/MID_C20_WIDGET_LOCATION_0.9.85.192.md.

## MID v0.9.85.191 · MID-C20 Warnungscenter und Regressionslaufzeit

Verifizierte Basis: `main = mid-stable = 118b0fe24a66205d5d9624716719dd6b562ee0d3` (v0.9.85.190). Aktuelle und anstehende Hinweise werden explizit getrennt. Amtliche und MID-Details öffnen beim Einstieg und erneuter Warnungsnavigation; manuelles Einklappen bleibt möglich. Budgetprüfungen erfassen weiterhin sämtliche Dateien mit unveränderten Grenzen; Kompression wird nur für die ohnehin ausgegebenen 18 größten Dateien berechnet. Details: `docs/implementation/MID_C20_WARNINGS_PERFORMANCE_0.9.85.191.md`. Bestehender Source-/Installer-/Worker-/Pages-/Stable-Pfad unverändert.

## MID v0.9.85.190 · Installer-Zeitbudget und RUC-Wiederaufnahme

Verifizierte Stable-Basis: `6dd6205ab53b2f1aa4d543acb120e51cce1775da` (.188). Der vollständig bekannte .189-Quellstand aus PR #281 (`0dc39b21f8e2c3f1a98f43f241583f144b5fabca`) wird erhalten. Main steht auf dem serverseitigen .189-Release-Commit `e1d00aa04f09b956bd122a78a4c1efb4e8ccb805`; .189 ist wegen Installer-Timeout nicht freigegeben. Details: `docs/implementation/MID_C19_RUC_RELEASE_0.9.85.190.md`. Kein manueller Merge/Dispatch/Stable-Update, kein Entfernen von Release- oder RUC-Snapshot-Gates.

## MID v0.9.85.189 · Robuste Favoriten-Ortsauswahl und getrennte Prognosehorizonte

Basis: `main = mid-stable = 6dd6205ab53b2f1aa4d543acb120e51cce1775da` (.188), nach erfolgreichem Installer/Worker/Pages/Stable-Abschluss. Die gemeinsame Ortsauswahl nutzt die direkten dauerhaften Speicherfunktionen und lässt Speicherfehler nicht mehr die aktive Auswahl abbrechen. Die Favoritenleiste besitzt statt einer timerabhängigen globalen Sperre einen gesten- und favoritengebundenen, selbst ablaufenden Duplicate-Token. Details: `docs/implementation/MID_FAVORITE_RESILIENCE_0.9.85.189.md`.

Das 14-Tage-Entwicklungsdiagramm reicht die vorhandenen gewichteten Tagesquantile für Tmax und Tmin vollständig weiter (P10/P25/P75/P90), ohne Ensemble-Methodik oder Gewichte zu verändern. Best-Match-Fallback erzeugt keine künstlichen Intervalle. Die Phasenübersicht ist kompakter. 46d und Saison besitzen gegenseitig exklusive Darstellung und Datenaktivierung; Saisonabrufe starten erst bei ausdrücklicher Auswahl und werden beim Verlassen abgebrochen. Classic erhält eine explizite Horizontwahl. Der alte Texttest .097825 wurde dem ausdrücklich erweiterten Tmax/Tmin-Vertrag angepasst, nicht gelockert.

## MID v0.9.85.188 · Widget-Export viermal täglich

Basis: `main = mid-stable = 2a8370734e98f2c9c1d6da30ad30d9ee5a87aa34` (v0.9.85.187). Der serverseitige Export der zwölf festen MID-Widget-PNGs wird automatisch ausschließlich viermal täglich im 6-Stunden-Abstand ausgeführt: 00:17, 06:17, 12:17 und 18:17 UTC. Die bisherigen automatischen Zusatztrigger nach erfolgreichem MID-Release und bei `mid-stable`-Push entfallen, damit keine redundanten Renderläufe entstehen. `workflow_dispatch` bleibt als bewusster manueller Diagnose-/Notfallstart erhalten. Renderer, Profile, Validierung, Retry-Logik und das rollierende `widget-latest`-Paket bleiben unverändert. Details: `docs/implementation/MID_WIDGET_CADENCE_0.9.85.188.md`.

## MID v0.9.85.187 · Phasenprüfung und Karten-Kontrast

Basis: main = mid-stable = 251718eec0e792c4fd47eb59610a1fdaec62157c (.186). Fachlich getrennte gefrierende und gemischte Niederschlagsphasen; keine Eisregenableitung aus kaltem Schneeniederschlag. Kartenbedienung und kompakte zeitgebundene Ortswerte in allen Designs. Details docs/implementation/MID_C18_PHASE_MAP_0.9.85.187.md.

## MID v0.9.85.186 · Karten-Layer mit verlässlichen Linien

Basis: `main = mid-stable = c33588bd76a7a169cbaad0bf98539f3c99080471` (v0.9.85.185). Radar und Satellit lassen sich unabhängig vollständig abwählen. Automatische Modell-Darstellung bevorzugt darüber geprüfte Linien; Flächen bleiben optional. Responsive Layer-Schalter, einmalige Ortsbeschriftung und kompakte Favoriten vermeiden Überlappungen und irreführende Nichtverfügbarkeitsmeldungen. Native Isobaren und bestätigte DWD-WMS-Stile benötigen kein Flächenraster. Paralleländerungen .181–.185 bleiben erhalten. Details: `docs/implementation/MID_C18_MAP_LINES_0.9.85.186.md`.

## MID v0.9.85.185 · Getrennter DNS-Credential-Pfad

Basis: `main = v0.9.85.184 @ d35659371f48099676409f93add33c4599bf07ec`, `mid-stable = v0.9.85.182 @ 34d41442de1bb8e984dedca0e786dabb5b9f5ee1`. Der erneute .184-Installerlauf bestätigte Worker-Staging, 0-%-/100-%-Smoke und RUC, scheiterte aber erneut beim DNS-Lesen mit HTTP 403, weil der DNS-Schritt weiterhin den Worker-CI-Token verwendete. v0.9.85.185 trennt die Berechtigungen: Nur der Schritt für den bestehenden `www.midwx.app`-CNAME erhält `secrets.CLOUDFLARE_DNS_API_TOKEN`; Worker-Deploy und Workers Route behalten `secrets.CLOUDFLARE_API_TOKEN`. Fehlt der separate DNS-Token oder ist er unzureichend berechtigt, bleibt der Release fail-closed vor Pages und Stable. Details: `docs/implementation/MID_DNS_TOKEN_SPLIT_0.9.85.185.md`.

## MID v0.9.85.184 · Same-Origin-DNS-Hotfix

Basis: `main = v0.9.85.183 @ 61fc2634651b865e571496da6eaf3dd0378c760b`, `mid-stable = v0.9.85.182 @ 34d41442de1bb8e984dedca0e786dabb5b9f5ee1`. Der .183-Worker selbst war gesund, die bestätigte Route `www.midwx.app/api/mid-worker*` blieb jedoch öffentlich 404, weil `www.midwx.app` noch nicht durch den Cloudflare-Proxy lief. v0.9.85.184 ergänzt deshalb ausschließlich ein fail-closed DNS-Gate, das beim vorhandenen eindeutigen CNAME nur `proxied=true` aktiviert und Ziel, Typ, Name, TLS sowie alle anderen Records unangetastet lässt. Danach bleiben Route- und Same-Origin-Health-Gates unverändert verbindlich. Details: `docs/implementation/MID_WWW_PROXY_HOTFIX_0.9.85.184.md`.

## MID v0.9.85.183 · Corporate-safe Same-Origin Data Plane

Basis: `main = mid-stable = 34d41442de1bb8e984dedca0e786dabb5b9f5ee1` (v0.9.85.182). Im produktiven Web ist `https://www.midwx.app/api/mid-worker` der kanonische und einzige Browserpfad für Warnungen, ICON-D2-RUC/RUC-EPS sowie Radar-/Satelliten- und moderne Kartenbasisdaten. Geschlossene Worker-Proxys ersetzen direkte Drittanbieterabrufe; die exakte Cloudflare-Route wird vor Pages/Stable fail-closed geprüft und der Same-Origin-Endpunkt versionsgenau gesmoked. Eine neue Verbindungsdiagnose trennt „keine Wetterinformation“ von 403/Netzwerkfilter/Timeout. Details: `docs/implementation/MID_CORPORATE_SAFE_DATA_PLANE_0.9.85.183.md`.

## MID v0.9.85.182 · Resilienter serverseitiger Widget-Export

Basis: `main = mid-stable = a855f418c3fa00af40da8ccedcd2b1a7c05b02b9` (v0.9.85.181). Der Widget-Workflow erzeugte acht PNGs erfolgreich und brach anschließend bei einem transienten Wetterabruf-Timeout für eine einzelne Kürecik-Variante ab. Ab v0.9.85.182 darf jede einzelne Variante höchstens drei kontrollierte Render-Versuche mit 180-s-Zeitfenster durchführen; partielle Dateien werden vor jedem Retry entfernt. Erst nach drei Fehlschlägen wird weiterhin fail-closed abgebrochen. Matrix, Datenlogik, URLs und SharePoint-Übergabe bleiben unverändert. Details: `docs/implementation/MID_WIDGET_RENDER_RETRY_0.9.85.182.md`.

## MID v0.9.85.181 · Cross-Platform-CDP für Widget-PNGs

Basis: `main = mid-stable = 3fe968e5127a34d2e820e0d2e367d9cfb388ca35` (v0.9.85.180). Der serverseitige Widget-Workflow war fachlich korrekt getriggert, scheiterte jedoch reproduzierbar auf GitHub Ubuntu, weil der bestehende Capture-Renderer den CDP-Browserpfad noch auf Edge ausgerichtet hatte. Ab v0.9.85.181 erkennt der Renderer Edge/Chrome/Chromium plattformübergreifend, akzeptiert `MID_WIDGET_BROWSER`/`--browser`, überwacht Browserstart und -exit fail-fast und verwendet auf Linux die CI-tauglichen Headless-Flags. Der Workflow führt zusätzlich einen expliziten Browser-Preflight durch. Widgetprofile, MID-Daten und Wetterlogik bleiben unverändert. Details: `docs/implementation/MID_WIDGET_BROWSER_RUNTIME_0.9.85.181.md`.

## MID v0.9.85.180

- Profilkopf kompakt: redundante Drucktrend-Karte entfernt, relevante Hinweise vollbreit und umbrechend. RUC zeigt Kandidat und tatsächlich aufbereiteten Lauf mit Datum/HHMMZ im Log und der Ergebnisübersicht.

- Stark-/Dauerregenhinweise markieren die tatsächlich nasse Phase statt trockener Vor- und Nachlaufstunden rollierender Summenfenster.
- Regenhinweise nennen die Standort-Modellsumme und DWD-Schwellen; unbelegte Ensemble-Bestätigung und erfundene Wahrscheinlichkeitsbereiche entfallen.
- Zeitlücken und Mehrstundenwerte dürfen keine Stunden-Warnschwellen vortäuschen. Amtliche Warnungen und Extremwettervorschau behalten ihre eigenen Quellen und Kriterien.

Details: docs/implementation/MID_C18_RAIN_EVIDENCE_0.9.85.180.md. Normaler SHA-gebundener Source-/Installer-Release.

## MID v0.9.85.179 · Deterministischer Widget-Export nach Stable-Promotion

Basis: `main = mid-stable = 16c007b264599c7162bd174d03179b2a4363d7e2` (v0.9.85.178). Der in v0.9.85.178 eingeführte Widget-Workflow erhält zusätzlich einen direkten `push`-Trigger für `mid-stable`, damit jede reguläre Stable-Promotion unmittelbar einen Renderlauf erzeugt. `workflow_run`, Stundenplan und `workflow_dispatch` bleiben als redundante Startwege bestehen. Die Render-/Publikationslogik selbst bleibt unverändert und weiterhin fail-closed. Details: `docs/implementation/MID_WIDGET_EXPORT_TRIGGER_0.9.85.179.md`.

## MID v0.9.85.178 · Automatischer Widget-Bildtransport

Basis: `main = mid-stable = d771d9cfaec65f6c13538a143f2c52b620c997c0` (v0.9.85.177). Die in v0.9.85.175 festgelegten zwölf Widgetprofile werden ab dieser Version serverseitig und reproduzierbar erzeugt. Der Workflow arbeitet ausschließlich gegen `mid-stable`, verifiziert vor jedem Lauf die lokale Stable-Version gegen die öffentlich ausgelieferte `www.midwx.app/version.json` und publiziert nur bei nachgewiesener Gleichheit. Rendering und Validierung sind read-only; die rollierenden Release-Assets werden ausschließlich mit einem kurzlebigen, auf `contents: write` begrenzten MID-Release-Bot-Token ersetzt. Kanonischer Transfergegenstand ist `mid-widget-export-latest.zip` mit Manifest und SHA-256. Ein adminfreier PowerShell-Downloader übernimmt Download, Integritätsprüfung und lokale Bereitstellung. Details: `docs/implementation/MID_WIDGET_EXPORT_AUTOMATION_0.9.85.178.md`.

## MID v0.9.85.177

- Bergwetter: Die Höhenwahl allein verändert keine geografische Modellzelle mehr; Nullgrad- und Schneefallgrenzen bleiben für dieselbe atmosphärische Säule konsistent.
- Wolkenuntergrenze und lokale Kondensationshöhe werden fachlich getrennt; tiefer liegende Wolkenschichten bleiben auch bei gewählter Bergstation erhalten.
- Räumliche Unterschiede und mehrere Wolkenschichten bleiben erhalten. Fehlende Grenzhöhen und Koordinaten werden nicht zu künstlichen Nullwerten.

Details: docs/implementation/MID_C18_ATMOSPHERIC_COLUMN_0.9.85.177.md. Veröffentlichung ausschließlich über die bestehenden Source-/Installer-/Worker-/Pages-/Stable-Gates.

## MID v0.9.85.176

- Bergwetter: getrennte Tagesmaxima für Wind und Böen; fehlende Werte bleiben unbekannt.
- Dezente Wind- und Neuschneefarben in Tages-, Stunden- und Periodenansichten.
- Gleichmäßige Tablet-Spalten für Sonnenstunden; vollständige Wettertexte.
- Gemeinsame Prüfung klar warmer Gefrierregen-Prognosen mit Feuchte; kalte Böden, Beobachtungen und Grenzlagen bleiben geschützt.
- Neuschnee-Methodik transparent: Modell-Schneewasser und feste Anbieterumrechnung, getrennt von der Schneedecke.

## MID v0.9.85.175 · Widget-Exportprofile Malatya, Kürecik und Ämari

Basis: main v0.9.85.174 (`c5bcdc09ae97072ec3c6b7c9fca75d8debd248a5`). Der kanonische feste Widget-Export umfasst Malatya, Kürecik und Ämari (59,26°N, 24,20°E) mit genau zwei Profilen: 7 Tage Kurve mit Wind/Niederschlag/Sonne/ECMWF und 5 Tage Kompakt mit Wind/ECMWF; beide jeweils Light/Dark. Hazards sind in diesen SharePoint-Exportprofilen aus. Alte direkte Widget-URLs bleiben rückwärtsverträglich lesbar. Rendering und PNG-Erfassung verwenden weiterhin den aktuellen veröffentlichten WidgetGenerator und das bestehende `midWidgetReady`-/CDP-Verfahren. Details: docs/implementation/MID_WIDGET_EXPORT_PROFILES_0.9.85.175.md. Release ausschließlich über Source-PR-Gate, Installer und Stable-Promotion.

## MID v0.9.85.174

Nebel-/Dunsttexte bleiben mit den Wetterpiktogrammen konsistent. Bergwetter verwendet vorhandene Modell-Schneefallgrenzen vor der vereinfachten Höhenableitung. Temperatur und Taupunkt erreichen die bestehende Kurzfrist-Phasenprüfung.

## v0.9.85.173 · RUC-Workflow-Koordination

Entwicklungsbasis: main = mid-stable = 4d6fd8543868bb2c187f8326cb4efe4b973d2a67 (.172). Reguläre Workflow-Koordination, unabhängig von externer GitHub-Störung.

## v0.9.85.172 · Konsolidierung und RUC-Robustheit

Verifizierte freigegebene Basis .170; geprüfter .171-Parallelstand erhalten. Details: docs/implementation/MID_C18_CONSOLIDATION_0.9.85.172.md. Bis erfolgreicher Vorgänger-Promotion nur Entwicklungskandidat; Release ausschließlich über bestehende Gates.

## v0.9.85.171 · Source-Gate Heavy-Regressionen isoliert parallelisiert

Basis: `main = mid-stable = 53671910a16d5bd0d6cf9fe47945891789bb0dff` (v0.9.85.170). Das automatisch entdeckte Regressionsinventar wird im Source-PR-Gate verlustfrei in einen Core-Shard und drei isolierte Heavy-Shards für Native-Map-, Unified-Map- und Berg-Visual-QA aufgeteilt. Die drei Heavy-Shards arbeiten auf demselben PR-Merge-SHA, erzeugen jeweils einen eigenen Produktionsbuild und teilen weder Arbeitsverzeichnis noch Browserzustand. Der bekannte Required-Check `Agent-Quellstand vollständig prüfen` ist nun ein fail-closed Abschlussjob und wird nur grün, wenn Core **und alle** Heavy-Shards erfolgreich waren. Installer, Worker-/Pages-Gates und Stable-Promotion bleiben unverändert. Details: docs/implementation/MID_REGRESSION_SHARDS_0.9.85.171.md.

## v0.9.85.170 · Widget/Bergwetter und gemeinsame CSS-Kaskade
Basis main = mid-stable = 9b917ed7054903df6da983ed79fe20561af45ab9 (.169). Die Fach-, Karten-, Persistenz- und Exportverträge bleiben erhalten. Details: docs/implementation/MID_MODULE_CSS_0.9.85.170.md. Veröffentlichung ausschließlich durch Source-/Installer-Gates.

## v0.9.85.169 · Wartung und Touch-Bedienung
Basis main = mid-stable = 9fc04b670047ebe00f61ef4e6e376e4a69972b55 (.168). Releasebeschleunigung und Fach-, Karten- und Exportverträge bleiben bestehen. Details: docs/implementation/MID_MAINTENANCE_0.9.85.169.md. Veröffentlichung ausschließlich durch Source-/Installer-Gates.

## v0.9.85.168 · Releasepfad beschleunigt, Prüftiefe unverändert

Basis: `main = mid-stable = 5afebb86b585666e02ddf901c04f3c3703078aef` (v0.9.85.167). Das Source-PR-Gate und der Installer führen weiterhin die vollständige MID-Verifikation aus. Konservativ read-only klassifizierte Regressionen dürfen mit maximal vier Prozessen parallel laufen; Datei-schreibende, Browser-/Server-/Unterprozess-, Netzwerk- oder anderweitig nicht sicher klassifizierte Prüfungen bleiben seriell und jeder Test wird weiterhin exakt einmal ausgeführt. Git-Historie wird im Normalpfad nur als flacher SHA-Snapshot geladen; erkennt der Installer ein weitergelaufenes `main`, lädt er vor der bestehenden Race-/Ancestor-Prüfung die vollständige Historie nach. Das unveröffentlichte Pages-Artefakt darf parallel zum Worker-Gate vorbereitet werden, das eigentliche Pages-Deployment bleibt vom erfolgreichen Worker-Gate abhängig. Stable-Promotion verwendet GitHub Compare/Refs ausschließlich mit `force=false` und abschließender SHA-Verifikation. Keine meteorologische oder UI-Fachlogik geändert. Details: docs/implementation/MID_RELEASE_PIPELINE_PERFORMANCE_0.9.85.168.md.

## v0.9.85.167 · MID-C17 gemeinsame Wetterkarte
Basis main = mid-stable = a40e2fbc12ea4c24b206e4904c3f03a3293fadc6 (.166). Gemeinsame Vektorkarte, unabhängige Layer, native Raster aus der Summen-Publikationsstrecke, bidirektionale fachliche Modell-/Parametermatrix und bestätigte Produktzeiten. Details: docs/implementation/MID_C17_UNIFIED_MAP_0.9.85.167.md. Bestehende Prognose-/Einstellungskorrekturen bleiben erhalten; Release nur über bestehende Source-/Installer-Gates.

## v0.9.85.166 · MID-C17 dauerhafte 7d-Farbwahl
Basis main = mid-stable = d5db6da50fba9684d5584ed9f3cf26afa931f81b (.165). ForecastDisplay wird synchron über den bestehenden dauerhaften Speicherpfad gespeichert, mit monotoner semantischer Revision und Schutz vor veralteten Remote-Snapshots. Keine Meteorologie-/Layoutänderung. Details: docs/implementation/MID_C17_SETTINGS_0.9.85.166.md. Browser-Neustartprüfung ist Teil der neuen Pflichtregression unter GitHub Actions; Release nur nach erfolgreichem Source-/Installer-Gate.

## v0.9.85.165 · MID-C16 kompakte Prognoseansichten
Verifizierte veröffentlichte Basis main = mid-stable = 27285d13c94f0da54d878b09a1d3f5953ff2627a (.164); www.midwx.app/version.json bestätigt .164. Fachlicher .164-Vertrag bleibt unverändert. Kurze 14d-Phasen, aufklappbarer Wochenvergleich und Quellen-/Methodikansichten; alle Saisonmonate ohne horizontales Scrollen, konkrete Kalenderdaten im Witterungstrend, gemeinsame Texthierarchie. Details: docs/implementation/MID_C16_COMPACT_UI_0.9.85.165.md. Release ausschließlich nach geprüftem Handoff und Source-PR-Gate.

## v0.9.85.164 · MID-C16 Prognoseanomalien und RUC-Nachladung
Basis main = mid-stable = 7a9066bbb0b6babc03fc44dff93bcd6f815cddfe (.163). Fachlicher Vertrag: docs/implementation/MID_C16_OUTLOOKS_RUC_0.9.85.164.md. Himmelsdelta vor Fusion; Niederschlagsdelta unverändert nach Fusion. Saisonprozente nur gegen eigene Modellreferenz, echte Mitgliedsanomalien und alle Monatslabels. Keine erfundenen Referenzen oder Kalibrierung.

## v0.9.85.163 · Skybar-Kohärenz und Prognoseinstrumente
Basis main = mid-stable = 0f8f871d5a69d0c8293445894f0f759e653bcce5 (.162). Lokale Wolkendeltas auf native Viertelstunden übertragen; Modell-Sonnenschein bei Änderung ab einem Okta als fehlend kennzeichnen. Keine Wolkenkomplement-Sonnenscheindauer. Gemeinsame runde Skalen und platzabhängige Monatslabels.

## v0.9.85.162 · MID-C15 Horizonte und echte Saisonmitglieder
Basis main = mid-stable = c8c2a4f98892b97a104c43575dedbecd23af439f (.161). Entwicklung/Unsicherheit statt identischer Horizontkalender, echte SEAS5-Mitgliedsmonate und Einheitenkorrektur. Fachlicher Vertrag: docs/implementation/MID_C15_HORIZON_CONCEPT_0.9.85.162.md. Keine kalibrierten Wahrscheinlichkeiten aus Modellstreuung oder ERA5-Differenzen behaupten.

## v0.9.85.161 · MID-C15 sichtbare Nachtstunden und 12h-Skybar
Basis main = mid-stable = 248987161638f06f7d315882aff988fd95e0de71 (.160), live www.midwx.app/version.json geprüft. Gemeinsamer SVG-Nachtfarbtoken --mid-night-band-color mit opakem Fallback und einmaliger Deckkraft. Der 12h-Wetterstreifen erhält die volle 16-px-SVG-Höhe wie 90 min.

## v0.9.85.160 · MID-C15 optionale ECMWF-Palette und gemeinsamer Linienvertrag
Basis main = mid-stable = 6133022f71dffade571c8e94909ec4b2298462ca (.159), live www.midwx.app/version.json geprüft. Gespeicherte 7d-ECMWF-Option für Tageskarten und Stundenkurve, unabhängige Gradienten-IDs. src/parameterLineStyle.ts ist autoritativ für tatsächlich gerenderte 24h-/7d-Linien. Frühere statische Strich-/Breitenvorgaben dürfen diesen gemeinsamen Vertrag nicht überschreiben.

## v0.9.85.159 · MID-C15 gemeinsame Widget- und Skybar-Darstellung
Basis main = mid-stable = 992712a32d10009e27e83aa04e114134e7b1e4ec (.158). Shared Renderer für echte Temperaturquartile und astronomische Nachtflächen in App und Widget; gleiche Daten-/Einstellungseingänge, Exportbereitschaft nach abgeschlossenem Ensembleabruf. 90-Minuten-Skybar ohne vertikale 12/16-Stauchung: vier Stufen wie im 24h-Profil.

## v0.9.85.158 · MID-C15 sichtbare Tagesfarben
Basis main = mid-stable = b651d589886ac967a13ce4571a3259dbef9b03d6 (.157). 7d-Kurve, Legende und Tmin/Tmax verwenden die tatsächlich gerenderten 24h-Parameterfarben. Der bisherige Stopps-Vergleich erkannte die CSS-Übersteuerung im Referenzdiagramm nicht.

# MID – verbindliche Codebasis

## v0.9.85.157 · MID-C15 Tagesdiagrammfarben und Wartungsprüfung

Basis main = mid-stable = 922a78191d9ff50f3858d857f00ef3f811ac96f1 (.156). Gemeinsamer UTCI-Farbtoken im tatsächlichen Tagesdetail und 24h-Profil; Unit-Tests im Coverage-Workflow einmal statt zweimal. Keine Gate- oder Regressionsstreichung. Prüfung: docs/implementation/MID_C15_MAINTENANCE_0.9.85.157.md.


## v0.9.85.156 · MID-C14 Vorhinweise bis Tag 7 und Diagrammfarben

Basis main = mid-stable = 49d169f04b52ba9dc0a33750d621a1522b837487 (.155). Fachlich abgesicherte Regen-/Schnee-/Böenbewertung ausschließlich bis +168 h. Getrennte ECMWF-Böenergänzung, Ergebnis-Cache über Worker-Neustarts und vereinheitlichte 24h/7d-Farben. Details: docs/implementation/MID_C14_SEVEN_DAY_OUTLOOK_COLORS_0.9.85.156.md.


## v0.9.85.155 · MID-C13 reale Langfrist-Ensemblefelder

Basis main = mid-stable = 2b380aefc25239b86838e9f4afb83865b11b90f6 (.154). Parallelkorrekturen .153/.154 vollständig erhalten. Reale ICON-EPS-Mitglieder statt leerer Mean/Spread-Felder; pro Gefahr vollständige Tagesabdeckung, fehlende Böen ausdrücklich keine Entwarnung. Details: docs/implementation/MID_EXTREME_MEMBERS_0.9.85.155.md.

## v0.9.85.152 · MID-C13 Skybar-Intervallkonsistenz

Basis main = mid-stable = d6d7e0e5d5f6fb20a0e3dbaaf2351ed93c1857bc (.151). Der kontinuierliche Profilstreifen verwendet dieselben finalisierten Viertelstunden wie 90 min, statt deren Bewölkung vorher stündlich zu mitteln. Stundenquadrate bleiben aggregiert. Fehlende Kurzfristzustände sind keine Nullwerte. Details: docs/implementation/MID_SKYBAR_INTERVALS_0.9.85.152.md.

## v0.9.85.151 · Warnhorizonte

Basis main = mid-stable = 0d9205720c177243a2dec3f4f8169216cc620162 (.150). Bestehende Karten-/Bottom-Bar-Änderungen bleiben erhalten. Gestaffelte Hinweise und separater regionaler ICON-EPS-Ausblick 48–168 h. Details: docs/implementation/MID_WARNING_HORIZONS_0.9.85.151.md.

## v0.9.85.150 · iOS Bottom-Bar-Verankerung

Basis main = mid-stable = e6386ca6ed8fbab563261e7b78a96ea15e015c17 (.149). Karten-/Einheiten-/Ortswertänderungen bleiben vollständig erhalten. Nur schmale iOS-Flächen erhalten einen rAF-geführten Dokumentanker gegen WebKit-Fixed-Layer-Versatz. Desktop/Tablet behalten die bestehende feste Navigation. Details: docs/implementation/MID_BOTTOM_BAR_ANCHOR_0.9.85.150.md.

## v0.9.85.149 · Runde Kartenskalen und temporäre Ortswerte

Basis main = mid-stable = c578a947e02a6d06638870d5d762c16ecb9be8bf (.148). Gerundete Skalen umfassen alle Werte; feste absolute Anker bleiben unverändert. Einheitenbewusste Grenzen, echte Skalenpositionen für beschriftete Zwischenwerte und temporäre Kartenabfrage nutzen die kanonischen Raster- und Formatfunktionen. Portal, Außenklick und Escape bleiben in AppPortalPopover. Details: docs/implementation/MID_MODEL_MAP_PROBE_0.9.85.149.md.

## v0.9.85.148 · Einheiten und kontinuierliche Kartenfarben

Basis main = mid-stable = e28fdd42a3e68decf4b2671d3cd71751a3e711af (.147). Die parallel veröffentlichten .146/.147-Änderungen an Sonnen-/Mondzeilen, Bergwettertabelle, unterer Navigation und Kartenbereich bleiben erhalten. Der unveröffentlichte Parallelstand e3d9f7ac2567b66bfbd0f769ffc5fa5d415eb5fb ist gezielt abgeglichen; die Navigation bleibt über ein Portal und ihren bisherigen CSS-Namensraum fest am Viewport. Wind-/Böen-Ortswerte, Legenden und PNG/SVG folgen der bestehenden Einstellung über den kanonischen Windformatter. Native numerische Raster und Niederschlagssummen verwenden eine gemeinsam berechnete stufenlose Wertebereich-/Festskala; Animationen bleiben fest skaliert. Wettercodes, Datenlücken und Trockenheit werden nicht numerisch umgefärbt. Details: docs/implementation/MID_MODEL_MAP_UNITS_COLORS_0.9.85.148.md.

## v0.9.85.145 · MID-C12 Unterscheidbare Prognoseansichten

Basis main = mid-stable = 3951e8ce58239634ed48b4f13e5a58ee23c73c91. Spurenmengen vollständig lesbar, sichtbare Grenzwerte ohne P25/P75-Präfix, kombinierte 7d-Temperaturdarstellung und eigenständige 14d-Ensemble-Hierarchie. Details: docs/implementation/MID_FORECAST_VIEWS_0.9.85.145.md.

## v0.9.85.144 · MID-C12 Wochenunsicherheit, Trend und Karten

Basis main = mid-stable = 8e511937458ce06808f0487ce1c61441e87fe360. Tatsächliche stündliche Mitglieder aus den bestehenden Ensembleabrufen, keine Tagesinterpolation. Niederschlagsbeginn am Tag bleibt im Trendtext. Direkte DWD-Kartenaufbereitung unterscheidet relative Feuchte und Bedeckungsgrad. Details: docs/implementation/MID_WEEKLY_UNCERTAINTY_0.9.85.144.md.

## v0.9.85.143 · kompakte Unsicherheit

Basis .142: 4282232533fc70545d9b64676a9de1b4839f1b2e. Details: docs/implementation/MID_COMPACT_UNCERTAINTY_0.9.85.143.md. Echter P50 derselben gewichteten Verteilung statt Einzelwert/Mittelwert; fehlende P50 bleiben ohne Marker. Böen, kompakte Bänder, Tmax/Tmin-Farbtrennung. Stündliches P25–P75 nur aus tatsächlichen zeitgleichen Warnungsensemble-Quantilen, keine Tagesquantil-Interpolation.

## Technischer Ausgangspunkt

Für jede weitere Entwicklung gilt ausschließlich der GitHub-Zweig `mid-stable` im Repository `MeteoMartini/MID` als Codebasis. Dieser Zweig wird vom Release-Workflow erst aktualisiert, nachdem Build, sämtliche Regressionstests und das GitHub-Pages-Deployment erfolgreich waren.

`main`, ältere ZIP-Dateien, Chat-Anhänge, Chat-Zusammenfassungen und Erinnerungen dienen nur zur fachlichen Einordnung. Sie dürfen niemals ohne Abgleich mit `mid-stable` als Quellcodebasis verwendet werden.

## Pflichtprüfung vor jeder Änderung

1. `package.json` aus `mid-stable` lesen.
2. `MID_BASELINE.json` aus `mid-stable` lesen.
3. Releaseversion, Linie, Referenzcommit und Pflichtregressionen prüfen.
4. Erst danach den vollständigen Quellstand aus `mid-stable` übernehmen.
5. Bei fehlender oder widersprüchlicher Basis keinen neuen Release erzeugen.

## Verbindliche Anweisung für neue MID-Chats

> Nutze ausschließlich `MeteoMartini/MID`, Branch `mid-stable`, als Codebasis. Lies zuerst `MID_BASELINE.json` und `package.json`. Verwende weder ältere Uploads noch aus Chats rekonstruierte App-Stände. Brich ab, wenn die Basis nicht eindeutig verifiziert ist.


## v0.9.85.142 · MID-C11 Verlustfreies Kartenbudget

Ausgangsbasis: veröffentlichte .141, main = mid-stable = ff2e310d107a745468d788fcec678693d507a68d. Native ICON-D2-Felder werden verlustfrei als gzip-JSON .bin-Objekte publiziert; Index deklariert encoding, komprimierte und entpackte Bytezahlen sowie SHA256. Client prüft Hash und Größen vor/nach begrenzter Inflation, mit nativem Stream oder Lazy-pako-Fallback. Legacy-JSON bleibt kompatibel. Das bestehende 900-MB-Limit wird nicht erhöht. Dieselbe Pflichtregression testet zusätzlich beide Decoder, Integrität und komprimierte Browserdarstellung. Datenprodukte erscheinen mit erfolgreicher regulärer RUC-Aufbereitung.

## v0.9.85.141 · MID-C11 Adaptive Prognosen und native Wetterkarten

Verifizierte .140-Basis main = mid-stable = 87875585c773edf5fcb508cbe3466c7f98c08481. Parameterbezogene Quantilbänder, keine aus Tageswerten erfundenen Stundenintervalle. Gefallener Niederschlag aus nicht überlappenden RADOLAN RW-Stunden; unbekannte Zellen bleiben grau/unbekannt. ICON-D2-Kombinationen wechseln vom groben API-Punktraster zu direkten vollen DWD-GRIB2-Feldern, ergänzt um Temperatur/Wind/Böen/Bewölkung/Druck. Gemeinsame Quellen-/Zeit-/Ortswert-/Exportverträge. Andere Modelle bleiben WMS; nicht gelistete WW-Karten werden nicht angeboten. Kostenlose bestehende Pages-Pipeline, immutable SHA256-Objekte, kein manueller Stable-Push. Neue Datensätze benötigen eine erfolgreiche reguläre RUC-Aufbereitung nach Release.

Required regression: scripts/test-adaptive-native-maps-0985141.mjs; Details: docs/implementation/MID_ADAPTIVE_NATIVE_MAPS_0.9.85.141.md.

## v0.9.85.140 · MID-C11 Radar kompakt und native RV-Daten

Verifizierte Ausgangsbasis: `main == mid-stable == fe87c0f296be0475153fb1326977d9a23df74025` (veröffentlichte .139). Keine überlappende offene Agent-PR. Live-Bright-Sky-RV nutzt `RADARCOMP::RV`; .139 verwarf diese Kennung. Beide gültigen RV-Kennungen werden akzeptiert. Vollständige native 24-Schritt-Prognosen benötigen keine WMS-Diagnostik; Zusatzbeobachtungen dürfen ihre Mengen und Referenzzeit nicht überschreiben.

Die globale `.top`-Headerregel erzeugte auf der oberen Radar-Rasterlinie eine leere Pille. Der isolierte Chart setzt Rasterlinien auf Höhe 0, ohne Hintergrund/Padding. Browser-QA enthält nun das echte CurrentNowcards-Umfeld und prüft explizit Rasterliniengeometrie, Notizen, Summen, Balken und Scrubberanker in 24 Varianten. Wortlautregressionen wurden auf die beauftragte kompakte Phasenform angepasst; Zeitintervalle und Datenlückenverträge bleiben geprüft.

## v0.9.85.138 · Radarintensität, Niederschlagsstufen und UTCI appweit

Ausgangsbasis ist der vollständig veröffentlichte Stable-Stand `main == mid-stable == b013e6664966111fa2c466ba8cabb3520421b435` (v0.9.85.137). Die Radar-Nowcast-Grafik verwendet für ihre `mm/5 min`-Balken die native Zeitschrittintensität; die separate final kalibrierte Mengenreihe bleibt für vollständige/partielle 120-Minuten-Summen maßgeblich. Niederschlagsintensitätstexte werden aus `precipitationIntensityDescriptor` abgeleitet, sodass sichtbare Rate und Textstufe denselben Intervallvertrag verwenden.

UTCI ist der kanonische appweite Außenkomfortindex. Stündliche Reihen werden nach lokalen Forecast-Korrekturen neu berechnet; Kurzfrist, Profil/Cockpit, Event, Wasser und Bergwetter konsumieren denselben UTCI-Pfad. Tmrt wird bei fehlendem Direktfeld aus UVI, Bewölkung, Tageszeit und Höhe geschätzt; Standard-UTCI-Stressgrenzen bleiben in `src/utci.ts` zentral.

Required Regression: `scripts/test-radar-utci-consistency-0985138.mjs`. Implementierungsnachweis: `docs/implementation/MID_RADAR_UTCI_CONSISTENCY_0.9.85.138.md`.

## v0.9.85.137 · Radar-Fünfminutenwerte und gemeinsame Modellkarten

Basis: `main == mid-stable == 82fe63ea483afe74c264c15b6978726f9cb47143` (veröffentlichte v0.9.85.136). Aktive Agent-/Replit-PRs vor Beginn abgeglichen. Direkter DWD-RV-Pfad korrigiert, keine neue kostenpflichtige Quelle. Die ausdrücklich beauftragte Zusammenführung ersetzt drei Kartenreiter durch zwei und macht Summen zum ICON-D2-Kartenprodukt. Rechen-/Zeitintervall- und Geografieverträge: `docs/implementation/MID_C11_RADAR_MODEL_MAPS_0.9.85.137.md`. Die betroffenen historischen UI-Tests wurden an diesen neuen Vertrag angepasst; das vollständige Regressioninventar bleibt verbindlich.

## v0.9.85.136 · Modellabdeckung und Regressionen

Basis: `main == mid-stable == f5bcc165012597bb2320d211f43e6a6f75573096` (v0.9.85.135). Die Außenmaske übernimmt das gekrümmte rotierte ICON-D2-Grenzpolygon der bestehenden Analyse. Alle 894 automatisch erkannten Regressionen bleiben erhalten; beide Baseline-Listen werden auf das vollständige Inventar konsolidiert und im Runner auf Drift geprüft. Keine Assertions gestrichen.

## v0.9.85.135 · Unveränderliche ICON-D2-Kartenobjekte

Basis: veröffentlichte v0.9.85.134, `main == mid-stable == 5260c83caf82ccf2cf73c68973f4ca411f086639`. Die unabhängigen ICON-D2-Summen verwenden im bestehenden Pages-Manifest zusätzlich ihren Datei-Hash im Objektpfad. Dadurch kann ein neuer ICON-Lauf bei gleichem RUC-Lauf keine ältere Karten-URL mutieren. Alle Kartenfunktionen und Quellen bleiben erhalten.

## v0.9.85.134 · DWD-Niederschlagssummen im gemeinsamen Kartenbereich

Basis: verifizierter Stable-Stand v0.9.85.133, `main == mid-stable == 33cae56be8740c7bae3fed3754f6d4467c7655a4`. Selektiver Replit-Handoff `54a16f4c1aef264f4416db667a0217039075818b` für Navigation/Darstellung, ergänzt um den geprüften DWD-Datenpfad und Exporte.

Direkte ICON-D2-Open-Data-GRIBs: TOT_PREC ab T+0 desselben Laufs für 6/12/24/48 h. Bestehender RUC-/Pages-Snapshotpfad erhält das unabhängige Kartenprodukt. Keine Punkt-API-Interpolation und keine Verlängerung des RUC-Horizonts. Bright Sky ist kein vollständiger ICON-D2-Rasterersatz.

## v0.9.85.133 · Niederschlags-, Pollen- und Navigationskonsistenz

Basis: verifizierter Stable-Stand v0.9.85.132, `main == mid-stable == 3816a4332f90be6b73fd04b33bfa46e7918ac66b`.

- Radar: fehlende DWD-RV-Zeitschritte sind explizite Datenlücken und keine Trockenmeldung.
- Niederschlagsdauer: die sichtbare Fortsetzung hinter +2 h wird aus der kanonischen 24-h-Zeitreihe einschließlich mehrerer Phasen abgeleitet.
- Niederschlagsart: Intervallmengen werden mit ihrer tatsächlichen Dauer bewertet; aktuelle lokale Niederschlagsart darf die unmittelbare Kurzfrist stützen.
- Pollen: lokales Kalenderdatum und DWD-Produktzeit sind maßgeblich.
- Navigation: gespeicherter Primärbereich ist beim Start autoritativ; Untermodul und Forecast-Horizon dürfen ihm nicht widersprechen.
- Die Informationsarchitektur des Gesundheitswetters bleibt für einen separaten Replit-Design-Handoff offen und wird in diesem funktionalen Build nicht eigenmächtig verschoben.

## v0.9.85.132 · Kanonische Niederschlags-Zeitsemantik

Ausgangsbasis ist der vollständig veröffentlichte und verifizierte Stable-Stand `main == mid-stable == eb1f8e5bd4dce82a1af18c762a054d5184e51806` (v0.9.85.131).

Niederschlagsaussagen mit Beginn/Ende werden aus einer gemeinsamen intervallbewussten Zeitreihe abgeleitet. Open-Meteo-Akkumulationen bleiben im Rechenkern am Intervallende, werden für sichtbare Aussagen jedoch über die bestehenden `precipitationPresentation*`-Verträge auf den Vorwärtsslot gelegt. Die finalisierte 15-Minuten-Reihe hat Vorrang, sofern sie den gesamten Kurzfristhorizont abdeckt; andernfalls wird vollständig auf die normalisierte Stundenreihe zurückgefallen. Wahrscheinlichkeiten ohne messbare Menge definieren keine sichere Niederschlagsdauer.

Implementierungsnachweis: `docs/implementation/MID_PRECIPITATION_TIMING_0.9.85.132.md`.

## v0.9.85.131 · C11-Kartenstand und Radar-Nowcast-Startpfad

Ausgangsbasis ist der vollständig veröffentlichte und verifizierte Stand `main == mid-stable == 0daf09160c8f9de514d3fbb3d78c03df275604d1` (v0.9.85.130) plus der SHA-verifizierte Replit-Handoff `replit/v0.9.85.131-map-timeline-Handoff@37e726c7be865402f4ee348c8b732233e98430fb`.

Der C11-Handoff vereinheitlicht die responsive Zeitsteuerung der Kartenansichten. Zusätzlich wird der Startpfad der Radar-Nowcast-Auswertung beschleunigt. Eine ausgedünnte Schnellserie darf fehlende 5-Minuten-Zeitschritte nicht als trockene Radarwerte interpretieren. Die vollständige Darstellung bleibt an die exakte DWD-5-Minuten-Punktserie gebunden; echte Trockenphasen werden ausschließlich aus tatsächlich trockenen Zeitschritten abgeleitet. Die Sichtbarkeitsregel bleibt unverändert: Die Radar-Nowcast-Grafik erscheint nur bei relevantem Niederschlagsecho am Standort oder im Umfeld.

Implementierungsnachweis: `docs/implementation/MID_C11_RADAR_STARTUP_0.9.85.131.md`.

## v0.9.85.130 · Gesundheitswetter-Sichtbarkeit und Primärnavigation

Ausgangsbasis ist der vollständig veröffentlichte und verifizierte Stand `main == mid-stable == c1db743f987cdf7ced34f9ff8c65b7c87d69fc5e` (v0.9.85.129).

Der reale Smartphone-Screenshot zeigte, dass „Gesundheitswetter“ trotz vorhandener React-Struktur nicht sichtbar war. Ursache war ein CSS-Split-Vertrag aus Arbeitspaket I: Für `settings-split-navigation` wurde die gesamte `.settings-section` ausgeblendet und ausschließlich die Modulreihenfolge eingeblendet. Damit verschwanden sowohl `settings-health-weather` als auch die navigationseigenen optionalen Inhaltsmodule. v0.9.85.130 zeigt im Navigation-Tab gezielt nur diese navigationseigenen Optionslisten und anschließend die Modulreihenfolge. Pollenflug bleibt separat und persistent ein-/ausschaltbar.

Für die Bottom-Bar wird die bestehende Untermodul-Persistenz um einen expliziten Primärbereich ergänzt: Aktuell, Heute, Vorhersage, Karten und Mehr. Das ist besonders für „Mehr“ erforderlich, weil ein Drawer kein DashboardModuleId besitzt und durch `mid:last-dashboard-section:v1` allein nicht wiederhergestellt werden konnte. Explizite `#mid-section-…`-Deep-Links werden beim Start nicht mehr durch die Modul-Initialisierung entfernt und behalten Vorrang vor dem gerätelokal gespeicherten Bereich.

Required Regression: `scripts/test-health-settings-primary-navigation-0985130.mjs`.
Implementierungsnachweis: `docs/implementation/MID_HEALTH_SETTINGS_PRIMARY_NAV_0.9.85.130.md`.

## v0.9.85.129 · Gesundheitswetter/Pollen kompakt

Ausgangsbasis ist der vollständig veröffentlichte und verifizierte Stand `main == mid-stable == 0007f5e4b0e155308950f8b098aeac0bffd9ceee` (v0.9.85.128).

Der reale Smartphone-Sichtvergleich zeigte zwei voneinander getrennte Probleme: Die Pollenkarte war durch den großen Kopf und die vollständige 8×3-Tabelle unverhältnismäßig hoch; gleichzeitig wurde die amtliche DWD-Zwischenstufe „keine bis gering“ in der kompakten Zusammenfassung fälschlich wie „keine Belastung“ behandelt. Ursache war eine UI-Zuordnung, die nur vier Textstufen kannte, obwohl der DWD-Pollenflug-Gefahrenindex sieben Legendenstufen 0, 0–1, 1, 1–2, 2, 2–3 und 3 verwendet.

v0.9.85.129 führt daher eine progressive Informationshierarchie ein: Standardzustand mit heutiger Belastung, Region und DWD-Stand; erste Detailstufe mit maximal vier in den nächsten drei Tagen relevanten Pollenarten, nach höchster 3-Tage-Stufe priorisiert; vollständige acht Arten erst nach expliziter Nutzeraktion. Die DWD-WFS-Datenquelle, die 27 Gebiete, die acht Pollenarten und die gelieferten Vorhersagewerte werden nicht verändert.

Die fachliche Auswertung erkennt die DWD-Zwischenstufen einschließlich sprachlicher Varianten und nutzt `POLLENINT` nur als defensiven Fallback. Damit wird „keine bis gering“ als Zwischenstufe > 0 priorisiert, ohne amtliche Werte neu zu berechnen.

Required Regression: `scripts/test-pollen-compact-dwd-levels-0985129.mjs`.
Implementierungsnachweis: `docs/implementation/MID_POLLEN_COMPACT_DWD_LEVELS_0.9.85.129.md`.

## v0.9.85.128 · MID 18.2.20 Screenshot-/Security-Nachgang und Gesundheitswetter

Ausgangsbasis ist der vollständig veröffentlichte `mid-stable`-Commit `479d6d55322dc33f03aad868e35f2d6ee0f9197f` (v0.9.85.127). Dieser Wartungsbuild löst die im GitHub-Audit sichtbaren CodeQL-/Dependency-/Action-Befunde soweit kompatibel und fail-closed auf und ordnet Pollenflug als eigenes optionales Gesundheitswetter-Modul ein.

Die DWD-Pollenquelle, Pollenarten, Belastungsbegriffe und Vorhersagewerte werden fachlich nicht verändert. In der kompakten Aktuell-Ansicht werden lediglich vorhandene aktive Belastungen nach bestehender Stufe priorisiert; bei ausschließlich `keine` wird eine neutrale Zusammenfassung gezeigt. Die Detailansicht bleibt eine Drei-Tage-Darstellung der bereits gelieferten Werte. Amtliche Wetterwarnlogik, Modellfusion und übrige meteorologische Datenquellen bleiben unverändert.

Sicherheitsseitig wird eine nichtnumerische externe Warnwahrscheinlichkeit nicht mehr ungeprüft sichtbar weitergereicht. Der visuelle Bergwetter-Test übergibt Selektoren und Theme-Werte strukturiert an CDP statt sie in ausführbaren Seitencode einzubauen; der Chromium-Debug-Port wird lokal reserviert statt aus `DevToolsActivePort` in eine URL übernommen. `brace-expansion` wird innerhalb der bestehenden kompatiblen 5.x-Transitivreihe auf 5.0.12 angehoben. Der getrennte `uuid@7.0.3`-Tooling-Befund wird nicht per inkompatiblem Override erzwungen.

Required Regression: `scripts/test-security-pollen-maintenance-0985128.mjs`. Detaildokument: `docs/implementation/MID_SECURITY_POLLEN_MAINTENANCE_0.9.85.128.md`.

## v0.9.85.127 · Repository-Hygiene und Versionssynchronisierung

Ausgangsbasis ist der vollständig veröffentlichte `mid-stable`-Commit `81d2bfb9d872ba97f4e2a3fec82e92a6f8aefab0` (formal v0.9.85.126). Die in PR #208 integrierten Pollen-/Hook-/Qualitätsindikator-Korrekturen sind dort bereits enthalten, die Versionsspiegel waren jedoch nicht auf v0.9.85.127 angehoben. Dieser Build synchronisiert Version, Baseline, README und Changelogs und ergänzt Repository-/Governance-Härtungen. Meteorologische Fachlogik, Warnschwellen, Modellfusion und Datenquellen bleiben unverändert.

Required Regressions: `scripts/test-repository-hygiene-0985127.mjs`, `scripts/test-contract-registry-0985127.mjs`, `scripts/test-branch-cleanup-safety-0985127.mjs`, `scripts/test-knmi-workflow-consolidation-0985127.mjs`. Detaildokument: `docs/implementation/MID_REPOSITORY_MAINTENANCE_0.9.85.127.md`.

## v0.9.85.116 · MID 18.2.24 deutlichere Nachtstunden im Dark-Design

Ausgangsbasis ist der vollständig veröffentlichte `mid-stable`-Commit `218e6d40960c78672dd975159f9eb49973f65ddc` (v0.9.85.115). Die gemeinsame Nachtstundenkennzeichnung verwendet nun eine Theme-spezifische Deckkraft: Light bleibt bei 0,20, Dark wird auf 0,32 angehoben. Die Änderung gilt konsistent für 12-h-Temperaturtrend/Skybar, Now90-Skybar und 24-h-Wetterprofil. Sonnengeometrie, weiche Dämmerungsübergänge, Wetterfarben, meteorologische Schwellen und Datenquellen bleiben unverändert.

Required Regression: `scripts/test-mid-18-2-24-dark-night-band-0985116.mjs`. Detailvertrag: `MID_DARK_NIGHT_BANDS_0.9.85.116.md`.

## v0.9.85.115 · MID 18.2.23 Temperaturtrend-Kohärenz und Bergstunden 12 h

Ausgangsbasis ist der vollständig veröffentlichte `mid-stable`-Commit `9e81bcb21f3dbcdedc8d76fffc038a5e0b1a7ae2` (v0.9.85.114). Die hyperlokale Temperaturassimilation verwendet nun den feldspezifischen Beobachtungszeitpunkt und bestimmt den Modellwert am Messzeitpunkt durch Interpolation zwischen den benachbarten Stunden. Eine lokale Temperaturabweichung wird danach glatt und begrenzt zurückgeführt; das Ausblenden der Korrektur darf in der unmittelbaren Assimilationsphase einen belastbaren Modell-Stundentrend nicht allein in die Gegenrichtung drehen. Damit wird insbesondere eine durch die frühere lineare 120-Minuten-Rückführung mögliche synthetische Erwärmung zwischen benachbarten Stunden vermieden. Die sichtbare +12-h-Karte bleibt reiner Verbraucher derselben kanonischen finalisierten Stundenreihe.

Im Berg-/Wintersportmodul zeigt die horizontale stündliche Höhenprognose ab diesem Stand ausschließlich die nächsten **12 Stunden** und höchstens zwölf Stundenwerte. Die 7-Tage-Prognose sowie eigenständige 24-h-Schneeakkumulationen bleiben unverändert. Damit ist die in v0.9.85.108 definierte sichtbare 24-h-Stundenleiste für die aktuelle UI ausdrücklich abgelöst.

Required Regression: `scripts/test-mid-18-2-23-temperature-trend-mountain-12h-0985115.mjs`. Detailvertrag: `MID_TEMPERATURE_TREND_MOUNTAIN_0.9.85.115.md`.

## v0.9.85.114 · MID 18.2.22 responsiver Audit-Nachgang

Ausgangsbasis ist der erfolgreich promotete `mid-stable`-Commit `6371acec8458234283f8a31e29744bb222a7f9a2`. Der mobile 7-Tage-Trend darf vollständig umbrechen; die mobilen Kartenkopfzeilen ordnen Titel und Status in getrennte Zeilen; der automatische PWA-Hinweis erscheint bei ausgewähltem Wetterstandort nicht über dem Inhalt. Die Installationsaktion im Kopf bleibt verfügbar. Fachlogik bleibt unverändert. Detailvertrag: `MID_MOBILE_LAYOUT_0.9.85.114.md`.

## v0.9.85.113 · MID 18.2.21 Auditkorrekturen für Bedienbarkeit

Der Ausgangspunkt ist `mid-stable` `dc1975c3ccf99e9b749393874a48147618f6e73e`. Die gezielte Auditkorrektur stellt das Kurzfristdetail im obligatorischen Next-Design wieder her, vergrößert die Touch-Ziele der Wetterkartensteuerung, verbessert die Lesbarkeit der Szenario-Kurzlabels und macht Karten-Standortinformationen auf Touchgeräten und per Tastatur verfügbar. Die Hauptnavigation wird als Landmark ausgezeichnet. Meteorologische Fachlogik und Warnstufen bleiben unverändert. Detailvertrag: `MID_AUDIT_UI_ACCESSIBILITY_0.9.85.113.md`.

## v0.9.85.112 · MID 18.2.20 Kartensteuerung und 7-Tage-Desktopausrichtung

Der gegen die verifizierte Basis `a6afde4ce9e38965ea484a0c9c81b95bdd3dc2af` geprüfte Replit-Handoff `3148e8f3a66b433746bfe37452c786f01bec6499` vereinheitlicht ausschließlich die sichtbare Kartensteuerung und korrigiert die Desktopgeometrie der 7-Tage-Kurvenübersicht. Zoom, Position und Layersteuerung verwenden auf mobilen/touchbasierten Layouts konsistente Touch-Ziele, Abstände und eine gemeinsame rechte Kante. Die sieben Tagesbereiche unter der Kurve werden auf Desktop gleichmäßig und entlang derselben Plotgrenzen wie die gemeinsame Zeitachse angeordnet.

Meteorologische Logik, Datenquellen, Warnschwellen und fachliche Forecastverträge bleiben unverändert. Responsive Zielmatrix: 390×844, 430×932, 412×915, 834×1194, 1194×834 und 1440×900, jeweils Light/Dark. Required Regression: `scripts/test-mid-18-2-20-map-seven-day-alignment-0985112.mjs`. Detailvertrag: `MID_MAP_SEVEN_DAY_ALIGNMENT_0.9.85.112.md`.

## v0.9.85.111 · MID 18.2.19 robuste API-Vertragsrevision

Die automatische Revision bleibt für kritische externe Datenverträge fail-closed, wiederholt jedoch ausschließlich eindeutig transiente Abruffehler begrenzt. Transportfehler sowie HTTP 408, 425, 429 und 5xx dürfen bis zu dreimal mit begrenztem Backoff erneut versucht werden. Erfolgreiche 2xx-Antworten werden inhaltlich nur einmal bewertet; ein fachlich ungültiger Payload wird nicht durch Wiederholung kaschiert. Nicht-transiente 4xx werden nicht erneut angefordert.

Hintergrund ist der wiederholte gleichzeitige `fetch failed`-Befund der automatischen Revision nach v0.9.85.110, obwohl vollständige Regression, Dependency-Audit und Build-Budget bestanden. Die Härtung betrifft ausschließlich die Prüfautomatik und ändert keine Wetter-, Berg-, Worker- oder UI-Fachlogik.

Required Regression: `scripts/test-api-contract-retry-0985111.mjs`. Detailvertrag: `MID_API_CONTRACT_RETRY_0.9.85.111.md`.

## v0.9.85.110 · MID 18.2.18 Bergwetter-Datenqualität und Höhenquellen

Die Berg-/Wintersportsektion verwendet Open-Meteo Best Match weiterhin als vollständige 7-Tage-Basis. Für den kurzfristigen Höhenvergleich wird dort, wo ein belastbares hochaufgelöstes Regionalmodell verfügbar ist, ein einziges Regionalmodell für alle konfigurierten Höhenpunkte verwendet. Dadurch werden Tal-/Mitte-/Berg-Unterschiede nicht durch unbeabsichtigte Modellwechsel zwischen den Höhenstufen erzeugt. In Österreich gilt GeoSphere AROME Austria als bevorzugter Kurzfristpfad, in Deutschland DWD ICON-D2, in der Schweiz MeteoSwiss ICON-CH1 und in Frankreich Météo-France AROME HD. Fehlende Regionalmodellfelder fallen feldweise auf die Best-Match-Basis zurück.

DWD ICON-D2-RUC bleibt im Bergmodul ein standortbezogenes 15-Minuten-Kurzfristsignal für die Höhenzonenanalyse. Solange keine getrennten RUC-Reihen für Tal, Mitte und Berg vorliegen, darf RUC nicht als höhenaufgelöster Wert ausgegeben oder auf die einzelnen Niveaus kopiert werden.

Niederschlag wird nicht künstlich mit der Höhe skaliert. Räumlich getrennte Höhenpunkte können aufgrund von Anströmung, Luv/Lee, Konvektion und Modellorographie unterschiedliche oder sogar im Tal höhere Mengen zeigen. Bei merklich horizontal versetzten Profilpunkten wird dieser Sachverhalt in der UI erklärt. Neuschnee bleibt eine eigenständige Intervallgröße; fehlende Werte werden nicht als 0 cm erfunden.

Tageszeilen der Höhenprognose sind Tageszusammenfassungen und verwenden daher ausschließlich Tagespiktogramme. Der repräsentative Zustand wird bevorzugt aus Tageslichtperioden gewählt; die geöffneten 3-Stunden-/Stundenwerte behalten astronomisch korrekte Tag-/Nacht-Symbole. In der Sommerdarstellung wird ein redundantes tägliches 0-cm-Neuschneefeld ausgeblendet.

Required Regressions: `scripts/test-mountain-data-quality-0985110.mjs`, `scripts/test-mountain-visual-acceptance-18213.mjs`, `scripts/test-mid-18-2-16-mountain-redesign-0985108.mjs`, `scripts/test-mountain-seven-day-domain-1813.mjs`. Detailvertrag: `MID_MOUNTAIN_DATA_QUALITY_0.9.85.110.md`.

## v0.9.85.109 · MID 18.2.17 Bewölkungs- und UVI-Konsistenz

Der aktuelle trockene Himmelszustand besitzt nur noch eine kanonische Bewölkungsklasse. Hauptzustand, Wetterpiktogramm und Bewölkungskarte werden auf denselben dargestellten Oktas-Wert zurückgeführt; ein trockener Modell-Wettercode darf daher nicht mehr „Bedeckt“ anzeigen, wenn die gleichzeitig dargestellte Gesamtbewölkung beispielsweise 6/8 ergibt. Belastbare Sicht-/Nebel- oder Niederschlagsphänomene dürfen die reine Bewölkung weiterhin fachlich übersteuern.

Für direkte Bewölkungsbezeichnungen gilt app-weit die DWD-Systematik: 0/8 wolkenlos, 1–3/8 leicht bewölkt bzw. tagsüber heiter, 4–6/8 wolkig, 7/8 stark bewölkt, 8/8 bedeckt. Die bestehende Schutzregel für kontinuierlich hyperlokal analysierte Prozentwerte bleibt erhalten: 8/8 wird dort erst bei vollständiger Bedeckung von 100 % gesetzt.

Die sichtbare Kurzbezeichnung des UV-Index lautet einheitlich `UVI`. Ausgeschriebene fachliche Begriffe wie „UV-Index“, „UV-Schutz“ oder „UV-Gefahrenindex“ bleiben in Erläuterungen unverändert korrekt.

Required Regressions: `scripts/test-cloud-uvi-consistency-0985109.mjs`, `scripts/test-current-hyperlocal-sky-083311.mjs`, `scripts/test-mountain-visual-acceptance-18213.mjs`. Detailvertrag: `MID_CLOUD_UVI_CONSISTENCY_0.9.85.109.md`.

## v0.9.85.108 · MID 18.2.16 stündliche Höhenprognose und aktuelle Bewölkungssemantik

Dieser Stand ersetzt für Berg-/Wintersport den sichtbaren bisherigen `Höhenvergleich` der v0.9.85.107 durch die ausgewählte Höhenstufe als kanonische Prognoseperspektive. Verbindlich sind eine sofortige Skeleton-Vorschau, Tal-/Mitte-/Berg-Auswahl, eine stündliche Prognose der nächsten rund 24 Stunden und kompakte 7-Tage-Zeilen mit höchstens einem inline geöffneten Tagesdetail. Die Formulierung in v0.9.85.107, wonach `Höhenvergleich` die kanonische sichtbare Bezeichnung sei, ist damit für die aktuelle UI ausdrücklich abgelöst.

Der sichtbare Höhen-Kernforecast hat Vorrang vor optionalen Open-Meteo-Anreicherungen; Diagnostik, GeoSphere-Schneemessung und Schneefallgrenzen-Ensemble bleiben progressiv. Wind/Böen, Schnee-/Messungspriorität, DWD-Schneefallgrenzenverfahren sowie die Trennung amtlicher Warnungen von automatischen MID-Hinweisen bleiben fachlich erhalten. Die unteren Berg-/Winterbereiche werden in die ruhige MID-Flächenhierarchie überführt; eine amtliche Lawinenquelle erhält ohne reale Gefahrenstufe keine erfundene Warnfarbe.

Für das aktuelle Wetter wird ein kontinuierlicher hyperlokal analysierter Bewölkungs-Prozentwert nicht mehr durch einfache Rundung zu einer scheinbar diskreten 8/8-Beobachtung. Bei dieser analysierten Prozentdarstellung ist 8/8 „Bedeckt“ vollständiger Bedeckung von 100 % vorbehalten; darunter bleibt die Textklassifikation höchstens 7/8. Direkte diskrete amtliche Beobachtungen werden dadurch nicht umgedeutet.

Der Open-Meteo-Watch vom 27.09.2026 ist in diesen Stand integriert: Der Daily-Kernforecast fordert zusätzlich `moonrise`, `moonset` und `moon_phase` an. Diese Werte werden für den lokalen Kalendertag primär verwendet; die bestehende lokale Astronomieberechnung bleibt als Fallback und für Beleuchtung, Mondalter, Phasenbezeichnung, Neu-/Vollmondabstand und Finsternisse erhalten. Der Worker-Core-Cache trägt deshalb Schema `v4`. Für die heute geprüften DMI-HARMONIE- und CMC/GEM-Pfade wurde kein belastbarer Breaking Change gefunden; Modellkennungen werden nicht auf Verdacht geändert. Detailvertrag: `MID_OPEN_METEO_WATCH_0.9.85.108.md`.

Responsive Zielmatrix: 390×844, 430×932, 412×915, 834×1194, 1194×834 und 1440×900, jeweils Light/Dark. Das stündliche Höhenraster darf intern horizontal scrollen, aber die Dokumentbreite nicht erweitern. Mobile interaktive Ziele bleiben mindestens 44 CSS-Pixel groß.

Required Regressions: `scripts/test-open-meteo-lunar-daily-0985108.mjs`, `scripts/test-mid-18-2-16-mountain-redesign-0985108.mjs`, `scripts/test-current-hyperlocal-sky-083311.mjs`, `scripts/test-mountain-progressive-ui.mjs`, `scripts/test-mountain-visual-acceptance-18213.mjs`, `scripts/test-mountain-persistence-layout-071063.mjs`, `scripts/test-mountain-wind-normalization-071054.mjs`, `scripts/test-pictogram-intensity-snow-depth-098426.mjs`, `scripts/test-mountain-forecast-collapse-08153.mjs`. Detailvertrag: `MID_MOUNTAIN_FORECAST_REDESIGN_0.9.85.108.md`.

## v0.9.85.107 · MID 18.2.15 kompakte Vorhersage- und Bergwetteransichten

MID 18.2.15 übernimmt ausschließlich den gegen `mid-stable` geprüften Replit-Handoff für UI/UX und integriert ihn selektiv über ChatGPT. 7- und 14-Tage-Zeilen werden vertikal verdichtet; Nachtpiktogramme bleiben vollständig sichtbar. In der 14-Tage-Ansicht ist die kanonische `head / sky / meta`-Struktur verbindlich; Sonnenstunden und UVI verwenden die tatsächlich aktive Klasse `cockpit-fourteen-sun-uvi` und dürfen auf kleinen Displays nicht auf Mikrotypografie zusammengedrückt werden.

Im Berg-/Wintersportprofil bleiben Tal-/Mittel-/Bergstufen und meteorologische Berechnung unverändert. Flüssigniederschlag und Schneefall werden visuell getrennt. Die Schneefall-Flächenstaffelung skaliert ausschließlich die dargestellte 3-h-Schneemenge und ist ausdrücklich **keine** amtliche WMO-/DWD-Warn- oder Intensitätsschwelle. Amtliche Warnungen bleiben klar von automatischen MID-Hinweisen getrennt; lange Beschreibungen werden sekundär über Details angeboten. Die amtliche Lawinenlage wird nur als Quellen-/Statusblock verlinkt; MID erfindet keine Gefahrenstufe. `Höhenwetter-Verlauf` bleibt entfernt, `Höhenvergleich` ist die kanonische Bezeichnung.

Der ChatGPT/GitHub-Vertrag ist auf den aktuellen Source-first-Veröffentlichungsweg harmonisiert: normaler Agentweg = Source-PR-Gate → kontrollierter Merge → serverseitiges `MID-professional-replacement.zip` → Installer → Worker/Pages-Prüfung → Stable-Promotion. Ein Release-ZIP im normalen Agent-PR ist unzulässig.

Required Regressions: `scripts/test-chatgpt-github-write-contract-098510.mjs`, `scripts/test-fourteen-day-replit-fluid-grid-098593.mjs`, `scripts/test-mountain-visual-acceptance-18213.mjs`, `scripts/test-mid-collaboration-hardening-0985106.mjs`.

## v0.9.85.106 · ChatGPT↔Replit Collaboration Hardening

ChatGPT ist die alleinige Auftrags-, Prüf- und Integrationsinstanz für MID-Arbeit, die an Replit delegiert wird. Replit bleibt gezielt UI-/Design-Werkbank und beginnt keine eigenständigen MID-Arbeitspakete. Jeder Replit-Stand wird ausschließlich als unprivilegierter `replit/*`-Handoff mit verifizierter Basis-, Commit- und Remote-Ref-SHA übergeben; direkte Änderungen an `main`, `mid-stable`, `chatgpt/*` oder `codex/*` sind unzulässig. Ein fehlender lokaler SSH-Deploy-Key wird nicht durch neue Schreibschlüssel oder gelockerte Hostprüfung ersetzt. Persistente Regeln liegen in `replit.md` und `.agents/skills/mid-handoff/SKILL.md`; Governance-, CI-/Release-, Worker-, iOS-, Versions- und zentrale Build-/Deploy-Dateien sind im Replit-Handoff-Gate geschützt. Veröffentlichung bleibt ausschließlich Source-PR-Gate → kontrollierter Merge → serverseitiges Release-ZIP → Installer → Worker/Pages → Stable-Promotion. Required Regression: `scripts/test-mid-collaboration-hardening-0985106.mjs`. Detailvertrag: `MID_REPLIT_HANDOFF_CONTRACT.md`.


## v0.9.85.76 · Pages-Release-Race-Schutz

RUC- und manuelle Stable-Pages-Publisher dürfen keinen älteren App-Shell-Stand veröffentlichen, während `main` bereits eine neuere MID-Version als `mid-stable` trägt. Der RUC-Publish vergleicht deshalb beim Eintritt in den Pages-Lock und unmittelbar vor dem Upload die Releaseversionen von `main` und `mid-stable`; bei Abweichung wird der Publish fail-closed als No-op übersprungen. Required Regression: `scripts/test-pages-release-race-098576.mjs`. Detailvertrag: `MID_PAGES_RELEASE_RACE_0.9.85.76.md`.

## v0.9.85.75 · MID 18.2.2 obligatorisches Redesign

Die Umschaltung zwischen der neuen MID-Gesamtoberfläche und der bisherigen klassischen Gesamtansicht ist entfernt. Die neue Bottom-/Workspace-Navigation und der moderne Forecast-Arbeitsraum sind obligatorisch; ein alter gespeicherter `mid:designMode:v1`-Wert wird migriert und darf keinen Legacy-Pfad reaktivieren. **Die unabhängige fachliche Auswahl Skybar ↔ 24 Stundenquadrate bleibt ausdrücklich erhalten.** Required Regression: `scripts/test-mid-18-2-2-mandatory-design-098575.mjs`. Detailvertrag: `MID_MANDATORY_REDESIGN_0.9.85.75.md`.

## v0.9.85.74 · RUC-Pages-Budget und fachliche Kadenzpriorisierung

Der kostenlose RUC-Pages-Pfad darf die kombinierte GitHub-Pages-Sicherheitsgrenze nicht durch Vollgitterdiagnostik ausreizen. Zusätzlich zur 950-MB-Site-Grenze gilt deshalb ein **900.000.000-Byte-RUC-Datenbudget**, das bereits in `prepare_ruc_pages.py` geprüft wird. Native 15-Minuten-Zustandsdaten werden im operativen Free-Profil auf `VIS` und `CEILING` konzentriert. `HZEROCL` und `SNOWLMT` bleiben stündlich, weil ihre Entwicklung gegenüber Sicht/Ceiling träger ist und die Niederschlagsphase bereits separat nativ 15-minütig vorliegt. Die 15-Minuten-Solarvollfelder werden im Free-Produktionspfad nicht geladen/publiziert, solange kein sichtbarer MID-Prognoseverbraucher sie nutzt. Für T/TD/RH, MSLP, Wind/Böen und CLCT/CLCL gilt weiterhin der tatsächlich vom DWD veröffentlichten Kadenzvertrag; beim geprüften Lauf waren diese Felder stündlich. Insbesondere darf CLCT nicht als native Viertelstundenfolge bezeichnet werden. Required Regression: `scripts/test-mid-18-2-1-ruc-pages-budget-098574.mjs`.

## v0.9.85.73 · Parameter-native RUC-Kurzfrist

Für die operative 0…+6-h-Prognose gilt die feinste tatsächlich publizierte Parameterkadenz: RUC-Niederschlag 5 min; kurzfristig relevante Zustandsfelder werden nur bei vollständiger nativer Folge als 15-min-`state15` übernommen. Dazu zählen T/TD/RH, MSLP, 10-m-Wind/Böen, CLCT/CLCL sowie – sofern nativ vollständig – CLCM/CLCH, VIS, CEILING, HZEROCL, SNOWLMT und T_G. Fehlende 15-min-Felder fallen parameterweise auf den bestehenden Stundenpfad zurück; es gibt kein künstlich als nativ etikettiertes Upsampling. Radar/Nowcast und belastbare Beobachtungen behalten im unmittelbaren Zeitraum Vorrang. `displayMinutes15`, 90-Minuten-Wettertext/Piktogramm und Skybar nutzen denselben finalisierten Zustandsvektor. Required Regression: `scripts/test-mid-18-2-1-ruc-native-cadence-098573.mjs`.

## v0.9.85.72 · Kurzfrist-Skybar/Wettertext-Kohärenz

In der finalisierten Kurzfristreihe müssen trockener Wettertext, Piktogramm und Skybar denselben Himmelszustand beschreiben. Gesamtbewölkung ist dabei primär; tiefe Bewölkung ist nur Fallback bei fehlender Gesamtbewölkung. Für trockene Lagen gilt die WMO-nahe Oktaschwelle: „Bedeckt“ ab 87,5 % Gesamtbewölkung. Nebel bleibt sicht-/feuchtebasiert separat, Niederschlags- und Gewittercodes bleiben unberührt. ICON-D2-RUC CLCT/CLCL werden aktuell stündlich in den kanonischen Forecastkern übernommen; die 15-Minuten-Kurzfrist interpoliert diese Zustandsfelder und darf nicht als native 15-Minuten-CLCT-Folge bezeichnet werden. Required Regression: `scripts/test-mid-18-2-1-skybar-cloud-coherence-098572.mjs`.

## v0.9.85.71 · MID 18.2.1 Replit-Handoff

Der Replit-Redesignstand ist ausschließlich eine visuelle/UX-Referenz und keine alternative Wetterdaten- oder Releasebasis. Übernommen werden nur gegen `mid-stable` geprüfte Verbesserungen. Lange Ortsnamen dürfen im modernen Ortskopf nicht per Ellipse gekürzt werden. Ein expliziter Bottom-Bar-/Horizontsprung zu „Heute“ verwirft den zuvor gespeicherten internen Scrollstand des Kurzfrist-Cockpits und beginnt am Kopf der Ansicht. Die Kartenoberfläche darf verdichtet werden, ohne Radar-, Satelliten-, Nowcast-, DWD- oder Synoptikfunktionen zu entfernen oder Fixture-Daten an die Stelle produktiver Datenpfade zu setzen. Die bereits vorhandene amtliche DWD-Bodenanalyse und die getrennt gekennzeichnete MID-Modellanalyse bleiben kanonisch. Required Regression: `scripts/test-mid-18-2-1-replit-handoff-098571.mjs`.

## v0.9.78.2 · Installer-Spiegel-Hotfix

Der mit dem Professional-Release transportierte Installer-Spiegel `workflow-patches/install-mid.yml` muss bytegleich zum kanonischen Workflow `ci/github/workflows/install-mid.yml` bleiben. Abweichungen sind unzulässig, wenn dadurch Release-/Workflow-Regressionen gegen einen veralteten Vertragsstand laufen würden. Der Hotfix v0.9.78.2 enthält keine fachliche App- oder Workerlogikänderung; er repariert ausschließlich diese transportierte Workflow-Spiegeldatei und die dazugehörige Versionsfortschreibung.


## v0.9.78.3 · GitHub-Installer-Regressionsvertrag

Ein Release-Regressionstest darf einen ausdrücklich supersedierten UI-Vertrag nicht weiterhin erzwingen. Für die 7-Tage-Ansicht gilt ab v0.9.78.1 ausschließlich die absolute ECMWF-Temperaturskala ohne Klimaabweichungsanzeige; die signierte Klimadelta-Logik bleibt auf 14 Tage begrenzt. Außerdem darf die aktive `.github/workflows/install-mid.yml` während eines ZIP-Installationslaufs nicht bytegleich zur neu installierten kanonischen `ci/github/workflows/install-mid.yml` vorausgesetzt werden: `.github` ist absichtlich vom automatischen Release-Ersatz ausgeschlossen. Aktive Workflows werden in solchen Regressionen semantisch auf ihren Sicherheits-/Kompatibilitätsvertrag geprüft; eine tatsächliche Workflow-Synchronisierung bleibt eine explizite administrative Aktion.


## v0.9.78.4 · 7-Tage-Geometrie und Tmin/Tmax-Lesbarkeit

Die 7-Tage-Kurvenübersicht verwendet für den oberen Tages-/Piktogrammbereich exakt dieselben relativen linken und rechten Plotränder wie das gemeinsame 00–24-h-SVG. Jeder Tageskopf ist dadurch geometrisch deckungsgleich mit seinem 24-Stunden-Abschnitt im Diagramm; responsive Breakpoints dürfen diese Ausrichtung nicht mit separaten Padding-Werten überschreiben. Im 7-Tage-Modus zeigen Tmin/Tmax nur noch die Werte ohne zusätzliche „Min“-/„Max“-Beschriftungen. Die ECMWF-Farbidentität bleibt erhalten, die Hintergrundflächen der Tmin/Tmax-Badges werden jedoch deutlich schwächer gemischt. Für 14 Tage bleiben die signierten Klimadeltas fachlich bestehen, ebenfalls mit abgeschwächten Badge-Hintergründen für bessere Lesbarkeit. Required Regression: `scripts/test-seven-day-axis-badge-lock-09784.mjs`.


## v0.9.78.5 · Tmin/Tmax-Regressionsvertrag

Die in v0.9.78.4 abgeschwächten Tmin/Tmax-Hintergründe sind verbindlich und dürfen nicht durch ältere Regressionserwartungen auf stärkere Flächen zurückgesetzt werden. Für 7 Tage gilt die absolute ECMWF-Farbskala ohne Klimadelta und ohne `Min`/`Max`-Zusatzlabel. Für 14 Tage bleibt die signierte, nichtlineare Klimaabweichungsreaktion erhalten, jedoch mit bewusst gedämpftem Hintergrund und Rahmen zugunsten der Zahlenlesbarkeit.

## Versionslogik

- Funktionale Erweiterung: nächste dreiteilige Funktionsversion.
- Fehlerkorrektur, Regression oder technische Wartung: nächste vierteilige Wartungsversion.
- Die Releaseversion wird zentral aus `package.json` in App, Worker, Service Worker, `version.json` und `MID_BASELINE.json` synchronisiert.

## Release-, Abhängigkeits- und Wartungsvertrag ab v0.8.26.0

- Paketversion, Rootversion des `package-lock.json`, `MID_BASELINE.json`, Frontend, Worker, Service Worker und `version.json` werden ausschließlich über `npm run sync-version` gemeinsam fortgeschrieben.
- Der Produktionsbuild führt TypeScript-Prüfungen mit `--noEmit` aus. `*.tsbuildinfo`, generierte `vite.config.js`/`vite.config.d.ts`, `node_modules` und `dist` gehören nicht zur verbindlichen Quell- oder Releasebasis.
- Die unterstützte Laufzeit ist in `package.json` festgelegt. Releases verwenden einen reproduzierbaren npm-Lockfile-Vertrag und dürfen keine internen oder lokalen Registry-URLs enthalten.
- GitHub Actions müssen auf vollständige Commit-SHAs festgeschrieben sein. Berechtigungen werden pro Job nach dem Minimalprinzip vergeben; Sicherheits- und Abhängigkeitsprüfungen dürfen den Funktions- und Regressionstest nicht ersetzen.
- Dependabot darf Aktualisierungsvorschläge erzeugen, aber keine Hauptversionsmigration automatisch zusammenführen. Funktionskritische Bibliotheken – insbesondere Diagramm-, Karten- und React-Hauptversionen – werden nur in einem eigenständig geprüften MID-Release migriert.
- Laufzeitcaches benötigen eine fachlich angemessene Ablaufzeit und eine feste Obergrenze. Beim Begrenzen dürfen bestehende Fallbacks, Offlinewerte oder Funktionen nicht stillschweigend entfallen.
- DOM-Beobachter sind auf den kleinsten fachlich erforderlichen Container und Ereignissatz zu beschränken. Dokumentweite Attributbeobachtung ist nicht zulässig, wenn dieselbe Funktion über Komponentenereignisse, Interaktion oder `ResizeObserver` erhalten werden kann.

## Verbindlicher UI- und Architekturvertrag ab v0.9.50.0

- `MID_UI_ARCHITECTURE_CONTRACT.md` ist für neue Sektionen, Menüs, Info-Schaltflächen, Tooltips, Drawer, Formatierungen und fachliche UI-Verbraucher verbindlich.
- `MID_PARAMETER_COLOR_CONTRACT.md` ist für alle meteorologischen Visualisierungen verbindlich. Parameteridentitäten dürfen nicht durch lokale Diagrammpaletten oder unbeschriftete Wert-/Klimafarbskalen ersetzt werden.
- Neue nicht-modale, verankerte Ebenen verwenden `src/AppPortalPopover.tsx`; appweite `(i)`-Hinweise verwenden `src/AppInfoPopover.tsx`/`AppInfoHint`.
- Neue Dateien dürfen keine zweite generische `createPortal`-/Außenklick-/Escape-Engine kopieren. Historisch spezialisierte Ensemble-Diagrammtooltips sind nur als regressionsgeschützte Ausnahme zulässig.
- Neue Sektionen dürfen appweite Wetter-, Niederschlags-, Wetterzwilling-, Stations-, Zeit- oder Einheitenlogik nicht lokal neu zusammensetzen, wenn dafür bereits ein kanonischer MID-Pfad existiert.
- `MID_FORECAST_CONSISTENCY_CONTRACT.md` ist für alle Forecast-Verbraucher verbindlich: sichtbare Prognosemodule verwenden die kanonischen finalen Stunden (`displayHours`) und – soweit 15-Minuten-Daten benötigt werden – die finalisierte Reihe (`displayMinutes15`). Hyperlokal-, Radar-/Nowcast- und Konvektivkorrekturen dürfen nicht ansichtsspezifisch erneut berechnet werden.
- `MID_STATE_INTEGRITY_CONTRACT.md` ist für Favoriten und Hauptsektionen verbindlich: Orts- und Event-Favoriten bleiben strikt getrennt und verlustfrei; derselbe Ort darf parallel in beiden Domänen existieren. Ein Favoriten-Tap darf genau eine Mutation auslösen, und räumliche Näherung darf niemals eine Löschung/Toggle-Entscheidung begründen. Kein Limit, Import, Sync oder Normalisierungspfad darf Favoriten stillschweigend verdrängen. Hauptsektionen verwenden einen einheitlichen gerätelokalen `mid:module:<id>:open`-Vertrag; alte Dashboard-Hashes oder Geräte-Sync dürfen beim App-Start keine Sektion selbständig öffnen.
- `MID_NOTIFICATION_RELIABILITY_CONTRACT.md` ist für Push-Benachrichtigungen verbindlich: „Aktiv“ setzt Browser-Abonnement, Worker-Registrierung und aktuellen Scheduler-Heartbeat voraus; ein echter Ende-zu-Ende-Test muss verfügbar sein. Niederschlagsbeginn verwendet die zentrale Niederschlags-Reconciliation, und Push-Regeln/Favoriten dürfen nicht still gekappt werden.
- Codebereinigungen dürfen geschützte Funktionen nicht entfernen. Strukturelle Vereinheitlichung ist nur zulässig, wenn die bestehenden Fach- und UI-Regressionen erhalten bleiben oder auf denselben, nun zentralen Vertrag aktualisiert werden.


## Ergänzung v0.9.53.32 – Hauptsektions-Recovery-Isolation

Der Hauptsektionsvertrag ist auf `mid:module-open-contract:v5` angehoben. Hauptmodul-Offenzustände (`mid:module:<id>:open`) sind ausschließlich gerätelokaler View-State. Sie dürfen weder durch Geräte-Sync noch durch `persistence.ts`-Recovery-Snapshots oder den `storageSafety`-IndexedDB-Spiegel wiederhergestellt werden. Alte Spiegelwerte werden beim Start verworfen. Die v5-Heilungsmigration setzt alle Hauptsektionen einmalig geschlossen, damit insbesondere ein historisch kontaminierter `long-range`-Offenzustand beseitigt wird. Danach gilt wieder ausschließlich die unmittelbar und synchron gespeicherte lokale Nutzerentscheidung. Required Regression: `scripts/test-module-open-recovery-isolation-095332.mjs`.

## Ergänzung v0.9.53.33 – astronomischer Symbolvertrag

`MID_SOLAR_SYMBOL_CONTRACT.md` ist app-weit für alle zeitpunktbezogenen Wetterpiktogramme verbindlich. Primäre Tag-/Nachtentscheidung ist die astronomische Sonnenaufgangs-/Sonnenuntergangsgrenze am tatsächlichen Prognoseort (`astronomicalIsDayAt()` / `solarDaylightWindowAt()`); Provider-`is_day` ist ausschließlich ein Fallback. Die kanonischen Stunden- und 15-Minuten-Reihen tragen den exakten Sonnenstatus, Kurzfrist-/90-Minuten-Interpolation darf keinen Stundenstatus über die Sonnenuntergangsgrenze fortschreiben, und native Widgets folgen derselben Grenzlogik. Required Regression: `scripts/test-solar-symbol-contract-095333.mjs`.

## v0.9.53.34 · Event-Lifecycle / Splashscreen
Verbindliche Referenz: `MID_EVENT_LIFECYCLE_STARTUP_CONTRACT.md`. Event-Ablauf wird ortszeitzonengerecht bestimmt; abgelaufene Events werden appweit gekennzeichnet und nicht mehr automatisch refreshed. Der Splashscreen folgt dem eingestellten Theme, zeigt das vollständige MID-Logo prominent und nutzt für eine kurze Startvorladung ausschließlich den bestehenden kanonischen Forecastpfad.

## v0.9.53.35 · Produktionsbuild-Fix
Der fehlgeschlagene v0.9.53.34-Release-Kandidat wird ausschließlich technisch korrigiert: `src/eventWeatherRefresh.ts` importiert `EventCenterRecord` nicht mehr unbenutzt. Die Event-Lifecycle-/Splashscreen-Funktionen von v0.9.53.34 bleiben vollständig erhalten. Required Regression: `scripts/test-event-refresh-buildfix-095335.mjs`.

## v0.9.53.36 · Modellquellen-/Ensemble-Fallback-Vertrag

`MID_MODEL_SOURCE_CONTRACT.md` ist app-weit verbindlich. Ensembleabrufe sind success-driven: fehlgeschlagene Modelle oder nicht konfigurierte optionale Regionaladapter verbrauchen keinen Erfolgsplatz. ECMWF IFS/AIFS verwenden einen nativen Europa→Global-Fallback innerhalb derselben Variantengruppe, ohne Doppelgewichtung. Aktive numerische Modelle bleiben in der Modellstandanzeige sichtbar, selbst wenn Laufmetadaten fehlen; Status `Aktiv`, `Fallback`, `Nicht verfügbar`, `Adapter fehlt` und `Reserve` werden unterschieden. Die offizielle Mean/Spread-Reserve ist um AIGEFS, UKMO, MeteoSwiss und BOM ergänzt. Einrichtung externer Regionaladapter folgt `MID_REGIONAL_ENSEMBLE_ADAPTER_SETUP.md`. Required Regression: `scripts/test-model-source-capability-contract-095336.mjs`.

## v0.9.53.37 · Kosten-Governance und Temperatur-Messkonsens

`MID_COST_GOVERNANCE_CONTRACT.md` ist für alle weiteren MID-Schritte verbindlich. Solange MID keine Einnahmen generiert, darf keine kostenpflichtige Infrastruktur, API, Subscription, Entwickler-Mitgliedschaft oder sonstige Ausgabe ohne vorherige transparente Kostenangabe und ausdrückliche Nutzerfreigabe aktiviert oder vorausgesetzt werden. Kostenfreie/Open-Data-Pfade haben Vorrang; optionale nicht eingerichtete Quellen müssen ohne Funktionsverlust zurückfallen. Insbesondere wird für den vorbereiteten KNMI-/ECCC-GRIB-Punktadapter kein kostenpflichtiger VPS beschafft, solange keine ausdrückliche Freigabe vorliegt.

Für die aktuelle 2-m-Temperatur ergänzt `MID_HYPERLOCAL_ANALYSIS_CONTRACT.md` die modellgestützte Restfeldanalyse um einen streng begrenzten direkten Messkonsens. Dieser greift nur bei mehreren frischen, nahen, voneinander getrennten Temperaturmesspunkten und verhindert, dass ein fehlerhafter räumlicher Modellgradient am Zielpunkt trotz deutlich abweichender lokaler Beobachtungen als „Temp. nahe Modell“ bestätigt wird. Die UI weist die tatsächlichen Temperatur-Messpunkte und ihren gewichteten Radius getrennt von der feldübergreifenden Stationsmenge aus. Required Regression: `scripts/test-hyperlocal-direct-temperature-consensus-095337.mjs` und `scripts/test-cost-governance-contract-095337.mjs`.

## v0.9.67.0 · gemeinsamer Browser-/iOS-Vertrag

`MID_CROSS_PLATFORM_CONTRACT.md` ist für die parallele Browser-/PWA- und
iOS-Weiterentwicklung verbindlich. Beide Produkte verwenden denselben React-/
Vite-Fachkern und denselben Worker; ein separater iOS-Fachfork ist unzulässig.
Native Fähigkeiten werden ausschließlich über Plattformadapter ergänzt.
`MID_IOS_ROADMAP.md` legt die autonome Etappenfolge und Apple-Freigabegates
fest; `MID_IOS_STATUS.json` benennt den jeweils nächsten sicheren Meilenstein.
Browserbuild, vollständige MID-Regressionen und iOS-WebView-/Capacitor-Prüfung
bleiben getrennte Pflichtstufen. Kostenpflichtige Apple-, Signierungs-,
TestFlight- oder macOS-CI-Schritte bleiben dem
`MID_COST_GOVERNANCE_CONTRACT.md` unterstellt.

## v0.9.69.2 · DWD ICON-D2-RUC/RUC-EPS-Vertrag

`MID_DWD_RUC_PIPELINE_CONTRACT.md` ist für den gemeinsamen Kurzfrist-Fachkern verbindlich. Best Match bleibt die kohärente Prognosebasis; ICON-D2-RUC darf ausschließlich 0–14 h innerhalb seines geprüften DWD-Gebiets kalibrieren und teilt sich mit der ICON-Familie das Unabhängigkeitsbudget. RUC-EPS wird nur für passende Kurzfrist-/Eventhorizonte vor ICON-D2-EPS versucht und bleibt mit diesem in derselben DWD-Ensemble-Variantengruppe. Numerische Modellwerte dürfen die Blitzbindung der Gewitterbezeichnung nicht aufheben. Rohes GRIB/BUFR wird niemals im Cloudflare Worker dekodiert. Die R2-/Actions-Pipeline ist auf lauf-immutable Objekte inklusive Lookup, voraggregierte EPS-Kurzfristwerte, atomaren `latest.json`-Wechsel, idempotente Wiederholung und Fallback-sichere Retention gehärtet. R2 bleibt private-by-default (`r2.dev` aus), ein Custom Domain ist optional und separat freizugeben. Der `ruc-health`-Pfad prüft den produktiven Storagezustand ohne Infrastrukturgeheimnisse offenzulegen. Die Pipeline bleibt gemäß `MID_COST_GOVERNANCE_CONTRACT.md` bis zur ausdrücklichen Kostenfreigabe deaktiviert. Required Regressions: `scripts/test-ruc-dwd-pipeline-09690.mjs`, `scripts/test-ruc-fusion-runtime-09691.mjs` und `scripts/test-ruc-storage-health-09692.mjs`.


## v0.9.69.3 · automatischer Worker-Deploy-Vertrag

`MID_WORKER_AUTO_DEPLOY_CONTRACT.md` ist für künftige Cloudflare-Worker-Änderungen verbindlich. Nach vollständiger Releaseprüfung wird eine fachliche Worker-Änderung gegen `mid-stable` ermittelt; reine Versionsmetadaten lösen keinen Deploy aus. Bei fachlicher Änderung wird die aktuelle Remote-Konfiguration fail-closed gespiegelt, eine neue Worker-Version zunächst mit 0 % Traffic gestaged, per Cloudflare-Versionsoverride geprüft und erst danach auf 100 % promoviert. Fehler nach dem Staging schalten automatisch auf die zuvor aktive Version zurück; Pages und `mid-stable` dürfen ohne grünes Worker-Gate nicht weitergeführt werden. Wrangler-Auto-Provisioning ist deaktiviert, Dashboard-Variablen/Secrets bleiben erhalten, unbekannte Bindings blockieren die Automatisierung. Browser/PWA und iOS bleiben auf demselben Worker-Fachkern. Required Regression: `scripts/test-worker-auto-deploy-09693.mjs`.


## v0.9.69.4 · Worker-Placement-Spiegel-Hotfix

Der automatische Worker-Deploy übernimmt Placement aus der Cloudflare-Remote-Konfiguration nur bei einer gültigen Placement-Angabe. Ein leeres `placement`-Objekt wird weggelassen. Smart Placement sowie genau ein `region`-/`host`-/`hostname`-Hinweis werden erhalten; widersprüchliche oder unbekannte Angaben blockieren fail-closed. Required Regression: `scripts/test-worker-auto-deploy-09693.mjs`.

## v0.9.69.5 · Worker-Entry-Point-Spiegel-Hotfix

Die dynamische Wrangler-Konfiguration darf unabhängig von ihrem temporären Speicherort den Worker-Einstiegspunkt nur auf den ausgecheckten Release-Arbeitsbaum beziehen. `config.main` wird deshalb als absoluter Pfad auf `worker/metar-proxy.js` erzeugt. Relative Pfade, die Wrangler bei einer unter `/tmp` liegenden Config gegen `/tmp` auflösen könnte, sind für den Auto-Deploy unzulässig. Required Regression: `scripts/test-worker-auto-deploy-09693.mjs`.


## v0.9.72.0 · Apple Push-/Background-Refresh-Quellvertrag

`MID_APPLE_PUSH_BACKGROUND_CONTRACT.md` ist für die weitere native Apple-Integration verbindlich. APNs-Callbacks und `BGAppRefreshTask` werden im bestehenden Capacitor-Haupttarget ausschließlich quellenmäßig vorbereitet; sichtbare Wetter-, Warn-, Event- und Forecastlogik bleibt im gemeinsamen React/Vite-/Worker-Fachkern. Vor dem ausdrücklichen Apple-/Kosten-Gate werden weder Notification-Berechtigung noch `registerForRemoteNotifications()`, Token-Upload, `aps-environment`, `UIBackgroundModes`, APNs-Provider-Secrets, Signierung noch Geräteinstallation aktiviert. Der vorbereitete Background-Identifier lautet `app.midwx.weather.background-refresh`. Required Regression: `scripts/test-apple-push-background-source-preparation-09720.mjs`.


## v0.9.73.0 · Apple Privacy-/Berechtigungsmanifest-Vertrag

`MID_APPLE_PRIVACY_PERMISSION_CONTRACT.md` ist für App und Widget verbindlich. Beide ausführbaren Apple-Bundles besitzen ein eigenes `PrivacyInfo.xcprivacy`; Tracking bleibt `false`. Das Haupt-App-Manifest deklariert die tatsächlich verwendeten off-device Kategorien Precise Location, den optionalen zufälligen Geräte-Sync-Identifier, verschlüsselten portablen Nutzerinhalt sowie Cloudflare-RUM Produktinteraktion/Performance. Für `@capacitor/filesystem` ist `NSPrivacyAccessedAPICategoryFileTimestamp` mit Reason `C617.1` deklariert. Die Widget-Extension bleibt auf Precise Location und frei eingegebenen Standortinhalt für `mid.native.widget.v1` begrenzt. Der Meilenstein aktiviert weder ATT, Push, Background Modes, Hintergrund-Ortung, Entitlements noch Signierung. Required Regression: `scripts/test-apple-privacy-permission-manifest-09730.mjs`.

## v0.9.77.18 · KNMI-HARMONIE-EPS-Produktivcache

`MID_KNMI_HARMONIE_EPS_CACHE_CONTRACT.md` ist für den produktiven KNMI-HARMONIE-AROME-Cy43-P4a-Cache verbindlich. Der gemeinsame Worker verwendet das bereits vorhandene KV-Binding `MID_PUSH_SUBSCRIPTIONS` ausschließlich unter dem getrennten Präfix `cache:knmi-eps:tar-index:v1:`; ein neues Cloudflare-Namespace oder ein neuer Workflow ist unzulässig. Persistiert wird nur die stabile TAR-Struktur, niemals API-Schlüssel, temporäre Download-URLs, Roh-GRIB/TAR-Inhalte oder zeitabhängige Rolling-Membernummern. TAR-Indizes leben 72 h persistent und 10 min im Isolate-Memory-Cache. Sparse-Dateibereiche werden in höchstens 16 HTTP-Multi-Ranges je Request gepackt, ohne vollständige Archive oder Zwischenräume mitzulesen. Der Push-Scheduler bleibt strikt auf `sub:` beschränkt und der Cache verwendet kein `KV.list()`. Die produktive KNMI-Daten-/Rolling-Member-Anbindung bleibt der nächste Hauptabschnitt und muss diesen Cache wiederverwenden. Required Regression: `scripts/test-knmi-eps-productive-cache-097718.mjs`.

## v0.9.77.22 · KNMI-HARMONIE-EPS-Punktdecoder

`MID_KNMI_HARMONIE_EPS_DECODER_CONTRACT.md` und `tools/knmi_eps_decoder/` sind für Abschnitt 3/4 der direkten KNMI-P4a-Integration verbindlich. Der externe Decoder konsumiert ausschließlich das vom Worker erzeugte `mid.knmi.harmonie-eps.rolling-manifest.v1`, fordert nur dessen HTTP-206-Bytebereiche an und baut weder Listing noch TAR-Index oder Vollarchivpfad nach. P4a wird als GRIB1 dekodiert; Temperatur, Regen, 10-m-Wind und Böen werden als Memberfelder ausgegeben. Akkumulierter Rolling-Regen wird je 5er-Batch am ersten gemeinsamen Gültigkeitszeitpunkt baselined und anschließend differenziert. P4a Europe ist im Modellkatalog mit 5,5 km und stündlicher Aktualisierung geführt. Hosting/Aktivierung bleibt Abschnitt 4/4 und ist ohne kostenfreien vorhandenen Runtimepfad bzw. ausdrückliche Kostenfreigabe unzulässig. Required Regression: `scripts/test-knmi-eps-point-decoder-097722.mjs`.
## v0.9.77.23 · 24-h-Skybar und KNMI-EPS-Aktivierungs-Gate

Das 24-h-Wetterprofil verwendet für die Gesamtzeile denselben zentralen `detailSkyBarSegments`-Vertrag wie die Tagesansicht; H/M/L bleiben separate graue Intensitätsbänder. Wertepillen am aktiven Zeitcursor sind leicht transparent. `MID_KNMI_HARMONIE_EPS_ACTIVATION_AUDIT_0.9.77.23.md` dokumentiert zugleich Abschnitt 4/4: Der vorbereitete ecCodes-Punktdecoder wird nicht kostenpflichtig aktiviert. Cloudflare Python Workers sind für den nativen ecCodes-Referenzdecoder derzeit kein kompatibler Runtimepfad; Cloudflare Containers setzen einen kostenpflichtigen Workers-Paid-Plan voraus. Ohne kostenfreien kompatiblen Host, validierten Wasm-/JS-Decoder oder ausdrückliche Kostenfreigabe bleibt die reale E2E-Aktivierung gesperrt.
## v0.9.77.24 · KNMI-EPS Wasm32-Punktprototyp

`tools/knmi_eps_wasm_prototype/` ist der verbindliche, nicht-produktive Forschungsstand für Abschnitt 4/4. Der Build pinnt ECMWF ecCodes 2.48.1, nutzt wasm32 und `ENABLE_MEMFS=ON`, verarbeitet bereits getrennte GRIB1-Nachrichten ausschließlich im Speicher und ruft die native ecCodes-Nearest-Point-API auf. Ein Vollgittertransfer nach JavaScript, NODEFS, Queue-/Binding-Aktivierung oder eine neue npm-Produktionsdependency sind verboten. Die Python/ecCodes-Implementierung bleibt Referenz, bis reale P4a-Numerik sowie Bundle/RAM/CPU gemessen sind. Required Regression: `scripts/test-knmi-eps-wasm32-prototype-097724.mjs`.
## v0.9.77.25 · Witterungstrend, Season-Poor-Man’s-Ensemble und Tmin/Tmax-Kästchen

Temperatur ist im Witterungstrend Tag 15–46 der fail-safe Default; `mid:subseasonal-trend:metric` speichert die letzte gültige Auswahl. Der Season-Bereich verwendet alle tatsächlich numerisch geladenen unabhängigen Modellfamilien mit genau einer Stimme je Familie als Poor-Man’s-Ensemble und zeigt dieselben verfügbaren Einzelmodelle gemeinsam in einem Diagramm. Reine Katalog-/Status-/Zusatzmodellkästen ohne Zahlenwerte werden nicht dargestellt. Tmin/Tmax erscheinen in 7-/14-Tage-Übersichten wieder als kompakte blaue/rote Kästchen; bereits etwa ±0,5 bis ±1 K zum jeweiligen Klimamittel verändern Zahl-, Hintergrund- und Rahmenintensität sichtbar. Aktuelle/stündliche Temperaturen bleiben neutral. Required Regression: `scripts/test-trend-seasonal-temperature-ui-097725.mjs`.


## 0.9.77.27
- Saison-/Langfristtrend verwendet kanonische `modelKey`-/`independenceKey`-Identitäten. Datenanbieter sind keine zusätzlichen Modellstimmen.
- C3S führt 10 aktuelle operationelle Systeme; ECCC System 4/5 bleiben getrennte Systeme. NOAA NMME wird dynamisch aus dem jüngsten ENSMEAN-Lauf übernommen.
- Poor-Man’s-Ensemble gewichtet jedes tatsächlich numerisch verfügbare unabhängige Modellsystem exakt einmal; C3S/NMME/Open-Meteo-Dubletten werden zusammengeführt.
- NOAA-NMME-Punktdaten werden primär per NetCDF-Header-Range und HTTP Multi-Range gelesen; Volldownload ist nur Fallback. Keine neue kostenpflichtige Ressource.
- WMO/APCC/CanSIPS/DWD-EPISODES werden nicht als scheinbar zusätzliche Monatsstimmen eingemischt, wenn Zeitachse, Authentifizierung oder Modellabhängigkeit das fachlich verbieten. Vollständiger Audit: `MID_SEASONAL_LONG_RANGE_SOURCE_AUDIT_0.9.77.27.md`.

## v0.9.77.28 · Tmin/Tmax-Klimamittel-Sichtbarkeit und Datenbedarf

Tmin/Tmax in 7-/14-Tage-Übersichten verwenden das jeweilige klimatologische Tagesminimum/-maximum 1991–2020 unabhängig von optionalen Summary-Anzeigen. Solange die Tagesprognose aktiv ist, muss die Klimatologie angefordert werden. Jeder Tagesbadge zeigt zusätzlich zum Temperaturwert seine individuelle Abweichung in K; fehlende Klimadaten werden als `Δ –` gekennzeichnet und dürfen nicht als echte neutrale Klimaabweichung erscheinen. Die Intensität der blauen Tmin- bzw. roten Tmax-Kästchen wird ausschließlich aus dieser individuellen Abweichung abgeleitet und reagiert bereits um ±0,5 bis ±1 K sichtbar. Ein vorhandener Klimacache darf bei vorübergehendem Archive-Endpunktfehler stale weiterverwendet werden. Required Regression: `scripts/test-climate-delta-badges-097728.mjs`.

## v0.9.77.29 · Witterungsresilienz, Nicht-EPS-Langfrist und 7-Tage-Kurvenübersicht

`MID_LONG_RANGE_SOURCE_EXPANSION_0.9.77.29.md` ist für zusätzliche Witterungs-/Saisonquellen verbindlich. Ein Modellbeitrag muss nicht aus einzelnen EPS-Membern bestehen; numerische Ensemble-Mittel oder belastbare deterministische Modellmittel sind zulässig, sofern Zeit-/Anomalieachse kompatibel ist und `independenceKey` eine unabhängige Modelllinie kennzeichnet. Jede Modelllinie erhält weiterhin genau eine Stimme. DWD GCFS2.2 ist eine eigenständige saisonale DWD-Linie; DWD Subseasonal EPISODES basiert dagegen auf ECMWF IFS ENS/Extended-Range und darf nur als regionaler Downscaling-/Qualitätsanker, nicht als zusätzliche EC46-Stimme genutzt werden. Der Witterungstrend darf die Anzeige vorhandener EC46/GEFS-Werte nicht mehr von einem vollständigen 1991–2020-Klimatologieabruf abhängig machen; Quell- und Klimabudgets sowie 36-h-Stale-Fallback sind verbindlich. Die 7-Tage-Hauptansicht besitzt direkt oberhalb der Tageskarten eine responsive Kurvenübersicht aus denselben kanonischen Tages-/Stundendaten, Wetterpiktogrammen und Parameterfarben. Required Regression: `scripts/test-witterung-seven-day-curve-097729.mjs`.

## Ergänzung v0.9.78.0 – verbindlicher appweiter Wetterpiktogramm-Standard 2.0

`MID_WEATHER_PICTOGRAM_STANDARD.md` ist ab v0.9.78.0 für alle meteorologischen Wetterzustands-Piktogramme verbindlich. `src/WeatherPictogram.tsx` ist der einzige kanonische Wetterzustandsrenderer im gemeinsamen React/Vite-Fachkern. Forecast-, Tages-, Stunden-, Event-, Reise-, Routen-, Wasser-, Berg-, Ensemble- und Widgetansichten dürfen keine parallelen Emoji-, Rasterasset- oder lokalen Wettericonpfade neu einführen. Die Symbolfamilie muss Tag/Nacht sowie Hell/Dunkel bei identischer skalierbarer SVG-Geometrie unterstützen. Niederschlagsart und Niederschlagsstärke werden getrennt kodiert; insbesondere Sprühregen, gefrierender Sprühregen/Regen, Regen/Schauer, Schnee, Schneegriesel, Schneeschauer, stratiformer und konvektiver Misch-Niederschlag, Eiskristalle, Eiskörner, Graupel und Hagel müssen unterscheidbar bleiben. Dekodierte SYNOP-/BUFR-/METAR-Present-Weather-Angaben dürfen über den zentralen `phenomenon`-Pfad eingebunden werden. Intensität darf nicht allein über Farbe vermittelt werden. Der alte Forecast-Emoji-Hilfspfad ist nicht mehr zulässig. Required Regression: `scripts/test-weather-pictogram-standard-09780.mjs`.


## v0.9.78.1 · Weather-Icon-System-Lock und 7-Tage-Stundenkurve

`MID_WEATHER_PICTOGRAM_STANDARD.md` wird verschärft: Weather Icon System 2.0 ist die appweite visuelle Referenz; Wetterglyphen sind standalone und dürfen keine eingebaute alte Sky-Plate tragen. Repräsentative Tages-/Nachtpiktogramme müssen ihre Phase aus dem kanonischen `precipitationParts(...).displayCode` ableiten, damit Niederschlagscharakter und Symbol nicht auseinanderlaufen. `Regenschauer`, Sprühregen, Schneegriesel, Schnee-/Mischphasen, Hagel und Gewitter bleiben damit auch in kompakten 7-Tage-Karten unterscheidbar.

Der 7-Tage-Temperatur-/Niederschlagsblock folgt dem freigegebenen Konzept: die Temperaturkurve basiert auf den stündlichen kanonischen Forecastwerten, Niederschlagsbalken sind stündlich und auf derselben Zeitachse ausgerichtet, 00/12-Uhr- und Tagesmarken strukturieren alle sieben Tage, horizontale Temperaturhilfslinien bleiben sichtbar. Temperatur wird wertbasiert mit der zentralen ECMWF-inspirierten Skala eingefärbt. In der 7-Tage-Ansicht werden keine Klimamittelabweichungen/±K mehr gezeigt; die ältere 7-Tage-Regel aus v0.9.77.25/v0.9.77.28 ist insoweit ausdrücklich ersetzt. Die 14-Tage-Klimaabweichungslogik bleibt bestehen. Required Regressions: `scripts/test-weather-pictogram-ui-lock-09781.mjs`, `scripts/test-seven-day-ecmwf-hourly-09781.mjs`.

## v0.9.78.9 · Weather Icon System 2.0 und Desktop-Lesbarkeit

Der sichtbare Wetterzustand darf nicht mehr durch die diagnostische H/M/L-Wolkenform in eine andere Hauptsymbolfamilie umgeformt werden. `WeatherPictogram` bleibt der einzige Forecast-Wetterrenderer; `weatherPictogramVisualForm()` ist der verbindliche sichtbare Form-Lock. Höhenwolken-/Wolkenformdiagnostik bleibt fachlich verfügbar, ist aber kein alternativer Piktogrammrenderer.

Für die 14-Tage-Ansicht gilt ab 1025 CSS-Pixel ein eigener Desktopvertrag mit mindestens 224 px breiten Karten und horizontalem Kartenband. Das 7×2-Mikrolayout ist ausschließlich Mobil-/Tablet-Querformat bis 1024 px vorbehalten.

## v0.9.78.10 · Niederschlags-Intervall- und Nowcastvertrag

`MID_PRECIPITATION_INTERVAL_CONTRACT.md` ist ab v0.9.78.10 für alle Niederschlagsmengen und -wahrscheinlichkeiten verbindlich. Open-Meteo-Stundenmengen sowie DWD/MOSMIX-RR1c werden als rückblickende Akkumulationen behandelt: der Zeitstempel bezeichnet das Intervallende, nicht dessen Mittelpunkt. Radar-, 15-Minuten-, Stunden- und Tagesaggregation müssen dieselben Intervallgrenzen verwenden. Ein „ab jetzt“-Profil darf bereits vollständig vergangene Stundenakkumulationen nicht erneut als Zukunft anzeigen; angeschnittene erste Intervalle werden nur mit ihrem Zukunftsanteil bilanziert und im direkten Nowcastfenster bevorzugt aus finalisierten 15-Minuten-/Radarwerten aufgebaut. Eine belastbar trockene Radarstrecke darf auch NWP-Stundenmengen über 1 mm dämpfen; Echo nur im Umfeld darf die PoP stützen, aber keine ungestützte Standortmenge unverändert durchreichen. Instantane Felder wie Temperatur, Wind und Druck bleiben punktbezogen. Required Regression: `scripts/test-precipitation-trailing-interval-nowcast-097810.mjs`.

## v0.9.78.46 · sichtbare Niederschlagszeit = Slotbeginn

Der Rechenvertrag aus v0.9.78.10 bleibt vollständig erhalten: providerseitige stündliche Niederschlagsmengen/-wahrscheinlichkeiten sind rückblickende, am Intervallende gestempelte Rohwerte. Für die **sichtbare Zukunftsprognose** gilt ab v0.9.78.46 jedoch zusätzlich der in `MID_PRECIPITATION_INTERVAL_CONTRACT.md` präzisierte Präsentationsvertrag: ein sichtbarer Stundenzeitpunkt `S` bezeichnet den beginnenden Slot `[S,S+1 h]`; die zugehörigen Niederschlagsfelder stammen daher aus dem unmittelbar folgenden Rohwert `S+1 h`. Menge, PoP, Niederschlagsphase und niederschlagsbestimmter Wettercode müssen dasselbe sichtbare Intervall meinen. Instantane Felder wie Temperatur, Wind, Druck und Bewölkung verbleiben am Zeitpunkt `S`. Die 15-Minuten-/1-Stunden-Grenze darf weder Lücken noch Doppelzählung erzeugen; fehlende Anschlusswerte werden nicht als falsche Zukunft umetikettiert. Der interne Radar-/Nowcast-, Assimilations-, Verifikations- und Event-Overlap-Rechenkern bleibt endgestempelt. Required Regressions: `scripts/test-precipitation-trailing-interval-nowcast-097810.mjs`, `scripts/test-precipitation-forward-slot-presentation-097846.mjs`.
## v0.9.79.0 · Optionales Bottom-Tab-Bedienkonzept

`MID_NAVIGATION_BOTTOM_BAR_CONTRACT.md` ist verbindlich. Die bisherige Navigation bleibt Default/Fallback. Der optionale Schlüssel `mid:navigationMode:v1` persistiert die Wahl `classic | bottom-tabs` und wird als portable Nutzereinstellung synchronisiert. Mobile Bottom-Tabs führen ausschließlich in bestehende Sektionen; Radarprodukte/-farben, Parameterfarben, Einheiten und Datenpfade bleiben unberührt. Required Regression: `scripts/test-optional-bottom-navigation-09790.mjs`.
## v0.9.79.1 · Optionales Bedienkonzept, Schritt 2

`MID_NAVIGATION_BOTTOM_BAR_CONTRACT.md` wird erweitert. Nur im optionalen `bottom-tabs`-Modus wird der mobile Kopfbereich kompakter und vor dem Prognose-Arbeitsraum eine gemeinsame Leiste **90 min · 24 h · 7 T · 14 T · 46 T · Saison** eingeblendet. Alle Ziele fokussieren vorhandene MID-Module/Unterbereiche; es entstehen keine zusätzlichen Datenpfade. Klassisch bleibt unverändert. Radarprodukte/-farben und Parameterfarben bleiben vollständig isoliert. Required Regression: `scripts/test-modern-navigation-step2-09791.mjs`.
## v0.9.79.2 · Optionales Bedienkonzept, Schritt 3

Im `bottom-tabs`-Modus verwendet das Kompositbild einen map-first Fokusmodus. Die bestehenden Radar-/Satelliten-/Synoptikdaten bleiben unverändert; lediglich Bedienhierarchie und Platzverteilung werden angepasst. Schnelle Overlays und Presets liegen unter **Ebenen** direkt auf der Karte, vollständige Darstellungs-/Deckkraftoptionen bleiben erreichbar. Pan/Pinch, die bestehenden MapLibre-`+ / −`-Controls, Standortzentrierung, Timeline, Play/Pause, Einzelschritt, `Jetzt` und Wiedergabegeschwindigkeit bleiben erhalten. `classic` bleibt unverändert. Radarfarbtabellen bleiben ausschließlich `dwd-standard`. Required Regression: `scripts/test-modern-map-focus-09792.mjs`.
## v0.9.79.3 · Optionales Bedienkonzept, Schritt 4

Im `bottom-tabs`-Modus ergänzt eine kompakte Heute-Übersicht die vorhandenen kanonischen MID-Daten um die Bedienebenen „Heute relevant“, Stundenkurzleiste und 7-Tage-Kurzblick. Die zugrunde liegende Current-Ansicht und sämtliche Fachpfade bleiben erhalten; der klassische Modus bleibt unverändert. Required Regression: `scripts/test-modern-today-overview-09793.mjs`.

## v0.9.79.4 · Optionales Bedienkonzept, Schritt 5

`MID_NAVIGATION_BOTTOM_BAR_CONTRACT.md` bleibt verbindlich. Im `bottom-tabs`-Modus ist die äußere Horizontleiste die primäre Prognosenavigation; `mid:modernForecastHorizon:v1` persistiert den zuletzt gewählten Horizont. Der Prognose-Tab kehrt bevorzugt zu diesem verfügbaren Ziel zurück. Im Cockpit-Arbeitsraum werden interne Doppel-Tabs nicht zusätzlich gerendert; `classic` bleibt unverändert. Keine Änderung an meteorologischen Datenpfaden oder Radarfarbverträgen. Required Regression: `scripts/test-modern-forecast-workspace-09794.mjs`.
## v0.9.79.5 · Optionales Bedienkonzept, Schritt 6

Im `bottom-tabs`-Modus führt **Planen** in einen Hub für Event, Reise, Berg/Winter und Wasser; **Mehr** bündelt direkte Einstellungszugriffe und deduplizierte Fachmodule. Alle Ziele verwenden vorhandene Module und Datenpfade. `classic` bleibt unverändert. Required Regression: `scripts/test-modern-plan-more-hierarchy-09795.mjs`.

## v0.9.79.6 · Parallelstand-Merge und Bedienkonzept, Schritt 7

Die nachgereichten Änderungen aus **v0.9.78.84/.85** sind verbindlich in den v0.9.79-Zweig integriert: Synoptik ohne ungültiges `smoothFactor`, Composite-v3-Persistenz einschließlich Linienfarben, Sat/Rad-Wiedergabevertrag und seriöse Event-Hitzeempfehlungen bleiben erhalten. Im optionalen `bottom-tabs`-Modus gilt zusätzlich **Übersicht → Fokus → Details**: Heute rendert die vollständige Current-Ansicht erst nach explizitem Details-Aufruf; Karte öffnet das vorhandene Kompositbild ohne zusätzliche äußere Aufklappstufe direkt im Fokus. `classic` bleibt vollständig unverändert. Radarprodukte/-farben, Parameterfarben, Einheiten und kanonische Forecastpfade bleiben isoliert. Required Regression: `scripts/test-modern-focus-detail-hierarchy-09796.mjs`.

## v0.9.79.7 · CI-Buildfix Bottom-Bar-Typvertrag

Die Prognosekandidaten der optionalen Bottom-Leiste werden vor der Deduplizierung explizit als `DashboardModuleId[]` typisiert. Dies verhindert die TypeScript-Aufweitung auf `string[]`, die Release-Run #919 mit TS2322 blockierte. Es handelt sich um einen reinen Build-/Typfix ohne Änderung an Bedienlogik, Wetterdaten, Radarfarben oder Worker-Fachlogik.

## v0.9.84.5 · Eigenständige Widget-Kurvenübersicht

Die Widgetoption **Kurvenübersicht** ist ab v0.9.84.5 ein eigenständiger Darstellungsmodus und verwendet ausschließlich den kanonischen `SevenDayCurveOverview`-Renderer. Die klassische kompakte Tagesansicht wird in diesem Modus nicht parallel angezeigt. Der Zeitraum bleibt auf **3 oder 7 Tage** begrenzt und wird zusammen mit Theme- und Sichtbarkeitsoptionen unter `mid:0.7.1:widget-settings` persistiert.

Die Kurvenübersicht muss den freigegebenen Aufbau beibehalten: Tages-/Datumszeile, zentrale Wetterpiktogramme, ECMWF-basierte Tmin-/Tmax-Pillen, eine geglättete Temperaturkurve, gerundete Skybar-Segmente mit getrennten Niederschlags-Overlays, zusammenhängende Nachtbereiche und stündliche Niederschlagssäulen auf derselben lokalen Zeitachse. Niederschlag und Sonnenschein bleiben über die bestehende Widget-Optionsgruppe schaltbar. Required Regression: `scripts/test-widget-curve-overview-09845.mjs`.

## v0.9.84.6 · Widget-Zeitraum 3–7 Tage

Die eigenständige Widget-Kurvenübersicht unterstützt als Zeitraum **3, 4, 5, 6 oder 7 Tage**. Die Auswahl wird gemeinsam mit Theme-, Sichtbarkeits- und Ansichtsoptionen unter `mid:0.7.1:widget-settings` persistiert. Ungültige Altwerte fallen sicher auf 7 Tage zurück. Kartenansicht und Kurvenübersicht nutzen dieselbe Auswahl; die Kurvenbreite wird für die gewählte Tageszahl angepasst. Der kanonische `SevenDayCurveOverview`-Renderer, die lokalen Tages-/Stundendaten sowie alle bestehenden Export-, Hazard- und Sicherheitsverträge bleiben erhalten. Required Regression: `scripts/test-widget-curve-overview-09845.mjs`.

## v0.9.84.7 · Verlustfreier Niederschlag und kompaktes Widget

Widget-Tageskopf und `SevenDayCurveOverview` verwenden dieselbe einmalig auf sichtbare Vorwärtsslots normalisierte Stundenreihe. Eine zweite Niederschlagsverschiebung ist unzulässig. Die Säulen übernehmen die kanonische Niederschlagsmenge mit konservativem Komponentenfallback; Skybar und Säulen reagieren gemeinsam auf die klar bezeichnete Niederschlagsoption. Alte Widgetstände werden einmalig auf sichtbaren Niederschlag migriert, spätere bewusste Änderungen bleiben unter `mid:0.7.1:widget-settings` persistent. Die Legende darf ausgeblendeten Niederschlag nicht als aktiv ausweisen. Kurven-SVG und Widgetmenü müssen ohne künstliche Mindesthöhe, verrutschende Selects oder unnötige Leerflächen responsiv bleiben. Required Regression: `scripts/test-widget-curve-overview-09845.mjs`.

## v0.9.84.8 · Lesbare Warnschwellen und Wind in der Widget-Kurve

- Die gelbe Windwarnstufe verwendet im hellen Widget dunkle Schrift und einen hellgelben, klar umrandeten Hintergrund mit ausreichendem Kontrast.
- Die Kurvenübersicht zeigt bei aktivierter Windoption je Tag eine kompakte, warnstufengefärbte Kombination aus Richtung, Mittelwind und Böe.
- Optionsfelder bleiben zweispaltig ausgerichtet; Checkbox und einzeilige Kurzbezeichnung dürfen nicht umbrechen oder gegeneinander verrutschen.

## v0.9.84.9 · Ensemble-Widget, Kurvenhazards und optionaler Klima-Favoritenname

Die neue Widgetansicht **14-Tage-Ensemble** rendert die drei vorhandenen vollständigen Diagramme für Temperatur, Niederschlag und Wind/Böen gemeinsam und ohne parallele vereinfachte Diagrammimplementierung. Ensemble-Daten werden erst bei Auswahl dieser Ansicht angefordert. Die Kurvenübersicht zeigt bei aktivierter Hazardoption datumsgleiche Warnsignale; Windrichtung, Mittelwind und Böen bleiben auch im hellen Export klar lesbar. Das Klima-Modul darf optional den aktiven Favoritennamen statt des technischen Ortsnamens verwenden und persistiert diese Wahl pro Koordinate. Required Regression: `scripts/test-widget-ensemble-climate-alias-09849.mjs`.

## v0.9.79.8 · CI-Regressionsmodernisierung nach Run #920

Der Produktionsbuild und die TypeScript-Prüfung von v0.9.79.7 waren bereits erfolgreich. Run #920 scheiterte ausschließlich an fünf statischen Regressionen, deren Quelltextmuster noch die vor dem optionalen Bottom-Bar-/Planen-Hub-Umbau geltende Dashboard-Struktur voraussetzten. Diese Regressionen müssen ab v0.9.79.8 den funktional gleichwertigen aktuellen Vertrag prüfen: zentrale `displayHours`/`displayDays` bleiben verbindlich, Event- und Reiseplaner bleiben separat schaltbar und gemeinsam unter Planen erreichbar, Kurzfrist-/QR-/Modulverträge bleiben erhalten, und spätere Versionslinien müssen den v0.9.78.66-Favoritenvertrag semantisch statt über ein auf `0.9.78.x` begrenztes Regex erfüllen. Die Korrektur darf keine App- oder Worker-Fachlogik verändern.


## v0.9.84.11 · Skybar Wolkenpriorität und Schauer-Overlay

`MID_24H_PROFILE_STORY_AXIS_CONTRACT.md` ist für alle sichtbaren Skybar-Verwendungen verbindlich. Bei bekannter Gesamtbewölkung bestimmt diese das gelbe/graue Grundband: ab 50 % grau, darunter tagsüber gelb mit komplementärem Aufklarungsanteil. Die WMO-Sonnenscheindauer bleibt ein eigenständiger Parameter und darf die bekannte Gesamtbewölkung in der Skybar nicht überstimmen; sie dient nur bei fehlender Gesamtbewölkung als Fallback. Niederschlag bleibt eine separate, nach dem Grundband gerenderte und auf derselben Mittellinie zentrierte Lage. Dadurch bleiben sonnige Schauer darstellbar: ist das Grundband breiter, bleibt es sichtbar; ist der Niederschlagsstreifen gleich dick oder dicker, verdeckt er es vollständig. DWD-Regenintensitäten leicht `<=0,5 mm/h`, mäßig `>0,5–4 mm/h` und stark `>4 mm/h` sind verbindlich; MID teilt „stark“ ausschließlich für die vierte grafische Dickenstufe bei `15 mm/h` weiter. Required Regression: `scripts/test-skybar-shower-overlay-cloud-priority-098411.mjs`.

## v0.9.84.12 · Skybar-Releasefix: Sonnenscheindauer bleibt eigenständig

Die visuelle Skybar-Klassifikation und die physikalische Sonnenscheindauer sind getrennte Verträge. `baseSkyVisual()` verwendet bei bekannter Gesamtbewölkung weiterhin ausschließlich den komplementären Himmelszustand für das gelbe/graue Grundband. `sunVisualShare()` darf dagegen einen vorhandenen direkten Sonnenscheindaueranteil nicht durch Wolkenkomplementierung ersetzen; Wolkenkomplementierung ist dort nur Fallback bei fehlendem Sonnenwert. Damit bleibt der Wissenschaftsaudit kompatibel, ohne den v0.9.84.11-Skybarvertrag oder sonnige Niederschlags-Overlays abzuschwächen.

## v0.9.84.13 · Feste aktuelle Widget-Live-URLs

Feste Widget-URLs verwenden eine zentral gepflegte Ortsliste und erzeugen je Ort automatisch **Kompakt** und **Kurvenübersicht** für **5** und **7 Tage**. Beim Aufruf werden aktuelle kanonische MID-Prognosedaten geladen; angezeigt wird ausschließlich die Widgetfläche. URL-Vorgaben dürfen nicht durch lokale Widgeteinstellungen überschrieben werden. Wind, Niederschlag, Sonnenschein und Hazards sind vollständig aktiv. Required Regression: `scripts/test-widget-url-exports-098413.mjs`.
# MID v0.9.84.14

- Das Ensemble-Widget besitzt eine gespeicherte Einzelauswahl für Temperatur, Niederschlag oder Wind/Böen.
- Vorschau und PNG enthalten nur das gewählte Diagramm mit Ortsname und ohne modellspezifische Begleitinformationen.
- Feste Widget-URL-Orte werden ausschließlich über `WIDGET_URL_LOCATIONS` in `src/widgetUrlExports.ts` gepflegt.

## v0.9.84.89 · Kanonische iOS-inspirierte Floating Bottom Bar

`MID_NAVIGATION_BOTTOM_BAR_CONTRACT.md` ist in seiner ab v0.9.84.89 überschreibenden Fassung verbindlich. Die bisherige optionale Auswahl `classic | bottom-tabs`, der Einstellungs-Unterpunkt **Bedienkonzept** und **Bottom-Leiste · Beta** sind aufgehoben. Auf kompakten Web-/PWA-Viewports lautet die Hauptnavigation **Aktuell · Kurzfrist · 7 Tage · 14 Tage · Mehr**; Beschriftungen bleiben einzeilig. Die Leiste schwebt safe-area-konform über dem Inhalt, minimiert bei deutlichem Abwärtsscrollen und kehrt bei Aufwärtsscrollen/Seitenanfang/Fokus zurück. Weitere Fachmodule einschließlich Karten und Planer bleiben über **Mehr** erreichbar. Desktop-Sektionsleiste und sämtliche meteorologischen Daten-/Radar-/Warn-/Farbverträge bleiben unverändert. Required Regression: `scripts/test-ios-floating-bottom-bar-098489.mjs`.



## v0.9.85.139 · Radar-Grafikmarkierungen und Ensemble-Spannen

Radar-Balken und Auswahlanker sind keine Buttons; der gesamte Scrubber bildet das bedienbare Touch-/Tastaturziel. Native DWD-RV-Werte via Bright Sky werden als 0,01 mm/5 min dekodiert und mit expliziten Intervallgrenzen versehen. Der Forecast-Referenzlauf und maximal 20 Minuten Beobachtungsalter sind verbindlich; fehlende und negative Pixel bleiben ausgeschlossen. Direkter DWD-Abruf bleibt Reserve. 7-/14-Tage-Ansichten verwenden vorhandene gewichtete Ensemble-Quantile und kennzeichnen fehlende Spannen. P10–P90 ist kein kalibrierter Eintrittsbereich. Pflichtprüfung: scripts/test-radar-forecast-readability-0985139.mjs einschließlich echter CI-Browserprüfung.
## MID v0.9.85.195 · MID-C20 Zeitachse und Karten-Synoptik

Verifizierte Basis: main = mid-stable = 22ddd5888f010dbe72eed4b37230463149d52ba5 (.194). Die gemeinsame Warnungs-Timeline nutzt die gesamte Breite und gruppiert Ereignisse nach lokalem Starttag mit Wochentag, Datum und Ereigniszahl. Desktop erhält eine seitliche Tagesachse, Mobil eine kompakte Datumszeile. Quellenkennzeichen stehen innerhalb des Textbereichs, statt Kartenbreite zu verbrauchen. Karten erhalten dezente, nicht doppelte Verwaltungsgrenzen, fachliche Parametergruppen und ein lauf-/termin-/druckflächengebundenes ICON-Synoptik-Komposit. ECCC/GDPS ergänzt Gesamtbewölkung über einen explizit freigegebenen GeoMet-Layer; ICON-EU-2m und bestätigte 12-h-Karten erweitern den Katalog. Warnungsdaten, Farben, Zeitfenster, Sortierung und Releasegates bleiben unverändert. Kartenprüfung: docs/implementation/MID_C20_MAP_SYNOPTIC_0.9.85.195.md. Zeitachse: docs/implementation/MID_C20_WARNING_DAY_TIMELINE_0.9.85.195.md.

## v0.9.85.262 · Widget-Tageszeilen und vollständige Skybar
Die Widget-Kurvenübersicht verwendet weiterhin SevenDayCurveOverview. Niederschlag zeigt bei aktivierter Option die kompakte Tagesmenge und Wahrscheinlichkeit zwischen Tmin und Wind sowie die bisherigen Säulen; Sonnenschein steuert eine eigene Sonnenstundenzeile oberhalb des Diagramms. Die additive gespeicherte Option showSkybar (Default true für bestehende Einstellungen) steuert ausschließlich den vollständigen Wetterstreifen, unabhängig von den Zahlen-/Säulenoptionen. Nachtflächen bleiben Diagrammeigenschaft. URL-Parameter skybar=0|1 wird unabhängig gelesen; PNG/Vorschau/URL verwenden denselben Renderer. Die neue Anzeige markiert ein Stundenmaximum ausdrücklich mit max und verwendet amtliche DWD-Ereignissemantik nur bei passender Provenienz. Missing bleibt Missing. Required regression: scripts/test-widget-daily-rows-0985262.mjs.
