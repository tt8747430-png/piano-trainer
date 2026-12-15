import os, re, sys

USAGE = """python3 scripts/split-spec.py docs/design/specs/<area>.md
The spec becomes an index: its preamble, one line per ruling of its rulings section and one line per later heading;
the full rulings move unchanged to <area>/rulings.md and every later section to <area>/history.md."""

if len(sys.argv) != 2:
    sys.exit(USAGE)
path = sys.argv[1]
area = os.path.splitext(os.path.basename(path))[0]
folder = os.path.join(os.path.dirname(path), area)
lines = open(path).read().split('\n')
start = next((i for i, l in enumerate(lines) if l.startswith('## ') and 'rulings' in l.lower()), None)
if start is None:
    sys.exit(f'{path}: no "## … rulings …" section')
end = next((i for i in range(start + 1, len(lines)) if lines[i].startswith('## ')), len(lines))
preamble, rulings, history = lines[:start], lines[start:end], lines[end:]

def name_of(line):
    bold = re.match(r'- \*\*(.+?)\*\*', line)
    text = bold.group(1) if bold else line[2:]
    text = re.sub(r'\s+', ' ', text).strip().rstrip('.:')
    return text if len(text) <= 110 else text[:107].rstrip() + '…'

ruling_lines = [name_of(l) for l in rulings if l.startswith('- ')]
heading_lines = [('  ' * (len(m.group(1)) - 2)) + m.group(2).strip() for m in (re.match(r'(#{2,4}) (.*)', l) for l in history) if m]

os.makedirs(folder, exist_ok=True)
open(os.path.join(folder, 'rulings.md'), 'w').write(
    f'# {area}: the rulings in full\n\nMoved unchanged from [`../{area}.md`](../{area}.md), which lists them one line each.\n\n'
    + '\n'.join(rulings[1:]).strip() + '\n')
if history:
    open(os.path.join(folder, 'history.md'), 'w').write(
        f'# {area}: history, research and ports\n\nMoved unchanged from [`../{area}.md`](../{area}.md); searched by heading.\n\n'
        + '\n'.join(history).strip() + '\n')
index = '\n'.join(preamble).rstrip() + f"""

## How this spec is kept

This file is the index. Each ruling as it stands is one line here and in full in `{area}/rulings.md`; the history,
research and ports are in `{area}/history.md`. A change rewrites its line here and its ruling there.

## The rulings (in full: `{area}/rulings.md`)

""" + '\n'.join(f'- {r}' for r in ruling_lines) + '\n'
if heading_lines:
    index += f'\n## History (`{area}/history.md`)\n\n' + '\n'.join(f'- {h}' for h in heading_lines) + '\n'
open(path, 'w').write(index)

def body(text):
    return [l.strip() for l in text.split('\n') if l.strip()]
before = [l.strip() for l in lines if l.strip()]
after = set()
for f in [path, os.path.join(folder, 'rulings.md'), os.path.join(folder, 'history.md')]:
    if os.path.exists(f):
        after.update(body(open(f).read()))
lost = [l for l in before if l not in after]
print(f'{path}: {len(ruling_lines)} rulings, {len(heading_lines)} headings, {len(index.splitlines())} index lines, {len(lost)} lines lost')
for l in lost[:5]:
    print('  LOST', l[:100])
