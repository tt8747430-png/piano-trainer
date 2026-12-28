import { frameBarNumbers, liftBarNumbers } from './svg-bar-numbers'
import { alignPedalMarks } from './svg-pedal-line'
import { alignChordSymbols } from './svg-chord-align'
import { alignDynamicsLines } from './svg-dynamics-line'
import { dropHairpinStubs } from './svg-hairpin-ends'
import { nameSystemsByInstrument } from './svg-labels'
import type { Midi, NoteSpeller, TimeSignature } from '@piano/music'
import {
  layerNumber,
  noteId,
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
  isInsertedPage,
  OUTSIDE_FRAME,
  PAGES_MOST,
  pageTemplateOf,
  templateById,
  templateIdOf,
  type FrameFacts,
  type LayoutPages,
  type PageHeads,
} from '@piano/music/notation'
import type { ScoreLayout } from '../layout'
import { balancedStarts, justifiable, pageFills } from './balance'
import { joinPages, roomBelow } from './join-pages'
import { engrave } from './engine'
import { pageFontFaces, setPageText } from './page-fonts'
import type { EngraveOptions, PageSetup } from './toolkit'
import { layoutOf, placeBarMarks } from './svg-layout'
import { glyphBox, numbers, staffSpace } from './svg-glyphs'
import { drawSmuflDirs } from './svg-smufl-dirs'
import { drawUnitDots } from './svg-unit-dots'
import { raiseTemposOverChords, raiseTemposToLine, unitsPerPx } from './svg-tempo-row'
import { keepWordsOffFingers } from './svg-words-clear'
import { keepWordsInLine } from './svg-words-end'
import { drawJazzMarks } from './svg-jazz'
import { restyleLines, shiftLines } from './svg-lines'
import { fitHyphens } from './svg-hyphens'
import { turnBeamlets } from './svg-beamlets'
import { drawStresses } from './svg-stresses'
import { giveMarkLooks } from './svg-mark-looks'
import { shapeHeads } from './svg-shapes'
import { centreFourBarRepeats } from './svg-bar-repeats'
import { markHidden } from '../hidden-marks'
import { elementsIn } from '../../../lib/elements'

export interface DrawOptions {
  readonly scale: number
  readonly fingers: boolean
  readonly names: boolean
  readonly spell?: NoteSpeller | undefined
  readonly staves: readonly StaffId[]
  readonly timeBefore?: TimeSignature | undefined
  readonly next?: NextSystem | undefined
  readonly fill?: number | undefined
  readonly uncrowded?: boolean | undefined
  readonly labels?: StaffLabels | undefined
  readonly gap?: number | undefined
  readonly tempo?: { readonly line: number; readonly size: number } | undefined
  readonly font?: PageSetup['font'] | undefined
  readonly styles?: StyleLayers | undefined
  readonly style?: NotationStyle | undefined
}

const SHRINK = 0.97
const SHRINK_TRIES = 5

const SIGN = { [-3]: '♭𝄫', [-2]: '𝄫', [-1]: '♭', 0: '', 1: '♯', 2: '𝄪', 3: '♯𝄪' } as const

