"""Proves the Chords fold: every non-blank line of every source is kept verbatim in the spec (after the allowed
path fixes) or listed in design/briefs/chords-drops.md with its class (a–d).

Run from the repository root: python3 design/briefs/chords-check.py [base]
The sources are read from git at <base> (default: the commit before the fold, 4cafbf231's merge f7e9ef0b9).
"""
import re, subprocess, sys

BASE = sys.argv[1] if len(sys.argv) > 1 else 'f7e9ef0b9'
SOURCES = {'PC': 'design/specs/practice-chords.md', 'R42': '.scratch/r42/plan/chords.md',
           'RES': '.scratch/r42/plan/chords-research.md'}
OUT = ['design/specs/practice-chords.md']
PATHS = [('`chords.md`', '`design/specs/practice-chords.md`'),
         ('`chords-research.md`', '`design/specs/practice-chords.md`')]

out_lines = []
for f in OUT:
    out_lines += open(f, encoding='utf-8').read().split('\n')
out_text = '\n'.join(out_lines)

drops = {}
for l in open('design/briefs/chords-drops.md', encoding='utf-8'):
    m = re.match(r'- `(PC|R42|RES):(\d+)(?:-(\d+))?` · \(([abcd])\) ', l)
    if m:
        k, a, b, c = m.group(1), int(m.group(2)), int(m.group(3) or m.group(2)), m.group(4)
        for n in range(a, b + 1):
            if (k, n) in drops:
                sys.exit(f'{k}:{n} listed twice in the drop list')
            drops[(k, n)] = c

kept = dropped = 0
unaccounted = []
both = []
for k, path in SOURCES.items():
    src = subprocess.run(['git', 'show', f'{BASE}:{path}'], capture_output=True, text=True, check=True).stdout
    for n, s in enumerate(src.split('\n'), 1):
        if not s.strip():
            continue
        t = s
        for a, b in PATHS:
            t = t.replace(a, b)
        # the whole line, as it was, or one heading level down, or with a "Replaces …" note appended
        found = any(o == t or o == '#' + t or (o.startswith(t) and o[len(t):].startswith(' Replaces '))
                    for o in out_lines)
        if (k, n) in drops:
            dropped += 1
            if found and len(t.strip()) > 12:
                both.append(f'{k}:{n}')
        elif found:
            kept += 1
        else:
            unaccounted.append(f'{k}:{n}: {s[:90]}')

print(f'kept {kept}, dropped {dropped}, unaccounted {len(unaccounted)}')
for u in unaccounted:
    print('  UNACCOUNTED', u)
if both:
    print('  note: dropped lines whose text also stands in the spec (a repeated phrase):', ', '.join(both))
sys.exit(1 if unaccounted else 0)
