import { VerovioToolkit } from 'verovio/esm'
import createVerovioModule from 'verovio/wasm'
import { pageOptions, verovioOptions, type EngraveOptions } from './engrave-options'

let toolkit: Promise<VerovioToolkit> | undefined

export function loadToolkit(): Promise<VerovioToolkit> {
  toolkit ??= createVerovioModule()
    .then((module) => VerovioToolkit.instances[0] ?? new VerovioToolkit(module))
    .catch((error: unknown) => {
      toolkit = undefined
      throw error
    })
  return toolkit
}

export async function engraveMei(mei: string, options: EngraveOptions): Promise<string[]> {
  const verovio = await loadToolkit()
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
