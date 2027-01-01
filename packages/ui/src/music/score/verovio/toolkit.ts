import type { DividerSides } from '../../SystemDividers'
import type { BarNumberLook, BarNumbering } from '../bar-labels'
import type { VerovioToolkit } from 'verovio/esm'
import type { ChordPrint, TempoLook } from '@piano/music'
import {
  NOTATION_STYLE,
  pageTextOf,
  textScale,
  type BarsPerSystem,
  type NotationStyle,
  type StyleLayers,
} from '@piano/music/notation'
import { BRACE_SPACES, GAP_SPACES } from '../size'

const BAR_NUMBER_INTERVAL = { every: 1, five: 5, ten: 10, system: 0, none: 0 } as const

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
  readonly systemDividers: DividerSides
  readonly noteSpacing: number
  readonly barNumbers: BarNumbering
  readonly barNumberFrame: BarNumberLook['frame']
  readonly hideEmpty: 'never' | 'afterFirst' | 'always'
  readonly stretchLastPast: number
  readonly barsPerSystem: BarsPerSystem
  readonly chordPrint: ChordPrint
  readonly tempoLook: TempoLook
  readonly style: NotationStyle
  readonly styles: StyleLayers
  readonly font: 'Bravura' | 'Petaluma' | 'Leland'
}

const DIVIDERS = { none: 'none', left: 'left', both: 'left-right' } as const

export const PER_MM = 100
const OPTION_PER_MM = 10
export const LYRIC_SIZE = 4.5

const HALF_SPACES = 2
const CROTCHET_FOUR_SPACES = 0.41

const ENGRAVING = {
  tieMinLength: 1.5 * HALF_SPACES,
} as const

function engravingOf(style: NotationStyle | undefined): Record<string, unknown> {
  const {
    stemThickness,
    beamSlant,
    tieThickness,
    slurThickness,
    slurCurvature,
    graceScale,
    ledgerThickness,
    ledgerLength,
    articulationDistance,
    dynamicsDistance,
    hairpinThickness,
    hairpinOpening,
    multiRestStyle,
    chordDistance,
    lyricsDistance,
    verseGap,
    extenderThickness,
    wordGap,
    fingeringSize,
    barlineThickness,
    endingLineThickness,
    durationSpacing,
    staffLineThickness,
    bracketThickness,
  } = style ?? NOTATION_STYLE
  const flat = slurCurvature === 'flat'
  return {
    ...ENGRAVING,
    stemWidth: stemThickness * HALF_SPACES,
    tieMidpointThickness: tieThickness * HALF_SPACES,
    tieEndpointThickness: Math.min(THICKEST_END, (tieThickness / 2) * HALF_SPACES),
    slurMidpointThickness: Math.max(
      THINNEST_SLUR,
      slurThickness * (flat ? 5 / 6 : 1) * HALF_SPACES,
    ),
    slurEndpointThickness: Math.min(THICKEST_END, slurThickness * SLUR_END_SHARE * HALF_SPACES),
    slurCurveFactor: flat ? FLAT_SLUR_CURVE : 1,
    beamMaxSlope: beamSlant === 'flat' ? 0 : BEAM_SLOPE,
    graceFactor: graceScale / 100,
    ledgerLineThickness: ledgerThickness * HALF_SPACES,
    ledgerLineExtension: ledgerLength * HALF_SPACES,
    topMarginArtic: articulationDistance * HALF_SPACES,
    bottomMarginArtic: articulationDistance * HALF_SPACES,
    dynamDist: dynamicsDistance * HALF_SPACES,
    svgAdditionalAttribute: [
      'dynam@vo',
      'dynam@ho',
      'hairpin@vo',
      'hairpin@ho',
      'dir@vo',
      'dir@ho',
      'octave@ho',
      'bracketSpan@ho',
      'bracketSpan@label',
      'lv@ho',
      'gliss@ho',
      'gliss@vo',
      'arpeg@vo',
      'pedal@vo',
      'pedal@ho',
    ],
    hairpinThickness: hairpinThickness * HALF_SPACES,
    hairpinSize: hairpinOpening * HALF_SPACES,
    multiRestStyle: multiRestStyle === 'symbols' ? 'symbols' : 'default',
    harmDist: chordDistance * HALF_SPACES,
    lyricTopMinMargin: lyricsDistance * HALF_SPACES,
    lyricHeightFactor: verseGap / 100,
    lyricLineThickness: extenderThickness * HALF_SPACES,
    lyricWordSpace: (wordGap + TEXT_FONT_WIDER) * HALF_SPACES,
    fingeringScale: fingeringSize / 100,
    barLineWidth: barlineThickness * HALF_SPACES,
    repeatEndingLineThickness: endingLineThickness * HALF_SPACES,
    spacingNonLinear: durationSpacing / 100,
    staffLineWidth: staffLineThickness * HALF_SPACES,
    bracketThickness: bracketThickness * HALF_SPACES,
  }
}