export async function drawScore(
  score: Score,
  host: HTMLElement,
  options: DrawOptions,
  signal: AbortSignal,
): Promise<ScoreLayout | null> {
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
    const [svg = ''] = await engrave(mei, {
      width,
      scale,
      braced: options.staves.length > 1,
      gap: options.gap,
      font: options.font,
      words: options.styles && textScale(pageTextOf(options.styles), 'words'),
      style: options.style,
    })
    const sheet = host.ownerDocument.createElement('div')
    sheet.innerHTML = svg
    const element = sheet.querySelector('svg')
    if (!element) throw new Error('Verovio drew no score')
    if (options.styles) sizeMusicText(element, pageTextOf(options.styles))
    if (options.tempo)
      sizeTempos(element, options.tempo.size * textScale(pageTextOf(options.styles ?? []), 'tempo'))
    finishMusic(element, score, options.style, options.styles)
    if (options.tempo) raiseTemposToLine(element, options.tempo.line)
    const systems = element.querySelectorAll('g.system').length
    return { sheet, element, systems, layout: layoutOf(element, score.measures, options.staves) }
  }
  const endOf = (layout: ScoreLayout) => {
    const last = layout.measures.at(-1)
    return last ? last.x + last.width : 0
  }
  const { fill } = options
  const roomy =
    fill !== undefined && options.uncrowded
      ? Math.min(1, fill / endOf((await drawn(options.scale, undefined)).layout))
      : 1
  let page = await drawn(options.scale * roomy, fill)
  const fits = ({ systems, layout }: typeof page, width: number) =>
    systems === 1 && endOf(layout) <= width + 1
  if (fill !== undefined && !fits(page, fill)) {
    const own =
      page.systems > 1 ? endOf((await drawn(options.scale, undefined)).layout) : endOf(page.layout)
    let scale = (options.scale * fill) / own
    page = await drawn(scale, fill)
    for (let tries = 1; tries < SHRINK_TRIES && !fits(page, fill); tries++) {
      scale *= SHRINK
      page = await drawn(scale, fill)
    }
  }
  if (signal.aborted) return null
  const { sheet, element, layout } = page
  element.setAttribute('width', String(layout.width))
  element.setAttribute('height', String(layout.height))
  for (const measure of element.querySelectorAll('g.measure'))
    [...measure.children]
      .filter((child) => child.classList.contains('staff'))
      .forEach((group, index) => group.setAttribute('data-staff', options.staves[index] ?? ''))
  markPitchClasses(element, score)
  shapeHeads(element, score)
  turnBeamlets(element, score)
  drawStresses(element)
  giveMarkLooks(element)
  if (options.names) nameHeads(element, score, options.spell)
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
  readonly copyright?: string | undefined
  readonly layoutName?: string | undefined
  readonly pages?: LayoutPages | undefined
  readonly frameBreaks: boolean
  readonly firstPage?: number
  readonly chordSymbols: boolean
  readonly fingers: boolean
}

interface Run {
  readonly bars: { readonly from: number; readonly to: number }
  readonly heads: PageHeads
}

const pageMei = (score: Score, options: PageDrawing, run: Run, systemStarts?: readonly number[]) =>
  scoreToMei(score, {
    systemStarts,
    bars: run.bars,
    heads: run.heads,
    staves: options.staves,
    title: options.title,
    labels: options.labels,
    chordPrint: options.page.chordPrint,
    chordSymbols: options.chordSymbols,
    fingers: options.fingers,
    style: options.page.style,
    credits: options.credits,
    styles: options.page.styles,
  })

