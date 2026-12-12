import { copyFileSync, existsSync, globSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'

const CACHE = new URL('../../../node_modules/.cache/dc-runtime.js', import.meta.url).pathname

export const runtimePath = () => {
  const given = process.env.RT
  if (given) {
    mkdirSync(dirname(CACHE), { recursive: true })
    if (given !== CACHE) copyFileSync(given, CACHE)
    return given
  }
  if (existsSync(CACHE)) return CACHE
  const found = globSync('/tmp/claude-*/s/*/scratchpad/live/artifact-type/dc-runtime.js')[0]
  if (found) {
    mkdirSync(dirname(CACHE), { recursive: true })
    copyFileSync(found, CACHE)
    return CACHE
  }
  console.error(
    'No canvas runtime: read the Design artifact type once (Artifact read, type_url) and pass its dc-runtime.js as RT=<path>.',
  )
  process.exit(1)
}

export const runtime = () => readFileSync(runtimePath(), 'utf8')
