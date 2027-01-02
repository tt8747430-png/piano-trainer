export type Tick = number
export const TICKS_PER_BEAT = 10080

export const beatsToTicks = (beats: number): Tick => Math.round(beats * TICKS_PER_BEAT)

export const METER_UNITS = [1, 2, 4, 8, 16] as const
type MeterUnit = (typeof METER_UNITS)[number]
export const METER_COUNTS: readonly number[] = Array.from({ length: 16 }, (_, at) => at + 1)

type EvenMeter = `[3${string}]/8`
export type Meter = `${number}/${MeterUnit}` | `${number}+${string}/${MeterUnit}` | EvenMeter

export const METERS: readonly Meter[] = METER_UNITS.flatMap((unit) =>
  METER_COUNTS.map((count): Meter => `${count}/${unit}`),
)

const COUNTED = /^([1-9]\d?(?:\+[1-9]\d?)*)\/(1|2|4|8|16)$/
const EVEN = /^\[(3(?:\+3)*)\]\/8$/

const countOf = (figures: string): number =>
  figures.split('+').reduce((sum, part) => sum + Number(part), 0)

export const isMeter = (value: unknown): value is Meter => {
  if (typeof value !== 'string') return false
  const match = COUNTED.exec(value) ?? EVEN.exec(value)
  return match !== null && countOf(match[1] ?? '') <= 16
}

interface MeterParts {
  readonly count: number
  readonly unit: MeterUnit
  readonly parts?: readonly number[]
  readonly printsCount?: true
}

const PARTS = new Map<Meter, MeterParts>()

export function meterParts(meter: Meter): MeterParts {
  const kept = PARTS.get(meter)
  if (kept) return kept
  const unit = METER_UNITS.find((each) => meter.endsWith(`/${each}`))
  if (unit === undefined) throw new RangeError(`${meter} is not a meter`)
  const even = EVEN.exec(meter)?.[1]
  const figures = even ?? meter.slice(0, meter.indexOf('/'))
  const added = even || figures.includes('+') ? figures.split('+').map(Number) : null
  const parts = {
    count: countOf(figures),
    unit,
    ...(added ? { parts: added } : {}),
    ...(even ? { printsCount: true as const } : {}),
  }
  PARTS.set(meter, parts)
  return parts
}

export const additiveMeter = (parts: readonly number[], unit: number): Meter | undefined => {
  const text = `${parts.join('+')}/${unit}`
  return parts.length > 1 && isMeter(text) ? text : undefined
}

export const meterOf = (count: number, unit: number): Meter | undefined => {
  const text = `${count}/${unit}`
  return isMeter(text) ? text : undefined
}

export const beatIsDotted = (meter: Meter): boolean => {
  const { count, unit, parts } = meterParts(meter)
  return unit === 8 && count % 3 === 0 && parts === undefined
}

export const evenMeter = (meter: Meter): Meter =>
  beatIsDotted(meter) ? `[3${'+3'.repeat(meterParts(meter).count / 3 - 1)}]/8` : meter

export const plainMeter = (meter: Meter): Meter => {
  const { count, unit, printsCount } = meterParts(meter)
  return printsCount ? `${count}/${unit}` : meter
}

export const metersInOneBeat = (meters: readonly Meter[]): ((meter: Meter) => Meter) =>
  meters.every((meter) => beatIsDotted(plainMeter(meter))) ? plainMeter : evenMeter

const isCompound = (meter: Meter): boolean => {
  const { count, unit, parts } = meterParts(meter)
  if (parts) return parts.every((part) => part === 3)
  return count % 3 === 0 && (unit >= 8 || count > 3)
}

export function beatsPerBar(meter: Meter): number {
  const { count, unit } = meterParts(meter)
  if (unit === 1) return count * 4
  if (unit === 2) return count * 2
  if (unit === 4) return count
  if (unit === 16) return count / 4
  return beatIsDotted(meter) ? count / 3 : count / 2
}

export const barTicks = (meter: Meter): Tick => beatsToTicks(beatsPerBar(meter))

