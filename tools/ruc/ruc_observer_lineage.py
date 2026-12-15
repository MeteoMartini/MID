#!/usr/bin/env python3
"""Read-only proof of an unchanged observer/archive profile across app releases.

The whole tools/ruc tree and both byte-identical workflow pairs are pinned.
No publisher, SLO, scientific, deployment or release authority is granted.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess

SHA = re.compile(r"^[0-9a-f]{40}$")
SCHEMA = "mid.ruc.observer-lineage.v1"
WORKFLOWS = ("mid-ruc-availability-observer.yml", "mid-ruc-observer-evidence-archive.yml")
PATHS = {
    "tools/ruc": ("040000", "tree"),
    **{f"{prefix}/{name}": ("100644", "blob")
       for prefix in (".github/workflows", "ci/github/workflows")
       for name in WORKFLOWS},
}


def valid_sha(value):
    return isinstance(value, str) and bool(SHA.fullmatch(value)) and value != "0" * 40


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args], timeout=15)


def profile(repo, commit):
    if not valid_sha(commit) or git(repo, "cat-file", "-t", commit).strip() != b"commit":
        raise ValueError("invalid observer source commit")
    raw = git(repo, "ls-tree", "-z", commit, "--", *PATHS)
    if not raw or not raw.endswith(b"\0"):
        raise ValueError("incomplete observer tree")
    rows = {}
    for entry in raw[:-1].split(b"\0"):
        head, name = entry.decode("ascii").split("\t")
        mode, kind, oid = head.split(" ")
        if name in rows or PATHS.get(name) != (mode, kind) or not valid_sha(oid):
            raise ValueError("invalid observer tree entry")
        rows[name] = oid
    if set(rows) != set(PATHS):
        raise ValueError("incomplete observer profile")
    check_profile(rows)
    return rows


def check_profile(rows):
    if not isinstance(rows, dict) or set(rows) != set(PATHS) or not all(valid_sha(v) for v in rows.values()):
        raise ValueError("invalid observer profile")
    for name in WORKFLOWS:
        if rows[f".github/workflows/{name}"] != rows[f"ci/github/workflows/{name}"]:
            raise ValueError("observer workflow mirrors differ")


def validate_proof(proof, checkout, main, stable):
    keys = {"schema", "checkoutSha", "mainSha", "stableSha", "workflowSha",
            "workflowRef", "stableProfile", "workflowProfile"}
    if not isinstance(proof, dict) or set(proof) != keys or proof["schema"] != SCHEMA:
        raise ValueError("invalid observer lineage proof")
    if not all(valid_sha(s) for s in (checkout, main, stable)) or checkout != stable:
        raise ValueError("observer checkout is not exact Stable")
    if (proof["checkoutSha"], proof["mainSha"], proof["stableSha"], proof["workflowSha"]) != (checkout, main, stable, main):
        raise ValueError("observer workflow SHA mismatch")
    allowed = {f"MeteoMartini/MID/.github/workflows/{name}@refs/heads/main" for name in WORKFLOWS}
    if not isinstance(proof["workflowRef"], str) or proof["workflowRef"] not in allowed:
        raise ValueError("unexpected observer workflow ref")
    check_profile(proof["stableProfile"])
    check_profile(proof["workflowProfile"])
    if proof["stableProfile"] != proof["workflowProfile"]:
        raise ValueError("observer profile changed during app release")
    return proof


def prove(repo, *, checkout, main, stable, workflow_sha, workflow_ref):
    if checkout != stable or workflow_sha != main or not all(valid_sha(s) for s in (checkout, main, stable)):
        raise ValueError("observer source identities differ")
    if git(repo, "rev-parse", "HEAD").decode("ascii").strip() != checkout:
        raise ValueError("observer worktree checkout mismatch")
    if git(repo, "status", "--porcelain", "--untracked-files=no"):
        raise ValueError("observer checkout is dirty")
    evidence = {"schema": SCHEMA, "checkoutSha": checkout, "mainSha": main,
                "stableSha": stable, "workflowSha": workflow_sha, "workflowRef": workflow_ref,
                "stableProfile": profile(repo, stable), "workflowProfile": profile(repo, workflow_sha)}
    return validate_proof(evidence, checkout, main, stable)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for key in ("checkout", "main", "stable", "workflow-sha", "workflow-ref"):
        p.add_argument("--" + key, required=True)
    p.add_argument("--repo", type=Path, default=Path("."))
    p.add_argument("--output", type=Path, required=True)
    a = p.parse_args()
    evidence = prove(a.repo, checkout=a.checkout, main=a.main, stable=a.stable,
                     workflow_sha=a.workflow_sha, workflow_ref=a.workflow_ref)
    with a.output.open("x", encoding="utf-8") as out:
        json.dump(evidence, out, sort_keys=True, allow_nan=False)
        out.write("\n")
