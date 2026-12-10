#!/bin/sh
set -e
cd "$(dirname "$0")"
python3 build.py | grep -v "^tips added\|ok$" || true
python3 checks/shadow.py
python3 index.py >/dev/null
python3 checks/regress.py
python3 checks/inventory.py >/dev/null
scratch="${TMPDIR:-/tmp}/canvas-dead"
mkdir -p "$scratch"
dead=$(python3 checks/dead_replaces.py "$scratch")
echo "$dead"
[ "$dead" = "every replace matches" ]
