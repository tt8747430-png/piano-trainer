// Imports every score under a folder and reports each one that loses a note or a word,
// in the import or in its MusicXML export.  Usage: npm run corpus -- <folder>
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const TRAINER = resolve(fileURLToPath(new URL('..', import.meta.url)))
const args = process.argv.slice(2)
const fail = (message) => {
  console.log(message)
  process.exit(1)
}
const USAGE = 'npm run corpus -- <folder>'
const folder = args[0] ? resolve(args[0]) : fail(USAGE)
const SCORE = /\.(mscz|mscx|mxl|musicxml)$/i
const scores = (dir) =>
  readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) return scores(path)
      return SCORE.test(name) ? [path] : []
    })
const { createServer } = await import('vite')
const vite = await createServer({
  root: TRAINER,
  mode: 'test',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
try {
  const { importLosses } = await vite.ssrLoadModule('/src/features/files/testing/import-check.ts')
  const found = scores(folder)
  let lossy = 0
  for (const path of found) {
    const losses = await importLosses(new Uint8Array(readFileSync(path)), path)
    if (!losses.length) continue
    lossy += 1
    console.log(`${relative(folder, path)}: ${losses.join('; ')}`)
  }
  console.log(`${found.length - lossy} of ${found.length} scores whole`)
  process.exitCode = lossy ? 1 : 0
} finally {
  await vite.close()
}
