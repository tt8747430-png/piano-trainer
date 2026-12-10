#!/bin/sh
cd "$(dirname "$0")" && python3 build.py >/dev/null && python3 index.py >/dev/null && python3 checks/regress.py
