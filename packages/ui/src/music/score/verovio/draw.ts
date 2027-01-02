import { drawStemlets, featherBeams, liftBeams, liftTies } from './svg-beams'
import { markPitchClasses, nameHeads } from './svg-note-names'
import { writtenNotes } from './written-notes'
import { frameBarNumbers, liftBarNumbers, placePassageNumbers } from './svg-bar-numbers'
import { drawMidBarlines, partShortBarlines } from './svg-mid-barlines'
import { drawPedalMarks } from './svg-pedal-line'
import { alignChordSymbols } from './svg-chord-align'
import { alignDynamicsLines } from './svg-dynamics-line'
import { dropHairpinStubs } from './svg-hairpin-ends'
import { nameSystemsByInstrument } from './svg-labels'
import { PX_PER_MM } from '../../../lib/sheet-views'
import { SPACE_PX } from '../size'
import {
  chordLines,
  NOTE_SPACINGS,
  type Midi,
  type NoteSpeller,
  type TimeSignature,
} from '@piano/music'
import {
  pageTextOf,
  scoreToMei,
  textFamily,
  textScale,
  type NotationStyle,
  type PageText,
  type StyleLayers,
  type NextSystem,
  type Score,
  type StaffId,
  type StaffLabels,
  type HeadCredits,
  DEFAULT_TEMPLATE,
  frameTexts,
  holdsMusic,
  holdsTitles,
  isInsertedPage,
  OUTSIDE_FRAME,
  PAGES_MOST,
  pageTemplateOf,
  titlesOverMusic,
  templateById,
  titledPageTemplate,
  templateIdOf,
  type FrameFacts,
  type LayoutPages,
  type Measure,
  type FrameText,
  type PageHeads,
  type PageTemplate,
  measureWidths,
  systemLead,
  noteSpread,
  noteSpreads,
} from '@piano/music/notation'
import type { ScoreLayout } from '../layout'
import {
  balancedStarts,
  drawnSystems,
  drawnWidths,
  firstBarOver,
  justifiable,
  MOVED_BY,
  pageFills,
  setStarts,
  systemMoves,
} from './balance'
import { drawFrames } from './svg-frames'
import { joinPages, roomBelow } from './join-pages'
import { engrave } from './engine'
import { pageFontFaces, setPageText } from './page-fonts'
import { PER_MM, type EngraveOptions, type PageSetup } from './engrave-options'
import { layoutOf, placeBarMarks } from './svg-layout'
import { numbers } from './svg-glyphs'
import { SVG, svgElement } from './svg-namespace'
import { drawSmuflDirs } from './svg-smufl-dirs'
import { drawOpenTimes } from './svg-open-time'
import { drawUnitDots } from './svg-unit-dots'
import { raiseTemposOverChords, raiseTemposToLine, unitsPerPx } from './svg-tempo-row'
import { drawFingerings } from './svg-fingers'
import { keepWordsOffFingers } from './svg-words-clear'
import { keepWordsInLine } from './svg-words-end'
import { drawJazzMarks } from './svg-jazz'
import { drawUprightLines } from './svg-upright'
import {
  clearRoomOverChords,
  drawChordList,
  drawOverChords,
  listRoomOn,
  pageChordList,
  roomOverChords,
  type OverChords,
} from './svg-chord-diagrams'
import { chordsUsed, DIAGRAM_WIDTH } from '../chord-diagrams'
import { squareHeadBrackets, strokeSlurs } from './svg-editorial'
import { restyleLines, shiftLines } from './svg-lines'
import { fitHyphens } from './svg-hyphens'
import { placeWords } from './svg-words'
import { drawSuspensions } from './svg-suspensions'
import { turnBeamlets } from './svg-beamlets'
import { drawArticulations } from './svg-articulations'
import { giveMarkLooks } from './svg-mark-looks'
import { shapeHeads } from './svg-shapes'
import { centreFourBarRepeats } from './svg-bar-repeats'
import { markHidden } from '../hidden-marks'

