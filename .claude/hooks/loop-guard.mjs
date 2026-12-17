import { readFileSync } from 'node:fs'
import { PLAN, firstOpen, nowFields, read } from '../skills/work-loop/scripts/paths.mjs'

let input = {}
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}')
} catch {
  process.exit(0)
}

const plan = read(PLAN)
const now = nowFields(plan)
if (now.Loop !== 'running') process.exit(0)
if (now.Session && now.Session !== input.session_id) process.exit(0)

const next = firstOpen(plan) || 'the next open queue item'
process.stdout.write(
  JSON.stringify({
    decision: 'block',
    reason:
      `The loop is running (${PLAN} Now: Loop: running); only the owner's "stop" ends it. ` +
      `Write no closing report: one line on what is done, then the next tool call. ` +
      `Now: ${now.Item || 'none'} (reached: ${(now.Reached ?? '').slice(0, 300)}). ` +
      `If that item is done, start the queue's first open item: ${next.slice(0, 160)}. ` +
      `Nothing about how a feature behaves waits for the owner: build it as the reference app does. ` +
      `A running agent is no reason to stop: work on something else until it reports. ` +
      `On "stop": node .claude/skills/work-loop/scripts/loop.mjs now --loop stopped --reached "…".`,
  }),
)
