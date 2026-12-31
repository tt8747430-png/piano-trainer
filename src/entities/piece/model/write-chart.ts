import type { ChartBar, ChartChord } from '@piano/music/arrangement'
import { beatsText } from './beats'
import {
  ANSWER_CHORD,
  endingTokenOf,
  FRAME_BREAK_TOKEN,
  HIDDEN_CHORD,
  JUMP_TOKENS,
  NO_CHORD,
  rehearsalToken,
} from './bar-tokens'
import { changeTokens } from './change-marks'
import { wordsToken } from './section-mark'
import {
  beatsPerBar,
  beatsToTicks,
  chordSymbol,
  lookedSymbol,
  TICKS_PER_BEAT,
  type Barline,
  type Meter,
  type Tick,
} from '@piano/music'

const CHART_PLACES = 10

function chordBeatsText(ticks: Tick): string {
  const text = beatsText(ticks)
  if (!text.includes(':')) return text
  return String(Number((ticks / TICKS_PER_BEAT).toFixed(CHART_PLACES))).replace(/^0\./, '.')
}

const LOOK_PREFIXES = { hidden: HIDDEN_CHORD, answer: ANSWER_CHORD } as const

const symbolText = (chord: ChartChord): string =>
  chord.look === 'hidden' || chord.look === 'answer'
    ? `${LOOK_PREFIXES[chord.look]}${chordSymbol(chord)}`
    : lookedSymbol(chordSymbol(chord), chord.look)

function chordsText(bar: ChartBar, meter: Meter): string {
  const full = beatsToTicks(bar.beats) === beatsToTicks(beatsPerBar(meter))
  if (bar.chords.length === 0)
    return full ? NO_CHORD : `${NO_CHORD}@${chordBeatsText(beatsToTicks(bar.beats))}`
  const [first] = bar.chords
  const before = bar.beatsBeforeChords
  const sharing =
    full &&
    !before &&
    bar.chords.every((chord) => beatsToTicks(chord.beats) === beatsToTicks(first?.beats ?? 0))
  const oneMethod = bar.chords.every((chord) => chord.method === first?.method)
  const written = bar.chords.map((chord, i) => {
    const beats = sharing ? '' : `@${chordBeatsText(beatsToTicks(chord.beats))}`
    const method = chord.method && (!oneMethod || i === 0) ? `:${chord.method}` : ''
    return `${symbolText(chord)}${beats}${method}`
  })
  const start = before ? [`${NO_CHORD}@${chordBeatsText(beatsToTicks(before))}`] : []
  return [...start, ...written].join('-')
}

function wordsText(bar: ChartBar): string[] {
  const words = bar.chords.map(({ words }) =>
    words ? `${words.text}${words.hyphen ? '-' : ''}` : '',
  )
  const last = words.findLastIndex((text) => text !== '')
  return words.slice(0, last + 1).map(wordsToken)
}

export function writeBar(bar: ChartBar, meter: Meter): string {
  const chords = chordsText(bar, meter)
  return [
    ...changeTokens(bar),
    ...(bar.frameBreak ? [FRAME_BREAK_TOKEN] : []),
    ...(bar.uncounted ? ['Uncounted'] : []),
    ...(bar.numberFrom ? [`No${bar.numberFrom}`] : []),
    ...(bar.noteSpacing === undefined
      ? []
      : [bar.noteSpacing === 'layout' ? 'Sp' : `Sp${bar.noteSpacing}`]),
    ...(bar.systemRoom ? [`Sys${bar.systemRoom > 0 ? '+' : ''}${bar.systemRoom}`] : []),
    ...(bar.rehearsalMark ? [rehearsalToken(bar.rehearsalMark)] : []),
    ...(bar.segno ? ['Segno'] : []),
    ...(bar.coda ? ['Coda'] : []),
    ...(bar.repeatStart ? ['|:'] : []),
    ...(bar.barRepeat ? ['%'.repeat(bar.barRepeat)] : []),
    ...(bar.counted ? [bar.counted === 'first' ? 'Count1' : 'Count'] : []),
    ...(bar.multiRest ? [`Rest${bar.multiRest}`] : []),
    ...(bar.ending ? [endingTokenOf(bar)] : []),
    chords,
    ...wordsText(bar),
    ...(bar.barline
      ? [`${END_TOKEN[bar.barline]}${bar.barline === 'repeat' && bar.times ? `x${bar.times}` : ''}`]
      : []),
    ...(bar.barFermata ? ['Ferm'] : []),
    ...(bar.fine ? ['Fine'] : []),
    ...(bar.toCoda ? ['ToCoda'] : []),
    ...(bar.jump ? [JUMP_TOKENS[bar.jump]] : []),
  ].join(' ')
}

const END_TOKEN: Readonly<Record<Barline, string>> = {
  repeat: ':|',
  double: '||',
  final: '|.',
  dashed: 'Dashed',
  dotted: 'Dotted',
  heavy: 'Heavy',
  heavyDouble: 'HeavyDouble',
  tick: 'Tick',
  short: 'Short',
  invisible: 'Invisible',
}
