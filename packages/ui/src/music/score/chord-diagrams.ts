import { diagramKeys, printedSymbol, readChordSymbol, type Midi } from '@piano/music'
import { writtenChordMark, type Score, type StaffId } from '@piano/music/notation'
import { chordLabelWidth } from '../../lib/chord-label'
import { HEIGHT, keyDiagramSize } from '../key-diagram-size'

const ABOVE_SCALE = 0.3
const LIST_SCALE = 0.42
const LEAST_LIST_SCALE = 0.2
const SHRINK = 0.9
const BESIDE = 6
const LIST_BESIDE = 20
const LIST_UNDER = 14
const NAME_LINE = 1.4

export const DIAGRAM_GAP = 4
export const DIAGRAM_HEIGHT = HEIGHT * ABOVE_SCALE
export const DIAGRAM_ROOM = Math.ceil(DIAGRAM_HEIGHT + 2 * DIAGRAM_GAP)
export const DIAGRAM_WIDTH = keyDiagramSize([]).width * ABOVE_SCALE + BESIDE
export const CHORD_LIST_GAP = 16

interface ChordOnPaper {
  readonly symbol: string
  readonly keys: readonly Midi[]
  readonly bass: Midi | null
}

export interface PlacedDiagram extends ChordOnPaper {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

function chordOnPaper(symbol: string): ChordOnPaper | null {
  const chord = readChordSymbol(symbol)
  return chord ? { symbol, ...diagramKeys(chord) } : null
}

export function diagramsAbove<Placed extends { readonly symbol: string; readonly left: number }>(
  chords: readonly Placed[],
  end: number,
): (PlacedDiagram & { readonly of: Placed })[] {
  const drawn = chords.flatMap((of) => {
    const chord = chordOnPaper(of.symbol)
    return chord ? [{ of, chord, size: keyDiagramSize(chord.keys) }] : []
  })
  const scale = drawn.reduce((least, { of, size }, at) => {
    const next = drawn[at + 1]
    const room = next ? next.of.left - of.left - BESIDE : end
    return Math.min(least, Math.max(1, room) / size.width)
  }, ABOVE_SCALE)
  const last = drawn.at(-1)
  const past = last ? Math.max(0, last.of.left + last.size.width * scale - end) : 0
  return drawn.map(({ of, chord, size }, at) => {
    const width = size.width * scale
    const height = size.height * scale
    const before = drawn[at - 1]
    const free = before ? before.of.left + before.size.width * scale + BESIDE : 0
    const left =
      at === drawn.length - 1 ? Math.max(Math.min(free, of.left), of.left - past) : of.left
    return { ...chord, of, left, top: -height, width, height }
  })
}

export function chordsUsed(
  scores: readonly Score[],
  top: StaffId | undefined,
  answersHidden: boolean,
): string[] {
  const used = scores.flatMap((score) =>
    score.measures.flatMap((measure) =>
      measure.chords
        .filter(
          ({ look }) =>
            look !== 'hidden' &&
            !(look === 'answer' && (answersHidden || score.answersHidden === true)),
        )
        .map((mark) => writtenChordMark(score, measure, mark, top, mark.tick)),
    ),
  )
  return [...new Set(used.map(({ symbol }) => symbol))]
}

interface ChordList {
  readonly height: number
  readonly nameSize: number
  readonly chords: readonly PlacedDiagram[]
}

const NO_CHORDS: ChordList = { height: 0, nameSize: 0, chords: [] }

function listAt(
  chords: readonly ChordOnPaper[],
  scale: number,
  room: number,
  name: number,
): ChordList {
  const nameSize = (name * scale) / LIST_SCALE
  const sizes = chords.map(({ keys }) => keyDiagramSize(keys).width * scale)
  const names = chords.map(({ symbol }) => chordLabelWidth(printedSymbol(symbol), nameSize))
  const cell = Math.min(room, Math.max(...sizes, ...names))
  const perRow = Math.max(1, Math.floor((room + LIST_BESIDE) / (cell + LIST_BESIDE)))
  const columns = Math.min(perRow, chords.length)
  const start = (room - columns * cell - (columns - 1) * LIST_BESIDE) / 2
  const height = HEIGHT * scale
  const row = nameSize * NAME_LINE + height
  return {
    nameSize,
    height: Math.ceil(chords.length / columns) * (row + LIST_UNDER) - LIST_UNDER,
    chords: chords.map((chord, at) => {
      const width = sizes[at] ?? cell
      return {
        ...chord,
        left: start + (at % columns) * (cell + LIST_BESIDE) + (cell - width) / 2,
        top: Math.floor(at / columns) * (row + LIST_UNDER) + nameSize * NAME_LINE,
        width,
        height,
      }
    }),
  }
}

export function chordList(
  symbols: readonly string[],
  { width, most, name }: { readonly width: number; readonly most: number; readonly name: number },
): ChordList {
  const chords = symbols.flatMap((symbol) => chordOnPaper(symbol) ?? [])
  if (chords.length === 0) return NO_CHORDS
  let scale = LIST_SCALE
  let list = listAt(chords, scale, width, name)
  while (list.height > most && scale > LEAST_LIST_SCALE) {
    scale *= SHRINK
    list = listAt(chords, scale, width, name)
  }
  return list
}
