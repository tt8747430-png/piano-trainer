// SubagentStart: tells every working agent to report its progress and processes (loop.mjs agent).
// SubagentStop: an agent that ends without reporting --done is marked ended, so `loop.mjs agents` shows its
// processes as left behind.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const LOOK_ONLY = new Set(['Explore', 'claude-code-guide', 'web-fetch', 'statusline-setup'])

let input = {}
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}')
} catch {
  process.exit(0)
}
const type = input.agent_type ?? 'agent'
const id = String(input.agent_id ?? '').replace(/^agent-/, '')
if (!id || LOOK_ONLY.has(type)) process.exit(0)

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const script = join(root, '.claude', 'skills', 'work-loop', 'scripts', 'loop.mjs')
const name = `${type}-${id.slice(0, 8)}`.replace(/[^\w.-]/g, '-')

if (input.hook_event_name === 'SubagentStart') {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'SubagentStart',
        additionalContext:
          `Report your progress so the owner sees it live (owner's rule). Name: ${name}. ` +
          `Right away and at the start of each step of your task run: node ${script} agent ${name} --step <k>/<n> --doing "<one line>" ` +
          `(or --percent N for finer progress), from your working folder. ` +
          `Register every long-running process you start (dev server, background test run, browser) with --pid <PID> and, when you stop it, --unpid <PID>. ` +
          `Stop every process you started before you finish, then run: node ${script} agent ${name} --done --doing "<one-line result>" ` +
          `(or --failed "<why>"). If it prints "Still running, stop them now", stop those PIDs.`,
      },
    }),
  )
  process.exit(0)
}

if (input.hook_event_name === 'SubagentStop') {
  const file = join(root, '.claude', 'loop', 'agents', `${name}.json`)
  if (!existsSync(file)) process.exit(0)
  try {
    const status = JSON.parse(readFileSync(file, 'utf8'))
    if (status.state === 'running') {
      status.state = 'ended'
      status.doing = `ended without reporting done (was: ${status.doing})`
      status.updatedAt = new Date().toISOString()
      writeFileSync(file, `${JSON.stringify(status, null, 2)}\n`)
    }
  } catch {
    // a status the hook cannot read is left as it is
  }
}
