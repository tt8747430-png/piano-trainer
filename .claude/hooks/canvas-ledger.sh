#!/usr/bin/env bash
f="$CLAUDE_PROJECT_DIR/design/canvas/CHANGES.md"
[ -f "$f" ] || exit 0
echo "Keep this canvas change ledger verbatim in the summary (pending lines in full): every change since the last compaction, its commit, boards and published version. Before any further publish, read the Pending section and send those boards too."
echo
sed -n '/^## Pending/,$p' "$f" | head -60