const TEXT_FONT_WIDER = 0.7
const SLUR_END_SHARE = 5 / 12
const THICKEST_END = 0.25
const THINNEST_SLUR = 0.2
const FLAT_SLUR_CURVE = 0.4
const BEAM_SLOPE = 10

const UNDER_HEAD = 6
const OVER_CHORDS = 2

function pageOptions(page: PageSetup): Record<string, unknown> {
  const mm = (value: number) => Math.round(value * OPTION_PER_MM)
  const unit = (page.staffMm * OPTION_PER_MM) / 8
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
    systemDivider: DIVIDERS[page.systemDividers],
    spacingLinear: CROTCHET_FOUR_SPACES * (0.5 + page.noteSpacing),
    breaks: 'auto',
    condense: page.hideEmpty === 'never' ? 'encoded' : 'auto',
    condenseFirstPage: page.hideEmpty !== 'afterFirst',
    mnumInterval: BAR_NUMBER_INTERVAL[page.barNumbers],
    minLastJustification: page.stretchLastPast,
    header: 'encoded',
    bottomMarginHeader: UNDER_HEAD,
    topMarginHarm: OVER_CHORDS,
    footer: 'encoded',
    svgViewBox: true,
    svgRemoveXlink: true,
    font: page.font,
    lyricSize: LYRIC_SIZE * textScale(pageTextOf(page.styles), 'words'),
    ...engravingOf(page.style),
  }
}

export interface EngraveOptions {
  readonly width?: number | undefined
  readonly scale: number
  readonly braced?: boolean | undefined
  readonly gap?: number | undefined
  readonly spread?: number | undefined
  readonly font?: PageSetup['font'] | undefined
  readonly words?: number | undefined
  readonly page?: PageSetup | undefined
  readonly natural?: boolean | undefined
  readonly lines?: boolean | undefined
  readonly tall?: boolean | undefined
  readonly style?: NotationStyle | undefined
}

const UNITS_PER_SPACE = 18
const SCALE_PER_ONE = 1000 / UNITS_PER_SPACE
const LAST_BARLINE = 1
const BRACE_ROOM = BRACE_SPACES * UNITS_PER_SPACE
const UNBOUNDED = 60_000

function verovioOptions({
  width,
  scale,
  braced = true,
  gap = GAP_SPACES,
  spread = 1,
  words = 1,
  font = 'Bravura',
  style,
}: EngraveOptions): Record<string, unknown> {
  const verovioScale = Math.max(1, Math.round(scale * SCALE_PER_ONE))
  const units = (css: number) => (css * 100) / verovioScale
  return {
    scale: verovioScale,
    pageWidth: width === undefined ? UNBOUNDED : Math.floor(units(width - LAST_BARLINE)),
    pageHeight: UNBOUNDED,
    adjustPageHeight: true,
    adjustPageWidth: width === undefined,
    breaks: width === undefined ? 'none' : 'encoded',
    minLastJustification: 0,
    pageMarginLeft: braced ? BRACE_ROOM : 0,
    pageMarginRight: 0,
    pageMarginTop: 0,
    pageMarginBottom: 0,
    header: 'none',
    footer: 'none',
    svgViewBox: true,
    svgRemoveXlink: true,
    mnumInterval: 0,
    font,
    unit: 9,
    spacingStaff: Math.round(gap * 2),
    spacingSystem: 4,
    spacingLinear: CROTCHET_FOUR_SPACES * spread,
    condense: 'auto',
    condenseFirstPage: false,
    lyricSize: LYRIC_SIZE * words,
    ...engravingOf(style),
  }
}

let toolkit: Promise<VerovioToolkit> | undefined

export function loadToolkit(): Promise<VerovioToolkit> {
  toolkit ??= Promise.all([import('verovio/wasm'), import('verovio/esm')])
    .then(
      async ([wasm, { VerovioToolkit }]) =>
        VerovioToolkit.instances[0] ?? new VerovioToolkit(await wasm.default()),
    )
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
