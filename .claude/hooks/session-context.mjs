import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const file = (path) => join(root, path)
const read = (path) => (existsSync(file(path)) ? readFileSync(file(path), 'utf8') : '')
const git = (...args) => {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
  } catch {
    return ''
  }
}
const from = (text, heading) => {
  const at = text.indexOf(heading)
  return at < 0 ? '' : text.slice(at).trim()
}

const rules = read('piano-data/RULES.md')
const areaName = /^- Area: `?([a-z-]+)`?/m.exec(read('docs/design/specs/loop-plan.md'))?.[1]
const area = areaName ? read(`docs/design/specs/${areaName}.md`) : ''
const plan = read('docs/design/specs/loop-plan.md')
const ledger = from(read('piano-data/design/canvas/CHANGES.md'), '## Pending')
const pending = ledger.slice(0, ledger.indexOf('## Changes') < 0 ? undefined : ledger.indexOf('## Changes')).trim()

const queue = from(plan, '## Queue')
const next = /^- \[ \] ((?:\[[a-z]+\])+)(.*)$/m.exec(queue)
const map = existsSync(file('docs/design/specs/read-map.json'))
  ? JSON.parse(read('docs/design/specs/read-map.json')).tags
  : {}
const tags = next ? [...next[1].matchAll(/\[([a-z]+)\]/g)].map((match) => match[1]) : []
const unmapped = tags.filter((tag) => !map[tag])
const item = next
  ? [
      `This item: ${next[2].trim().slice(0, 160)}`,
      'Read for it (by the heading in hand):',
      ...[...new Set(tags.flatMap((tag) => map[tag] ?? []))].map((path) => `- ${path}`),
      unmapped.length ? `Tags with no entry in docs/design/specs/read-map.json: ${unmapped.join(', ')}` : '',
    ].join('\n')
  : 'No open item carries tags: tag the first item ([layout], [text], …; docs/design/specs/read-map.json).'

const reading = rules
  ? rules.trim()
  : [
      'Read in full, from the files, before other work: piano-data/CLAUDE.md; piano-data/.claude/skills/owner-way/SKILL.md and its references',
      'practices.md, ui-and-mockups.md, craft-details.md, testing.md, ux-principles.md; the skills ux-writing and',
      "seven-questions; the area spec's 'The rulings as they stand'; piano-data/research/README.md. The research folders",
      'and the feedback log (history) are searched with grep for the thing in hand, never read whole.',
    ].join(' ')

let rulesCheck = ''
try {
  execFileSync('node', [file('scripts/rules-check.mjs')], { cwd: root, encoding: 'utf8' })
} catch (error) {
  rulesCheck = `rules-check:\n${error.stdout}`
}

const parts = [
  'Session context, printed by .claude/hooks/session-context.mjs. Trust no summary or memory over it: check claims',
  'against the code, git log or the artifact. Work the Queue top to bottom from Now; every new owner ask goes into',
  'docs/design/specs/loop-plan.md first, verbatim; keep Now current (item, step reached) as each step ends.',
  '',
  reading,
  '',
  area ? `The area's rulings index (docs/design/specs/${areaName}.md; full text in its topic files):\n\n${area.trim()}` : '',
  '',
  from(plan, '## Now'),
  '',
  item,
  '',
  pending ? `Canvas ledger (send these boards with the next publish):\n\n${pending}` : '',
  '',
  `git status:\n${git('status', '--short') || '(clean)'}`,
  '',
  rulesCheck,
  '',
  `Last commits:\n${git('log', '--oneline', '-5')}`,
]

const BUDGET = 12000
const joined = parts.join('\n').replace(/\n{3,}/g, '\n\n')
const tokens = Math.round(joined.length / 4)
const text =
  tokens > BUDGET
    ? `${joined}\n\nOVER BUDGET: about ${tokens} tokens (budget ${BUDGET}); trim piano-data/RULES.md, the area's index or the plan's open asks.`
    : joined
const event = process.argv[2] ?? 'SessionStart'
if (event === 'PreCompact') process.stdout.write(text)
else
  process.stdout.write(
    JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }),
  )
