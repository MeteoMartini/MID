# Abgewiesener Reservierungsname bei der ersten Datumsversion als Basis

- Main = Stable = `249721c13c113e63e9e0df0f763f9e76e4237536` (2026.12.26.1). Original #1455, Head `f446866509aa65cceb9ef036d47abe7f5f6836d5`, Source-Gate `51949225702`: SUCCESS.
- Release-Bot `51950062208/1`, Job `160619757241`: `MID_SOURCE_CLAIM_CREATE_OUTCOME_UNKNOWN`, einziger Fehlerschritt „Geprüften Agent-PR automatisch zusammenführen“. Alle späteren Schritte übersprungen.
- Ursache: `createRef` und `readRef` in `tools/ci/cd-atomic-claim.mjs` ließen als Versionspfad nur `v0.…` zu. `createRef` prüft das vor jedem Netzzugriff; der POST wurde nie gesendet. Die Reservierung `v2026.12.26.1/3a56322452a613ac69a6c5f73c7ea4bad618cbb5f23c05192677f22231f98ac3` existiert nicht (gelesen am 26.12.2026).
- Bei 2026.12.26.1 trat der Fehler nicht auf, weil die Reservierung die Version der Basis trägt, damals 0.9.85.703.
- Korrektur: `v(?:0|20dd)` in den vier Transport-Zulassungen (`cd-atomic-claim`, `mid-installer-dispatch`, `native-installer-observation`, `production-reference-native`). Der vollständige Transporttest läuft jetzt mit beiden Formaten; mit dem alten Code ist er für 2026.12.26.1 rot.
- Grenze: Das Profil gilt nur für diesen Vorfall. Es verlangt den offenen, ungemergten Original-PR, keine Reservierung, keinen Installerlauf, einen neuen Owner-Pin und eine neue persönliche Freigabe.
- Nach dem Source-Gate von #1456 startet der Release-Bot regulär und stoppt an derselben Stelle vor dem POST. Das ist erwartet und keine Wiederholung von Hand.
