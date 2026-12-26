import type { ComponentProps, ReactElement, ReactNode } from 'react'
import type { StaffId } from '@/shared/lib/notation'
import type { Extent, ScoreLayout, Sign, StaffLabel } from '@/shared/ui/score'

export type Printed =
  | { readonly kind: 'tempo' }
  | { readonly kind: 'tempoChange'; readonly at?: number }
  | { readonly kind: 'section'; readonly section: number }
  | { readonly kind: 'key'; readonly bar: number }
  | { readonly kind: 'time'; readonly bar: number }
  | { readonly kind: 'repeats'; readonly bar: number }
  | { readonly kind: 'text'; readonly bar: number }
  | { readonly kind: 'clef'; readonly bar: number; readonly staff: StaffId }
  | { readonly kind: 'staff'; readonly staves: StaffLabel['staves'] }
  | {
      readonly kind: 'signs'
      readonly bar: number
      readonly staff: StaffId
      readonly signs: readonly PrintedSign[]
    }

export type PrintedSign = Extract<Printed, { kind: 'key' | 'time' | 'clef' | 'repeats' | 'text' }>

export type EditPrinted = (
  printed: Printed,
  trigger: ReactElement<ComponentProps<'button'>>,
) => ReactNode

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

function atLeast(from: number, to: number, least: number): [number, number] {
  const short = least - (to - from)
  return short > 0 ? [from - short / 2, to + short / 2] : [from, to]
}

export function headTargets(
  targets: readonly PrintedTarget[],
  bar: number,
  least = TOUCH_TARGET,
): PrintedTarget[] {
  const atHead = (target: PrintedTarget) => isSign(target.printed) && target.printed.bar === bar
  const staves = [...new Set(targets.filter(atHead).map((target) => target.staff))]
  const grouped = staves.flatMap((staff): PrintedTarget[] => {
    const head = targets.filter((target) => atHead(target) && target.staff === staff)
    const narrow = head.some(({ box }) => box.right - box.left < least)
    if (head.length < 2 || !narrow) return head
    const [left, right] = atLeast(
      Math.min(...head.map(({ box }) => box.left)),
      Math.max(...head.map(({ box }) => box.right)),
      least,
    )
    const [top, bottom] = atLeast(
      Math.min(...head.map(({ box }) => box.top)),
      Math.max(...head.map(({ box }) => box.bottom)),
      least,
    )
    const signs = head.map(({ printed }) => printed).filter(isSign)
    return [
      { printed: { kind: 'signs', bar, staff, signs }, staff, box: { left, right, top, bottom } },
    ]
  })
  return [...grouped, ...targets.filter((target) => !atHead(target))]
}
