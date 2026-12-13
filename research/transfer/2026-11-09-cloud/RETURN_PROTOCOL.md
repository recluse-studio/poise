# Return and local-apply protocol

Cloud work is a proposed change set. It never overwrites the local Wordless UI tree merely because the archive was based on it.

## Before cloud work

1. Verify the archive SHA-256 against `PACKET.sha256`.
2. Verify each payload file against `PAYLOAD.sha256`.
3. Use `BASE_STATE.json` and `MANIFEST.json` as the frozen base record.

## Cloud return

Return changed files only, preserving their relative paths, with `RETURN_MANIFEST.json`. Each returned file needs its original base hash and returned hash. Keep newly discovered source excerpts separate from canonical ledger edits.

## Before applying on the Mac

1. Materialize the return packet in a scoped temporary directory; do not unpack over the repository.
2. Re-run `bin/kafka-worker status` and stop if another owner holds relevant work.
3. Recompute the current local SHA-256 of every proposed target.
4. If the current local hash equals the recorded base hash, inspect the diff and apply the change through a patch.
5. If the current local hash differs, preserve the local file and perform a manual three-way merge from base, local and returned versions. Never use checkout, reset or blind replacement.
6. Re-read `WORKLOG.md` and keep the latest explicit direction.
7. Reject any returned secret, unrelated file, confidential Arup material, protected personal source, duplicate repository tree, publication action or schedule change.

## Local verification after merge

```text
for f in research/wordless-ui/research/*.json; do jq empty "$f"; done
python3 ~/.codex/skills/research-factory-source-grounding/scripts/source_coverage.py research/wordless-ui
python3 ~/.codex/skills/research-factory/scripts/validate_research_factory.py research/wordless-ui
```

Update `WORKLOG.md` only after the accepted local merge and record any rejected or conflicting return separately.
