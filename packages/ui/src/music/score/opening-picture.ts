import { printedNote, type Tick } from '@piano/music'
import type { Score } from '@piano/music/notation'
import { elementsIn } from '../../lib/elements'
import type { Column, Extent, ScoreLayout } from './layout'
import { SPACE_PX } from './size'
import { drawScore } from './verovio/draw'
import { endBeamAt } from './verovio/svg-beams'
import { numbers, staffSpace, union } from './verovio/svg-glyphs'
import { placedIn } from './verovio/svg-layout'
import { boxOf } from './verovio/svg-marks'
import { SVG } from './verovio/svg-namespace'

export type OpeningShown = 'notes' | 'bars'

const NOTES_WIDE = 9 * SPACE_PX
const NOTES_WIDEST = 12 * SPACE_PX
const BARS_HIGH = 9 * SPACE_PX
const MARGIN = SPACE_PX
const FEWEST_NOTES = 2
const LINES_REACH = 4000
const LINE_THICKNESS = 1.3
const LEFT_OUT =
  'g.mNum, g.tempo, g.harm, g.dynam, g.dir, g.hairpin, g.fing, g.verse, g.reh, g.pedal, .note-shape, .mark-not-printed, g.rest.hidden'
const SIGNS = 'g.clef, g.keySig, g.meterSig'
const SPANS = 'g.slur, g.tie, g.lv, g.phrase, g.gliss, g.octave, g.bracketSpan, g.ending'
const NOTES = 'g.note, g.rest'
const WHOLE_ONLY = ':scope > :is(g.barLine, g.tupletNum, g.tupletBracket)'
const TIMED = /^[ncrhgk]-[a-z0-9]+-(\d+)/
const UNTIL = /_(\d+)$/

function openingStaff(score: Score): Score {
  const plays = (bar: Score['measures'][number], staff: Score['staves'][number]) =>
    (bar.staves[staff] ?? []).some(({ events }) => events.some(({ kind }) => kind === 'notes'))
  const from = score.measures.findIndex((bar) => score.staves.some((staff) => plays(bar, staff)))
  const measures = score.measures.slice(Math.max(0, from))
  const [first] = measures
  const staff = score.staves.find((each) => first && plays(first, each)) ?? score.staves[0]
  return { ...score, staves: staff ? [staff] : [], measures }
}

interface Cut {
  readonly from: Tick
  readonly last: Tick
  readonly width: number
  readonly notes: number
  readonly splitsBeam: boolean
  readonly beamed: number
}

function cutsOf(columns: readonly Column[], left: number): readonly Cut[] {
  const [first] = columns
  if (!first) return []
  return columns.map((column, at) => {
    const beam = column.tip?.beam
    return {
      from: first.tick,
      last: column.tick,
      width: column.right - left + 2 * MARGIN,
      notes: at + 1,
      splitsBeam: beam !== undefined && columns[at + 1]?.tip?.beam === beam,
      beamed: columns.slice(0, at + 1).filter(({ tip }) => tip?.beam === beam).length,
    }
  })
}

function shownCut(cuts: readonly Cut[], room: number, most: number): Cut | undefined {
  const enough = cuts.filter(({ notes }) => notes >= FEWEST_NOTES)
  const whole = enough.filter(({ splitsBeam }) => !splitsBeam)
  const grouped = enough.filter(({ beamed }) => beamed >= FEWEST_NOTES)
  const fits = ({ width }: Cut) => width <= room
  const nearly = ({ width }: Cut) => width <= most
  return (
    whole.findLast(fits) ??
    whole.find(nearly) ??
    grouped.findLast(fits) ??
    grouped.find(nearly) ??
    cuts[0]
  )
}

function pastCut(part: Element, { from, last }: Cut, spans: boolean): boolean {
  const start = TIMED.exec(part.id)?.[1]
  if (start === undefined) return false
  const tick = Number(start)
  const until = Number(UNTIL.exec(part.id)?.[1] ?? tick)
  if (part.classList.contains('tie')) return !spans || tick >= last
  return tick > last || until > last || (!spans && tick < from)
}

const stemEnd = (part: Element | undefined): number =>
  Math.max(...[...(part?.querySelectorAll('g.stem path') ?? [])].map(stemRight))

function stemRight(stem: Element): number {
  const [x = 0] = numbers(stem.getAttribute('d'))
  return x + Number(stem.getAttribute('stroke-width') ?? 0) / 2
}

function dropPast(svg: Element, cut: Cut, spans: boolean) {
  if (!spans) for (const span of svg.querySelectorAll(SPANS)) span.remove()
  const holders = [...svg.querySelectorAll('g.measure, g.beam, g.tuplet')].map((holder) => ({
    holder,
    notes: holder.querySelectorAll(NOTES).length,
  }))
  for (const part of svg.querySelectorAll('g[id]')) if (pastCut(part, cut, spans)) part.remove()
  for (const { holder, notes } of holders) {
    const left = holder.querySelectorAll(NOTES).length
    if (left === notes) continue
    if (left === 0) holder.remove()
    for (const sign of holder.querySelectorAll(WHOLE_ONLY)) sign.remove()
    if (holder.classList.contains('beam')) endBeamAt(holder, stemEnd(holder))
  }
}