interface DrawOptions {
  readonly scale: number
  readonly fingers: boolean
  readonly names: boolean
  readonly spell: NoteSpeller
  readonly staves: readonly StaffId[]
  readonly timeBefore?: TimeSignature | undefined
  readonly next?: NextSystem | undefined
  readonly fill?: number | undefined
  readonly stretchLastPast?: number | undefined
  readonly uncrowded?: boolean | undefined
  readonly labels?: StaffLabels | undefined
  readonly gap?: number | undefined
  readonly spread?: number | undefined
  readonly tempo?: { readonly line: number; readonly size: number } | undefined
  readonly font?: PageSetup['font'] | undefined
  readonly styles?: StyleLayers | undefined
  readonly style?: NotationStyle | undefined
  readonly beforeShown?: (drawn: SVGSVGElement) => void
}

const SHRINK = 0.97
const SHRINK_TRIES = 5

export async function drawScore(
  score: Score,
  host: HTMLElement,
  options: DrawOptions,
  signal: AbortSignal,
): Promise<ScoreLayout> {
  const meiOf = (next: NextSystem | undefined) =>
    scoreToMei(score, {
      staves: options.staves,
      fingers: options.fingers,
      timeBefore: options.timeBefore,
      next,
      labels: options.labels,
      style: options.style,
      styles: options.styles,
    })
  const justified = meiOf(options.next)
  const natural = options.next ? meiOf(undefined) : justified
  const drawn = async (scale: number, width: number | undefined) => {
    const mei = width === undefined ? natural : justified
    const [svg = ''] = await engrave(
      mei,
      {
        width,
        scale,
        braced: options.staves.length > 1,
        gap: options.gap,
        spread: options.spread,
        font: options.font,
        words: options.styles && textScale(pageTextOf(options.styles), 'words'),
        style: options.style,
      },
      signal,
    )
    signal.throwIfAborted()
    const sheet = host.ownerDocument.createElement('div')
    sheet.innerHTML = svg
    const element = sheet.querySelector('svg')
    if (!element) throw new Error('Verovio drew no score')
    if (options.styles) sizeMusicText(element, pageTextOf(options.styles))
    if (options.tempo)
      sizeTempos(element, options.tempo.size * textScale(pageTextOf(options.styles ?? []), 'tempo'))
    finishLines([element])
    finishMusic(element, score, options.style, options.styles)
    if (options.tempo) raiseTemposToLine(element, options.tempo.line)
    const systems = element.querySelectorAll('g.system').length
    return {
      sheet,
      element,
      systems,
      layout: layoutOf(element, score.measures, options.staves, score.extras),
    }
  }
  const endOf = (layout: ScoreLayout) => {
    const last = layout.measures.at(-1)
    return last ? last.x + last.width : 0
  }
  const ownWidth = async () => endOf((await drawn(options.scale, undefined)).layout)
  const past = options.next ? 0 : (options.stretchLastPast ?? 0)
  const fill =
    options.fill !== undefined && past > 0 && (await ownWidth()) <= options.fill * past
      ? undefined
      : options.fill
  const roomy = fill !== undefined && options.uncrowded ? Math.min(1, fill / (await ownWidth())) : 1
  let page = await drawn(options.scale * roomy, fill)
  const fits = ({ systems, layout }: typeof page, width: number) =>
    systems === 1 && endOf(layout) <= width + 1
  if (fill !== undefined && !fits(page, fill)) {
    const own = page.systems > 1 ? await ownWidth() : endOf(page.layout)
    let scale = (options.scale * fill) / own
    page = await drawn(scale, fill)
    for (let tries = 1; tries < SHRINK_TRIES && !fits(page, fill); tries++) {
      scale *= SHRINK
      page = await drawn(scale, fill)
    }
  }
  const { sheet, element, layout } = page
  element.setAttribute('width', String(layout.width))
  element.setAttribute('height', String(layout.height))
  markPitchClasses(element, score)
  shapeHeads(element, score)
  turnBeamlets(element, score)
  drawArticulations(element)
  giveMarkLooks(element)
  if (options.names) nameHeads(element, score, options.spell)
  options.beforeShown?.(element)
  host.replaceChildren(...sheet.childNodes)
  return withKeys(layout, score)
}

