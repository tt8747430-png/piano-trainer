import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const TRAINER = resolve(fileURLToPath(new URL('../..', import.meta.url)))

const candidates = [
  process.env.PIANO_DATA,
  join(TRAINER, 'piano-data'),
  join(TRAINER, '..', 'piano-data'),
]
export const DATA =
  candidates
    .filter(Boolean)
    .find((dir) => ['RULES.md', 'archive/RULES.md'].some((file) => existsSync(join(dir, file)))) ??
  null

export const PLAN = '.claude/loop/plan.md'
export const DONE = '.claude/loop/done.md'
export const READ_MAP = '.claude/loop/read-map.json'
export const LEDGER = 'piano-data/design/canvas/CHANGES.md'
export const SPECS = 'piano-data/specs'
export const CHOIR = 'piano-data/scores/hymns/choir/musescore'

export const DATA_PREFIX = 'piano-data/'

export const where = (path) => {
  if (!path.startsWith(DATA_PREFIX)) return join(TRAINER, path)
  if (!DATA)
    throw new Error(
      `piano-data is not cloned beside or inside piano-trainer (or set PIANO_DATA): ${path}`,
    )
  return join(DATA, path.slice(DATA_PREFIX.length))
}

export const has = (path) =>
  path.startsWith(DATA_PREFIX) && !DATA ? false : existsSync(where(path))

export const read = (path) => {
  try {
    return has(path) ? readFileSync(where(path), 'utf8') : ''
  } catch {
    return ''
  }
}

export const section = (text, heading) => {
  const at = text.indexOf(heading)
  if (at < 0) return ''
  const body = text.slice(at)
  const end = body.indexOf('\n## ', heading.length)
  return (end < 0 ? body : body.slice(0, end)).trim()
}

export const nowFields = (plan) => {
  const now = /## Now\n\n([\s\S]*?)\n\n## /.exec(plan)?.[1] ?? ''
  return Object.fromEntries(
    [...now.matchAll(/^- (Loop|Session|Area|Item|Reached): ([\s\S]*?)(?=\n- |$)/gm)].map(
      (match) => [match[1], match[2].trim()],
    ),
  )
}

export const firstOpen = (plan, heading = '## Queue (open)') =>
  /^- \[ \] (.*)$/m.exec(section(plan, heading))?.[1] ?? ''
