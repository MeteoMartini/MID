# MID .536 – isolierte Recovery-Evidenz (Draft)

Basis Stable .535 `55094a084d5ce5dffe24287c1f24ce088203f606`, Installer 46377930988 vollständig success inklusive Katalog. Quelle #1056 `d7a29709b1c1c14d8f69853e49865c0c3e3124e4`, SHA 46380374515, Draft 46380313223, Buildparität 46380313023 success auf dem Original. Drei exakte Blobs: `ac9a28bec7e2de59d0d4041086cb536c6e3e66c8`, `03a9d9bd9068c76a1b666319d869a4534faedc1d`, `740f6495f4e467ae62a8d93112be4d870aacdc74`. Nur Retry-Evidenztest und Collector-Testimport zusätzlich in der bestehenden Release-Train-Regression, keine Produktionsfence-/Predecessor-/App-Gate-Testübernahme.

Read-only: exakter Run/Attempt/Job/SHA, zwei vollständige Inventare und Ref-Readback, begrenzter injizierbarer CLI-Logtransport ohne Shell. Keine automatische Logabfrage, Rohlogs im Ergebnis, attestierte Logvollständigkeit, CAS, Retry-, Schreib- oder Release-Autorität. Produktionsworkflows, Wetterdaten, Warnungen und UI bleiben unverändert. Original #1056 unverändert erhalten; #526/#983 offen. ICON #1054 bleibt gehalten bis fachliche Originaldatenabnahme.

Vor Ready: neue exakte kombinierte SHA-/Draft-/Review-QA. Regulärer Source-Bot/Installer/Worker/Pages/Stable/Katalog ohne Abkürzung. Rückfallreferenz .535 `55094a084d5ce5dffe24287c1f24ce088203f606`; keine manuelle Stable-Promotion.
