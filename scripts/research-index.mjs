import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = new URL('../piano-data/research/', import.meta.url).pathname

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
    `# ${app}: every research file and its headings\n\nWritten by \`scripts/research-index.mjs\`; read a section by its line, never a file whole.\n\n${parts.join('\n\n')}\n`,
  )
  console.log(app, parts.length)
}
