import { C_MAJOR, chordPlayed, circleKey, pitchClassOf, type Key, type Midi } from '@piano/music'

export function playedKey(keys: readonly Midi[]): Key | undefined {
  const chord = chordPlayed(keys, C_MAJOR)
  return chord && (chord.quality === 'maj' || chord.quality === 'min')
    ? circleKey(pitchClassOf(chord.root), chord.quality === 'min')
    : undefined
}
