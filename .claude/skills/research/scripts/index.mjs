// Writes the indexes of piano-data/example-data, so a section is found by its line and a reference by its name.
//   piano-data/example-data/INDEX.md          every top folder and its subfolders, with file counts
//   piano-data/example-data/research/<app>/INDEX.md   every Markdown file's headings with line numbers
// Usage (from piano-trainer's root): node .claude/skills/research/scripts/index.mjs
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const TRAINER = resolve(fileURLToPath(new URL('../../../..', import.meta.url)))
const DATA = resolve(TRAINER, '..', 'piano-data', 'example-data')
const RESEARCH = join(DATA, 'research')
const SKIP = new Set(['.DS_Store', '.git', 'node_modules', '__pycache__'])
const BY = 'Written by `node .claude/skills/research/scripts/index.mjs` in piano-trainer; run it again after adding files.'

const entries = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => !SKIP.has(entry.name))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))

const walk = (dir) =>
  entries(dir).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? walk(path) : [path]
  })

const headings = (text) => {
  let fenced = false
  return text.split('\n').flatMap((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
    const match = !fenced && /^(#{1,3})\s+(.*)$/.exec(line)
    return match ? [`${'  '.repeat(match[1].length - 1)}- ${match[2].trim()} (line ${index + 1})`] : []
  })
}

const researchIndex = (app) => {
  const dir = join(RESEARCH, app)
  const docs = walk(dir).filter((path) => path.endsWith('.md') && !path.endsWith('/INDEX.md'))
  const parts = docs.map((path) => {
    const text = readFileSync(path, 'utf8')
    const list = headings(text)
    return [`## ${relative(dir, path)} (${text.split('\n').length} lines)`, '', ...(list.length ? list : ['- (no headings)'])].join('\n')
  })
  writeFileSync(
    join(dir, 'INDEX.md'),
    `# ${app}: every research file and its headings\n\n${BY} Read a section by its line, never a file whole.\n\n${parts.join('\n\n')}\n`,
  )
  return docs.length
}

const size = (path) => {
  const files = walk(path)
  const bytes = files.reduce((sum, file) => sum + statSync(file).size, 0)
  return `${files.length} files, ${(bytes / 1048576).toFixed(1)} MB`
}

const top = entries(DATA)
  .filter((entry) => entry.isDirectory())
  .map((entry) => {
    const dir = join(DATA, entry.name)
    const subs = entries(dir).filter((sub) => sub.isDirectory())
    const rows = subs.map((sub) => `| \`${sub.name}/\` | ${size(join(dir, sub.name))} |`)
    return [`## ${entry.name}/ (${size(dir)})`, '', '| Folder | Holds |', '|---|---|', ...rows].join('\n')
  })
writeFileSync(
  join(DATA, 'INDEX.md'),
  `# example-data: what is where\n\n${BY}\nWhat each folder is for: the \`research\` skill in piano-trainer. Research: \`research/README.md\`, then \`research/<app>/INDEX.md\`.\n\n${top.join('\n\n')}\n`,
)

const apps = entries(RESEARCH).filter((entry) => entry.isDirectory())
const counted = apps.map((entry) => `${entry.name} ${researchIndex(entry.name)}`)
console.log(`example-data/INDEX.md written; research indexes: ${counted.join(', ')}`)
