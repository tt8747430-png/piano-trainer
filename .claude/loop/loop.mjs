import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import {
  CHOIR,
  DATA,
  DATA_PREFIX,
  DONE,
  LEDGER,
  PLAN,
  READ_MAP,
  TRAINER,
  has,
  nowFields,
  read,
  where,
} from './paths.mjs'
import { agentCommand, agentsCommand, agentsWatch } from './agents.mjs'

const USAGE = `node .claude/loop/loop.mjs <command> …  (from piano-trainer's root)

  now --reached "done, next" [--item "…"] [--area score-editor] [--loop running|stopped]
      rewrite the plan's Now
  commit -m "Subject" [-b "Body"] [--done "start of a queue item"] -- <files…>
      Prettier on the files it can format, one commit in each repository holding a file (piano-trainer, and
      piano-data for piano-data/…), the ledger's "· HASH ·" filled, --done moving the item to done.md, then pushes
  check
      every path named in the rules, skills and plan exists; every open queue item is tagged and mapped
  publish
      the arguments for publishing the canvas ledger's pending boards
  published v<version>
      the ledger's Pending lines move to the top of Changes with that version
  research-index
      rewrite each piano-data/research/<app>/INDEX.md
  agent <name> [--step k/n | --percent N] [--doing "…"] [--pid P]… [--unpid P]… [--done | --failed "why"]
      an agent's progress (run from its worktree too: the status goes to the main checkout's .claude/loop/agents/)
  agents [--reap] [--forget] [--watch]
      every agent's percent, what it does, when it last reported, and its processes: GHOST marks one left by a
      finished or silent agent (--reap stops those); --forget drops finished agents with nothing left running; --watch prints a line per change until all end
  corpus [folder]
      import every score under piano-data's choir folder (or the folder given) and report each one that loses a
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
const needData = () =>
  DATA ?? fail('piano-data is not cloned beside or inside piano-trainer (or set PIANO_DATA).')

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
      (file) =>
        /\.(ts|tsx|mjs|js|json|md|css)$/.test(file) && file !== 'piano-data/CLAUDE.md' && has(file),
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

    const repos = [
      {
        dir: TRAINER,
        name: 'piano-trainer',
        files: staged.filter((file) => !file.startsWith(DATA_PREFIX)),
      },
      {
        dir: DATA,
        name: 'piano-data',
        files: staged
          .filter((file) => file.startsWith(DATA_PREFIX))
          .map((file) => file.slice(DATA_PREFIX.length)),
      },
    ]
    const git = (dir, ...list) => run('git', ['-C', dir, ...list])
    const trailer = git(TRAINER, 'log', '-1', '--format=%B')
      .split('\n')
      .filter((line) => /^(Co-Authored-By|Claude-Session):/.test(line))
      .join('\n')
    const message = [subject, flag('-b'), trailer].filter(Boolean).join('\n\n')

    const pushed = new Map()
    let hash = ''
    for (const { dir, name, files: own } of repos) {
      if (!own.length) continue
      if (!dir) fail(`piano-data is not cloned: cannot commit ${own.join(', ')}`)
      const known = own.filter(
        (file) => existsSync(join(dir, file)) || git(dir, 'ls-files', '--', file) !== '',
      )
      if (!known.length) continue
      git(dir, 'add', '-A', '--', ...known)
      git(dir, 'commit', '-q', '-m', message)
      pushed.set(dir, name)
      hash ||= git(dir, 'rev-parse', '--short=9', 'HEAD')
    }

    const ledger = read(LEDGER)
    if (hash && ledger.includes('· HASH ·')) {
      write(LEDGER, ledger.replace('· HASH ·', `· ${hash} ·`))
      git(DATA, 'add', '--', LEDGER.slice(DATA_PREFIX.length))
      git(DATA, 'commit', '-q', '-m', [`Ledger: ${hash}`, trailer].filter(Boolean).join('\n\n'))
      pushed.set(DATA, 'piano-data')
    }

    for (const [dir, name] of pushed) {
      const branch = git(dir, 'rev-parse', '--abbrev-ref', 'HEAD')
      for (let attempt = 0; ; attempt += 1) {
        try {
          git(dir, 'push', '-q', 'origin', branch)
          break
        } catch (error) {
          if (attempt === 4) throw error
          execFileSync('sleep', [String(2 ** (attempt + 1))])
        }
      }
      console.log(`${name}: ${git(dir, 'log', '--oneline', '-1')} (pushed to ${branch})`)
    }
  },

  check() {
    needData()
    const problems = []
    const skills = 'piano-data/.claude/skills'
    const docs = [
      'piano-data/CLAUDE.md',
      'piano-data/RULES.md',
      PLAN,
      ...readdirSync(where(skills)).flatMap((skill) => {
        const dir = `${skills}/${skill}`
        if (!statSync(where(dir)).isDirectory()) return []
        const refs = has(`${dir}/references`)
          ? readdirSync(where(`${dir}/references`))
              .filter((name) => name.endsWith('.md') && name !== 'feedback-log.md')
              .map((name) => `${dir}/references/${name}`)
          : []
        return has(`${dir}/SKILL.md`) ? [`${dir}/SKILL.md`, ...refs] : refs
      }),
    ]

    const EXAMPLES = new Set(['scripts/tool.sh', 'scripts/helper.py'])
    const PATH = /`((?:\.claude|design|src|scripts|piano-data)\/[A-Za-z0-9_./-]+?)`/g
    for (const doc of docs) {
      const skill = /^piano-data\/\.claude\/skills\/[^/]+/.exec(doc)?.[0]
      for (const [, path] of read(doc).matchAll(PATH)) {
        const clean = path.replace(/[.,:;]$/, '')
        if (/[<*]/.test(clean) || EXAMPLES.has(clean)) continue
        if (!has(clean) && !(skill && has(`${skill}/${clean}`)))
          problems.push(`${doc}: names ${clean}, which does not exist`)
      }
    }

    const GONE = /`(\.scratch\/[^`]*)`/g
    for (const doc of docs.filter((each) => !/feedback-log|writing-skills/.test(each)))
      for (const line of read(doc).split('\n')) {
        if (/Elsewhere|\bno\b|nothing|Task 2 from/i.test(line)) continue
        for (const [, path] of line.matchAll(GONE))
          problems.push(`${doc}: names ${path}, a folder no longer kept`)
      }

    const map = JSON.parse(read(READ_MAP) || '{"tags":{}}').tags
    for (const [tag, paths] of Object.entries(map))
      for (const entry of paths) {
        const path = entry.split(' (')[0]
        if (!has(path)) problems.push(`read-map [${tag}]: ${path} does not exist`)
      }

    const queue = read(PLAN).split('## Queue')[1] ?? ''
    for (const line of queue.split('\n').filter((each) => each.startsWith('- [ ]'))) {
      const tags = [...line.matchAll(/\[([a-z-]+)\]/g)].map((match) => match[1])
      if (!tags.length) problems.push(`plan: an open item has no tags: ${line.slice(6, 80)}`)
      for (const tag of tags)
        if (!map[tag]) problems.push(`plan: [${tag}] has no entry in read-map.json`)
    }

    console.log(problems.length ? problems.join('\n') : 'rules ok')
    process.exitCode = problems.length ? 1 : 0
  },

  publish() {
    needData()
    const ledger = read(LEDGER)
    const url =
      /https:\/\/claude\.ai\/artifact\/\w+/.exec(ledger)?.[0] ??
      fail('The ledger names no artifact.')
    const practice = where('piano-data/design/canvas/practice')
    const page = 'project/Editor.dc.html'
    const pending = (ledger.split('## Pending')[1] ?? '').split('\n## ')[0]
    const lines = pending.split('\n').filter((line) => line.startsWith('- '))
    const boards = new Set(
      lines
        .flatMap((line) =>
          line
            .split(' · ')
            .filter((field) => !field.includes('pending'))
            .at(-1)
            .split(',')
            .map((name) => name.trim()),
        )
        .filter(Boolean),
    )
    const missing = [...boards].filter(
      (name) => !existsSync(join(practice, `project/${name}.dc.html`)),
    )
    const files = Object.fromEntries(
      [...boards]
        .filter((name) => !missing.includes(name))
        .map((name) => `project/${name}.dc.html`)
        .filter((path) => path !== page)
        .map((path) => [path, path]),
    )
    console.log(`${lines.length} pending line(s); boards: ${[...boards].join(', ') || 'none'}`)
    if (missing.length) console.log(`not a board, left out: ${missing.join(', ')}`)
    console.log(
      JSON.stringify({ url, root: practice, file_path: join(practice, page), files }, null, 1),
    )
    console.log('then: node .claude/loop/loop.mjs published v<version>')
  },

  published() {
    needData()
    const version = args[0]
    if (!/^v\d+$/.test(version ?? '')) fail(USAGE)
    const [head, rest] = read(LEDGER).split('## Pending\n')
    const [pendingBlock, changes] = rest.split('## Changes\n')
    const lines = pendingBlock.split('\n').filter((line) => line.startsWith('- '))
    const published = lines.map((line) => line.replace(/(\*\*)?pending(\*\*)?\s*$/, version))
    write(
      LEDGER,
      `${head}## Pending\n\n## Changes\n\n${published.join('\n')}${published.length ? '\n' : ''}${changes.replace(/^\n+/, '')}`,
    )
    console.log(`${published.length} lines moved to Changes as ${version}`)
  },

  async corpus() {
    needData()
    const folder = args[0] ? resolve(args[0]) : where(CHOIR)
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

  'research-index'() {
    needData()
    const root = where('piano-data/research')
    const files = (dir) =>
      readdirSync(dir)
        .sort()
        .flatMap((name) => {
          const path = join(dir, name)
          if (statSync(path).isDirectory()) return files(path)
          return name.endsWith('.md') && name !== 'INDEX.md' ? [path] : []
        })
    const headings = (path) =>
      readFileSync(path, 'utf8')
        .split('\n')
        .flatMap((line, at) => {
          const match = /^(#{1,3}) (.+)/.exec(line)
          return match
            ? [`${'  '.repeat(match[1].length - 1)}- ${match[2].trim()} (line ${at + 1})`]
            : []
        })
    for (const app of readdirSync(root).sort()) {
      const dir = join(root, app)
      if (!statSync(dir).isDirectory()) continue
      const parts = files(dir).map(
        (path) =>
          `## ${relative(dir, path)} (${readFileSync(path, 'utf8').split('\n').length} lines)\n\n${headings(path).join('\n')}`,
      )
      writeFileSync(
        join(dir, 'INDEX.md'),
        `# ${app}: every research file and its headings\n\nWritten by \`.claude/loop/loop.mjs research-index\`; read a section by its line, never a file whole.\n\n${parts.join('\n\n')}\n`,
      )
      console.log(app, parts.length)
    }
  },
}

commands.agent = () => agentCommand(args, flag, fail)
commands.agents = () => (args.includes('--watch') ? agentsWatch() : agentsCommand(args))

await (commands[command] ?? (() => fail(USAGE)))()
