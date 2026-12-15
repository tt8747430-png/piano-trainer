import { readFileSync, writeFileSync } from 'node:fs'

const args = process.argv.slice(2)
const flag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
const reached = flag('--reached')
if (!reached) {
  console.log(
    'node scripts/now.mjs --reached "what is done, what is next" [--item "the item"] [--area score-editor] [--loop running|stopped]',
  )
  process.exit(1)
}
const path = 'docs/design/specs/loop-plan.md'
const plan = readFileSync(path, 'utf8')
const now = /## Now\n\n([\s\S]*?)\n\n## /.exec(plan)
const old = Object.fromEntries(
  [...(now?.[1] ?? '').matchAll(/^- (Loop|Session|Area|Item|Reached): ([\s\S]*?)(?=\n- |$)/gm)].map(
    (match) => [match[1], match[2]],
  ),
)
const loop = flag('--loop') ?? old.Loop ?? 'stopped'
const owner = flag('--loop') ? process.env.CLAUDE_CODE_SESSION_ID : old.Session
const session = loop === 'running' ? (owner ?? '') : ''
const area = flag('--area') ?? old.Area ?? ''
const item = flag('--item') ?? old.Item ?? ''
const block = `## Now\n\n- Loop: ${loop}\n${session ? `- Session: ${session}\n` : ''}- Area: ${area.startsWith('`') ? area : `\`${area}\``}\n- Item: ${item}\n- Reached: ${reached}\n\n## `
writeFileSync(
  path,
  now ? plan.replace(now[0], block) : plan.replace('## The owner', `${block}The owner`),
)
console.log(block.trim().replace(/\n\n## $/, ''))
