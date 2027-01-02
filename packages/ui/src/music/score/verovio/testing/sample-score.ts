import {
  C_MAJOR,
  CHORD_PRINT,
  midi,
  printedNote,
  TICKS_PER_BEAT,
  type Letter,
  type NoteMarks,
} from '@piano/music'
import {
  notate,
  NOTATION_STYLE,
  type NotationStyle,
  type Score,
  type TimedMusic,
  type TimedNote,
} from '@piano/music/notation'
import { drawScore, pageGraphics } from '../draw'
import type { PageSetup } from '../engrave-options'

export const BEAT = TICKS_PER_BEAT
export const BAR = 4 * BEAT

const STEPS: readonly (readonly [Letter, number])[] = [
  ['C', 72],
  ['D', 74],
  ['E', 76],
  ['F', 77],
]

export const note = (
  beat: number,
  beats: number,
  more: Partial<TimedNote> = {},
  step = 0,
): TimedNote => {
  const [letter, key] = STEPS[step % STEPS.length] ?? ['C', 72]
  return {
    midi: midi(key),
    spelled: { letter, accidental: 0 },
    hand: 'rh',
    startTick: beat * BEAT,
    durationTicks: beats * BEAT,
    ...more,
  }
}

export const crotchets = (
  bars: number,
  marksAt: (beat: number) => NoteMarks | undefined = () => undefined,
): TimedNote[] =>
  Array.from({ length: bars * 4 }, (_, beat) => {
    const marks = marksAt(beat)
    return note(beat, 1, marks ? { marks } : {}, beat)
  })

export const leftHand = (bars: number): TimedNote[] =>
  Array.from({ length: bars }, (_, bar) =>
    note(bar * 4, 4, { midi: midi(48), hand: 'lh', spelled: { letter: 'C', accidental: 0 } }),
  )

export const music = (
  bars: number,
  notes: readonly TimedNote[],
  more: Partial<TimedMusic> = {},
  barAt: (bar: number) => Partial<TimedMusic['bars'][number]> = () => ({}),
): Score =>
  notate({
    key: C_MAJOR,
    meter: '4/4',
    bars: Array.from({ length: bars }, (_, bar) => ({
      startTick: bar * BAR,
      beats: 4,
      ...barAt(bar),
    })),
    chords: [],
    notes,
    ...more,
  })

export const PAGE: PageSetup = {
  width: 210,
  height: 297,
  margins: { top: 15, bottom: 15, left: 15, right: 15 },
  staffMm: 7,
  staffSpace: 7,
  systemSpace: 9,
  systemDividers: 'none',
  noteSpacing: 0.5,
  barNumbers: 'system',
  barNumberFrame: 'none',
  hideEmpty: 'never',
  stretchLastPast: 0.5,
  barsPerSystem: 'fit',
  chordPrint: CHORD_PRINT,
  tempoLook: 'mark',
  style: NOTATION_STYLE,
  styles: [],
  font: 'Bravura',
}

interface PrintedWith extends Partial<Omit<Parameters<typeof pageGraphics>[1], 'page'>> {
  readonly page?: Partial<PageSetup>
  readonly style?: Partial<NotationStyle>
}

export const printed = (
  score: Score,
  { page, style, ...options }: PrintedWith = {},
  above?: string,
): Promise<string[]> =>
  pageGraphics(
    score,
    {
      page: { ...PAGE, ...page, style: { ...NOTATION_STYLE, ...style } },
      staves: score.staves,
      title: '',
      frameBreaks: true,
      systemBreaks: [],
      chordSymbols: false,
      fingers: false,
      ...options,
    },
    above,
  )

export const asDocument = (svg: string): Document =>
  new DOMParser().parseFromString(svg, 'image/svg+xml')

export async function onScreen(
  score: Score,
  options: Partial<Parameters<typeof drawScore>[2]> = {},
) {
  const host = document.createElement('div')
  const layout = await drawScore(
    score,
    host,
    {
      scale: 1,
      fingers: false,
      names: false,
      spell: printedNote,
      staves: score.staves,
      ...options,
    },
    new AbortController().signal,
  )
  return { host, layout }
}