interface PageDrawing {
  readonly page: PageSetup
  readonly staves: readonly StaffId[]
  readonly title: string
  readonly labels?: StaffLabels | undefined
  readonly subtitles?: readonly string[] | undefined
  readonly credits?: HeadCredits | undefined
  readonly bareCredits?: HeadCredits | undefined
  readonly copyright?: string | undefined
  readonly pages?: LayoutPages | undefined
  readonly frameBreaks: boolean
  readonly systemBreaks: readonly number[]
  readonly firstPage?: number
  readonly excerpt?: boolean
  readonly chordSymbols: boolean
  readonly chordDiagrams?: { readonly above: boolean; readonly list: boolean } | undefined
  readonly fingers: boolean
}

interface Run {
  readonly bars: { readonly from: number; readonly to: number }
  readonly heads: PageHeads
}

const diagramsOver = ({ chordSymbols, chordDiagrams }: PageDrawing): boolean =>
  chordSymbols && chordDiagrams?.above === true

const overChords = (score: Score, options: PageDrawing): OverChords | undefined => {
  const diagrams = diagramsOver(options)
  const line =
    options.chordSymbols &&
    score.measures.some(({ chords }) => chords.some((chord) => chordLines(chord).upper))
  return diagrams || line ? { diagrams, line } : undefined
}

const roomFor = (page: PageSetup, over: OverChords | undefined) =>
  over && roomOverChords(page, over)

const continuedNames = (labels: StaffLabels = {}): StaffLabels =>
  Object.fromEntries(
    Object.entries(labels).flatMap(([staff, name]) =>
      name?.short ? [[staff, { ...name, text: name.short }]] : [],
    ),
  )

const pageMei = (score: Score, options: PageDrawing, run: Run, systemStarts?: readonly number[]) =>
  scoreToMei(score, {
    systemStarts,
    bars: run.bars,
    heads: run.heads,
    staves: options.staves,
    title: options.title,
    labels: run.bars.from > 0 ? continuedNames(options.labels) : options.labels,
    chordPrint: options.page.chordPrint,
    tempoLook: options.page.tempoLook,
    chordSymbols: options.chordSymbols,
    roomOverChords: roomFor(options.page, overChords(score, options)),
    fingers: options.fingers,
    style: options.page.style,
    credits: options.credits,
    styles: options.page.styles,
    hides: options.page.hideEmpty === 'never' ? 'absent' : 'empty',
  })

const factsOf = (options: PageDrawing, credits: HeadCredits | undefined): FrameFacts => ({
  flowTitle: options.title,
  flowSubtitle: options.subtitles ?? [],
  composer: credits?.music ?? [],
  lyricist: credits?.words ?? [],
  arranger: credits?.arranger ? [credits.arranger] : [],
  copyright: options.copyright,
})

function numberPage(element: SVGSVGElement, page: number) {
  for (const number of element.querySelectorAll('g.pgHead tspan.num, g.pgFoot tspan.num'))
    for (const text of number.querySelectorAll('tspan.text > tspan'))
      text.textContent = String(page)
  if (page % 2 === 1) return
  for (const outside of element.querySelectorAll(`tspan.rend[id$="${OUTSIDE_FRAME}"]`)) {
    outside.setAttribute('x', '0')
    outside.setAttribute('text-anchor', 'start')
  }
}

function finishLines(pages: readonly SVGSVGElement[]) {
  strokeSlurs(pages)
  restyleLines(pages)
  liftTies(pages)
}

