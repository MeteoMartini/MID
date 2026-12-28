# Fusionsintegrität und verständliche Hinweise

Basis: Stable2026.12.28.4,57bc54abe0d80b55c4af5c1caf6a80b52061a14a/Tree d34da5b1c11bed19ce1648fa60fae03523939b1f. Bestehende XYZ-/MOSMIX-Korrekturen aus#1488 sind bereits über#1529/.3 veröffentlicht und werden nicht erneut integriert.

Fünf kontrollierte Originalgegenfälle begründen dieses Paket:

| Grenze | Vorher | Korrektur |
|---|---|---|
| Temperatur und Feuchte |10→2°C beiTd0°C lässtRH49,6817% unverändert statt86,5329% | Vorhandene gemeinsame DWD-Feuchtefunktionen; ein konsistenter Zustand statt unabhängiger T/RH/Td-Korrekturen. Taupunktresiduum vor der Sättigungsgrenze. |
| Cacheort |50.8201/7.1401 und50.8101/7.1599 teilen bei55m dieselbe0,05°-Zelle | Anfragekoordinaten mit5Dezimalstellen, vorhandene Zielhöhe und quellenauswahlwirksames Länderargument in persistentem und Worker-Speicherschlüssel; Namespacev11 liest grobeAltbestände nicht. Gleiche Frische-/Speichergrenzen. |
| Paketaktivität |active:false kann überweatherHours0→2mm übernehmen | Explizit inaktive/ungeklärte Pakete liefern unveränderte Stunden; der bestehende optionale Tageskorrekturpfad ohne Paket bleibt erhalten. |
| Tageszulassung |Fehlende/NaN-Konfidenz passiert den bisherigenNur-Untergrenzenvergleich | Endliche numerische Konfidenz48–100, sonst unveränderte Basis; keine Schwellenlockerung. |
| FinalerUTCI |NurWolken100→0% lässt bei30°C/55%RH/5kt/UVI8/Tag31,1009°C statt34,8638°C stehen | Jede tatsächlich geänderte Stunde durchläuft den vorhandenen gemeinsamen UTCI-Kern, auch frühe Rückgaben nach Bündelaustausch. |

Missing bleibt erhalten; ein RH-Anker füllt keinen ursprünglich fehlenden Taupunkt ungekennzeichnet auf. Gültige Nullwerte, unabhängige Böenspitzen, Beobachtungsqualifikation und begrenzte Abklinggewichte bleiben erhalten. Ein bisher widersprüchliches Taupunkt-Testfixture wurde mit der vorhandenen DWD-Funktion thermodynamisch konsistent gemacht; die Sättigungsassertion bleibt unverändert. Keine zweite Formel, Quelle, Korrekturschicht, Abhängigkeit, Testdatei, CI-Schicht oder neuer Gewichtskoeffizient.

Hinweisaudit:113 einschlägige Textliterale in30Quelldateien inventarisiert und mit ihren Consumerstellen geprüft. Angepasst werden pauschale Kalibrierungsbehauptungen für Wetterzwilling/Index, positivegegenüber tatsächlich nichtnegativer Kontrollzulassung, diagnostische Regenkalibrierung, irreführende Prozentnotation des heuristischen Modellvergleichs und überholte starreRUC14h-Angaben. Die Daten-/Unsicherheits-/Warntrennung und korrekte Ensemble-/Radar-/Berg-/Langfristhinweise bleiben erhalten. Modellfamilien sind technische Herkunftsgruppen, kein Beweis unabhängiger Fehler; die bestehende ausdrückliche Diagnoseerklärung bleibt maßgeblich.

Die12h-Abklingfunktion wird nicht neu parametrisiert. Ihre vorhandene regionale Evidenz samt Grenzen bleibt inMID_CORRECTION_DECAY_2026_12_24.md erhalten; daraus folgt keine neue globale Gütefreigabe. Open-Meteo-Zielhöhe und statistisches Provider-Downscaling bleiben getrennt; kein zusätzliches Höhen-Delta: https://open-meteo.com/en/docs . Der bestehende DWD-Referenzkern referenziert BandTech4.0/6.3; ein frischer Abruf desOriginal-PDF war in diesem Durchgang nicht verfügbar.

Die synthetischen Gegenproben und Softwaregates beweisen Integrität, keinen empirischen Prognosegütegewinn. Neue globale Gewichte bleiben gesperrt. Fachpaket nurDraft/Leitübergabe; kein Target/Queue/Ready/Release. NativeBrowser-, physische Geräte-, WidgetKit- undVoiceOver-Abnahmen getrennt ausweisen. Genaue Heads/Runs und offene Nachweise stehen am zugehörigen Draft/Owner#422.

Ein unabhängiger Schlussreview meldete3Important/0Critical/0Minor: fehlenderTd bei kombiniertenT/RH-Ankern, ungleich qualifizierte Referenz-/Ziel-Taupunkte und Länderargument imCache. Alle drei wurden mit tatsächlichen Original-REDs reproduziert und im einzigen Korrekturdurchgang behoben. FehlenderTd bleibt auch alsnull/undefined/NaN fehlend; Referenz und Ziel werden vor der Residuenbildung auf derselben vorhandenen Feuchtegrenze qualifiziert. Keine zweite externe Reviewrunde. Globale Messgüte, neue Formula-/Beobachtungsautorität, allgemeine abgeleiteteRH-Provenienz, malformedProducer-Flags/Rapid-Pakete, ungültigeAnfragedomänen und bestehendeNeuallokationen sind dadurch nicht pauschal neuqualifiziert. Browser-/Geräte-/Release-Nachweise bleiben getrennt.
