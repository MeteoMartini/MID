# Design Evolution 1.16 — aktueller Integrationsintake

Ausgangsbasis ist tatsächliche Stable .642 a9335df0571db46671ca899e008b285722ca87bd,
Tree0fbdc72e526bbece01019ec036f2ccfa118a5f4a. Vorbereitungsziel .643.

Die 94 ursprünglichen Designpfade werden als Delta aus dem gesicherten
.640-Kompositionscommit723bc513fd55702d6f9e8b4e7f8b227574fc828d übernommen.
Kein älterer Gesamtbaum ersetzt die aktuelle Stable. Der aktuelle Mapper,
die .641-Fusionskorrekturen und die .642-Auditworkflowspiegel bleiben erhalten.

Das aktuelle weather-Aggregate muss exakt die vier kanonischen Fragmente
verketten. Die gemeinsame Mengen-/Lückendarstellung behält echte Nullwerte,
fehlende Werte, Intervalle, Herkunft und unabhängige Wahrscheinlichkeit.
Echte Live-APR-Zulassung bleibt in1147 offen; synthetische Browserfixtures
belegen keine qualifizierte Providerantwort.

Historischer Intake1150/774f37f1205525aad1ec58832a1e0a6936555ae5 und
Komposition723bc513 bleiben unverändert als Provenienz. Der neue kanonische
Draft auf actual642 ist der einzige Designintegrationskandidat. Alte grüne
QA auf .638/.640 wird nicht auf diesen Tree übertragen.

Frische lokale Types/Build/Budgets/Unit-/CSS-/Originaldatenprüfungen sowie
exakte Hosted-Draft-QA sind erforderlich. Danach erfolgen unabhängige Reviews
und die bestehenden geschützten Source-/Bot-/Signer-/Consumer-/Installer-/
Worker-/Pages-/Stable-/Kataloggates. Draft-PASS ist keine Produktionsfreigabe.

Physische Geräte, VoiceOver, Dynamic Type und WidgetKit bleiben getrennte,
nicht aus Chromiumfixtures abgeleitete Abnahmen. Keine pauschale WCAG-
Zertifizierung oder empirische Forecast-Skill-Verbesserung wird behauptet.

## Reale Reflow-Befunde vor Ready

Die Bildkontrolle des grünen ursprünglichen APR-Fixtures zeigte bei320px
und200%Text überlappende Ansichtslabels. Zusätzliche echte Text-Ranges
reproduzierten den Fehler (Übersicht114px Text in82px Button) sowie ein
überlaufendes Tagesmengenlabel. Die starre mobile Phasenzeile hatte
außerdem kollidierende Felder. Diese bestehenden Owner sind korrigiert,
keine zweite CSS-Schicht: schriftabhängige Schalterspuren, umbruchfähige
Labels und natürliche Flexfelder anstelle starrer mobiler Gridpositionen.

Ein gemeinsamer Browserprüfer misst echte Text-/Zellgrenzen, mindestens44px
Schalterhöhe und native Enter-/aria-pressed-Zustände. Er ist in den
bereits registrierten Horizont-Browsertest eingebunden; alle bisherigen
24Kontexte und Normalgrößen-/Kompaktheitschecks bleiben erhalten.
Die schmalen Kontexte prüfen zusätzlich echte200%Schrift einschließlich
!important-Fontregeln. Das APR-Fixture verwendet dieselbe Prüfung.
Die erfolgreiche ursprüngliche Draft-QA50617927021 am2ea7225a… bleibt
historisch. Ein neuer Head benötigt neue vollständige native Prüfungen.

Der zusätzliche844px-/200%-Fall deckte intrinsische Gridspuren auf,
die trotz kleinerem Elternfeld breiter blieben. Die Mengen-/Windspur
verwendet minmax(0,1fr); die absichtlich horizontal scrollbaren Tageskarten
wachsen mit der tatsächlichen Schriftgröße. Native Mengenbereiche müssen
dadurch weder gekürzt noch durch kleinere Schrift passend gemacht werden.
