import { printedNote } from '@piano/music'
import type { Score } from '@piano/music/notation'
import { elementsIn } from '../../lib/elements'
import type { Extent, ScoreLayout } from './layout'
import { SPACE_PX } from './size'
import { drawScore } from './verovio/draw'
import { SVG } from './verovio/svg-namespace'

export type OpeningShown = 'notes' | 'bars'

const NOTES_WIDE = 9 * SPACE_PX
const BARS_HIGH = 9 * SPACE_PX
const MARGIN = SPACE_PX
const AFTER_BARLINE = 1
const FEWEST_NOTES = 2
const LINES_REACH = 4000
const LINE_THICKNESS = 1.3
const LEFT_OUT =
  'g.mNum, g.tempo, g.harm, g.dynam, g.dir, g.hairpin, g.fing, g.verse, g.reh, g.pedal, .note-shape, .mark-not-printed, g.rest.hidden'
const SIGNS = 'g.clef, g.keySig, g.meterSig'

function openingStaff(score: Score): Score {
  const plays = (bar: Score['measures'][number], staff: Score['staves'][number]) =>
    (bar.staves[staff] ?? []).some(({ events }) => events.some(({ kind }) => kind === 'notes'))
  const from = score.measures.findIndex((bar) => score.staves.some((staff) => plays(bar, staff)))
  const measures = score.measures.slice(Math.max(0, from))
  const [first] = measures
  const staff = score.staves.find((each) => first && plays(first, each)) ?? score.staves[0]
  return { ...score, staves: staff ? [staff] : [], measures }
}

interface Cut extends Extent {
  readonly end: number
  readonly through: boolean
}

function cutAfter({ columns = [], measures }: ScoreLayout, from: number | null, room: number) {
  const [first] = columns
  if (!first) return null
  const start = from ?? first.left
  const cuts = columns.map((column, at): Cut => {
    const shown = columns.slice(0, at + 1)
    const next = columns[at + 1]
    const bar = measures.find(({ startTick, ticks }) => column.tick < startTick + ticks)
    const barline = bar ? bar.x + bar.width : column.right
    const lastOfBar = !next || next.left > barline
    return {
      left: start,
      right: column.right,
      top: Math.min(...shown.map(({ top }) => top)),
      bottom: Math.max(...shown.map(({ bottom }) => bottom)),
      end: lastOfBar ? barline + AFTER_BARLINE : (column.right + next.left) / 2,
      through: next?.tip?.beam !== undefined && next.tip.beam === column.tip?.beam,
    }
  })
  const fitting = cuts.filter(({ right }) => right - start + 2 * MARGIN <= room)
  return (
    fitting.slice(FEWEST_NOTES - 1).findLast(({ through }) => !through) ??
    fitting.at(-1) ??
    cuts[0] ??
    null
  )
}

function windowOf(layout: ScoreLayout, shown: OpeningShown, aspect: number) {
  const signs = shown === 'bars' ? (layout.signs ?? []) : []
  const from = shown === 'bars' ? 0 : null
  const high = (cut: Extent | null) => {
    const top = Math.min(layout.staffTop, cut?.top ?? Infinity, ...signs.map((sign) => sign.top))
    const bottom = Math.max(
      layout.staffBottom,
      cut?.bottom ?? -Infinity,
      ...signs.map((sign) => sign.bottom),
    )
    return { middle: (top + bottom) / 2, room: bottom - top + MARGIN }
  }
  const least = shown === 'bars' ? BARS_HIGH : NOTES_WIDE
  const all = high(cutAfter(layout, from, Infinity))
  const cut = cutAfter(
    layout,
    from,
    shown === 'bars' ? Math.max(least, all.room) * aspect : NOTES_WIDE,
  )
  const { middle, room } = high(cut)
  const height = Math.max(least, room, shown === 'notes' && cut ? cut.right - cut.left + MARGIN : 0)
  const width = height * aspect
  const x =
    shown === 'bars' || !cut
      ? -MARGIN
      : cut.through
        ? cut.end - width
        : (cut.left + cut.right - width) / 2
  return { x, y: middle - height / 2, width, height, end: cut?.end ?? Infinity }
}

function part(name: string, attributes: Readonly<Record<string, string | number>>) {
  const element = document.createElementNS(SVG, name)
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value))
  return element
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
  for (const left of engraved.querySelectorAll(LEFT_OUT)) left.remove()
  if (shown === 'notes') for (const sign of engraved.querySelectorAll(SIGNS)) sign.remove()
  if ((layout.columns ?? []).length === 0)
    for (const rest of engraved.querySelectorAll('g.rest, g.mRest, g.barLine')) rest.remove()
  for (const line of engraved.querySelectorAll('g.staff > path')) line.remove()
  for (const inner of engraved.querySelectorAll(':scope > svg')) {
    inner.setAttribute('width', String(layout.width))
    inner.setAttribute('height', String(layout.height))
    inner.setAttribute('overflow', 'visible')
  }
  const box = windowOf(layout, shown, aspect)
  const picture = part('svg', {
    viewBox: `${box.x} ${box.y} ${box.width} ${box.height}`,
    preserveAspectRatio: 'xMidYMid meet',
  })
  const space = (layout.staffBottom - layout.staffTop) / 4
  const staff = part('path', {
    d: [0, 1, 2, 3, 4]
      .map((line) => `M${-LINES_REACH} ${layout.staffTop + line * space}H${LINES_REACH}`)
      .join(''),
    stroke: 'black',
    'stroke-width': LINE_THICKNESS,
  })
  const clip = part('clipPath', { id: 'shown' })
  clip.append(
    part('rect', {
      x: -LINES_REACH,
      y: -LINES_REACH,
      width: LINES_REACH + Math.min(box.end, LINES_REACH),
      height: 2 * LINES_REACH,
    }),
  )
  const music = part('g', { id: engraved.id, 'clip-path': 'url(#shown)', color: 'black' })
  music.append(...engraved.childNodes)
  picture.append(clip, staff, music)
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
