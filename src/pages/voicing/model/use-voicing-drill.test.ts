import { describe, expect, it } from 'vitest'
import { practiceReducer } from '@/features/playback'
import { drillShapes, midi, pitchClass } from '@/shared/lib/music'
import { startDrill } from './use-voicing-drill'

const TRIAD = { keys: [midi(60), midi(64), midi(67)], root: pitchClass(0) }

describe('the first key of a voicing drill', () => {
  it('is judged like every other, so a wrong one is said and counted', () => {
    const start = startDrill(drillShapes(TRIAD, 'fifths'))
    const played = practiceReducer(start, { type: 'noteOn', midi: midi(61) })
    expect(played).toMatchObject({ outcome: 'wrong', wrong: 61, slips: { 0: 1 } })
  })
})
