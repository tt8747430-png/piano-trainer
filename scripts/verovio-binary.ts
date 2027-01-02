import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import type { Plugin } from 'vite'

const MODULE = createRequire(import.meta.url).resolve('verovio/wasm')
const BUILT = fileURLToPath(new URL('../node_modules/.cache/verovio/', import.meta.url))
const BINARY = `${BUILT}verovio.wasm`
const BEFORE_BINARY = 'function findWasmBinary(){return binaryDecode('
const AFTER_BINARY = ')}function getBinarySync'
const ZERO_BYTE = '\u0100'
const STARTED_BY = 'await instantiateAsync(wasmBinary,wasmBinaryFile,info)'

const FOLDER = '/data/'
const FONT_FILE = /\/data\/([\w-]+(?:\.css|\.xml|\/[\w-]+\.xml))\0/g
const MAIN_FONT = 'Bravura'
const SPARE_FONT = 'Leipzig'
const FONTS_APART = ['Petaluma', 'Leland']

interface FontFile {
  readonly font: string
  readonly name: string
  readonly glyph: string | undefined
  readonly from: number
  readonly to: number
}

const fontFilesIn = (binary: string): readonly FontFile[] =>
  [...binary.matchAll(FONT_FILE)].flatMap(({ index, 0: path, 1: name = '' }) => {
    const [font = '', glyph] = name.replace(/\.\w+$/, '').split('/')
    const from = index + path.length
    const to = binary.indexOf(FOLDER, from)
    return to < 0 || font === 'text' ? [] : [{ font, name, glyph, from, to }]
  })

const glyphsOf = (files: readonly FontFile[], font: string): ReadonlySet<string | undefined> =>
  new Set(files.filter((file) => file.font === font).map(({ glyph }) => glyph))

function emptied(binary: string, files: readonly FontFile[]): string {
  const kept: string[] = []
  let at = 0
  for (const { from, to } of files) {
    kept.push(binary.slice(at, from), '\0'.repeat(to - from))
    at = to
  }
  return kept.join('') + binary.slice(at)
}

function fontsApart(binary: string): {
  readonly binary: string
  readonly packs: ReadonlyMap<string, string>
} {
  const files = fontFilesIn(binary)
  const missing = [MAIN_FONT, SPARE_FONT, ...FONTS_APART].find(
    (font) => glyphsOf(files, font).size < 2,
  )
  if (missing) throw new Error(`${MODULE} no longer carries the font ${missing}`)
  const drawn = files.filter(({ name }) => name.endsWith('.xml'))
  const inMain = glyphsOf(files, MAIN_FONT)
  const packs = FONTS_APART.map((font): [string, string] => {
    const own = glyphsOf(files, font)
    const pack = drawn.filter(
      (file) => file.font === font || (file.font === SPARE_FONT && !own.has(file.glyph)),
    )
    return [
      font,
      JSON.stringify(
        Object.fromEntries(pack.map(({ name, from, to }) => [name, binary.slice(from, to)])),
      ),
    ]
  })
  const needed = ({ font, name, glyph }: FontFile) =>
    name.endsWith('.xml') &&
    (font === MAIN_FONT || (font === SPARE_FONT && (glyph === undefined || !inMain.has(glyph))))
  return {
    binary: emptied(
      binary,
      files.filter((file) => !needed(file)),
    ),
    packs: new Map(packs),
  }
}

function splitModule(): {
  readonly code: string
  readonly built: ReadonlyMap<string, Buffer>
} {
  const source = readFileSync(MODULE, 'utf8')
  const from = source.indexOf(BEFORE_BINARY)
  const to = source.indexOf(AFTER_BINARY, from)
  if (from < 0 || to < 0 || !source.includes(STARTED_BY))
    throw new Error(
      `${MODULE} no longer carries its binary the way scripts/verovio-binary.ts reads`,
    )
  const letters = String(runInNewContext(source.slice(from + BEFORE_BINARY.length, to)))
  const { binary, packs } = fontsApart(letters.replaceAll(ZERO_BYTE, '\0'))
  const code = [
    source.slice(0, from),
    'function findWasmBinary(){return binaryUrl',
    source.slice(to + 1),
  ]
    .join('')
    .replace(STARTED_BY, () => 'await WebAssembly.instantiateStreaming(fetch(binaryUrl),info)')
  const packFile = (font: string) => `${BUILT}${font}.json`
  const fonts = [...packs.keys()]
  return {
    code: [
      `import binaryUrl from ${JSON.stringify(`${BINARY}?url`)}`,
      ...fonts.map((font) => `import ${font} from ${JSON.stringify(`${packFile(font)}?url`)}`),
      code,
      `export const fontPacks = { ${fonts.join(', ')} }`,
    ].join('\n'),
    built: new Map([
      [BINARY, Buffer.from(binary, 'latin1')],
      ...[...packs].map(([font, pack]): [string, Buffer] => [packFile(font), Buffer.from(pack)]),
    ]),
  }
}

export function verovioBinary(): Plugin {
  return {
    name: 'verovio-binary',
    enforce: 'pre',
    config: () => ({ optimizeDeps: { exclude: ['verovio/wasm'] } }),
    load(id) {
      if (id.split('?')[0] !== MODULE) return undefined
      const { code, built } = splitModule()
      mkdirSync(BUILT, { recursive: true })
      for (const [file, bytes] of built)
        if (!existsSync(file) || !readFileSync(file).equals(bytes)) writeFileSync(file, bytes)
      return code
    },
  }
}
