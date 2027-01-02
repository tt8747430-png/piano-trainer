import { VerovioToolkit } from 'verovio/esm'
import createVerovioModule, { fontPacks, type VerovioModule } from 'verovio/wasm'
import { pageOptions, verovioOptions, type EngraveOptions } from './engrave-options'

interface Engraver {
  readonly verovio: VerovioToolkit
  readonly addFont: (font: string) => Promise<void>
}

const ENCODER = new TextEncoder()

async function addPack(module: VerovioModule, pack: string): Promise<void> {
  const answer = await fetch(pack)
  if (!answer.ok) throw new Error(`The music font ${pack} could not be loaded`)
  const files: Readonly<Record<string, string>> = await answer.json()
  for (const [name, text] of Object.entries(files)) {
    const path = `/data/${name}`
    module.FS_unlink(path)
    module.FS_createDataFile(path, null, ENCODER.encode(text), true, true, true)
  }
}

async function startEngraver(): Promise<Engraver> {
  const module = await createVerovioModule()
  const verovio = VerovioToolkit.instances[0] ?? new VerovioToolkit(module)
  const added = new Map<string, Promise<void>>()
  return {
    verovio,
    addFont: (font) => {
      const pack = fontPacks[font]
      if (pack === undefined) return Promise.resolve()
      const coming =
        added.get(font) ??
        addPack(module, pack).catch((error: unknown) => {
          added.delete(font)
          throw error
        })
      added.set(font, coming)
      return coming
    },
  }
}

let engraver: Promise<Engraver> | undefined

export function loadEngraver(): Promise<Engraver> {
  engraver ??= startEngraver().catch((error: unknown) => {
    engraver = undefined
    throw error
  })
  return engraver
}

export async function engraveMei(mei: string, options: EngraveOptions): Promise<string[]> {
  const { verovio, addFont } = await loadEngraver()
  const font = options.page?.font ?? options.font
  if (font) await addFont(font)
  verovio.resetOptions()
  verovio.setOptions(
    options.page
      ? {
          ...pageOptions(options.page),
          noJustification: options.natural === true,
          justifyVertically: options.tall === true,
          ...(options.lines ? { breaks: 'line' } : {}),
        }
      : verovioOptions(options),
  )
  if (!verovio.loadData(mei))
    throw new Error(`Verovio could not read the score: ${verovio.getLog()}`)
  return Array.from({ length: verovio.getPageCount() }, (_, page) => verovio.renderToSVG(page + 1))
}
