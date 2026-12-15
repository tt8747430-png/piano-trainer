import { readFileSync, writeFileSync } from 'node:fs'

const version = process.argv[2]
if (!/^v\d+$/.test(version ?? '')) {
  console.log(
    'node scripts/ledger-published.mjs v1108  → the Pending lines move to the top of Changes with that version',
  )
  process.exit(1)
}
const path = 'piano-data/design/canvas/CHANGES.md'
const text = readFileSync(path, 'utf8')
const [head, rest] = text.split('## Pending\n')
const [pendingBlock, changes] = rest.split('## Changes\n')
const lines = pendingBlock.split('\n').filter((line) => line.startsWith('- '))
const published = lines.map((line) => line.replace(/(\*\*)?pending(\*\*)?\s*$/, version))
writeFileSync(
  path,
  `${head}## Pending\n\n## Changes\n\n${published.join('\n')}${published.length ? '\n' : ''}${changes.replace(/^\n+/, '')}`,
)
console.log(`${published.length} lines moved to Changes as ${version}`)
