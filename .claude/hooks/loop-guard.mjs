// Stop hook: while the loop runs (loop-plan Now: "Loop: running") in this session, a stop is turned into the next
// step. Blocking again while stop_hook_active is true is deliberate here (only the owner's "stop" ends the loop);
// Claude Code still ends the turn after 8 blocks in a row without a tool call, so a stuck turn cannot spin forever.
// Any read or parse failure lets the stop through (exit 0, no output).
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const path = join(root, 'docs/design/specs/loop-plan.md')

let input = {}
let plan = ''
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}')
  plan = existsSync(path) ? readFileSync(path, 'utf8') : ''
} catch {
  process.exit(0)
}

const now = /## Now\n\n([\s\S]*?)\n\n## /.exec(plan)?.[1] ?? ''
const field = (name) => new RegExp(`^- ${name}: (.*)$`, 'm').exec(now)?.[1]?.trim() ?? ''
if (field('Loop') !== 'running') process.exit(0)
if (field('Session') && field('Session') !== input.session_id) process.exit(0)

const queue = /## Queue \(open\)\n\n([\s\S]*?)(\n## |$)/.exec(plan)?.[1] ?? ''
const next = /^- \[ \] (.*)$/m.exec(queue)?.[1] ?? 'the next open queue item'
process.stdout.write(
  JSON.stringify({
    decision: 'block',
    reason:
      `The loop is running (loop-plan Now: Loop: running); only the owner's "stop" ends it. ` +
      `Write no closing report: one line on what is done, then the next tool call. ` +
      `Now: ${field('Item') || 'none'} (reached: ${field('Reached').slice(0, 300)}). ` +
      `If that item is done, start the queue's first open item: ${next.slice(0, 160)}. ` +
      `Before building a feature, look at its reference app's example images: ls piano-data/reference-apps/<app>/ | grep -i <word>, each opened. ` +
      `Nothing about how a feature behaves waits for the owner: build it as the reference app does. ` +
      `A running agent is no reason to stop: work on something else until it reports. ` +
      `On "stop": node scripts/now.mjs --loop stopped --reached "…".`,
  }),
)
