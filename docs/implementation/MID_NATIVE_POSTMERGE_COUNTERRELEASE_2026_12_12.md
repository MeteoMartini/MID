# Native postmerge counterrelease qualification

Preparation only. No release, Ready, claim or retry authority.

Actual main is 92304ec4639aeeb4c1ac5c98d786df2d330cc9de (merged #1165), while promoted Stable remains .603 b8d6fc27364fdc86dbec6d560ab727e1ff4394f0. Recovery48993712550/1 passed native approval and original Source/A/B evidence, merged the exact tree, then acquired immutable dispatch claim f9409d3d72966ebe02e7d4c5ef3909e1ab9a75fc. The root adapter reuses a claim transport already at its12-request cap; its extra readRef deterministically fails at request13 before the second dispatch fence or Installer POST. No original claim may be reset, deleted or reacquired, and no original POST may be replayed.

The coherent corrective .604 candidate must independently qualify the actual new Main/Stable situation, preserve the original signed claims and failure evidence, and pass exact-head Source/full A/B/reviews plus the existing protected owner-approved counterrelease. This document does not supply that qualification. The transport fix must use an independently bounded fresh read verifier rather than widen the existing acquisition budget. All native identity, Source, signature, independent consumers, Worker/Pages/data, Stable/catalogue and successor gates remain mandatory. Version mirrors are changed only by the existing authorized installer.
