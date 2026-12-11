export type Tick = number
export const TICKS_PER_BEAT = 5040

export const beatsToTicks = (beats: number): Tick => Math.round(beats * TICKS_PER_BEAT)

export const METER_UNITS = [1, 2, 4, 8, 16] as const
export type MeterUnit = (typeof METER_UNITS)[number]
export const METER_COUNTS: readonly number[] = Array.from({ length: 16 }, (_, at) => at + 1)

export type Meter = `${number}/${MeterUnit}`

export const METERS: readonly Meter[] = METER_UNITS.flatMap((unit) =>
  METER_COUNTS.map((count): Meter => `${count}/${unit}`),
)

export const COMMON_METERS: readonly Meter[] = [
  '4/4',
  '3/4',
  '2/4',
  '2/2',
  '6/8',
  '3/8',
  '9/8',
  '12/8',
  '3/2',
  '5/4',
  '6/4',
  '7/4',
]

export const isMeter = (value: unknown): value is Meter => {
  if (typeof value !== 'string') return false
  const match = /^([1-9]\d?)\/(1|2|4|8|16)$/.exec(value)
  return match !== null && Number(match[1]) <= 16
}

const PARTS = new Map<Meter, { readonly count: number; readonly unit: MeterUnit }>()

export function meterParts(meter: Meter): { readonly count: number; readonly unit: MeterUnit } {
  const kept = PARTS.get(meter)
  if (kept) return kept
  const [count, unit] = meter.split('/').map(Number)
  const known = METER_UNITS.find((each) => each === unit)
  const parts = { count: count ?? 4, unit: known ?? 4 }
  PARTS.set(meter, parts)
  return parts
}

export const meterOf = (count: number, unit: number): Meter | undefined => {
  const text = `${count}/${unit}`
  return isMeter(text) ? text : undefined
}

export const isCompound = (meter: Meter): boolean => {
  const { count, unit } = meterParts(meter)
  return unit === 8 && count % 3 === 0
}

export function beatsPerBar(meter: Meter): number {
  const { count, unit } = meterParts(meter)
  if (unit === 1) return count * 4
  if (unit === 2) return count * 2
  if (unit === 4) return count
  if (unit === 16) return count / 4
  return isCompound(meter) ? count / 3 : count / 2
}

export const barTicks = (meter: Meter): Tick => beatsToTicks(beatsPerBar(meter))

export const eighthTicks = (meter: Meter): Tick =>
  isCompound(meter) ? TICKS_PER_BEAT / 3 : TICKS_PER_BEAT / 2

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

