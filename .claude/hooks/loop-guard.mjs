import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const path = join(root, 'docs/design/specs/loop-plan.md')
const plan = existsSync(path) ? readFileSync(path, 'utf8') : ''
const now = /## Now\n\n([\s\S]*?)\n\n## /.exec(plan)?.[1] ?? ''
const field = (name) => new RegExp(`^- ${name}: (.*)$`, 'm').exec(now)?.[1]?.trim() ?? ''
const input = JSON.parse(readFileSync(0, 'utf8') || '{}')
if (field('Loop') !== 'running') process.exit(0)
if (field('Session') && field('Session') !== input.session_id) process.exit(0)
const queue = /## Queue \(open\)\n\n([\s\S]*?)(\n## |$)/.exec(plan)?.[1] ?? ''
const next = /^- \[ \] (.*)$/m.exec(queue)?.[1] ?? 'the next open queue item'
console.log(
  JSON.stringify({
    decision: 'block',
    reason:
      `The loop is running (loop-plan Now: Loop: running); only the owner's "stop" ends it. ` +
      `Write no closing report: one line on what is done, then the next tool call. ` +
      `Now: ${field('Item') || 'none'} (reached: ${field('Reached')}). ` +
      `If that item is done, start the queue's first open item: ${next.slice(0, 160)}. ` +
      `Before building a feature, look at its reference app's example images: ls piano-data/reference-apps/<app>/ | grep -i <word>, each opened. ` +
      `Nothing about how a feature behaves waits for the owner: build it as the reference app does. ` +
      `A running agent is no reason to stop: work on something else until it reports. ` +
      `On "stop": node scripts/now.mjs --loop stopped --reached "…".`,
  }),
)