function finishMusic(
  element: SVGSVGElement,
  score: Score,
  style: NotationStyle | undefined,
  styles: StyleLayers = [],
) {
  if (style?.beamRests === 'stemlets') drawStemlets(element)
  drawJazzMarks(element, score)
  drawUprightLines(element, score)
  squareHeadBrackets(element)
  drawSmuflDirs(element)
  drawUnitDots(element)
  drawOpenTimes(element)
  centreFourBarRepeats(element)
  partShortBarlines(element)
  drawMidBarlines(element)
  shiftLines(element)
  featherBeams(element)
  liftBeams(element)
  placePassageNumbers(element)
  placeBarMarks(element, score.measures)
  alignChordSymbols(element, style?.chordAlign)
  dropHairpinStubs(element)
  drawSuspensions(element)
  const wordsFamily = textFamily(pageTextOf(styles), 'text')
  alignDynamicsLines(element, wordsFamily)
  drawPedalMarks(element, style?.pedalLook)
  drawFingerings(element)
  keepWordsInLine(element, wordsFamily)
  keepWordsOffFingers(element, wordsFamily)
  const sungFamily = textFamily(pageTextOf(styles), 'words')
  placeWords(element, sungFamily)
  fitHyphens(element, sungFamily)
  nameSystemsByInstrument(element, score)
}

function scaleFontSizes(element: SVGSVGElement, selector: string, factor: number) {
  if (factor === 1) return
  for (const text of element.querySelectorAll(selector)) {
    const size = text.getAttribute('font-size') ?? ''
    const value = Number.parseFloat(size)
    if (Number.isFinite(value))
      text.setAttribute('font-size', `${value * factor}${size.replace(/^[\d.]+/, '')}`)
  }
}

function sizeTempos(element: SVGSVGElement, px: number) {
  const [size = 0] = numbers(
    element.querySelector('g.tempo tspan[font-size]')?.getAttribute('font-size') ?? null,
  )
  if (size > 0) scaleFontSizes(element, 'g.tempo [font-size]', (px * unitsPerPx(element)) / size)
}

function sizeMusicText(element: SVGSVGElement, text: PageText) {
  scaleFontSizes(element, 'g.harm [font-size]', textScale(text, 'chords'))
  scaleFontSizes(element, 'g.tempo [font-size]', textScale(text, 'tempo'))
  scaleFontSizes(element, 'g.dir [font-size]', textScale(text, 'text'))
}

function finishPage(element: SVGSVGElement, score: Score, options: PageDrawing, number: number) {
  const { page } = options
  numberPage(element, number)
  if (page.barNumbers === 'none')
    for (const number of element.querySelectorAll('g.mNum')) number.remove()
  const over = overChords(score, options)
  if (over) clearRoomOverChords(element, page)
  sizeMusicText(element, pageTextOf(page.styles))
  finishMusic(element, score, page.style, page.styles)
  markHidden(element, score, { shown: false, answers: false })
  if (over) drawOverChords(element, score, options.staves[0], page, over)
  raiseTemposOverChords(element, textFamily(pageTextOf(page.styles), 'tempo'))
  markPitchClasses(element, score)
  turnBeamlets(element, score)
  drawArticulations(element)
  giveMarkLooks(element)
  liftBarNumbers(element, page.barNumberFrame)
  frameBarNumbers(element, page.barNumberFrame)
  moveSystems(element, score, page)
}

function pageElement(svg: string, document: Document): SVGSVGElement {
  const sheet = document.createElement('div')
  sheet.innerHTML = svg
  const element = sheet.querySelector('svg')
  if (!element) throw new Error('Verovio drew no page')
  return element
}

const lineWidth = ({ width, margins }: PageSetup) => (width - margins.left - margins.right) * PER_MM