export function meterBeats(meter: Meter): Tick[] {
  const { count, unit } = meterParts(meter)
  if (unit === 1) return Array.from({ length: count }, () => 4 * TICKS_PER_BEAT)
  if (unit === 2) return Array.from({ length: count }, () => 2 * TICKS_PER_BEAT)
  if (unit === 4) return Array.from({ length: count }, () => TICKS_PER_BEAT)
  if (isCompound(meter)) return Array.from({ length: count / 3 }, () => TICKS_PER_BEAT)
  const short = unit === 16 ? TICKS_PER_BEAT / 4 : eighthTicks(meter)
  return shortGroups(count).map((each) => each * short)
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

export function meterGroups(meter: Meter): number[] {
  const beats = meterBeats(meter).length
  return [...(beats > 4 ? (GROUPS[beats] ?? [beats]) : [beats])]
}

export function groupTicks(meter: Meter): Tick[] {
  const beats = meterBeats(meter)
  let at = 0
  return meterGroups(meter).map((size) => {
    const ticks = beats.slice(at, at + size).reduce((sum, each) => sum + each, 0)
    at += size
    return ticks
  })
}

export function beatStarts(meter: Meter): { readonly tick: Tick; readonly accent: boolean }[] {
  const accented = new Set<number>()
  meterGroups(meter).reduce((at, size) => {
    accented.add(at)
    return at + size
  }, 0)
  let tick = 0
  return meterBeats(meter).map((length, at) => {
    const start = { tick, accent: accented.has(at) }
    tick += length
    return start
  })
}

export const beatGrouping = (meter: Meter): number[] => {
  const short = meterParts(meter).unit === 16 ? TICKS_PER_BEAT / 4 : eighthTicks(meter)
  return meterBeats(meter).map((ticks) => ticks / short)
}

export function beatsBefore(
  bars: readonly { readonly beats: number; readonly meter?: Meter | undefined }[],
  index: number,
  meter: Meter,
): number {
  const bar = bars[index]
  const full = beatsPerBar(bar?.meter ?? meter)
  return index === 0 && bar !== undefined && beatsToTicks(bar.beats) < beatsToTicks(full)
    ? full - bar.beats
    : 0
}

export const opensOnPickup = (
  bars: readonly { readonly beats: number; readonly meter?: Meter | undefined }[],
  meter: Meter,
): boolean => beatsBefore(bars, 0, meter) > 0

export const barNumber = (index: number, pickup: boolean): number =>
  pickup ? Math.max(index, 1) : index + 1

export const printedBar = (index: number, pickup: boolean): number | null =>
  pickup && index === 0 ? null : barNumber(index, pickup)

export const barsCounted = (count: number, pickup: boolean): number =>
  pickup ? Math.max(count - 1, 1) : count

export const TEMPO_UNITS = ['2', '2.', '4', '4.', '8', '8.', '16'] as const
export type TempoUnit = (typeof TEMPO_UNITS)[number]
export const isTempoUnit = (value: unknown): value is TempoUnit =>
  TEMPO_UNITS.some((unit) => unit === value)

export const beatUnit = (meter: Meter): TempoUnit => (isCompound(meter) ? '4.' : '4')

export const feltBeatUnit = (meter: Meter): TempoUnit =>
  meterParts(meter).unit <= 2 ? '2' : beatUnit(meter)

export function tempoUnitsFor(meter: Meter): TempoUnit[] {
  if (isCompound(meter)) return ['4.', '8', '4', '8.', '2.']
  if (meterParts(meter).unit <= 2) return ['2', '2.', '4']
  if (meterParts(meter).unit === 8) return ['8', '8.', '4', '4.', '16']
  if (meterParts(meter).unit === 16) return ['16', '8', '8.', '4']
  return ['4', '4.', '8', '8.', '16']
}

export function unitTicks(unit: TempoUnit, meter: Meter): Tick {
  const value = Number.parseInt(unit, 10)
  const plain = (eighthTicks(meter) * 8) / value
  return unit.endsWith('.') ? (plain * 3) / 2 : plain
}

export const tempoMark = (tempo: number, unit: TempoUnit, meter: Meter): number =>
  Math.round((tempo * TICKS_PER_BEAT) / unitTicks(unit, meter))

export const tempoRange = (
  tempo: number,
  to: number | undefined,
  unit: TempoUnit,
  meter: Meter,
): string =>
  to === undefined
    ? `${tempoMark(tempo, unit, meter)}`
    : `${tempoMark(tempo, unit, meter)}–${tempoMark(to, unit, meter)}`

export const tempoOfMark = (mark: number, unit: TempoUnit, meter: Meter): number =>
  (mark * unitTicks(unit, meter)) / TICKS_PER_BEAT

const UNIT_NOTES = new Map([
  ['2', '\u{1D15E}'],
  ['4', '\u{1D15F}'],
  ['8', '\u{1D160}'],
  ['16', '\u{1D161}'],
])

export function unitNote(unit: TempoUnit): string {
  const note = UNIT_NOTES.get(unit.replace('.', '')) ?? '\u{1D15F}'
  return unit.endsWith('.') ? `${note}\u{1D16D}` : note
}

export const tempoNote = (meter: Meter, unit?: TempoUnit): string =>
  unitNote(unit ?? beatUnit(meter))

export interface TimeSignature {
  readonly count: number
  readonly unit: 1 | 2 | 4 | 8 | 16
}

const isWhole = (n: number) => Math.abs(n - Math.round(n)) < 1e-9

export function timeSignature(beats: number, meter: Meter): TimeSignature {
  if (beatsToTicks(beats) === barTicks(meter)) return meterParts(meter)
  const eighthsFirst = meterParts(meter).unit === 8
  if (!eighthsFirst && Number.isInteger(beats)) return { count: beats, unit: 4 }
  const eighths = (beats * TICKS_PER_BEAT) / eighthTicks(meter)
  if (isWhole(eighths)) return { count: Math.round(eighths), unit: 8 }
  if (isWhole(eighths * 2)) return { count: Math.round(eighths * 2), unit: 16 }
  throw new RangeError(`No time signature writes a bar of ${beats} beats in ${meter}`)
}

export const timeSignatureText = ({ count, unit }: TimeSignature): string => `${count}/${unit}`

export type MeterSymbol = 'common' | 'cut'

export function meterSymbol(meter: Meter): MeterSymbol | null {
  if (meter === '4/4') return 'common'
  if (meter === '2/2') return 'cut'
  return null
}
