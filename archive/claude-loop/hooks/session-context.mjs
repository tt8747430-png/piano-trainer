import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  DATA,
  LEDGER,
  PLAN,
  READ_MAP,
  SPECS,
  TRAINER,
  nowFields,
  read,
  section,
} from '../loop/paths.mjs'

const event = process.argv[2] ?? 'SessionStart'
const CAP = 9500
const FULL = '.claude/cache/session-context.md'

if (event === 'PreCompact') {
  process.stdout.write(
    [
      'Keep in the summary, word for word: every owner message of this session, with its date.',
      'Keep: the item in hand and the step reached; files changed and not yet committed, in which repository;',
      'decisions made and why; agents still running and what each was asked; errors still open.',
      `Leave out: file contents, tool output and anything already in ${PLAN}, which is re-read after`,
      'compaction (Now and the open asks there outrank this summary).',
    ].join(' '),
  )
  process.exit(0)
}

const run = (command, args) => {
  try {
    const out = execFileSync(command, args, {
      cwd: TRAINER,
      encoding: 'utf8',
      timeout: 5000,
      stdio: 'pipe',
    })
    return { ok: true, out: out.trim() }
  } catch (error) {
    return { ok: false, out: `${error.stdout ?? ''}${error.stderr ?? ''}`.trim() || error.message }
  }
}
const lines = (text, max) => {
  const all = text.split('\n')
  return all.length > max ? [...all.slice(0, max), `… ${all.length - max} more`].join('\n') : text
}

const plan = read(PLAN)
const areaName = /^`?([a-z-]+)`?$/.exec(nowFields(plan).Area ?? '')?.[1]
const area = areaName ? read(`${SPECS}/${areaName}.md`) : ''
const openAsks = section(plan, "## The owner's asks, verbatim (open)")
  .split('\n')
  .filter((line) => line.startsWith('- [ ] '))
  .map((line) => line.slice(0, 200))
  .join('\n')

const next = /^- \[ \] ((?:\[[a-z-]+\])+)(.*)$/m.exec(section(plan, '## Queue (open)'))
const map = (() => {
  try {
    return JSON.parse(read(READ_MAP) || '{}').tags ?? {}
  } catch {
    return {}
  }
})()
const tags = next ? [...next[1].matchAll(/\[([a-z-]+)\]/g)].map((match) => match[1]) : []
const unmapped = tags.filter((tag) => !map[tag])
const item = next
  ? [
      `Next tagged queue item: ${next[2].trim().slice(0, 160)}`,
      'Read for it (by the heading in hand):',
      ...[...new Set(tags.flatMap((tag) => map[tag] ?? []))].map((path) => `- ${path}`),
      unmapped.length ? `Tags with no entry in ${READ_MAP}: ${unmapped.join(', ')}` : '',
    ].join('\n')
  : `No open item carries tags: tag the first item ([layout], [text], …; ${READ_MAP}).`

const reading = DATA
  ? read('piano-data/RULES.md').trim() ||
    [
      'Read in full, from the files, before other work: piano-data/CLAUDE.md; piano-data/.claude/skills/owner-way/SKILL.md',
      'and its references practices.md, ui-and-mockups.md, craft-details.md, testing.md, ux-principles.md; the skills',
      "ux-writing and seven-questions; the area spec's 'The rulings as they stand'; piano-data/research/README.md. The",
      'research folders and the feedback log (history) are searched with grep for the thing in hand, never read whole.',
    ].join(' ')
  : 'piano-data is not cloned inside or beside piano-trainer (nor at PIANO_DATA): its rules, specs, skills, research and canvas cannot be read here. Say so before work that needs them.'
const located = DATA
  ? `piano-data is at ${DATA}; a path written piano-data/… means that folder.`
  : ''

const check = DATA ? run('node', ['.claude/loop/loop.mjs', 'check']) : null
const rulesCheck = check && !check.ok ? `loop check found problems:\n${lines(check.out, 15)}` : ''
const ledger = section(read(LEDGER), '## Pending')
const status = run('git', ['status', '--short']).out
const branch = run('git', ['branch', '--show-current']).out
const commits = run('git', ['log', '--oneline', '-5']).out

const parts = [
  [
    'Session context, printed by .claude/hooks/session-context.mjs. Trust no summary or memory over it: check claims',
    'against the code, git log or the artifact. Work the Queue top to bottom from Now; every new owner ask goes into',
    `${PLAN} first, verbatim; keep Now current (node .claude/loop/loop.mjs now) as each step ends.`,
    `Shown here: the essentials, cut to fit Claude Code's 10,000-character limit. The full text: ${FULL}.`,
  ].join('\n'),
  located,
  reading,
  section(plan, '## Now'),
  openAsks ? `The owner's open asks (first lines; full text in the plan):\n${openAsks}` : '',
  item,
  rulesCheck,
  ledger ? `Canvas ledger (send these boards with the next publish):\n\n${lines(ledger, 20)}` : '',
  `Branch: ${branch || '(detached)'}\ngit status:\n${lines(status, 20) || '(clean)'}`,
  `Last commits:\n${commits}`,
].filter(Boolean)
const areaText = area
  ? `The area's rulings index (${SPECS}/${areaName}.md; full text in its topic files):\n\n${area.trim()}`
  : ''

try {
  mkdirSync(join(TRAINER, '.claude/cache'), { recursive: true })
  writeFileSync(join(TRAINER, FULL), `${[...parts, areaText].filter(Boolean).join('\n\n')}\n`)
} catch {}

let text = parts.join('\n\n')
if (text.length > CAP)
  text = `${text.slice(0, CAP - 120)}\n\n… cut at the limit: read ${FULL} for the rest.`
else if (areaText) {
  const room = CAP - text.length - 2
  text +=
    room >= areaText.length
      ? `\n\n${areaText}`
      : room > 400
        ? `\n\n${areaText.slice(0, room - 120)}\n… the index continues in ${FULL}.`
        : `\n\nThe area's rulings index did not fit: ${FULL} or ${SPECS}/${areaName}.md.`
}

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text },
  }),
)
