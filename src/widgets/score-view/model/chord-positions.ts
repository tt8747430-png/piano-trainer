import type { Performance } from '@piano/music/arrangement'
import { handPosition, type HandPosition } from '@piano/music'

export const chordPositions = (performance: Performance): (HandPosition | null)[] =>
  performance.chords.map((chord) => (chord.hand ? handPosition(chord, chord.hand) : null))
