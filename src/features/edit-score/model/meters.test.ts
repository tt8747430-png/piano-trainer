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

describe('compound time inside a song in simple time', () => {
  const EIGHTHS: PieceMusic = {
    ...MUSIC,
    meter: '3/4',
    lines: ['{verse} C F G C'],
    hands: { rh: 'C5/3 | D5/.5 E5/.5 F5/.5 G5/.5 A5/.5 B5/.5 | C5/3 | C5/3', lh: '- | - | - | -' },
  }

  it('keeps every eighth and the tempo when 6/8 follows 3/4', () => {
    const before = readDraft(EIGHTHS)
    const draft = setTime(before, 1, { meter: '6/8' })
    expect(writeDraft(draft).lines).toEqual(['{verse} C {meter=[3+3]/8} F G C'])
    expect(draft.tempo).toBe(80)
    expect(draft.hands).toEqual(before.hands)
  })

  it('goes back to 3/4 at a later bar', () => {
    const draft = setTime(setTime(readDraft(EIGHTHS), 1, { meter: '6/8' }), 2, { meter: '3/4' })
    expect(writeDraft(draft).lines).toEqual(['{verse} C {meter=[3+3]/8} F {meter=3/4} G C'])
  })

  it('counts a song in 6/8 in quarters once 3/4 comes into it, at the same speed', () => {
    const song = readDraft({
      ...MUSIC,
      meter: '6/8',
      tempo: 60,
      hands: { rh: 'C5/1 D5/1 | E5/1 F5/1', lh: '- | -' },
    })
    const draft = setTime(song, 1, { meter: '3/4' })
    expect([draft.meter, draft.tempo, draft.tempoUnit]).toEqual(['[3+3]/8', 90, '4.'])
    expect(writeDraft(draft).lines).toEqual(['{verse} C {meter=3/4} F'])
    expect(writeDraft(draft).hands?.rh).toBe('C5/1.5 D5/1.5 | E5/1.5 F5/1.5')
  })

  it('keeps later simple bars when the opening becomes 6/8', () => {
    const later = setTime(readDraft(EIGHTHS), 2, { meter: '2/4' })
    const draft = setTime(later, 0, { meter: '6/8' })
    expect(draft.meter).toBe('[3+3]/8')
    expect(writeDraft(draft).lines[0]).toContain('{meter=2/4}')
  })
})
