import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { exchangeVoices } from './voices'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/1 v3:E4/1@1', lh: '-' },
}

describe('exchanging two voices', () => {
  it('swaps the pair asked for, not only 1 and 2', () => {
    const draft = exchangeVoices(readDraft(MUSIC), 'rh', { from: 0, to: 0 }, [1, 3])
    expect(writeDraft(draft).hands?.rh).toBe('E4/1 v3:C5/1@1')
  })
})
