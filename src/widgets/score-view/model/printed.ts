import type { StaffId } from '@piano/music/notation'
import type { Extent, ScoreLayout, Sign, StaffLabel } from '@piano/ui/score'

export type Printed =
  | { readonly kind: 'tempo' }
  | { readonly kind: 'tempoChange'; readonly at?: number }
  | { readonly kind: 'section'; readonly section: number }
  | { readonly kind: 'key'; readonly bar: number }
  | { readonly kind: 'time'; readonly bar: number }
  | { readonly kind: 'repeats'; readonly bar: number; readonly at?: number }
  | { readonly kind: 'bars'; readonly bar: number }
  | { readonly kind: 'clef'; readonly bar: number; readonly staff: StaffId }
  | { readonly kind: 'staff'; readonly staves: StaffLabel['staves'] }
  | {
      readonly kind: 'signs'
      readonly bar: number
      readonly staff: StaffId
      readonly signs: readonly PrintedSign[]
    }

export type PrintedSign = Extract<Printed, { kind: 'key' | 'time' | 'clef' | 'repeats' | 'bars' }>

interface PrintedTarget {
  readonly printed: Printed
  readonly staff: StaffId
  readonly box: Extent
}

const REACH = 6

const printedOf = (sign: Sign, bar: number): Printed =>
  sign.kind === 'clef' ? { kind: 'clef', bar, staff: sign.staff } : { kind: sign.kind, bar }

function withKeyPlaces(layout: ScoreLayout, keyless: boolean): readonly Sign[] {
  const signs = layout.signs ?? []
  if (!keyless) return signs
  return signs.flatMap((sign, index): Sign[] => {
    const lines = layout.staves[sign.staff]
    const measure = layout.measures[sign.measure]
    if (sign.kind !== 'clef' || sign.measure !== 0 || !lines || !measure) return [sign]
    const next = signs[index + 1]
    const beside = next?.staff === sign.staff && next.measure === sign.measure ? next : undefined
    if (beside?.kind === 'key') return [sign]
    const right = Math.max(sign.right, beside?.left ?? measure.notes - REACH)
    const place: Sign = {
      kind: 'key',
      staff: sign.staff,
      measure: 0,
      left: sign.right,
      right,
      ...lines,
    }
    return [sign, place]
  })
}

export function signTargets(
  layout: ScoreLayout,
  bars: readonly number[],
  keyless = false,
): PrintedTarget[] {
  const signs = withKeyPlaces(layout, keyless)
  return signs.flatMap((sign, index) => {
    const bar = bars[sign.measure]
    const lines = layout.staves[sign.staff]
    const measure = layout.measures[sign.measure]
    if (bar === undefined || !lines || !measure) return []
    const beside = (other: Sign | undefined): other is Sign =>
      other !== undefined &&
      other.staff === sign.staff &&
      other.measure === sign.measure &&
      other.left < measure.x === sign.left < measure.x
    const before = signs[index - 1]
    const after = signs[index + 1]
    const beforeBarline = sign.left < measure.x
    const left = beforeBarline
      ? sign.left - REACH
      : beside(before)
        ? (before.right + sign.left) / 2
        : Math.max(measure.x, sign.left - REACH)
    const right = beforeBarline
      ? sign.right
      : beside(after)
        ? (sign.right + after.left) / 2
        : Math.max(sign.right, Math.min(sign.right + REACH, measure.notes - REACH))
    return [
      {
        printed: printedOf(sign, bar),
        staff: sign.staff,
        box: {
          left,
          right,
          top: Math.min(sign.top, lines.top - REACH),
          bottom: Math.max(sign.bottom, lines.bottom + REACH),
        },
      },
    ]
  })
}

export const TOUCH_TARGET = 44

const isSign = (printed: Printed): printed is PrintedSign =>
  printed.kind === 'key' || printed.kind === 'time' || printed.kind === 'clef'

const hull = (boxes: readonly Extent[]): Extent => ({
  left: Math.min(...boxes.map((box) => box.left)),
  right: Math.max(...boxes.map((box) => box.right)),
  top: Math.min(...boxes.map((box) => box.top)),
  bottom: Math.max(...boxes.map((box) => box.bottom)),
})

const between = (upper: Extent | undefined, lower: Extent | undefined) =>
  upper && lower ? (upper.bottom + lower.top) / 2 : undefined

export function headTargets(
  targets: readonly PrintedTarget[],
  bar: number,
  least = TOUCH_TARGET,
): PrintedTarget[] {
  const atHead = (target: PrintedTarget) => isSign(target.printed) && target.printed.bar === bar
  const staves = [...new Set(targets.filter(atHead).map((target) => target.staff))]
  const heads = staves
    .map((staff) => {
      const signs = targets.filter((target) => atHead(target) && target.staff === staff)
      return { staff, signs, box: hull(signs.map(({ box }) => box)) }
    })
    .toSorted((a, b) => a.box.top - b.box.top)
  const grouped = heads.flatMap(({ staff, signs, box }, index): PrintedTarget[] => {
    const narrow = signs.some((sign) => sign.box.right - sign.box.left < least)
    if (signs.length < 2 || !narrow) return signs
    const spare = Math.max(0, least - (box.bottom - box.top)) / 2
    const above = between(heads[index - 1]?.box, box) ?? -Infinity
    const below = between(box, heads[index + 1]?.box) ?? Infinity
    return [
      {
        printed: {
          kind: 'signs',
          bar,
          staff,
          signs: signs.map(({ printed }) => printed).filter(isSign),
        },
        staff,
        box: {
          left: Math.min(box.left, box.right - least),
          right: box.right,
          top: Math.max(box.top - spare, above),
          bottom: Math.min(box.bottom + spare, below),
        },
      },
    ]
  })
  return [...grouped, ...targets.filter((target) => !atHead(target))]
}

export const PRINTED_PART =
  'relative z-score-grip cursor-pointer rounded-control reacts before:absolute before:bottom-0 before:left-1/2 before:h-[calc(50%+max(50%,var(--reach)/2))] before:w-full before:min-w-(--reach) before:-translate-x-1/2 before:content-[""] hover:text-foreground focus-visible:rounded-inner focus-visible:outline-offset-2'
