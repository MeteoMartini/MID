# Installer receipt local durability (QA)

Base: main=mid-stable v0.9.85.565, cd8e25bf07d61787c540f63bde44e4b267429593.

The validated receipt is created exclusively with mode 0600. Before the dispatcher may perform its first run readback, the file handle writes the complete JSON, fsyncs and closes; then the runner-temp directory is fsynced and closed. Any open/write/sync/close failure rejects the receipt sink. No dispatch retry, claim refund or success assertion follows. Existing tests verify private/create-only output, recording before readback, sink failure, unknown POST, delayed/failed readback and GET-only recovery. All 39 existing Node tests pass locally on Node24.22.3; native Node22 GitHub QA remains required.

This strengthens local filesystem durability on the qualified Ubuntu runner. It does not preserve the runner disk after runner loss, prove artifact upload, extend 30-day artifact retention, prove the original HTTP response from supplied JSON, or authorize release/reuse. Runner loss before upload remains a distinct recovery case. Native automatic dispatch, actual receipt artifact upload/readback and qualified successor activation remain to be observed on the next legitimate product train. Full Source/Installer/Worker/Pages/Stable/signature/consumer gates remain mandatory. No standalone diagnostic release or protected-epoch substitution.