function respacedWidths(score: Score, options: PageDrawing, { from, to }: Run['bars']) {
  const { page, staves, chordSymbols, labels } = options
  const spacing = page.noteSpacing * NOTE_SPACINGS.to
  const changes = score.measures.some((measure) => measure.noteSpacing !== undefined)
  if (!changes && noteSpread(spacing) === 1) return undefined
  const scale = ((page.staffMm / 4) * PX_PER_MM) / SPACE_PX
  const shown = { ...score, staves }
  const lead = systemLead(shown)
  const leadOf = (measure: Measure | undefined) => systemLead(shown, measure) - lead
  const widths = measureWidths(
    shown,
    scale,
    chordSymbols,
    labels,
    noteSpreads(score.measures, spacing),
    diagramsOver(options) ? DIAGRAM_WIDTH : 0,
  )
  return {
    widths: widths.slice(from, to).map((width, at) => ({
      bar: from + at,
      width,
      lead: leadOf(score.measures[from + at]),
    })),
    room: ((page.width - page.margins.left - page.margins.right) * PX_PER_MM) / scale - lead,
  }
}

async function engraveBalanced(score: Score, options: PageDrawing, run: Run): Promise<string[]> {
  const { page } = options
  const { from, to } = run.bars
  const breaks = options.systemBreaks.filter((at) => at > from && at < to)
  const edges = {
    pickup: from === 0 && score.pickup === true,
    last: to === score.measures.length,
  }
  const respaced = respacedWidths(score, options, run.bars)
  const natural = respaced
    ? []
    : await engrave(pageMei(score, options, run), { scale: 1, page, natural: true })
  const perSystem = page.barsPerSystem
  const starts = respaced
    ? setStarts(respaced.widths, breaks, { room: respaced.room, perSystem }, edges)
    : breaks.length > 0 || perSystem !== 'fit'
      ? setStarts(drawnWidths(natural), breaks, { room: lineWidth(page), perSystem }, edges)
      : balancedStarts(natural, lineWidth(page))
  const moved = (svg: string) =>
    drawnSystems([svg]).some(({ bars }) => score.measures[bars[0] ?? 0]?.systemRoom !== undefined)
  return engraveFilled(pageMei(score, options, run, starts), { scale: 1, page, lines: true }, moved)
}

async function engraveFilled(
  mei: string,
  options: EngraveOptions,
  moved: (svg: string) => boolean,
): Promise<string[]> {
  const pages = await engrave(mei, options)
  const { page } = options
  if (!page) return pages
  const fills = pageFills(pages, musicHeight(page))
  const spread = fills.map(
    (fill, at) => at < pages.length - 1 && justifiable(fill) && !moved(pages[at] ?? ''),
  )
  if (!spread.includes(true)) return pages
  const tall = await engrave(mei, { ...options, tall: true })
  return tall.length === pages.length
    ? pages.map((each, at) => (spread[at] ? (tall[at] ?? each) : each))
    : pages
}

const firstBar = (svg: string): number | undefined => {
  const found = /id="m-(\d+)" class="measure/.exec(svg)?.[1]
  return found === undefined ? undefined : Number(found)
}

function emptyPage(svg: string): string {
  const element = pageElement(svg, document)
  for (const drawn of element.querySelectorAll('g.system, g.pgHead, g.pgFoot')) drawn.remove()
  return new XMLSerializer().serializeToString(element)
}

const pageTexts = (options: PageDrawing, template: PageTemplate): FrameText[] =>
  frameTexts(
    template,
    factsOf(options, holdsMusic(template) ? options.credits : options.bareCredits),
    options.page.styles,
  )

const firstPageOf = ({ firstPage = 1 }: PageDrawing) => firstPage

const openingTemplate = (options: PageDrawing, page: number): PageTemplate =>
  firstPageOf(options) > 1
    ? titledPageTemplate(options.pages, page)
    : pageTemplateOf(options.pages, page)

const pageHeads = (options: PageDrawing, template: PageTemplate): PageHeads => {
  const running = (each: PageTemplate) => pageTexts(options, each).filter((text) => !text.added)
  return {
    first: running(template),
    later: running(templateById(options.pages, DEFAULT_TEMPLATE)),
  }
}

