import { execFileSync } from 'node:child_process'

const [board, ...states] = process.argv.slice(2)
if (!board) {
  console.log(
    'node states.mjs <Board> ["State name" …]  → <OUT>/<Board>-<n>.jpg, the board at rest first, each state after (half scale)',
  )
  process.exit(1)
}
const out = `${process.env.OUT ?? '/tmp'}/${board}`
const steps = [{ wait: 3000 }, { shot: 1 }, ...states.flatMap((state) => [{ state }, { shot: 1 }])]
const laptop = board.includes('Laptop')
execFileSync(
  'node',
  [
    new URL('run.mjs', import.meta.url).pathname,
    board,
    laptop ? '1950' : '520',
    laptop ? '1250' : '1000',
    JSON.stringify(steps),
    out,
  ],
  { stdio: 'inherit', env: { ...process.env, CSP: '1', JPG: '1', DSF: process.env.DSF ?? '0.5' } },
)
console.log(
  [`${out}-0.jpg (rest)`, ...states.map((state, at) => `${out}-${at + 1}.jpg (${state})`)].join(
    '\n',
  ),
)
