import { restPlace, type MarkPlaces } from '@piano/music/notation'
import type { StaffId } from '@piano/music/notation'
import type { Tick } from '@piano/music'
import type { Extent, ScoreLayout } from '../layout'
import { headsOf } from './svg-heads'
import { glyphBox, numbers, staffSpace, union } from './svg-glyphs'
import { labelsOf } from './svg-labels'
import { barMarksOf, marksOf, tupletsOf } from './svg-marks'
import { signsOf } from './svg-signs'
import { syllablesOf } from './svg-syllables'

const linesOf = (staff: Element | undefined) => {
  const paths = [...(staff?.children ?? [])].filter((child) => child.tagName === 'path')
  const first = numbers(paths[0]?.getAttribute('d') ?? null)
  const last = numbers(paths.at(-1)?.getAttribute('d') ?? null)
  return {
    from: first[0] ?? 0,
    to: first[2] ?? 0,
    top: first[1] ?? 0,
    bottom: last[1] ?? 0,
  }
}
const staffGroups = (measure: Element | null) =>
  [...(measure?.children ?? [])].filter((child) => child.classList.contains('staff'))

const SIGN_GAP = 200

function afterSigns(staff: Element): number {
  const lines = linesOf(staff)
  const space = (lines.bottom - lines.top) / 4
  const signs = [
    ...staff.querySelectorAll('g.clef:not([id^="clef-"]) use, g.keySig use, g.meterSig use'),
  ]
  return Math.max(lines.from, union(signs.map((sign) => glyphBox(sign, space)))?.right ?? 0)
}

export function placedIn(svg: SVGSVGElement) {
  const [, , width = 0, height = 0] = numbers(svg.getAttribute('viewBox'))
  const inner = numbers(svg.querySelector('svg.definition-scale')?.getAttribute('viewBox') ?? null)
  const k = width / (inner[2] || 1)
  const [mx = 0, my = 0] = numbers(
    svg.querySelector('g.page-margin')?.getAttribute('transform') ?? null,
  )
  const x = (units: number) => (mx + units) * k
  const y = (units: number) => (my + units) * k
  const inPx = ({ left, right, top, bottom }: Extent): Extent => ({
    left: x(left),
    right: x(right),
    top: y(top),
    bottom: y(bottom),
  })
  return { width, height, x, y, inPx }
}

export function layoutOf(
  svg: SVGSVGElement,
  measures: readonly { readonly startTick: Tick; readonly ticks: Tick }[],
  staves: readonly StaffId[],
  extras?: readonly StaffId[],
): ScoreLayout {
  const { width, height, x, y, inPx } = placedIn(svg)

  const onsets = new Map<Tick, number>()
  for (const head of svg.querySelectorAll('g.note[id^="n-"], g.rest[id^="r-"], g.rest[id^="h-"]')) {
    const tick = Number(head.id.split('-')[2])
    const use = head.querySelector('use')
    const at = numbers(use?.getAttribute('transform') ?? use?.getAttribute('x') ?? null)[0]
    if (Number.isNaN(tick) || at === undefined) continue
    onsets.set(tick, Math.min(onsets.get(tick) ?? Infinity, x(at)))
  }

  for (const rest of svg.querySelectorAll('g.mRest[id^="r-"]')) {
    const tick = Number(rest.id.split('-')[2])
    const staff = rest.closest('g.staff')
    if (Number.isNaN(tick) || !staff || onsets.has(tick)) continue
    onsets.set(tick, x(afterSigns(staff) + SIGN_GAP))
  }

  const drawnAt = measures.map((_, index) => svg.querySelector(`#m-${index}`))
  const shareOf = (index: number) => {
    let first = index
    while (first > 0 && !drawnAt[first]) first -= 1
    let count = 1
    while (first + count < measures.length && !drawnAt[first + count]) count += 1
    return { first, part: index - first, count }
  }
  const laid = measures.map((measure, index) => {
    const { first, part, count } = shareOf(index)
    const lines = linesOf(staffGroups(drawnAt[first] ?? null)[0])
    const width = (x(lines.to) - x(lines.from)) / count
    const left = x(lines.from) + part * width
    const end = measure.startTick + measure.ticks
    const own = [...onsets].filter(([tick]) => tick >= measure.startTick && tick < end)
    return {
      startTick: measure.startTick,
      ticks: measure.ticks,
      x: left,
      width,
      notes: own.length > 0 ? Math.min(...own.map(([, at]) => at)) : left,
    }
  })

  const placed: Partial<Record<StaffId, { top: number; bottom: number }>> = {}
  const boxes: { top: number; bottom: number }[] = []
  staffGroups(svg.querySelector('#m-0')).forEach((group, index) => {
    const staff = staves[index]
    if (!staff) return
    const lines = linesOf(group)
    const box = { top: y(lines.top), bottom: y(lines.bottom) }
    placed[staff] = box
    boxes.push(box)
  })
  const firstLines = linesOf(staffGroups(svg.querySelector('#m-0'))[0])
  const space = (firstLines.bottom - firstLines.top) / 4 || 180
  const { heads, columns, rests, graces } = headsOf(svg, space, inPx)
  const signs = signsOf(svg, space, inPx, staves, (index) => laid[index]?.notes ?? Infinity)
  const labels = labelsOf(svg, inPx, placed, extras)
  const syllables = syllablesOf(svg, inPx)
  const marks = marksOf(svg, space, inPx, staves.at(-1))
  const barMarks = barMarksOf(svg, space, inPx)
  const tuplets = tupletsOf(svg, space, inPx)
  return {
    width,
    height,
    staffTop: Math.min(...boxes.map((box) => box.top)),
    staffBottom: Math.max(...boxes.map((box) => box.bottom)),
    measures: laid,
    staves: placed,
    onsets: [...onsets].sort(([a], [b]) => a - b).map(([tick, at]) => ({ tick, x: at })),
    heads,
    graces,
    columns,
    rests,
    signs,
    labels,
    syllables,
    marks,
    barMarks,
    tuplets,
  }
}

export function placeBarMarks(
  svg: SVGSVGElement,
  measures: readonly { readonly places?: MarkPlaces | undefined }[],
): void {
  const half = staffSpace(svg) / 2
  for (const group of svg.querySelectorAll('g[id^="bm-"]')) {
    const [, measure, kind = ''] = group.id.split('-')
    const place = measures[Number(measure)]?.places?.[kind]
    if (place) group.setAttribute('transform', `translate(${place.x * half} ${-place.y * half})`)
  }
  for (const rest of svg.querySelectorAll('g:is(.rest, .mRest)[id^="r-"]')) {
    const measure = rest.closest('g.measure')?.id.replace('m-', '')
    const [, staff = '', tick] = rest.id.split('-')
    const place = measures[Number(measure)]?.places?.[restPlace(staff, Number(tick))]
    const use = rest.querySelector('use')
    const moved = use?.getAttribute('transform')
    if (place && use && moved)
      use.setAttribute(
        'transform',
        moved.replace(
          /translate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)\s*\)/,
          (_all, x: string, y: string) => `translate(${x}, ${Number(y) - place.y * half})`,
        ),
      )
  }
  for (const verse of svg.querySelectorAll('g.verse[id^="v-"]')) {
    const measure = verse.closest('g.measure')?.id.replace('m-', '')
    const place = measures[Number(measure)]?.places?.[`verse${verse.id.split('-')[4] ?? ''}`]
    if (place) verse.setAttribute('transform', `translate(0 ${-place.y * half})`)
  }
}