const frameBreaksOf = (score: Score, options: PageDrawing): readonly number[] =>
  options.frameBreaks
    ? score.measures.flatMap((measure, at) => (at > 0 && measure.frameBreak ? [at] : []))
    : []

const listUnderTitle = (score: Score, options: PageDrawing, page: number) =>
  options.chordSymbols &&
  options.chordDiagrams?.list &&
  !options.excerpt &&
  holdsTitles(openingTemplate(options, page))
    ? pageChordList(chordsUsed([score], options.staves[0], false), options.page)
    : undefined

type PageList = NonNullable<ReturnType<typeof listUnderTitle>>

const lower = (page: PageSetup, { room }: PageList): PageSetup => ({
  ...page,
  height: page.height - room,
})

function withChordList(svg: string, list: PageList, page: PageSetup): string {
  const element = pageElement(svg, document)
  drawChordList(element, list, page)
  return new XMLSerializer().serializeToString(element)
}

interface Opening {
  readonly page: string
  readonly offset: number
  readonly to: number
}

const MOVEMENT_GAP = 15
const OPENING_LEAST = 45

async function openingBelow(
  score: Score,
  options: PageDrawing,
  above: string,
): Promise<Opening | undefined> {
  const { page } = options
  const height = musicHeight(page)
  const number = firstPageOf(options) - 1
  const list = listUnderTitle(score, options, number)
  const listed = (list?.room ?? 0) * PER_MM
  const taken = listRoomOn(above, page) + listed
  const room = roomBelow(above, height - taken, MOVEMENT_GAP * PER_MM)
  if (room.free < OPENING_LEAST * PER_MM) return undefined
  const short = { ...page, height: room.free / PER_MM + page.margins.top + page.margins.bottom }
  const to = frameBreaksOf(score, options)[0] ?? score.measures.length
  const { run, to: reached } = await engraveMoved(
    score,
    { ...options, page: short },
    {
      bars: { from: 0, to },
      heads: pageHeads(options, titlesOverMusic(openingTemplate(options, number))),
    },
  )
  const [first, second] = run
  if (first === undefined || (pageFills([first], room.free)[0] ?? 0) > 1) return undefined
  const next = second === undefined ? undefined : firstBar(second)
  return {
    page: list ? withChordList(first, list, short) : first,
    offset: room.used + listed,
    to: next ?? reached,
  }
}

const musicHeight = ({ height, margins }: PageSetup) =>
  (height - margins.top - margins.bottom) * PER_MM
const staffSpace = ({ staffMm }: PageSetup) => (staffMm * PER_MM) / 4

async function engraveMoved(
  score: Score,
  options: PageDrawing,
  { bars: { from, to }, heads }: Run,
): Promise<{ readonly run: string[]; readonly to: number }> {
  const run = await engraveBalanced(score, options, { bars: { from, to }, heads })
  const limits = { space: staffSpace(options.page), height: musicHeight(options.page) }
  for (const svg of run) {
    const over = firstBarOver(svg, score.measures, limits)
    if (over !== undefined && over > from)
      return engraveMoved(score, options, { bars: { from, to: over }, heads })
  }
  return { run, to }
}

function moveSystems(element: SVGSVGElement, score: Score, page: PageSetup) {
  const systems = [...element.querySelectorAll('g.system')]
  const firsts = systems.map((system) =>
    Number(/^m-(\d+)$/.exec(system.querySelector('g.measure')?.id ?? '')?.[1] ?? 0),
  )
  for (const [at, by] of systemMoves(firsts, score.measures, staffSpace(page)).entries()) {
    if (by === 0) continue
    systems[at]?.setAttribute('transform', `translate(0, ${by})`)
    systems[at]?.setAttribute(MOVED_BY, String(by))
  }
}

