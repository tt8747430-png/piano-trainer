import type { VerovioToolkit } from 'verovio/esm'
import type { ChordPrint } from '@/shared/lib/music'
import { textScale, type TextStyle } from '@/shared/lib/text-style'
import type { NotationStyle } from '@/shared/lib/notation'
import { GAP_SPACES } from '../size'

const MNUM_INTERVAL = { every: 1, five: 5, ten: 10, system: 0, none: 0 } as const

export interface PageSetup {
  readonly width: number
  readonly height: number
  readonly margins: {
    readonly top: number
    readonly bottom: number
    readonly left: number
    readonly right: number
  }
  readonly staffMm: number
  readonly staffSpace: number
  readonly systemSpace: number
  readonly noteSpacing: number
  readonly measureNumbers: 'every' | 'five' | 'ten' | 'system' | 'none'
  readonly hideEmpty: 'never' | 'afterFirst' | 'always'
  readonly stretchLastPast: number
  readonly pageNumbers: boolean
  readonly chordPrint: ChordPrint
  readonly style: NotationStyle
  readonly text: TextStyle
  readonly font: 'Bravura' | 'Petaluma' | 'Leland'
  readonly systemBars?: number | undefined
}

const PER_MM = 10
const LYRIC_SIZE = 4.5

const LINES = { staffLineWidth: 0.26, ledgerLineThickness: 0.29 } as const

const HALF_SPACES = 2
const CROTCHET_FOUR_SPACES = 0.41

const ENGRAVING = {
  spacingNonLinear: 0.5,
  slurEndpointThickness: 0.083 * HALF_SPACES,
  slurMidpointThickness: 0.2 * HALF_SPACES,
  tieEndpointThickness: 0.125 * HALF_SPACES,
  tieMidpointThickness: 0.25 * HALF_SPACES,
  tieMinLength: 1.5 * HALF_SPACES,
  stemWidth: 0.12 * HALF_SPACES,
  topMarginArtic: 0.5 * HALF_SPACES,
  bottomMarginArtic: 0.5 * HALF_SPACES,
  hairpinThickness: HALF_SPACES / 6,
  dynamDist: 3 * HALF_SPACES,
} as const

function pageOptions(page: PageSetup): Record<string, unknown> {
  const mm = (value: number) => Math.round(value * PER_MM)
  const unit = (page.staffMm * PER_MM) / 8
  return {
    scale: 100,
    pageWidth: mm(page.width),
    pageHeight: mm(page.height),
    pageMarginTop: mm(page.margins.top),
    pageMarginBottom: mm(page.margins.bottom),
    pageMarginLeft: mm(page.margins.left),
    pageMarginRight: mm(page.margins.right),
    adjustPageHeight: false,
    adjustPageWidth: false,
    unit,
    spacingStaff: Math.round(page.staffSpace * 2),
    spacingSystem: Math.round(page.systemSpace * 2),
    spacingLinear: CROTCHET_FOUR_SPACES * (0.5 + page.noteSpacing),
    breaks: page.systemBars ? 'line' : 'auto',
    condense: page.hideEmpty === 'never' ? 'none' : 'auto',
    condenseFirstPage: page.hideEmpty === 'always',
    mnumInterval: MNUM_INTERVAL[page.measureNumbers],
    minLastJustification: page.stretchLastPast,
    header: 'auto',
    footer: page.pageNumbers ? 'auto' : 'none',
    svgViewBox: true,
    svgRemoveXlink: true,
    font: page.font,
    lyricSize: LYRIC_SIZE * textScale(page.text, 'words'),
    ...LINES,
    ...ENGRAVING,
  }
}

export interface EngraveOptions {
  readonly width?: number | undefined
  readonly scale: number
  readonly pageHeight?: number | undefined
  readonly braced?: boolean | undefined
  readonly gap?: number | undefined
  readonly font?: PageSetup['font'] | undefined
  readonly words?: number | undefined
  readonly page?: PageSetup | undefined
  readonly numbered?: boolean | undefined
  readonly natural?: boolean | undefined
  readonly lines?: boolean | undefined
  readonly tall?: boolean | undefined
}

const SCALE_PER_ONE = 1000 / 18
const BRACE_ROOM = 60
const UNBOUNDED = 60_000

function verovioOptions({
  width,
  scale,
  pageHeight,
  braced = true,
  gap = GAP_SPACES,
  words = 1,
  numbered = false,
  font = 'Bravura',
}: EngraveOptions): Record<string, unknown> {
  const verovioScale = Math.max(1, Math.round(scale * SCALE_PER_ONE))
  const units = (css: number) => (css * 100) / verovioScale
  return {
    scale: verovioScale,
    pageWidth: width === undefined ? UNBOUNDED : Math.round(units(width)),
    pageHeight: pageHeight === undefined ? 60_000 : Math.round(units(pageHeight)),
    adjustPageHeight: pageHeight === undefined,
    adjustPageWidth: width === undefined,
    breaks: pageHeight === undefined ? (width === undefined ? 'none' : 'encoded') : 'auto',
    minLastJustification: 0,
    pageMarginLeft: braced ? BRACE_ROOM : 0,
    pageMarginRight: 0,
    pageMarginTop: 0,
    pageMarginBottom: 0,
    header: pageHeight === undefined ? 'none' : 'auto',
    footer: 'none',
    svgViewBox: true,
    svgRemoveXlink: true,
    mnumInterval: numbered ? 1 : 0,
    font,
    unit: 9,
    spacingStaff: Math.round(gap * 2),
    spacingSystem: 4,
    spacingLinear: CROTCHET_FOUR_SPACES,
    condense: 'auto',
    condenseFirstPage: false,
    lyricSize: LYRIC_SIZE * words,
    ...LINES,
    ...ENGRAVING,
  }
}

let toolkit: Promise<VerovioToolkit> | undefined

export function loadToolkit(): Promise<VerovioToolkit> {
  toolkit ??= Promise.all([import('verovio/wasm'), import('verovio/esm')]).then(
    async ([wasm, { VerovioToolkit }]) =>
      VerovioToolkit.instances[0] ?? new VerovioToolkit(await wasm.default()),
  )
  return toolkit
}

export async function engraveMei(mei: string, options: EngraveOptions): Promise<string[]> {
  const verovio = await loadToolkit()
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
  const pages = Array.from({ length: verovio.getPageCount() }, (_, page) =>
    verovio.renderToSVG(page + 1),
  )
  return options.page?.pageNumbers ? pages.map(footless) : pages
}

function footless(svg: string): string {
  const foot = svg.indexOf('class="pgFoot')
  const start = foot < 0 ? -1 : svg.lastIndexOf('<g', foot)
  if (start < 0) return svg
  const tags = /<g[\s>]|<\/g>/g
  tags.lastIndex = start
  let open = 0
  for (let tag = tags.exec(svg); tag; tag = tags.exec(svg)) {
    open += tag[0] === '</g>' ? -1 : 1
    if (open === 0) return svg.slice(0, start) + svg.slice(tags.lastIndex)
  }
  return svg
}
