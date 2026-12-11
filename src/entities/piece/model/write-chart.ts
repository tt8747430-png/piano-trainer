import type { ChartBar, ChartChord } from '@/shared/lib/arrangement'
import { ticksIn } from './beats'
import { HIDDEN_CHORD, JUMP_TOKENS, NO_CHORD } from './parse-chart'
import {
  beatsPerBar,
  beatsToTicks,
  chordSymbol,
  lookedSymbol,
  TICKS_PER_BEAT,
  type Barline,
  type Meter,
  type Tick,
} from '@/shared/lib/music'

const MOST_PLACES = 4

export function beatsText(ticks: Tick): string {
  const beats = ticks / TICKS_PER_BEAT
  const places = Array.from({ length: MOST_PLACES + 1 }, (_, n) => n)
  const digits = places.find((n) => ticksIn(Number(beats.toFixed(n))) === ticks)
  if (digits !== undefined) return String(Number(beats.toFixed(digits))).replace(/^0\./, '.')
  const divisor = gcd(ticks, TICKS_PER_BEAT)
  return `${ticks / divisor}:${TICKS_PER_BEAT / divisor}`
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

const CHART_PLACES = 10

function chordBeatsText(ticks: Tick): string {
  const text = beatsText(ticks)
  if (!text.includes(':')) return text
  return String(Number((ticks / TICKS_PER_BEAT).toFixed(CHART_PLACES))).replace(/^0\./, '.')
}

const symbolText = (chord: ChartChord): string =>
  chord.look === 'hidden'
    ? `${HIDDEN_CHORD}${chordSymbol(chord)}`
    : lookedSymbol(chordSymbol(chord), chord.look)

function chordsText(bar: ChartBar, meter: Meter): string {
  const full = beatsToTicks(bar.beats) === beatsToTicks(beatsPerBar(meter))
  if (bar.chords.length === 0)
    return full ? NO_CHORD : `${NO_CHORD}@${chordBeatsText(beatsToTicks(bar.beats))}`
  const [first] = bar.chords
  const sharing =
    full &&
    bar.chords.every((chord) => beatsToTicks(chord.beats) === beatsToTicks(first?.beats ?? 0))
  const oneMethod = bar.chords.every((chord) => chord.method === first?.method)
  return bar.chords
    .map((chord, i) => {
      const beats = sharing ? '' : `@${chordBeatsText(beatsToTicks(chord.beats))}`
      const method = chord.method && (!oneMethod || i === 0) ? `:${chord.method}` : ''
      return `${symbolText(chord)}${beats}${method}`
    })
    .join('-')
}

export function writeBar(bar: ChartBar, meter: Meter): string {
  const chords = chordsText(bar, meter)
  return [
    ...(bar.pageBreak ? ['Page'] : []),
    ...(bar.movement ? ['Mvt'] : []),
    ...(bar.uncounted ? ['Uncounted'] : []),
    ...(bar.numberFrom ? [`No${bar.numberFrom}`] : []),
    ...(bar.rehearsalMark ? ['Reh'] : []),
    ...(bar.segno ? ['Segno'] : []),
    ...(bar.coda ? ['Coda'] : []),
    ...(bar.repeatStart ? ['|:'] : []),
    ...(bar.barRepeat ? ['%'.repeat(bar.barRepeat)] : []),
    ...(bar.multiRest ? [`Rest${bar.multiRest}`] : []),
    ...(bar.ending ? [`[${bar.ending}`] : []),
    chords,
    ...(bar.barline
      ? [`${END_TOKEN[bar.barline]}${bar.barline === 'repeat' && bar.times ? `x${bar.times}` : ''}`]
      : []),
    ...(bar.barFermata ? ['Ferm'] : []),
    ...(bar.fine ? ['Fine'] : []),
    ...(bar.toCoda ? ['ToCoda'] : []),
    ...(bar.jump ? [JUMP_TOKENS[bar.jump]] : []),
  ].join(' ')
}

const END_TOKEN: Readonly<Record<Barline, string>> = { repeat: ':|', double: '||', final: '|.' }
