# RUC-EPS-Quantile: exakte Produktionsfunktion statt np.nanquantile

Status: Entwurf, nicht veröffentlicht. Erfüllt den P3-Produktivtransfer aus #541 für die EPS-Statistik.

## Änderung
- `tools/ruc/eps_quantiles.py` sortiert die Member einmal und wertet die Quantile danach vektoriell aus. Indexregel und Rechenreihenfolge folgen NumPy 2.x `method='linear'`.
- `eps_summary` (Q25/Q50/Q75) und `rapid_extreme_eps_period_summary` (Q75) nutzen diese Funktion.
- Der bisherige Schattenkandidat und sein Vergleichsgerüst entfallen. Die dauerhaften Tests vergleichen die ausgelieferte Funktion direkt mit `np.nanquantile`.

Einheiten, Schwellen, Akkumulation, Memberzahl, NoData-Regel, Schema und Dateiformat sind unverändert. Fehlende Member bleiben fehlend, Null bleibt ein Wert, Extreme bleiben erhalten.

## Nachweis mit DWD-Originaldaten
Lauf 2026-12-23T21:00 UTC, 560 GRIB-Dateien (301.450.867 Byte), 28 Zeitpunkte, 20 Member, 542.040 Punkte, 9.502.080 fehlende Werte. Beide Fassungen lasen dieselben Dateien.

| Ergebnis | Stable .662 | neu |
| --- | ---: | ---: |
| EPS-Produkte schreiben | 406,5 s | 14,8 s |
| Extremzeiträume | 86,3 s | 2,4 s |
| eps-members.bin, SHA-256 | a3a643d9c99bfc4661706155195de0f74b7cebf55da3b7396db5ca1beeb2ca3d | identisch |
| eps-summary.bin, SHA-256 | a4deb0353229db20556288d782629ae9743ed4da78598e3c376d8c88923bf7ec | identisch |
| Extremzeiträume, SHA-256 aller Felder | 83b3ac91d600463fc0154a4ae870438204fa710a89714b39df017c8f3f81f28a | identisch |

Zeiten: je ein Lauf, zwei Kerne, NumPy 2.5.3, keine GitHub-Runner-Messung. In den Produktionsläufen vom 22./23.12. brauchte `eps_summary` allein 315 bis 776 s.

## Aktivierung
Die Datenversorgung nutzt den gepinnten Wissenschaftsstand in `MID-Data/contracts/science-authority.json`. Die Beschleunigung wirkt erst, wenn dieser Pin nach der Stable-Promotion auf den neuen Stand gesetzt und persönlich zugelassen ist. Rückweg: Pin zurücksetzen.
