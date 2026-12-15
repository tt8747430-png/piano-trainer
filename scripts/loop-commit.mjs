import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const USAGE = `node scripts/loop-commit.mjs -m "Subject" [-b "Body"] [--done "start of a queue item"] -- <files…>

Prettier on the touched files it can format (never piano-data/CLAUDE.md or a canvas board), the files staged by path, one commit
in each repository that holds a file (this one, and piano-data/ for the files under it) ending with the last
commit's attribution lines, the ledger's "· HASH ·" filled with the first of those commits and committed in piano-data
as "Ledger: <hash>", --done moving the queue item to loop-done.md, then a push of each repository's branch with
retries.`

const args = process.argv.slice(2)
const at = args.indexOf('--')
const files = at < 0 ? [] : args.slice(at + 1)
const flag = (name) => {
  const index = args.indexOf(name)
  return index < 0 || (at >= 0 && index > at) ? undefined : args[index + 1]
}
const subject = flag('-m')
if (!subject || !files.length) {
  console.log(USAGE)
  process.exit(1)
}
const body = flag('-b')
const done = flag('--done')

const run = (cmd, list, options = {}) =>
  (execFileSync(cmd, list, { encoding: 'utf8', ...options }) ?? '').trim()
const git = (...list) => run('git', list)

const FORMATTED = /\.(ts|tsx|mjs|js|json|md|css)$/
const formatted = files.filter(
  (file) => existsSync(file) && FORMATTED.test(file) && file !== 'piano-data/CLAUDE.md',
)
if (formatted.length)
  run('npx', ['prettier', '--write', '--log-level', 'warn', ...formatted], { stdio: 'inherit' })

const staged = [...files]
if (done) {
  const planPath = 'docs/design/specs/loop-plan.md'
  const donePath = 'docs/design/specs/loop-done.md'
  const plan = readFileSync(planPath, 'utf8')
  const match = new RegExp(
    `^- \\[ \\][^\\n]*${done.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?(?=\\n- |\\n\\n|(?![\\s\\S]))`,
    'm',
  ).exec(plan)
  if (!match) {
    console.log(`No open queue item contains: ${done}`)
    process.exit(1)
  }
  writeFileSync(planPath, plan.replace(`${match[0]}\n`, ''))
  const record = readFileSync(donePath, 'utf8')
  writeFileSync(
    donePath,
    record.replace('## Done\n\n', `## Done\n\n${match[0].replace('- [ ]', '- [x]')}\n`),
  )
  staged.push(planPath, donePath)
}

const DATA = 'piano-data/'
const repos = [
  { dir: '.', files: staged.filter((file) => !file.startsWith(DATA)) },
  {
    dir: 'piano-data',
    files: staged.filter((file) => file.startsWith(DATA)).map((file) => file.slice(DATA.length)),
  },
]
const gitIn = (dir, ...list) => run('git', ['-C', dir, ...list])

const trailer = git('log', '-1', '--format=%B')
  .split('\n')
  .filter((line) => /^(Co-Authored-By|Claude-Session):/.test(line))
  .join('\n')
const message = [subject, body, trailer].filter(Boolean).join('\n\n')

const pushed = new Set()
let hash = ''
for (const { dir, files: own } of repos) {
  const known = own.filter(
    (file) => existsSync(`${dir}/${file}`) || gitIn(dir, 'ls-files', '--', file) !== '',
  )
  if (!known.length) continue
  gitIn(dir, 'add', '-A', '--', ...known)
  gitIn(dir, 'commit', '-q', '-m', message)
  pushed.add(dir)
  hash ||= gitIn(dir, 'rev-parse', '--short=9', 'HEAD')
}

const ledgerPath = 'piano-data/design/canvas/CHANGES.md'
const ledger = readFileSync(ledgerPath, 'utf8')
if (hash && ledger.includes('· HASH ·')) {
  writeFileSync(ledgerPath, ledger.replace('· HASH ·', `· ${hash} ·`))
  gitIn('piano-data', 'add', '-A', '--', ledgerPath.slice(DATA.length))
  gitIn(
    'piano-data',
    'commit',
    '-q',
    '-m',
    [`Ledger: ${hash}`, trailer].filter(Boolean).join('\n\n'),
  )
  pushed.add('piano-data')
}

for (const dir of pushed) {
  const branch = gitIn(dir, 'rev-parse', '--abbrev-ref', 'HEAD')
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      gitIn(dir, 'push', '-q', 'origin', branch)
      break
    } catch (error) {
      if (attempt === 4) throw error
      execFileSync('sleep', [String(2 ** (attempt + 1))])
    }
  }
  console.log(
    `${dir === '.' ? 'piano-trainer' : dir}: ${gitIn(dir, 'log', '--oneline', '-1')} (pushed to ${branch})`,
  )
}