function dropOuterBarlines(svg: Element, space: number) {
  const music = union([...svg.querySelectorAll('g.layer')].map((layer) => boxOf(layer, space)))
  for (const line of svg.querySelectorAll('g.barLine')) {
    const box = boxOf(line, space)
    if (!music || !box || box.left < music.left || box.right > music.right) line.remove()
  }
}

function dropLooseLedgers(svg: Element, space: number) {
  const heads = [...svg.querySelectorAll('g.notehead')].flatMap((head) => boxOf(head, space) ?? [])
  for (const line of svg.querySelectorAll('g.ledgerLines path')) {
    const [left = 0, , right = 0] = numbers(line.getAttribute('d'))
    if (!heads.some((head) => head.left < right && head.right > left)) line.remove()
  }
}

function dropUnusedGlyphs(svg: Element) {
  const used = new Set(
    [...svg.querySelectorAll('use')].map(
      (use) => use.getAttribute('href') ?? use.getAttribute('xlink:href'),
    ),
  )
  for (const glyph of svg.querySelectorAll('defs > g'))
    if (!used.has(`#${glyph.id}`)) glyph.remove()
}

function windowOf(music: Extent, shown: OpeningShown, aspect: number) {
  const high = music.bottom - music.top + 2 * MARGIN
  const middle = (music.top + music.bottom) / 2
  if (shown === 'bars') {
    const height = Math.max(BARS_HIGH, high)
    return { x: -MARGIN, y: middle - height / 2, width: height * aspect, height }
  }
  const side = Math.max(NOTES_WIDE, high, music.right - music.left + 2 * MARGIN)
  return {
    x: (music.left + music.right - side) / 2,
    y: middle - side / 2,
    width: side,
    height: side,
  }
}

function part(name: string, attributes: Readonly<Record<string, string | number>>) {
  const element = document.createElementNS(SVG, name)
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value))
  return element
}

function musicBox(
  svg: SVGSVGElement,
  { width, staffTop, staffBottom }: ScoreLayout,
  space: number,
) {
  const drawn = [...svg.querySelectorAll('g.layer, g.staff ~ g:not(.barLine)')].map((group) =>
    boxOf(group, space),
  )
  const box = union(drawn)
  const inPx = box
    ? placedIn(svg).inPx(box)
    : { left: 0, right: width, top: staffTop, bottom: staffBottom }
  return {
    ...inPx,
    top: Math.min(inPx.top, staffTop),
    bottom: Math.max(inPx.bottom, staffBottom),
  }
}

async function drawn(score: Score, shown: OpeningShown, aspect: number): Promise<string> {
  const host = document.createElement('div')
  const opening = openingStaff(score)
  const layout = await drawScore(
    opening,
    host,
    { scale: 1, fingers: false, names: false, spell: printedNote, staves: opening.staves },
    new AbortController().signal,
  )
  const [engraved] = elementsIn(host, 'svg', SVGSVGElement)
  if (!engraved) return ''
  const columns = (layout.columns ?? []).toSorted((a, b) => a.tick - b.tick)
  const bars = shown === 'bars'
  for (const left of engraved.querySelectorAll(LEFT_OUT)) left.remove()
  if (!bars) for (const sign of engraved.querySelectorAll(SIGNS)) sign.remove()
  const space = staffSpace(engraved)
  for (const line of engraved.querySelectorAll('g.staff > path')) line.remove()
  const room = bars ? windowOf(musicBox(engraved, layout, space), shown, aspect).width : NOTES_WIDE
  const cut = shownCut(
    cutsOf(columns, bars ? 0 : (columns[0]?.left ?? 0)),
    room,
    bars ? room : NOTES_WIDEST,
  )
  if (cut) dropPast(engraved, cut, bars)
  else for (const rest of engraved.querySelectorAll('g.rest, g.mRest, g.barLine')) rest.remove()
  if (!bars) dropOuterBarlines(engraved, space)
  dropLooseLedgers(engraved, space)
  dropUnusedGlyphs(engraved)
  for (const inner of engraved.querySelectorAll(':scope > svg')) {
    inner.setAttribute('width', String(layout.width))
    inner.setAttribute('height', String(layout.height))
    inner.setAttribute('overflow', 'visible')
  }
  const box = windowOf(musicBox(engraved, layout, space), shown, aspect)
  const picture = part('svg', {
    viewBox: `${box.x} ${box.y} ${box.width} ${box.height}`,
    preserveAspectRatio: 'xMidYMid meet',
  })
  const between = (layout.staffBottom - layout.staffTop) / 4
  const staff = part('path', {
    d: [0, 1, 2, 3, 4]
      .map((line) => `M${-LINES_REACH} ${layout.staffTop + line * between}H${LINES_REACH}`)
      .join(''),
    stroke: 'black',
    'stroke-width': LINE_THICKNESS,
  })
  const music = part('g', { id: engraved.id, color: 'black' })
  music.append(...engraved.childNodes)
  picture.append(staff, music)
  return new XMLSerializer().serializeToString(picture)
}

const addresses = new Map<string, string>()

function addressOf(picture: string): string {
  const known = addresses.get(picture)
  if (known) return known
  const made = URL.createObjectURL(new Blob([picture], { type: 'image/svg+xml' }))
  addresses.set(picture, made)
  return made
}

export const openingPicture = async (
  score: Score,
  shown: OpeningShown,
  aspect: number,
): Promise<string> => addressOf(await drawn(score, shown, aspect))
