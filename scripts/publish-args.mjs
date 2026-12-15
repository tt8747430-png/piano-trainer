import { existsSync, readFileSync } from 'node:fs'

const ROOT = new URL('..', import.meta.url).pathname
const LEDGER = readFileSync(`${ROOT}piano-data/design/canvas/CHANGES.md`, 'utf8')
const URL_ = /https:\/\/claude\.ai\/artifact\/\w+/.exec(LEDGER)[0]
const PAGE = 'project/Editor.dc.html'
const pending = (LEDGER.split('## Pending')[1] ?? '').split('\n## ')[0]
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
  (name) => !existsSync(`${ROOT}piano-data/design/canvas/practice/project/${name}.dc.html`),
)
const files = Object.fromEntries(
  [...boards]
    .map((name) => `project/${name}.dc.html`)
    .filter((path) => path !== PAGE && !missing.includes(path.slice(8, -8)))
    .map((path) => [path, path]),
)
console.log(`${lines.length} pending line(s); boards: ${[...boards].join(', ') || 'none'}`)
if (missing.length) console.log(`not a board, left out: ${missing.join(', ')}`)
console.log(
  JSON.stringify(
    {
      url: URL_,
      root: `${ROOT}piano-data/design/canvas/practice`,
      file_path: `${ROOT}piano-data/design/canvas/practice/${PAGE}`,
      files,
    },
    null,
    1,
  ),
)
console.log('then: node scripts/ledger-published.mjs v<version>')