async function engravedPages(score: Score, options: PageDrawing, start: number): Promise<string[]> {
  const total = score.measures.length
  const breaks = frameBreaksOf(score, options)
  const pages: string[] = []
  let from = start
  while (pages.length < PAGES_MOST) {
    const number = firstPageOf(options) + pages.length
    if (from >= total && !isInsertedPage(options.pages, number)) break
    const template =
      from === 0 ? openingTemplate(options, number) : pageTemplateOf(options.pages, number)
    const heads = pageHeads(options, template)
    if (!holdsMusic(template)) {
      const bar = Math.min(from, total - 1)
      const [drawn = ''] = await engrave(
        pageMei(score, options, { bars: { from: bar, to: bar + 1 }, heads }),
        { scale: 1, page: options.page },
      )
      pages.push(emptyPage(drawn))
      continue
    }
    const end = breaks.find((at) => at > from) ?? total
    const list = from === 0 ? listUnderTitle(score, options, number) : undefined
    if (list) {
      const lowered = { ...options, page: lower(options.page, list) }
      const opening = await engraveMoved(score, lowered, {
        bars: { from, to: end },
        heads,
      })
      const [first = '', second = ''] = opening.run
      pages.push(withChordList(first, list, options.page))
      from = firstBar(second) ?? opening.to
      continue
    }
    const { run, to } = await engraveMoved(score, options, {
      bars: { from, to: end },
      heads,
    })
    const own = run.findIndex(
      (_, at) => at > 0 && templateIdOf(options.pages, number + at) !== DEFAULT_TEMPLATE,
    )
    const kept = own < 0 ? run : run.slice(0, own)
    pages.push(...kept)
    const next = own < 0 ? undefined : firstBar(run[own] ?? '')
    from = next !== undefined && next > from ? next : to
  }
  return pages
}

export async function pageGraphics(
  score: Score,
  options: PageDrawing,
  above?: string,
): Promise<string[]> {
  const opening = above === undefined ? undefined : await openingBelow(score, options, above)
  const pages = await engravedPages(score, options, opening?.to ?? 0)
  const serializer = new XMLSerializer()
  const elements = [...(opening ? [opening.page] : []), ...pages].map((svg) =>
    pageElement(svg, document),
  )
  finishLines(elements)
  const drawn = elements.map(async (element, at) => {
    const number = firstPageOf(options) + at - (opening ? 1 : 0)
    finishPage(element, score, options, number)
    const template = pageTemplateOf(options.pages, number)
    if (options.excerpt)
      for (const head of element.querySelectorAll('g.pgHead, g.pgFoot')) head.remove()
    else if (!opening || at > 0)
      drawFrames(element, {
        template,
        texts: pageTexts(options, template).filter((text) => text.added || !holdsMusic(template)),
        number,
        page: options.page,
      })
    for (const mark of element.querySelectorAll(
      '.mark-not-printed, g.rest.hidden, g.note[visibility="hidden"]',
    ))
      mark.remove()
    await setPageText(element, { styles: options.page.styles, width: lineWidth(options.page) })
    const faces = svgElement(document, 'style')
    faces.textContent = await pageFontFaces(element)
    element.prepend(faces)
    element.setAttribute('xmlns', SVG)
    element.setAttribute('width', `${options.page.width}mm`)
    element.setAttribute('height', `${options.page.height}mm`)
    return serializer.serializeToString(element)
  })
  const finished = await Promise.all(drawn)
  if (above === undefined) return finished
  if (!opening) return [above, ...finished]
  const [first = '', ...rest] = finished
  return [joinPages(above, first, opening.offset), ...rest]
}

function withKeys(layout: ScoreLayout, score: Score): ScoreLayout {
  const keys = new Map<string, Midi[]>()
  for (const { id, written } of writtenNotes(score))
    keys.set(id, [...(keys.get(id) ?? []), written.midi])
  const seen = new Map<string, number>()
  const heads = layout.heads?.map((head) => {
    const k = seen.get(head.id) ?? 0
    seen.set(head.id, k + 1)
    const midi = keys.get(head.id)?.[k]
    return midi === undefined ? head : { ...head, midi }
  })
  return heads ? { ...layout, heads } : layout
}