export const countTicks = (meter: Meter): Tick => barTicks(meter) / meterParts(meter).count

export const eighthTicks = (meter: Meter): Tick =>
  beatIsDotted(meter) ? TICKS_PER_BEAT / 3 : TICKS_PER_BEAT / 2

const EIGHTHS: Readonly<Record<number, readonly number[]>> = {
  1: [1],
  2: [2],
  4: [2, 2],
  5: [3, 2],
  7: [2, 2, 3],
  8: [3, 3, 2],
  10: [3, 3, 2, 2],
  11: [3, 3, 3, 2],
}

function shortGroups(count: number): readonly number[] {
  const own = EIGHTHS[count]
  if (own) return own
  const twos = [0, 2, 1][count % 3] ?? 0
  const threes = (count - 2 * twos) / 3
  return [...Array.from({ length: threes }, () => 3), ...Array.from({ length: twos }, () => 2)]
}

const groupedBy = (meter: Meter, grouping: readonly number[] | undefined) =>
  grouping && grouping.reduce((sum, each) => sum + each, 0) === meterParts(meter).count
    ? grouping
    : undefined

export function meterBeats(meter: Meter, grouping?: readonly number[]): Tick[] {
  const { count, unit } = meterParts(meter)
  const grouped = groupedBy(meter, grouping)
  if (grouped && unit >= 8) return grouped.map((each) => (each * 8 * eighthTicks(meter)) / unit)
  if (unit === 1) return Array.from({ length: count }, () => 4 * TICKS_PER_BEAT)
  if (unit === 2) return Array.from({ length: count }, () => 2 * TICKS_PER_BEAT)
  if (unit === 4) return Array.from({ length: count }, () => TICKS_PER_BEAT)
  if (beatIsDotted(meter)) return Array.from({ length: count / 3 }, () => TICKS_PER_BEAT)
  const short = unit === 16 ? TICKS_PER_BEAT / 4 : eighthTicks(meter)
  return (meterParts(meter).parts ?? shortGroups(count)).map((each) => each * short)
}

export function feltBeats(meter: Meter, grouping?: readonly number[]): Tick[] {
  const { count, unit } = meterParts(meter)
  return unit < 8 && isCompound(meter)
    ? Array.from({ length: count / 3 }, () => (12 * TICKS_PER_BEAT) / unit)
    : meterBeats(meter, grouping)
}

const GROUPS: Readonly<Record<number, readonly number[]>> = {
  5: [3, 2],
  6: [3, 3],
  7: [4, 3],
  8: [4, 4],
  9: [3, 3, 3],
  10: [3, 3, 2, 2],
  11: [3, 3, 3, 2],
  12: [3, 3, 3, 3],
  13: [4, 3, 3, 3],
  14: [4, 4, 3, 3],
  15: [3, 3, 3, 3, 3],
  16: [4, 4, 4, 4],
}

const compositions = (count: number): number[][] =>
  count === 0
    ? [[]]
    : [2, 3]
        .filter((size) => size <= count)
        .flatMap((size) => compositions(count - size).map((rest) => [size, ...rest]))

export function meterGroupings(meter: Meter): number[][] {
  const { count, unit, parts } = meterParts(meter)
  if (parts || unit < 8 || count < 5 || count > 12) return []
  return compositions(count).filter((grouping) => grouping.length > 1)
}

export function meterGroups(meter: Meter, grouping?: readonly number[]): number[] {
  const { unit, parts } = meterParts(meter)
  const grouped = groupedBy(meter, grouping)
  if (grouped && unit <= 4) return [...grouped]
  if (parts && unit <= 4) return [...parts]
  const beats = meterBeats(meter, grouped).length
  return [...(beats > 4 ? (GROUPS[beats] ?? [beats]) : [beats])]
}

export function groupTicks(meter: Meter, grouping?: readonly number[]): Tick[] {
  const beats = meterBeats(meter, grouping)
  let at = 0
  return meterGroups(meter, grouping).map((size) => {
    const ticks = beats.slice(at, at + size).reduce((sum, each) => sum + each, 0)
    at += size
    return ticks
  })
}

