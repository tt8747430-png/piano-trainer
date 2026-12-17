// Agents' progress and their processes: `agent` writes an agent's status, `agents` shows every agent and finds
// processes left behind (a finished or silent agent's processes, or any still running inside its worktree).
import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const QUIET_MIN = 15
const STALE_MIN = 45
const TOOLS =
  /\b(vite|vitest|playwright|chrom(e|ium)|tsc|eslint|knip|prettier|madge|npm|npx|tsx|node)\b/

// The main checkout's folder, from any worktree: git's common dir is <main>/.git. Asked from this script's own
// folder, so an agent working in another repository (piano-data) still reports here.
const HERE = dirname(fileURLToPath(import.meta.url))
const mainRoot = () =>
  dirname(
    resolve(
      HERE,
      execFileSync('git', ['rev-parse', '--git-common-dir'], {
        encoding: 'utf8',
        cwd: HERE,
      }).trim(),
    ),
  )
const statusDir = () => join(mainRoot(), '.claude', 'loop', 'agents')
const fileOf = (name) => join(statusDir(), `${name.replace(/[^\w.-]/g, '-')}.json`)
const readStatus = (path) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return undefined
  }
}
const allStatus = () =>
  existsSync(statusDir())
    ? readdirSync(statusDir())
        .filter((name) => name.endsWith('.json'))
        .map((name) => readStatus(join(statusDir(), name)))
        .filter(Boolean)
    : []

const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error.code === 'EPERM'
  }
}

// Every process but this script's own chain, with its command and working folder: /proc on Linux, ps and lsof
// elsewhere (macOS).
function processes() {
  const linux = existsSync('/proc/self')
  const table = linux
    ? readdirSync('/proc')
        .filter((name) => /^\d+$/.test(name))
        .flatMap((name) => {
          const pid = Number(name)
          const stat = safe(() => readFileSync(`/proc/${pid}/stat`, 'utf8'))
          const cmd = safe(() =>
            readFileSync(`/proc/${pid}/cmdline`, 'utf8').split('\0').join(' ').trim(),
          )
          if (!stat) return []
          const ppid = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1])
          return [{ pid, ppid, cmd: cmd ?? '' }]
        })
    : execFileSync('ps', ['-axo', 'pid=,ppid=,command='], { encoding: 'utf8' })
        .split('\n')
        .flatMap((line) => {
          const match = /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(line)
          return match
            ? [{ pid: Number(match[1]), ppid: Number(match[2]), cmd: match[3].trim() }]
            : []
        })
  const parentOf = new Map(table.map((p) => [p.pid, p.ppid]))
  const own = new Set()
  for (let pid = process.pid; pid > 1 && !own.has(pid); pid = parentOf.get(pid) ?? 0) own.add(pid)
  const others = table.filter((p) => p.cmd && !own.has(p.pid))
  const cwdOf = linux
    ? (pid) => safe(() => readlinkSync(`/proc/${pid}/cwd`)) ?? ''
    : (() => {
        const cwds = new Map()
        const out =
          safe(() =>
            execFileSync(
              'lsof',
              ['-a', '-d', 'cwd', '-Fpn', '-p', others.map((p) => p.pid).join(',')],
              {
                encoding: 'utf8',
                stdio: ['ignore', 'pipe', 'ignore'],
              },
            ),
          ) ?? ''
        let pid = 0
        for (const line of out.split('\n')) {
          if (line.startsWith('p')) pid = Number(line.slice(1))
          else if (line.startsWith('n')) cwds.set(pid, line.slice(1))
        }
        return (pid) => cwds.get(pid) ?? ''
      })()
  return others.map(({ pid, cmd }) => ({ pid, cmd, cwd: cwdOf(pid) }))
}
function safe(read) {
  try {
    return read()
  } catch {
    return undefined
  }
}

