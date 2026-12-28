import { CHORD_PRINT, type ChordPrint } from '@piano/music'
import {
  NOTATION_STYLE,
  type Moves,
  type NotationStyle,
  type NoteRanges,
  type StyleLayers,
} from '@piano/music/notation'
import { createContext, use } from 'react'
import type { BarNumberLook } from './bar-labels'
import type { PageSetup } from './verovio/toolkit'

export interface ScoreLook {
  readonly font: PageSetup['font']
  readonly notation: NotationStyle
  readonly text: StyleLayers
  readonly chordPrint: ChordPrint
  readonly chordPlace: 'above' | 'between'
  readonly tempo: 'mark' | 'approx' | 'words'
  readonly barNumbers: BarNumberLook
  readonly translatedVerses: readonly number[]
  readonly moves: Moves
  readonly ranges: NoteRanges
  readonly hiddenMarks: 'shown' | 'hidden'
  readonly answers: 'shown' | 'hidden'
}

const PLAIN_LOOK: ScoreLook = {
  font: 'Bravura',
  notation: NOTATION_STYLE,
  text: [],
  chordPrint: CHORD_PRINT,
  chordPlace: 'above',
  tempo: 'mark',
  barNumbers: { numbering: 'system', frame: 'none' },
  translatedVerses: [],
  moves: {},
  ranges: {},
  hiddenMarks: 'hidden',
  answers: 'shown',
}

export const ScoreLookContext = createContext(PLAIN_LOOK)

export const useScoreLook = (): ScoreLook => use(ScoreLookContext)
