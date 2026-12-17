import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { DONE, PLAN, TRAINER, has, nowFields, read, where } from './paths.mjs'

const USAGE = `node .claude/loop/loop.mjs <command> …  (from piano-trainer's root)

  now --reached "done, next" [--item "…"] [--area score-editor] [--loop running|stopped]
      rewrite the plan's Now
  commit -m "Subject" [-b "Body"] [--done "start of a queue item"] -- <files…>
      Prettier on the files it can format, one commit by path, --done moving the item to done.md, then pushes
  corpus <folder>
      import every score under the folder and report each one that loses a
      note or a word, in the import or in its MusicXML export`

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
    const reached = flag('--reached') ?? fail(USAGE)
    const plan = read(PLAN)
    const old = nowFields(plan)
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
    const trailer = git('log', '-1', '--format=%B')
      .split('\n')
      .filter((line) => /^(Co-Authored-By|Claude-Session):/.test(line))
      .join('\n')
    const message = [subject, flag('-b'), trailer].filter(Boolean).join('\n\n')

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

  async corpus() {
    const folder = args[0] ? resolve(args[0]) : fail(USAGE)
    const SCORE = /\.(mscz|mscx|mxl|musicxml)$/i
    const scores = (dir) =>
      readdirSync(dir)
        .sort()
        .flatMap((name) => {
          const path = join(dir, name)
          if (statSync(path).isDirectory()) return scores(path)
          return SCORE.test(name) ? [path] : []
        })
    const { createServer } = await import('vite')
    const vite = await createServer({
      root: TRAINER,
      mode: 'test',
      server: { middlewareMode: true, hmr: false },
      appType: 'custom',
      logLevel: 'error',
    })
    try {
      const { importLosses } = await vite.ssrLoadModule(
        '/src/features/files/testing/import-check.ts',
      )
      const found = scores(folder)
      let lossy = 0
      for (const path of found) {
        const losses = await importLosses(new Uint8Array(readFileSync(path)), path)
        if (!losses.length) continue
        lossy += 1
        console.log(`${relative(folder, path)}: ${losses.join('; ')}`)
      }
      console.log(`${found.length - lossy} of ${found.length} scores whole`)
      process.exitCode = lossy ? 1 : 0
    } finally {
      await vite.close()
    }
  },
}

await (commands[command] ?? (() => fail(USAGE)))()
