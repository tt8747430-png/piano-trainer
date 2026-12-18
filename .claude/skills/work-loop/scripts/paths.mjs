import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const TRAINER = resolve(fileURLToPath(new URL('../../../..', import.meta.url)))

export const PLAN = '.claude/loop/plan.md'
export const DONE = '.claude/loop/done.md'

export const where = (path) => join(TRAINER, path)

export const has = (path) => existsSync(where(path))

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
    [
      ...now.matchAll(
        /^- (Loop|Session|Area|Item|Reached|Checklist|Steps): ([\s\S]*?)(?=\n- |$)/gm,
      ),
    ].map((match) => [match[1], match[2].trim()]),
  )
}

export const firstOpen = (plan, heading = '## Queue (open)') =>
  /^- \[ \] (.*)$/m.exec(section(plan, heading))?.[1] ?? ''
