import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

export const needsApp = true

const SCORE = /\.(mscz|mscx|mxl|musicxml|xml|mid|midi)$/i
const scores = (dir) =>
  readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) return scores(path)
      return SCORE.test(name) ? [path] : []
    })

export async function run(vite, [given]) {
  if (!given) throw new Error('Usage: npm run corpus -- <folder>')
  const folder = resolve(given)

  const { importLosses } = await vite.ssrLoadModule('/src/features/files/testing/import-check.ts')
  const found = scores(folder)
  if (found.length === 0) throw new Error(`no score in ${folder}`)
  let lossy = 0
  for (const path of found) {
    const losses = await importLosses(new Uint8Array(readFileSync(path)), path)
    if (!losses.length) continue
    lossy += 1
    console.log(`${relative(folder, path)}: ${losses.join('; ')}`)
  }
  console.log(`${found.length - lossy} of ${found.length} scores whole`)
  process.exitCode = lossy ? 1 : 0
}
