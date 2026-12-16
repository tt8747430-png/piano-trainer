// Session context for Claude Code (hooks reference: https://code.claude.com/docs/en/hooks).
//
//   SessionStart (startup, resume, clear, compact, fork): prints the loop's state as additionalContext.
//     Claude Code keeps at most 10,000 characters of it; anything longer becomes a file path and a 2,000-character
//     preview that Claude is never asked to read. So the text is built in priority order, cut to fit under the cap,
//     and the whole of it is written to .claude/cache/session-context.md, which the first lines name.
//   PreCompact: stdout is the compaction summary's instructions (not context), so it prints only what the summary
//     must keep; SessionStart with source "compact" prints the context again afterwards.
//
// Every step fails soft: a missing file, a missing piano-data/ (it is gitignored and local only) or a failing
// check is reported in one line, never as a stack trace, and the hook always exits 0.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const event = process.argv[2] ?? 'SessionStart'
const CAP = 9500 // characters; Claude Code's cap is 10,000, kept below it for the JSON and the reminder's wrapper
const FULL = '.claude/cache/session-context.md'

const file = (path) => join(root, path)
const read = (path) => {
  try {
    return existsSync(file(path)) ? readFileSync(file(path), 'utf8') : ''
  } catch {
    return ''
  }
}
const run = (command, args, timeout = 5000) => {
  try {
    return { ok: true, out: execFileSync(command, args, { cwd: root, encoding: 'utf8', timeout, stdio: 'pipe' }).trim() }
  } catch (error) {
    return { ok: false, out: `${error.stdout ?? ''}${error.stderr ?? ''}`.trim() || error.message }
  }
}
const from = (text, heading) => {
  const at = text.indexOf(heading)
  return at < 0 ? '' : text.slice(at).trim()
}
const section = (text, heading) => {
  const body = from(text, heading)
  if (!body) return ''
  const end = body.indexOf('\n## ', heading.length)
  return (end < 0 ? body : body.slice(0, end)).trim()
}
const lines = (text, max) => {
  const all = text.split('\n')
  return all.length > max ? [...all.slice(0, max), `… ${all.length - max} more`].join('\n') : text
}

const hasData = existsSync(file('piano-data'))
const plan = read('docs/design/specs/loop-plan.md')
const areaName = /^- Area: `?([a-z-]+)`?/m.exec(plan)?.[1]
const area = areaName ? read(`docs/design/specs/${areaName}.md`) : ''
const now = section(plan, '## Now')
const asks = section(plan, "## The owner's asks, verbatim (open)")
// Only the open asks' first lines: the full text is in the plan.
const openAsks = asks
  .split('\n')
  .filter((line) => /^- \[ \] /.test(line))
  .map((line) => line.slice(0, 200))
  .join('\n')

const queue = from(plan, '## Queue')
const next = /^- \[ \] ((?:\[[a-z-]+\])+)(.*)$/m.exec(queue)
const map = (() => {
  try {
    return JSON.parse(read('docs/design/specs/read-map.json') || '{}').tags ?? {}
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
      unmapped.length ? `Tags with no entry in docs/design/specs/read-map.json: ${unmapped.join(', ')}` : '',
    ].join('\n')
  : 'No open item carries tags: tag the first item ([layout], [text], …; docs/design/specs/read-map.json).'

const ledger = section(read('piano-data/design/canvas/CHANGES.md'), '## Pending')

const rules = read('piano-data/RULES.md').trim()
const reading = !hasData
  ? 'piano-data/ is not in this checkout (gitignored, local only): its rules, skills, research and canvas cannot be read here. Say so before work that needs them.'
  : rules ||
    [
      'Read in full, from the files, before other work: piano-data/CLAUDE.md; piano-data/.claude/skills/owner-way/SKILL.md and its references',
      'practices.md, ui-and-mockups.md, craft-details.md, testing.md, ux-principles.md; the skills ux-writing and',
      "seven-questions; the area spec's 'The rulings as they stand'; piano-data/research/README.md. The research folders",
      'and the feedback log (history) are searched with grep for the thing in hand, never read whole.',
    ].join(' ')

const check = hasData && existsSync(file('scripts/rules-check.mjs')) ? run('node', [file('scripts/rules-check.mjs')]) : null
const rulesCheck = check && !check.ok ? `rules-check found problems:\n${lines(check.out, 15)}` : ''

const status = run('git', ['status', '--short'])
const branch = run('git', ['branch', '--show-current']).out
const commits = run('git', ['log', '--oneline', '-5']).out

if (event === 'PreCompact') {
  // Instructions for the compaction summary only (stdout is cut at 10,000 characters).
  process.stdout.write(
    [
      'Keep in the summary, word for word: every owner message of this session, with its date.',
      'Keep: the item in hand and the step reached; files changed and not yet committed; decisions made and why;',
      'agents still running and what each was asked; errors still open.',
      'Leave out: file contents, tool output and anything already in docs/design/specs/loop-plan.md, which is',
      're-read after compaction (Now and the open asks there outrank this summary).',
    ].join(' '),
  )
  process.exit(0)
}

// Priority order: what must always be seen first; the area index last, cut to whatever room is left.
const head = [
  'Session context, printed by .claude/hooks/session-context.mjs. Trust no summary or memory over it: check claims',
  'against the code, git log or the artifact. Work the Queue top to bottom from Now; every new owner ask goes into',
  'docs/design/specs/loop-plan.md first, verbatim; keep Now current (item, step reached) as each step ends.',
  `Shown here: the essentials, cut to fit Claude Code's 10,000-character limit. The full text: ${FULL}.`,
].join('\n')

const parts = [
  head,
  reading,
  now,
  openAsks ? `The owner's open asks (first lines; full text in the plan):\n${openAsks}` : '',
  item,
  rulesCheck,
  ledger ? `Canvas ledger (send these boards with the next publish):\n\n${lines(ledger, 20)}` : '',
  `Branch: ${branch || '(detached)'}\ngit status:\n${lines(status.out, 20) || '(clean)'}`,
  `Last commits:\n${commits}`,
].filter(Boolean)
const areaText = area ? `The area's rulings index (docs/design/specs/${areaName}.md; full text in its topic files):\n\n${area.trim()}` : ''

const full = [...parts, areaText].filter(Boolean).join('\n\n')
try {
  mkdirSync(file('.claude/cache'), { recursive: true })
  writeFileSync(file(FULL), `${full}\n`)
} catch {
  // The full copy is a convenience: the context below still stands.
}

let text = parts.join('\n\n')
if (text.length > CAP) text = `${text.slice(0, CAP - 120)}\n\n… cut at the limit: read ${FULL} for the rest.`
else if (areaText) {
  const room = CAP - text.length - 2
  text +=
    room >= areaText.length
      ? `\n\n${areaText}`
      : room > 400
        ? `\n\n${areaText.slice(0, room - 120)}\n… the index continues in ${FULL}.`
        : `\n\nThe area's rulings index did not fit: ${FULL} or docs/design/specs/${areaName}.md.`
}

process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }))
