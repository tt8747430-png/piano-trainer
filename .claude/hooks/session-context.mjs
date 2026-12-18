import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  PLAN,
  TRAINER,
  firstOpen,
  nowFields,
  read,
  section,
} from '../skills/work-loop/scripts/paths.mjs'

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
const openAsks = section(plan, "## The owner's asks, verbatim (open)")
  .split('\n')
  .filter((line) => line.startsWith('- [ ] '))
  .map((line) => line.slice(0, 200))
  .join('\n')
const next = firstOpen(plan)

const status = run('git', ['status', '--short']).out
const branch = run('git', ['branch', '--show-current']).out
const commits = run('git', ['log', '--oneline', '-5']).out

const now = nowFields(plan)
const steps = (now.Steps ?? '')
  .split('; ')
  .filter(Boolean)
  .map((each) => /^(.*) \((\d+)%\)$/.exec(each) ?? [each, each, '0'])
const checklist =
  now.Checklist && steps.length
    ? [
        'FIRST ACTION, before anything else: lay the progress checklist again, the owner watches it.',
        `plan_steps title: ${JSON.stringify(now.Checklist)}`,
        `plan_steps steps: ${JSON.stringify(steps.map(([, name]) => name))}`,
        `then report_progress: ${
          steps
            .filter(([, , percent]) => Number(percent) > 0)
            .map(([, name, percent]) => `${JSON.stringify(name)} ${percent}`)
            .join(', ') || 'nothing yet'
        }`,
        'Mirror every later report_progress with: loop.mjs now --progress "step=N".',
      ].join('\n')
    : ''
const parts = [
  checklist,
  [
    'Session context, printed by .claude/hooks/session-context.mjs. Trust no summary or memory over it: check claims',
    'against the code, git log or the artifact. Every new owner ask goes into',
    `${PLAN} first, verbatim. A loop follows the work-loop skill; keep Now current as each step ends.`,
    'Before any HTML, CSS or client-side JS work, load the modern-web-guidance skill.',
    'Progress goes on the checklist in percent (plan_steps, then report_progress), for every item, always.',
    'If Now lists a Checklist and Steps, lay that same checklist again at once with plan_steps (same title, same',
    'steps), report 100 for each finished step and the shown percent for the current one, then keep both in step:',
    'loop.mjs now --checklist/--steps when a checklist is laid, --progress "step=N" with every report_progress.',
    'How the owner works: the piano-way skill. Map of both repos: CLAUDE.md.',
    `Shown here: the essentials, cut to fit Claude Code's 10,000-character limit. The full text: ${FULL}.`,
  ].join('\n'),
  section(plan, '## Now'),
  openAsks ? `The owner's open asks (first lines; full text in the plan):\n${openAsks}` : '',
  next ? `Next queue item: ${next.slice(0, 200)}` : '',
  `Branch: ${branch || '(detached)'}\ngit status:\n${lines(status, 20) || '(clean)'}`,
  `Last commits:\n${commits}`,
].filter(Boolean)
try {
  mkdirSync(join(TRAINER, '.claude/cache'), { recursive: true })
  writeFileSync(join(TRAINER, FULL), `${parts.join('\n\n')}\n`)
} catch {}

let text = parts.join('\n\n')
if (text.length > CAP)
  text = `${text.slice(0, CAP - 120)}\n\n… cut at the limit: read ${FULL} for the rest.`

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text },
  }),
)
