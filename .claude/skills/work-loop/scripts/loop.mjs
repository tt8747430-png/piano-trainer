import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { agentCommand, agentsCommand, agentsWatch } from './agents.mjs'
import { DONE, PLAN, TRAINER, has, nowFields, read, where } from './paths.mjs'

const USAGE = `node .claude/skills/work-loop/scripts/loop.mjs <command> …  (from piano-trainer's root)

  now --reached "done, next" [--item "…"] [--area score-editor] [--loop running|stopped]
      [--checklist "Title" --steps "step one;step two;…"] [--progress "step one=40"]
      rewrite the plan's Now; the checklist and its percents are kept there, so they survive a compaction
  commit -m "Subject" [-b "Body"] [--done "start of a queue item"] -- <files…>
      Prettier on the files it can format, one commit by path, --done moving the item to done.md, then pushes
  agent <name> [--step k/n | --percent N] [--doing "…"] [--pid P]… [--unpid P]… [--done | --failed "why"]
      an agent's progress (from its worktree too: the status goes to the main checkout's .claude/loop/agents/)
  agents [--reap] [--forget] [--watch]
      every agent's percent, step and processes; GHOST marks one left by a finished or silent agent (--reap stops
      those); --forget drops finished agents with nothing running; --watch prints a line per change until all end`

const [command, ...args] = process.argv.slice(2)
const split = args.indexOf('--')
const files = split < 0 ? [] : args.slice(split + 1)
const flag = (name) => {
  const index = args.indexOf(name)
  return index < 0 || (split >= 0 && index > split) ? undefined : args[index + 1]
}
const fail = (message) => {
  console.log(message)
  process.exit(1)
}
const write = (path, text) => writeFileSync(where(path), text)
const run = (cmd, list, options = {}) =>
  (execFileSync(cmd, list, { encoding: 'utf8', cwd: TRAINER, ...options }) ?? '').trim()

const commands = {
  now() {
    const plan = read(PLAN)
    const old = nowFields(plan)
    const reached = flag('--reached') ?? old.Reached ?? fail(USAGE)
    const checklist = flag('--checklist') ?? old.Checklist ?? ''
    const listed = flag('--steps')
    let steps = listed
      ? listed.split(';').map((name) => [name.trim(), 0])
      : (old.Steps ?? '')
          .split('; ')
          .filter(Boolean)
          .map((each) => {
            const [, name, percent] = /^(.*) \((\d+)%\)$/.exec(each) ?? [, each, '0']
            return [name, Number(percent)]
          })
    const progress = flag('--progress')
    if (progress) {
      const at = progress.lastIndexOf('=')
      const name = progress.slice(0, at).trim()
      const percent = Number(progress.slice(at + 1))
      if (!steps.some(([each]) => each === name)) fail(`No step named "${name}" in the checklist`)
      steps = steps.map(([each, was]) => [each, each === name ? percent : was])
    }
    const loop = flag('--loop') ?? old.Loop ?? 'stopped'
    const owner = flag('--loop') ? process.env.CLAUDE_CODE_SESSION_ID : old.Session
    const session = loop === 'running' ? (owner ?? '') : ''
    const area = flag('--area') ?? old.Area ?? ''
    const item = flag('--item') ?? old.Item ?? ''
    const block = [
      '## Now',
      '',
      `- Loop: ${loop}`,
      ...(session ? [`- Session: ${session}`] : []),
      `- Area: ${area.startsWith('`') ? area : `\`${area}\``}`,
      `- Item: ${item}`,
      `- Reached: ${reached}`,
      ...(checklist ? [`- Checklist: ${checklist}`] : []),
      ...(steps.length
        ? [`- Steps: ${steps.map(([name, percent]) => `${name} (${percent}%)`).join('; ')}`]
        : []),
      '',
      '## ',
    ].join('\n')
    const current = /## Now\n\n[\s\S]*?\n\n## /.exec(plan)
    write(
      PLAN,
      current ? plan.replace(current[0], block) : plan.replace('## The owner', `${block}The owner`),
    )
    console.log(block.replace(/\n\n## $/, ''))
  },

  commit() {
    const subject = flag('-m')
    if (!subject || !files.length) fail(USAGE)
    const done = flag('--done')
    const formattable = files.filter(
      (file) => /\.(ts|tsx|mjs|js|json|md|css)$/.test(file) && has(file),
    )
    if (formattable.length)
      run('npx', ['prettier', '--write', '--log-level', 'warn', ...formattable.map(where)], {
        stdio: 'inherit',
      })

    const staged = [...files]
    if (done) {
      const plan = read(PLAN)
      const escaped = done.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const match = new RegExp(
        `^- \\[ \\][^\\n]*${escaped}[\\s\\S]*?(?=\\n- |\\n\\n|(?![\\s\\S]))`,
        'm',
      ).exec(plan)
      if (!match) fail(`No open queue item contains: ${done}`)
      write(PLAN, plan.replace(`${match[0]}\n`, ''))
      write(
        DONE,
        read(DONE).replace('## Done\n\n', `## Done\n\n${match[0].replace('- [ ]', '- [x]')}\n`),
      )
      staged.push(PLAN, DONE)
    }

    const git = (...list) => run('git', list)
    const message = [subject, flag('-b')].filter(Boolean).join('\n\n')

    git('add', '-A', '--', ...staged)
    git('commit', '-q', '-m', message)
    const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
    for (let attempt = 0; ; attempt += 1) {
      try {
        git('push', '-q', 'origin', branch)
        break
      } catch (error) {
        if (attempt === 4) throw error
        execFileSync('sleep', [String(2 ** (attempt + 1))])
      }
    }
    console.log(`${git('log', '--oneline', '-1')} (pushed to ${branch})`)
  },
}

commands.agent = () => agentCommand(args, flag, fail)
commands.agents = () => (args.includes('--watch') ? agentsWatch() : agentsCommand(args))

await (commands[command] ?? (() => fail(USAGE)))()
