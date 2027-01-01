import { describe, expect, it } from 'vitest'
import { C_MAJOR, keyParam } from '@piano/music'
import { EAR_BARS, EAR_LEVELS } from '@/shared/lib/exercise'
import { melodyMusic } from './melody-search'

describe('a melody to play by ear', () => {
  it.each(EAR_LEVELS)('has three different notes or more at level %i', (level) => {
    for (const bars of EAR_BARS)
      for (let piece = 1; piece <= 60; piece++) {
        const { notes } = melodyMusic({ level, key: keyParam(C_MAJOR), bars, piece })
        expect(new Set(notes.map(({ midi }) => midi)).size).toBeGreaterThanOrEqual(3)
      }
  })
})
