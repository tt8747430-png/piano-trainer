"""Proof for the research-and-port fold: every non-blank line of every source is kept, handed over, or dropped.

A line is kept when it appears (after the allowed path edits, a heading's level aside, and a "(built, <commit>)"
note aside) among the lines this fold added to `design/specs/`; handed over when it appears among the lines added to
`research-and-port-chords.md` (the Chords spec's items, and the one item for the coordinator); dropped when
`research-and-port-drops.md` lists its line with a reason class (a-d). Horizontal rules (`---`) count as blank.

Run from the repository root: python3 design/briefs/research-and-port-check.py
"""
import re
import subprocess

BASE = 'f7e9ef0b9'  # the session branch before the fold, where the sources still are
SOURCES = {
    'editor-voice-2.md': '.scratch/r61/plan/editor-voice-2.md',
    'research-editor.md': '.scratch/r61/plan/research-editor.md',
    'research-player-songs.md': '.scratch/r61/plan/research-player-songs.md',
    'research-theory.md': '.scratch/r61/plan/research-theory.md',
    'research-takeaways.md': '.scratch/r63/plan/research-takeaways.md',
    'port.md': '.scratch/r67/plan/port.md',
}
PATHS = [('(`research-editor.md`)', '(`.claude/skills/owner-way/references/feedback-log.md`, Score editor, loop round 61)')]
HANDOFF = 'design/briefs/research-and-port-chords.md'
DROPS = 'design/briefs/research-and-port-drops.md'


def git(*args):
    return subprocess.run(['git', *args], capture_output=True, text=True, check=True).stdout


def norm(line):
    line = line.strip()
    line = re.sub(r'^#+\s+', '', line)
    line = re.sub(r' \(built, [0-9a-f]{7,}\)$', '', line)
    return line


def added(paths):
    diff = git('diff', '--unified=0', BASE, '--', *paths)
    return {norm(l[1:]) for l in diff.split('\n') if l.startswith('+') and not l.startswith('+++')}


kept_set = added(['design/specs'])
handed_set = added([HANDOFF])

drops = {}
for line in open(DROPS):
    m = re.match(r'^- `([\w.-]+)`:(\d+)(?:-(\d+))? · \(([abcd])\) · ', line)
    if m:
        name, a, b, cls = m.group(1), int(m.group(2)), int(m.group(3) or m.group(2)), m.group(4)
        for n in range(a, b + 1):
            drops.setdefault((name, n), cls)

totals = {'kept': 0, 'handed': 0, 'a': 0, 'b': 0, 'c': 0, 'd': 0}
missing = []
for name, path in SOURCES.items():
    for n, raw in enumerate(git('show', f'{BASE}:{path}').split('\n'), 1):
        if not raw.strip() or raw.strip() == '---':
            continue
        line = raw
        for old, new in PATHS:
            line = line.replace(old, new)
        key = norm(line)
        if (name, n) in drops:
            totals[drops[(name, n)]] += 1
        elif key in kept_set:
            totals['kept'] += 1
        elif key in handed_set:
            totals['handed'] += 1
        else:
            missing.append(f'{name}:{n}: {raw[:100]}')

dropped = sum(totals[c] for c in 'abcd')
print(f"kept {totals['kept']}, handed over {totals['handed']}, dropped {dropped} "
      f"(a {totals['a']}, b {totals['b']}, c {totals['c']}, d {totals['d']}), unaccounted {len(missing)}")
for m in missing:
    print('  UNACCOUNTED', m)
