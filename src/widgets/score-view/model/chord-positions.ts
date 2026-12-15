import type { Performance } from '@/shared/lib/arrangement'
import { handPosition, type HandPosition } from '@/shared/lib/music'

export const chordPositions = (performance: Performance): (HandPosition | null)[] =>
  performance.chords.map((chord) => (chord.hand ? handPosition(chord, chord.hand) : null))
