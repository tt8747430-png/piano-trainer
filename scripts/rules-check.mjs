import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../', import.meta.url).pathname
const read = (path) => readFileSync(join(root, path), 'utf8')
const problems = []

const docs = [
  'piano-data/CLAUDE.md',
  'piano-data/RULES.md',
  'docs/design/specs/loop-plan.md',
  ...readdirSync(join(root, 'piano-data/.claude/skills')).flatMap((skill) => {
    const dir = join('piano-data/.claude/skills', skill)
    if (!statSync(join(root, dir)).isDirectory()) return []
    const refs = existsSync(join(root, dir, 'references'))
      ? readdirSync(join(root, dir, 'references'))
          .filter((name) => name.endsWith('.md') && name !== 'feedback-log.md')
          .map((name) => join(dir, 'references', name))
      : []
    return existsSync(join(root, dir, 'SKILL.md')) ? [join(dir, 'SKILL.md'), ...refs] : refs
  }),
]

const EXAMPLES = new Set(['scripts/tool.sh', 'scripts/helper.py'])
const PATH = /`((?:\.claude|docs|design|src|scripts|piano-data)\/[A-Za-z0-9_./-]+?)`/g
for (const doc of docs) {
  for (const [, path] of read(doc).matchAll(PATH)) {
    const clean = path.replace(/[.,:;]$/, '')
    if (/[<*]/.test(clean) || EXAMPLES.has(clean)) continue
    const skill = /^piano-data\/\.claude\/skills\/[^/]+/.exec(doc)?.[0]
    const found = existsSync(join(root, clean)) || (skill && existsSync(join(root, skill, clean)))
    if (!found) problems.push(`${doc}: names ${clean}, which does not exist`)
  }
}

const GONE = /`(\.scratch\/[^`]*)`/g
for (const doc of docs.filter((each) => !/feedback-log|writing-skills/.test(each))) {
  for (const line of read(doc).split('\n')) {
    if (/Elsewhere|\bno\b|nothing|Task 2 from/i.test(line)) continue
    for (const [, path] of line.matchAll(GONE))
      problems.push(`${doc}: names ${path}, a folder this repo no longer has`)
  }
}

const map = JSON.parse(read('docs/design/specs/read-map.json')).tags
for (const [tag, paths] of Object.entries(map)) {
  for (const entry of paths) {
    const path = entry.split(' (')[0]
    if (!existsSync(join(root, path))) problems.push(`read-map [${tag}]: ${path} does not exist`)
  }
}

const queue = read('docs/design/specs/loop-plan.md').split('## Queue')[1] ?? ''
for (const line of queue.split('\n').filter((each) => each.startsWith('- [ ]'))) {
  const tags = [...line.matchAll(/\[([a-z]+)\]/g)].map((match) => match[1])
  if (!tags.length) problems.push(`loop-plan: an open item has no tags: ${line.slice(6, 80)}`)
  for (const tag of tags)
    if (!map[tag]) problems.push(`loop-plan: [${tag}] has no entry in read-map.json`)
}

console.log(problems.length ? problems.join('\n') : 'rules ok')
process.exitCode = problems.length ? 1 : 0
