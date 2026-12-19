import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { setTime } from './meters'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
}

describe('senza misura', () => {
  it('hides the song’s time signature and shows it again', () => {
    const hidden = setTime(readDraft(MUSIC), 0, { meter: '4/4', timeHidden: true })
    expect(writeDraft(hidden).timeHidden).toBe(true)
    const shown = setTime(hidden, 0, { meter: '4/4', timeHidden: false })
    expect(writeDraft(shown).timeHidden).toBeUndefined()
  })

  it('hides the time from a later bar with the same meter', () => {
    const hidden = setTime(readDraft(MUSIC), 1, { meter: '4/4', timeHidden: true })
    expect(writeDraft(hidden).lines).toEqual(['{verse} C {meter=4/4 hidden} F'])
  })
})