export function beatStarts(
  meter: Meter,
  grouping?: readonly number[],
): { readonly tick: Tick; readonly accent: boolean }[] {
  const accented = new Set<number>()
  meterGroups(meter, grouping).reduce((at, size) => {
    accented.add(at)
    return at + size
  }, 0)
  let tick = 0
  return meterBeats(meter, grouping).map((length, at) => {
    const start = { tick, accent: accented.has(at) }
    tick += length
    return start
  })
}

export const beatGrouping = (meter: Meter): number[] => {
  const short = meterParts(meter).unit === 16 ? TICKS_PER_BEAT / 4 : eighthTicks(meter)
  return meterBeats(meter).map((ticks) => ticks / short)
}

export interface CountedBar {
  readonly beats: number
  readonly meter?: Meter | undefined
  readonly barline?: string | undefined
  readonly repeatStart?: true | undefined
  readonly split?: true | undefined
}

const ticksShort = (bars: readonly CountedBar[], index: number, meter: Meter): Tick => {
  const bar = bars[index]
  return bar ? beatsToTicks(beatsPerBar(bar.meter ?? meter)) - beatsToTicks(bar.beats) : 0
}

const completes = (
  bars: readonly CountedBar[],
  opening: number,
  closing: number,
  meter: Meter,
): boolean => {
  const missing = ticksShort(bars, closing, meter)
  return (
    missing > 0 &&
    ticksShort(bars, opening, meter) > 0 &&
    beatsToTicks(bars[opening]?.beats ?? 0) === missing
  )
}

export function beatsBefore(bars: readonly CountedBar[], index: number, meter: Meter): number {
  const short = ticksShort(bars, index, meter)
  if (short <= 0) return 0
  const atRepeat =
    bars[index - 1]?.barline === 'repeat' ||
    bars[index]?.repeatStart === true ||
    bars[index]?.split === true
  return index === 0 || (atRepeat && completes(bars, index, index - 1, meter))
    ? short / TICKS_PER_BEAT
    : 0
}

export function isSplitBar(bars: readonly CountedBar[], index: number, meter: Meter): boolean {
  if (ticksShort(bars, index, meter) <= 0) return false
  if (bars[index]?.split) return true
  if (beatsBefore(bars, index, meter) > 0 || beatsBefore(bars, index + 1, meter) > 0) return true
  if (index < bars.length - 1 && bars[index]?.barline !== 'repeat') return false
  const opening = bars.findLastIndex((_, at) => at < index && beatsBefore(bars, at, meter) > 0)
  return opening >= 0 && completes(bars, opening, index, meter)
}

export const opensOnPickup = (bars: readonly CountedBar[], meter: Meter): boolean =>
  beatsBefore(bars, 0, meter) > 0

export const barsCounted = (count: number, pickup: boolean): number =>
  pickup ? Math.max(count - 1, 1) : count

export const TEMPO_UNITS = ['breve', '1', '1.', '2', '2.', '4', '4.', '8', '8.', '16'] as const
export type TempoUnit = (typeof TEMPO_UNITS)[number]
export const isTempoUnit = (value: unknown): value is TempoUnit =>
  TEMPO_UNITS.some((unit) => unit === value)

export interface TempoEquation {
  readonly from: TempoUnit
  readonly to: TempoUnit
}

export const unitLength = (unit: TempoUnit): number =>
  unit === 'breve' ? 2 : (unit.endsWith('.') ? 1.5 : 1) / Number.parseInt(unit, 10)

export const equationFactor = ({ from, to }: TempoEquation): number =>
  unitLength(to) / unitLength(from)

export function readTempoEquation(text: string): TempoEquation | null {
  const [from, to, ...rest] = text.split('=')
  return rest.length === 0 && isTempoUnit(from) && isTempoUnit(to) && from !== to
    ? { from, to }
    : null
}

export const tempoEquationCode = ({ from, to }: TempoEquation): string => `${from}=${to}`

export const beatUnit = (meter: Meter): TempoUnit => (beatIsDotted(meter) ? '4.' : '4')