const minutes = (iso) => (Date.now() - Date.parse(iso)) / 60_000
const stateOf = (status) =>
  status.state !== 'running'
    ? status.state
    : minutes(status.updatedAt) > STALE_MIN
      ? 'stale'
      : minutes(status.updatedAt) > QUIET_MIN
        ? 'quiet'
        : 'running'
const bar = (percent) => {
  const filled = Math.round(percent / 5)
  return `[${'#'.repeat(filled)}${'-'.repeat(20 - filled)}] ${String(percent).padStart(3)}%`
}
const age = (iso) => {
  const m = Math.round(minutes(iso))
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.round(m / 6) / 10} h ago`
}
const short = (text, n = 90) => (text.length > n ? `${text.slice(0, n - 1)}…` : text)

/** node .claude/skills/work-loop/scripts/loop.mjs agent <name> [--percent N | --step k/n] [--doing "…"] [--pid P]… [--unpid P]… [--done | --failed "why"] */
export function agentCommand(args, flag, fail) {
  const name = args[0]
  if (!name || name.startsWith('--'))
    fail(
      'agent <name> [--percent N | --step k/n] [--doing "…"] [--pid P] [--unpid P] [--done | --failed "why"]',
    )
  mkdirSync(statusDir(), { recursive: true })
  const path = fileOf(name)
  const now = new Date().toISOString()
  const status = readStatus(path) ?? {
    name,
    startedAt: now,
    worktree: process.cwd(),
    percent: 0,
    doing: '',
    pids: [],
    log: [],
  }
  const all = (key) => args.flatMap((arg, at) => (arg === key ? [Number(args[at + 1])] : []))
  const step = flag('--step')
  if (step) {
    const [k, n] = step.split('/').map(Number)
    if (!(k >= 1 && n >= k)) fail('--step is k/n, 1 ≤ k ≤ n')
    status.percent = Math.round(((k - 1) / n) * 100)
    status.step = step
  }
  const percent = flag('--percent')
  if (percent !== undefined)
    status.percent = Math.max(0, Math.min(100, Math.round(Number(percent))))
  const doing = flag('--doing')
  if (doing !== undefined) {
    status.doing = doing
    status.log = [...status.log, `${now.slice(11, 16)} ${status.percent}% ${doing}`].slice(-12)
  }
  status.pids = [...new Set([...status.pids, ...all('--pid')])].filter(
    (pid) => !all('--unpid').includes(pid),
  )
  status.state = 'running'
  const failed = flag('--failed')
  if (args.includes('--done')) Object.assign(status, { state: 'done', percent: 100 })
  if (failed !== undefined) Object.assign(status, { state: 'failed', doing: failed })
  status.updatedAt = now
  writeFileSync(path, `${JSON.stringify(status, null, 2)}\n`)
  const left = status.pids.filter(alive)
  console.log(`${status.name} ${bar(status.percent)} ${status.doing}`)
  if (status.state !== 'running' && left.length > 0)
    console.log(`Still running, stop them now: ${left.join(' ')}`)
}

/** node .claude/skills/work-loop/scripts/loop.mjs agents [--reap] [--forget] */
export function agentsCommand(args) {
  const list = allStatus()
  const procs = processes()
  const worktreeRoot = join(mainRoot(), '.claude', 'worktrees')
  const ghosts = []
  if (list.length === 0) console.log('No agent has reported.')
  for (const status of list) {
    const state = stateOf(status)
    console.log(
      `${status.name.padEnd(28)} ${bar(status.percent)}  ${state.padEnd(7)} ${age(status.updatedAt)}`,
    )
    if (status.doing) console.log(`  ${short(status.doing)}`)
    const finished = state === 'done' || state === 'failed' || state === 'stale'
    const own = procs.filter(
      (p) =>
        status.pids.includes(p.pid) ||
        (status.worktree && p.cwd.startsWith(status.worktree) && status.worktree !== mainRoot()),
    )
    for (const p of own) {
      console.log(`  ${finished ? 'GHOST' : 'runs '} ${p.pid} ${short(p.cmd, 80)}`)
      if (finished) ghosts.push(p)
    }
    const gone = status.pids.filter((pid) => !alive(pid))
    if (gone.length > 0) console.log(`  exited: ${gone.join(' ')}`)
  }
  const known = new Set(
    list.flatMap((s) => [
      ...s.pids,
      ...procs
        .filter((p) => s.worktree && s.worktree !== mainRoot() && p.cwd.startsWith(s.worktree))
        .map((p) => p.pid),
    ]),
  )
  const loose = procs.filter(
    (p) =>
      !known.has(p.pid) &&
      TOOLS.test(p.cmd) &&
      !/\bclaude\b|mcp|\.claude\/hooks|loop\.mjs/.test(p.cmd),
  )
  const unowned = loose.filter((p) => p.cwd.startsWith(worktreeRoot))
  const elsewhere = loose.filter((p) => !p.cwd.startsWith(worktreeRoot))
  if (unowned.length > 0) {
    console.log(
      '\nIn a worktree with no agent reporting (an agent from before reporting, or a leftover):',
    )
    for (const p of unowned)
      console.log(`  ${p.pid} ${short(p.cmd, 80)}  (${p.cwd.slice(worktreeRoot.length + 1)})`)
  }
  if (elsewhere.length > 0) {
    console.log('\nOther dev and test processes (not an agent’s; left alone):')
    for (const p of elsewhere) console.log(`  ${p.pid} ${short(p.cmd, 80)}  (${p.cwd})`)
  }
  if (ghosts.length > 0 && !args.includes('--reap'))
    console.log(`\n${ghosts.length} left behind by a finished or silent agent: --reap stops them.`)
  if (args.includes('--reap'))
    for (const p of ghosts) {
      try {
        process.kill(p.pid, 'SIGTERM')
        console.log(`stopped ${p.pid}`)
      } catch (error) {
        console.log(`could not stop ${p.pid}: ${error.code}`)
      }
    }
  if (args.includes('--forget'))
    for (const status of list.filter((s) => stateOf(s) === 'done'))
      if (!procs.some((p) => status.pids.includes(p.pid)))
        (unlinkSync(fileOf(status.name)), console.log(`forgot ${status.name}`))
}

/** node .claude/skills/work-loop/scripts/loop.mjs agents --watch: one line per change, until every agent has ended with nothing left. */
export async function agentsWatch() {
  const seen = new Map()
  const told = new Set()
  for (;;) {
    const list = allStatus()
    const procs = processes()
    for (const status of list) {
      const state = stateOf(status)
      const key = `${status.percent}|${status.doing}|${state}`
      if (seen.get(status.name) !== key) {
        seen.set(status.name, key)
        const mark =
          {
            done: '✓',
            failed: '✗',
            ended: '✗ ended without reporting done',
            stale: '⚠ silent 45 min',
            quiet: '… quiet 15 min',
          }[state] ?? ''
        console.log(
          `${status.name} ${bar(status.percent)} ${mark} ${short(status.doing, 100)}`.trim(),
        )
      }
      if (state === 'done' || state === 'failed' || state === 'stale')
        for (const p of procs.filter(
          (q) =>
            status.pids.includes(q.pid) ||
            (status.worktree &&
              status.worktree !== mainRoot() &&
              q.cwd.startsWith(status.worktree)),
        ))
          if (!told.has(p.pid)) {
            told.add(p.pid)
            console.log(
              `${status.name} GHOST ${p.pid} ${short(p.cmd, 70)} (agents --reap stops it)`,
            )
          }
    }
    const open = list.some((s) => stateOf(s) === 'running' || stateOf(s) === 'quiet')
    if (list.length > 0 && !open && procs.every((p) => !told.has(p.pid))) {
      console.log('Every agent has ended; nothing of theirs is running.')
      return
    }
    await new Promise((done) => setTimeout(done, 2000))
  }
}
