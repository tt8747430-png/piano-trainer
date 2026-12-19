import { describe, expect, it } from 'vitest'
import { layoutOf, notationLayoutOf, readDraft, type PieceMusic } from '@/entities/piece'
import { notate, scoreToMei } from '@/shared/lib/notation'
import { draftMusic } from './draft-music'

const meiOf = (music: PieceMusic) =>
  scoreToMei(notate(draftMusic(readDraft(music)), notationLayoutOf(layoutOf(music))))

const shownTimes = (mei: string) =>
  [...mei.matchAll(/<(?:scoreDef|measure)[^>]*meter\.count="(\d+)"[^>]*>/g)]
    .filter(([tag]) => !tag.includes('meter.visible="false"'))
    .map(([, count]) => count)

describe('senza misura in the engraving', () => {
  it('draws no time signature in an unmeasured song, where each bar is as long as its notes', () => {
    const free: PieceMusic = {
      key: 'C',
      meter: '4/4',
      timeHidden: true,
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C G@3 C@5'],
      staves: [{ notes: 'C5/4 | G4/3 | C5/4 C5/1 |' }],
    }
    expect(shownTimes(meiOf(free))).toEqual([])
  })

  it('hides the time from a hidden change and shows it again at the next change', () => {
    const music: PieceMusic = {
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C {meter=3/4 hidden} G {meter=4/4} C'],
      staves: [{ notes: 'C5/4 | G4/3 | C5/4 |' }],
    }
    expect(shownTimes(meiOf(music))).toEqual(['4', '4'])
  })
})