const factsOf = (options: PageDrawing): FrameFacts => ({
  flowTitle: options.title,
  flowSubtitle: options.subtitles ?? [],
  composer: options.credits?.music ?? [],
  lyricist: options.credits?.words ?? [],
  arranger: options.credits?.arranger ? [options.credits.arranger] : [],
  copyright: options.copyright,
  layoutName: options.layoutName,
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

function finishMusic(
  element: SVGSVGElement,
  score: Score,
  style: NotationStyle | undefined,
  styles: StyleLayers = [],
) {
  if (style?.beamRests === 'stemlets') drawStemlets(element)
  drawJazzMarks(element, score)
  drawSmuflDirs(element)
  drawUnitDots(element)
  centreFourBarRepeats(element)
  restyleLines(element)
  shiftLines(element)
  featherBeams(element)
  liftBeams(element)
  liftTies(element)
  placeBarMarks(element, score.measures)
  alignChordSymbols(element, style?.chordAlign)
  dropHairpinStubs(element)
  alignDynamicsLines(element)
  alignPedalMarks(element)
  const wordsFamily = textFamily(pageTextOf(styles), 'text')
  keepWordsInLine(element, wordsFamily)
  keepWordsOffFingers(element, wordsFamily)
  fitHyphens(element, textFamily(pageTextOf(styles), 'words'))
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
  sizeMusicText(element, pageTextOf(page.styles))
  finishMusic(element, score, page.style, page.styles)
  raiseTemposOverChords(element, textFamily(pageTextOf(page.styles), 'tempo'))
  markPitchClasses(element, score)
  shapeHeads(element, score)
  turnBeamlets(element, score)
  drawStresses(element)
  giveMarkLooks(element)
  if (page.barNumbers === 'none')
    for (const number of element.querySelectorAll('g.mNum')) number.remove()
  liftBarNumbers(element, page.barNumberFrame)
  frameBarNumbers(element, page.barNumberFrame)
}

function pageElement(svg: string, document: Document): SVGSVGElement {
  const sheet = document.createElement('div')
  sheet.innerHTML = svg
  const element = sheet.querySelector('svg')
  if (!element) throw new Error('Verovio drew no page')
  return element
}

const PER_MM = 100
const lineWidth = ({ width, margins }: PageSetup) => (width - margins.left - margins.right) * PER_MM

async function engraveBalanced(score: Score, options: PageDrawing, run: Run): Promise<string[]> {
  const mei = pageMei(score, options, run)
  const { page } = options
  const natural = await engrave(mei, { scale: 1, page, natural: true })
  const starts = balancedStarts(natural, lineWidth(page))
  return starts
    ? engraveFilled(pageMei(score, options, run, starts), { scale: 1, page, lines: true })
    : engraveFilled(mei, { scale: 1, page })
}

async function engraveFilled(mei: string, options: EngraveOptions): Promise<string[]> {
  const pages = await engrave(mei, options)
  const { page } = options
  if (!page) return pages
  const fills = pageFills(pages, (page.height - page.margins.top - page.margins.bottom) * PER_MM)
  const spread = fills.map((fill, at) => at < pages.length - 1 && justifiable(fill))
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

function stripMusic(svg: string): string {
  const element = pageElement(svg, document)
  for (const system of element.querySelectorAll('g.system')) system.remove()
  return new XMLSerializer().serializeToString(element)
}

const headsOf =
  (options: PageDrawing) =>
  (page: number): PageHeads => {
    const facts = factsOf(options)
    return {
      first: frameTexts(pageTemplateOf(options.pages, page), facts, options.page.styles),
      later: frameTexts(templateById(options.pages, DEFAULT_TEMPLATE), facts, options.page.styles),
    }
  }

const frameBreaksOf = (score: Score, options: PageDrawing): readonly number[] =>
  options.frameBreaks
    ? score.measures.flatMap((measure, at) => (at > 0 && measure.frameBreak ? [at] : []))
    : []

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
  const height = (page.height - page.margins.top - page.margins.bottom) * PER_MM
  const room = roomBelow(above, height, MOVEMENT_GAP * PER_MM)
  if (room.free < OPENING_LEAST * PER_MM) return undefined
  const short = { ...page, height: room.free / PER_MM + page.margins.top + page.margins.bottom }
  const to = frameBreaksOf(score, options)[0] ?? score.measures.length
  const [first, second] = await engraveBalanced(
    score,
    { ...options, page: short },
    { bars: { from: 0, to }, heads: headsOf(options)(1) },
  )
  if (first === undefined || (pageFills([first], room.free)[0] ?? 0) > 1) return undefined
  const next = second === undefined ? undefined : firstBar(second)
  return { page: first, offset: room.used, to: next ?? to }
}

async function engravedPages(
  score: Score,
  options: PageDrawing,
  start: { readonly from: number; readonly before: number },
): Promise<string[]> {
  const total = score.measures.length
  const heads = headsOf(options)
  const breaks = frameBreaksOf(score, options)
  const pages: string[] = []
  let { from } = start
  while (pages.length < PAGES_MOST) {
    const number = pages.length + 1 + start.before
    if (from >= total && !isInsertedPage(options.pages, number)) break
    if (!holdsMusic(pageTemplateOf(options.pages, number))) {
      const bar = Math.min(from, total - 1)
      const [blank = ''] = await engrave(
        pageMei(score, options, { bars: { from: bar, to: bar + 1 }, heads: heads(number) }),
        { scale: 1, page: options.page },
      )
      pages.push(stripMusic(blank))
      continue
    }
    const to = breaks.find((at) => at > from) ?? total
    const run = await engraveBalanced(score, options, { bars: { from, to }, heads: heads(number) })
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
  const pages = await engravedPages(
    score,
    options,
    opening ? { from: opening.to, before: 1 } : { from: 0, before: 0 },
  )
  const serializer = new XMLSerializer()
  const drawn = [...(opening ? [opening.page] : []), ...pages].map(async (svg, at) => {
    const element = pageElement(svg, document)
    finishPage(element, score, options, (options.firstPage ?? 1) + at - (opening ? 1 : 0))
    markHidden(element, score, { shown: false, answers: false })
    for (const mark of element.querySelectorAll('.mark-not-printed, .note-shape, g.rest.hidden'))
      mark.remove()
    await setPageText(element, { styles: options.page.styles, width: lineWidth(options.page) })
    const faces = document.createElementNS(SVG, 'style')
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
  for (const measure of score.measures)
    for (const staff of score.staves)
      for (const [v, voice] of (measure.staves[staff] ?? []).entries())
        for (const event of voice.events)
          if (event.kind === 'notes')
            event.notes.forEach((written, i) => {
              const id = noteId(staff, event.tick, layerNumber(voice, v), i)
              keys.set(id, [...(keys.get(id) ?? []), written.midi])
            })
  const seen = new Map<string, number>()
  const heads = layout.heads?.map((head) => {
    const k = seen.get(head.id) ?? 0
    seen.set(head.id, k + 1)
    const midi = keys.get(head.id)?.[k]
    return midi === undefined ? head : { ...head, midi }
  })
  return heads ? { ...layout, heads } : layout
}

const SPACE = 180
const HALF_HEAD = 106
const NAMED_RADIUS = 96
const OPEN_HEADS = /#E0A[023]-/
const SVG = 'http://www.w3.org/2000/svg'

function markPitchClasses(svg: SVGSVGElement, score: Score) {
  const classes = new Map<string, number>()
  for (const measure of score.measures)
    for (const staff of score.staves)
      for (const [v, voice] of (measure.staves[staff] ?? []).entries())
        for (const event of voice.events)
          if (event.kind === 'notes')
            event.notes.forEach((written, i) =>
              classes.set(noteId(staff, event.tick, layerNumber(voice, v), i), written.midi % 12),
            )
  for (const note of elementsIn(svg, 'g.note[id^="n-"]', SVGGElement)) {
    const pitchClass = classes.get(note.id)
    if (pitchClass !== undefined) note.setAttribute('data-pc', String(pitchClass))
  }
}

function nameHeads(svg: SVGSVGElement, score: Score, spell: NoteSpeller | undefined) {
  const names = new Map<string, string>()
  for (const measure of score.measures)
    for (const staff of score.staves)
      for (const [v, voice] of (measure.staves[staff] ?? []).entries())
        for (const event of voice.events)
          if (event.kind === 'notes')
            event.notes.forEach((written, i) =>
              names.set(
                noteId(staff, event.tick, layerNumber(voice, v), i),
                spell
                  ? spell(written.spelled)
                  : written.spelled.letter + SIGN[written.spelled.accidental],
              ),
            )
  const made = (tag: string, attributes: Record<string, string | number>) => {
    const element = svg.ownerDocument.createElementNS(SVG, tag)
    for (const [name, value] of Object.entries(attributes))
      element.setAttribute(name, String(value))
    return element
  }
  for (const note of elementsIn(svg, 'g.note[id^="n-"]', SVGGElement)) {
    const name = names.get(note.id)
    const head = note.querySelector('g.notehead use')
    if (!name || !head) continue
    const [x = 0, y = 0] = (head.getAttribute('transform')?.match(/-?\d+(?:\.\d+)?/g) ?? []).map(
      Number,
    )
    const open = OPEN_HEADS.test(head.getAttribute('xlink:href') ?? head.getAttribute('href') ?? '')
    head.setAttribute('visibility', 'hidden')
    const at = { x: x + HALF_HEAD, y }
    const named = made('g', { class: open ? 'note-name open' : 'note-name' })
    named.append(
      made('circle', { cx: at.x, cy: at.y, r: NAMED_RADIUS }),
      made('text', {
        x: at.x,
        y: at.y + SPACE * 0.04,
        'font-size': SPACE * (name.length > 2 ? 0.42 : name.length > 1 ? 0.62 : 0.8),
      }),
    )
    const text = named.lastElementChild
    if (text) text.textContent = name
    head.after(named)
  }
}

interface Edge {
  readonly x: number
  readonly y: number
}

function edgesOf(polygon: SVGPolygonElement): readonly Edge[] {
  return (polygon.getAttribute('points') ?? '')
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x = 0, y = 0] = pair.split(',').map(Number)
      return { x, y }
    })
}

const FEATHER_LEVELS = 3
const SVG_NS = 'http://www.w3.org/2000/svg'

const along = (from: Edge, to: Edge, x: number) =>
  to.x === from.x ? from.y : from.y + ((to.y - from.y) * (x - from.x)) / (to.x - from.x)

function drawStemlets(svg: SVGSVGElement) {
  for (const beam of svg.querySelectorAll('g.beam')) {
    const rests = [...beam.querySelectorAll(':scope > g.rest')]
    const primary = [...beam.children].find(
      (child): child is SVGPolygonElement => child.tagName.toLowerCase() === 'polygon',
    )
    if (rests.length === 0 || !primary) continue
    const [a, b, c, d] = edgesOf(primary)
    if (!a || !b || !c || !d) continue
    const space = Math.abs(a.y - d.y) * 2
    const stem = beam.querySelector('g.stem path')
    const head = glyphBox(beam.querySelector('g.notehead use'), space)
    if (!stem || !head) continue
    const down = head.top > Math.max(a.y, d.y)
    for (const rest of rests) {
      const box = glyphBox(rest.querySelector('use'), space)
      if (!box) continue
      const x = (box.left + box.right) / 2
      const edges = [along(a, b, x), along(d, c, x)]
      const from = down ? Math.max(...edges) : Math.min(...edges)
      const reach = down ? box.top - space / 2 : box.bottom + space / 2
      const to = down ? Math.max(reach, from + space / 2) : Math.min(reach, from - space / 2)
      const group = svg.ownerDocument.createElementNS(SVG_NS, 'g')
      group.setAttribute('class', 'stem stemlet')
      const path = svg.ownerDocument.createElementNS(SVG_NS, 'path')
      for (const { name, value } of stem.attributes) path.setAttribute(name, value)
      path.setAttribute('d', `M${x} ${from} L${x} ${to}`)
      group.append(path)
      rest.append(group)
    }
  }
}

const LIFT = /^lift-(-?\d+)_(-?\d+)-/

function liftBeams(svg: SVGSVGElement) {
  for (const beam of svg.querySelectorAll('g.beam[id^="lift-"]')) {
    const lift = LIFT.exec(beam.id)
    const polygons = [...beam.children].filter(
      (child): child is SVGPolygonElement => child.tagName.toLowerCase() === 'polygon',
    )
    const [a, b, , d] = polygons[0] ? edgesOf(polygons[0]) : []
    if (!lift || !a || !b || !d) continue
    const half = Math.abs(a.y - d.y)
    const xs = polygons.flatMap((polygon) => edgesOf(polygon).map((edge) => edge.x))
    const left = Math.min(...xs)
    const width = Math.max(...xs) - left || 1
    const head = Number(lift[1])
    const tail = Number(lift[2])
    const shift = (x: number) => -(head + ((tail - head) * (x - left)) / width) * half
    for (const path of beam.querySelectorAll('g.stem path')) {
      const [x = 0, from = 0, , to = 0] =
        (path.getAttribute('d') ?? '').match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
      const beamY = along(a, b, x)
      const moved = Math.abs(from - beamY) < Math.abs(to - beamY)
      path.setAttribute(
        'd',
        moved ? `M${x} ${from + shift(x)} L${x} ${to}` : `M${x} ${from} L${x} ${to + shift(x)}`,
      )
    }
    for (const polygon of polygons)
      polygon.setAttribute(
        'points',
        edgesOf(polygon)
          .map(({ x, y }) => `${x},${y + shift(x)}`)
          .join(' '),
      )
  }
}

const TIE_LIFT = /\blift-(-?\d+)_(-?\d+)\b/

function liftTies(svg: SVGSVGElement) {
  const half = staffSpace(svg) / 2
  if (!(half > 0)) return
  for (const tie of svg.querySelectorAll('g.tie[class*="lift-"]')) {
    const lift = TIE_LIFT.exec(tie.getAttribute('class') ?? '')
    const path = tie.querySelector('path')
    const numbers = (path?.getAttribute('d') ?? '').match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
    if (!lift || !path || numbers.length < 14) continue
    const [left = 0, , , , , , right = 0] = numbers
    const head = Number(lift[1])
    const tail = Number(lift[2])
    const shift = (x: number) => -(head + ((tail - head) * (x - left)) / (right - left || 1)) * half
    const points: number[] = []
    for (let at = 0; at + 1 < numbers.length; at += 2) {
      const x = numbers[at] ?? 0
      points.push(x, (numbers[at + 1] ?? 0) + shift(x))
    }
    const pair = (at: number) => `${points[at]},${points[at + 1]}`
    path.setAttribute(
      'd',
      `M${pair(0)} C${pair(2)} ${pair(4)} ${pair(6)} C${pair(8)} ${pair(10)} ${pair(12)}`,
    )
  }
}

function featherBeams(svg: SVGSVGElement) {
  for (const beam of svg.querySelectorAll('g.beam[id^="feather-"]')) {
    const accel = beam.id.startsWith('feather-acc')
    const polygons = [...beam.children].filter(
      (child): child is SVGPolygonElement => child.tagName.toLowerCase() === 'polygon',
    )
    const [primary, ...secondary] = polygons
    if (!primary) continue
    const [a, b, c, d] = edgesOf(primary)
    if (!a || !b || !c || !d) continue
    const thickness = a.y - d.y
    const [, head] = numbers(
      beam.querySelector('g.notehead use')?.getAttribute('transform') ?? null,
    )
    const towardHeads = Math.sign(head === undefined ? -1 : head - a.y) || -1
    const gap = Math.abs(thickness) * 1.5 * towardHeads
    const levels = Math.max(
      FEATHER_LEVELS - 1,
      new Set(secondary.map((polygon) => Math.round(((edgesOf(polygon)[0]?.y ?? 0) - a.y) / gap)))
        .size,
    )
    for (const polygon of secondary) polygon.remove()
    for (let level = 1; level <= levels; level++) {
      const left = accel ? 0 : level * gap
      const right = accel ? level * gap : 0
      const fan = primary.cloneNode()
      if (!(fan instanceof Element)) continue
      fan.setAttribute(
        'points',
        `${a.x},${a.y + left} ${b.x},${b.y + right} ${c.x},${c.y + right} ${d.x},${d.y + left}`,
      )
      beam.insertBefore(fan, primary.nextSibling)
    }
  }
}
