import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft } from './draft'
import type { PieceMusic } from './music'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C "Si-" G "lent" Am "night" F'],
}

describe('the words under chords in the editor', () => {
  it('are kept when the song is opened and saved', () => {
    expect(writeDraft(readDraft(MUSIC)).lines).toEqual(MUSIC.lines)
  })
})
