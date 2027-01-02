import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import type { Plugin } from 'vite'

const MODULE = createRequire(import.meta.url).resolve('verovio/wasm')
const BINARY = fileURLToPath(
  new URL('../node_modules/.cache/verovio/verovio.wasm', import.meta.url),
)
const BEFORE_BINARY = 'function findWasmBinary(){return binaryDecode('
const AFTER_BINARY = ')}function getBinarySync'
const ZERO_BYTE = '\u0100'
const UNUSED_FONTS = ['Gootville', 'Liberation']
const FONT_FILE = /(?<=base64,)[A-Za-z0-9+/=\n]+/g
const STARTED_BY = 'await instantiateAsync(wasmBinary,wasmBinaryFile,info)'

function withoutUnusedFonts(binary: string): string {
  return UNUSED_FONTS.reduce((left, font) => {
    const from = left.indexOf(`/data/${font}.css`)
    const to = left.indexOf('/data/', from + 1)
    if (from < 0 || to < 0) throw new Error(`${MODULE} no longer carries the font ${font}`)
    const sheet = left.slice(from, to).replace(FONT_FILE, (file) => 'A'.repeat(file.length))
    return left.slice(0, from) + sheet + left.slice(to)
  }, binary)
}

function splitModule(): { readonly code: string; readonly binary: Buffer } {
  const source = readFileSync(MODULE, 'utf8')
  const from = source.indexOf(BEFORE_BINARY)
  const to = source.indexOf(AFTER_BINARY, from)
  if (from < 0 || to < 0 || !source.includes(STARTED_BY))
    throw new Error(
      `${MODULE} no longer carries its binary the way scripts/verovio-binary.ts reads`,
    )
  const letters = String(runInNewContext(source.slice(from + BEFORE_BINARY.length, to)))
  const binary = Buffer.from(withoutUnusedFonts(letters.replaceAll(ZERO_BYTE, '\0')), 'latin1')
  const code = [
    source.slice(0, from),
    'function findWasmBinary(){return binaryUrl',
    source.slice(to + 1),
  ]
    .join('')
    .replace(STARTED_BY, () => 'await WebAssembly.instantiateStreaming(fetch(binaryUrl),info)')
  return { code: `import binaryUrl from ${JSON.stringify(`${BINARY}?url`)}\n${code}`, binary }
}

export function verovioBinary(): Plugin {
  return {
    name: 'verovio-binary',
    enforce: 'pre',
    config: () => ({ optimizeDeps: { exclude: ['verovio/wasm'] } }),
    load(id) {
      if (id.split('?')[0] !== MODULE) return undefined
      const { code, binary } = splitModule()
      if (existsSync(BINARY) && readFileSync(BINARY).equals(binary)) return code
      mkdirSync(dirname(BINARY), { recursive: true })
      writeFileSync(BINARY, binary)
      return code
    },
  }
}