export function tempoUnitsFor(meter: Meter): TempoUnit[] {
  const { unit } = meterParts(meter)
  if (unit <= 2) return ['2', '1', '2.', '4']
  if (unit === 8)
    return isCompound(meter) ? ['4.', '8', '4', '8.', '2.'] : ['8', '8.', '4', '4.', '16']
  if (unit === 16) return isCompound(meter) ? ['8.', '16', '8', '4'] : ['16', '8', '8.', '4']
  if (isCompound(meter)) return ['2.', '4', '2', '4.', '8']
  return ['4', '4.', '8', '8.', '16']
}

const unitTicks = (unit: TempoUnit, meter: Meter): Tick => eighthTicks(meter) * 8 * unitLength(unit)

export const tempoMark = (tempo: number, unit: TempoUnit, meter: Meter): number =>
  Math.round((tempo * TICKS_PER_BEAT) / unitTicks(unit, meter))

export const tempoOfMark = (mark: number, unit: TempoUnit, meter: Meter): number =>
  (mark * unitTicks(unit, meter)) / TICKS_PER_BEAT

const BREVE = '\u{1D15C}'
const WHOLE = '\u{1D15D}'
const HALF = '\u{1D15E}'
const QUARTER = '\u{1D15F}'
const EIGHTH = '\u{1D160}'
export const UNIT_DOT = '\u{1D16D}'

const UNIT_NOTES: Readonly<Record<TempoUnit, string>> = {
  breve: BREVE,
  '1': WHOLE,
  '1.': `${WHOLE}${UNIT_DOT}`,
  '2': HALF,
  '2.': `${HALF}${UNIT_DOT}`,
  '4': QUARTER,
  '4.': `${QUARTER}${UNIT_DOT}`,
  '8': EIGHTH,
  '8.': `${EIGHTH}${UNIT_DOT}`,
  '16': '\u{1D161}',
}

export const unitNote = (unit: TempoUnit): string => UNIT_NOTES[unit]

export interface TimeSignature {
  readonly count: number
  readonly unit: 1 | 2 | 4 | 8 | 16 | 32 | 64
  readonly parts?: readonly number[]
  readonly printsCount?: true
  readonly grouping?: readonly number[]
}

const ROUNDED_UNITS: readonly TimeSignature['unit'][] = [4, 8, 16, 32]

const isWhole = (n: number) => Math.abs(n - Math.round(n)) < 1e-9

export function timeSignature(
  beats: number,
  meter: Meter,
  grouping?: readonly number[],
): TimeSignature {
  if (beatsToTicks(beats) === barTicks(meter))
    return grouping ? { ...meterParts(meter), grouping } : meterParts(meter)
  const eighthsFirst = meterParts(meter).unit === 8
  if (!eighthsFirst && Number.isInteger(beats)) return { count: beats, unit: 4 }
  const eighths = (beats * TICKS_PER_BEAT) / eighthTicks(meter)
  if (isWhole(eighths)) return { count: Math.round(eighths), unit: 8 }
  if (isWhole(eighths * 2)) return { count: Math.round(eighths * 2), unit: 16 }
  if (isWhole(eighths * 4)) return { count: Math.round(eighths * 4), unit: 32 }
  const thirtySeconds = Math.max(1, Math.round(eighths * 4))
  const unit = ROUNDED_UNITS.find((each) => isWhole((thirtySeconds * each) / 32)) ?? 32
  return { count: (thirtySeconds * unit) / 32, unit }
}

export const meterFigures = ({ count, parts, printsCount }: TimeSignature): string =>
  parts && !printsCount ? parts.join('+') : `${count}`

export const timeSignatureText = (time: TimeSignature): string =>
  `${meterFigures(time)}/${time.unit}`

export const sameTime = (a: TimeSignature, b: TimeSignature): boolean =>
  timeSignatureText(a) === timeSignatureText(b) && a.printsCount === b.printsCount

export type MeterSymbol = 'common' | 'cut'

export function meterSymbol(meter: Meter): MeterSymbol | null {
  if (meter === '4/4') return 'common'
  if (meter === '2/2') return 'cut'
  return null
}
