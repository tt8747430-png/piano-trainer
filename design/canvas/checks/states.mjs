import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)
const [list, ...states] = process.argv.slice(2)
if (!list) {
  console.log(
    'node states.mjs <Board>[,<Board>…] ["State name" …]  → <OUT>/<Board>-<n>.jpg: each board at rest, then each state (half scale), boards shot at once',
  )
  process.exit(1)
}
const steps = JSON.stringify([
  { wait: 3000 },
  { shot: 1 },
  ...states.flatMap((state) => [{ state }, { shot: 1 }]),
])
const shoot = async (board) => {
  const out = `${process.env.OUT ?? '/tmp'}/${board}`
  const laptop = board.includes('Laptop')
  const { stdout } = await run(
    'node',
    [
      new URL('run.mjs', import.meta.url).pathname,
      board,
      laptop ? '1950' : '520',
      laptop ? '1250' : '1000',
      steps,
      out,
    ],
    {
      env: { ...process.env, CSP: '1', JPG: '1', DSF: process.env.DSF ?? '0.5' },
      maxBuffer: 1 << 26,
    },
  )
  const errors = stdout.split('\n').filter((line) => line.startsWith('ERR'))
  return [
    `${out}-0.jpg (rest)`,
    ...states.map((state, at) => `${out}-${at + 1}.jpg (${state})`),
    ...errors,
  ].join('\n')
}
console.log((await Promise.all(list.split(',').map(shoot))).join('\n'))
