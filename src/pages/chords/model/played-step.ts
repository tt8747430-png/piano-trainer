import { partsParams } from '@/shared/lib'
import { nameChords, noteParam, type Key, type Midi } from '@piano/music'
import type { ChordStep } from './chord-view'

export function playedStep(keys: readonly Midi[], key: Key): ChordStep | undefined {
  const found = nameChords(
    [...keys].sort((a, b) => a - b),
    key,
  ).find(({ bass, inversion }) => !bass || inversion !== undefined)
  return (
    found && {
      root: noteParam(found.chord.root),
      ...partsParams(found.parts),
      inversion: found.inversion ?? 0,
    }
  )
}
