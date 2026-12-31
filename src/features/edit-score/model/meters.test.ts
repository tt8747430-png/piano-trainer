import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { barsOf, readDraft, writeDraft, type Draft, type PieceMusic } from '@/entities/piece'
import { insertBar } from './bars'
import { setTime } from './meters'
import { timePattern } from './time-patterns'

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

  it('prints an X for an open metre, at a later bar and at the opening, and takes it off again', () => {
    const later = setTime(readDraft(MUSIC), 1, { meter: '4/4', timeHidden: 'x' })
    expect(writeDraft(later).lines).toEqual(['{verse} C {meter=4/4 hidden=x} F'])
    const opening = setTime(readDraft(MUSIC), 0, { meter: '4/4', timeHidden: 'x' })
    expect(writeDraft(opening)).toMatchObject({
      timeHidden: true,
      lines: ['{verse} {meter=4/4 hidden=x} C F'],
    })
    const measured = setTime(opening, 0, { meter: '4/4', timeHidden: false })
    expect(writeDraft(measured)).toEqual(writeDraft(readDraft(MUSIC)))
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

describe('time signatures that alternate by a pattern', () => {
  const TEN: PieceMusic = {
    ...MUSIC,
    meter: '2/4',
    lines: ['{verse} C F G C Am'],
    hands: {
      rh: 'C5/1 D5/1 | E5/1 F5/1 | G5/1 A5/1 | B5/1 C5/1 | D5/1 E5/1',
      lh: '- | - | - | - | -',
    },
  }
  const turning = () => setTime(readDraft(TEN), 0, { meter: '3/4', others: ['2/4'], turns: true })
  const beats = (draft: Draft) => barsOf(draft).map(({ bar }) => bar.ticks / TICKS_PER_BEAT)

  it('cuts the music into the bars of the pattern and keeps every note', () => {
    const draft = turning()
    expect(beats(draft)).toEqual([3, 2, 3, 2])
    expect(writeDraft(draft).hands?.rh).toBe(
      'C5/1 D5/1 E5/1 | F5/1 G5/1 | A5/1 B5/1 C5/1 | D5/1 E5/1',
    )
    expect(timePattern(draft, 2)).toMatchObject({
      from: 0,
      to: 3,
      meters: ['3/4', '2/4'],
      turns: true,
    })
  })

  it('is saved with its sign and read again', () => {
    const saved = writeDraft(turning())
    expect(saved.lines[0]).toMatch(/^\{verse\} \{meter=3\/4 with=2\/4\} /)
    expect(writeDraft(readDraft(saved))).toEqual(saved)
  })

  it('starts at a later bar and leaves the bars before it alone', () => {
    const draft = setTime(readDraft(TEN), 2, { meter: '4/4', others: ['2/4'], turns: true })
    expect(beats(draft)).toEqual([2, 2, 4, 2])
  })

  it('goes back to one metre when one is chosen at its sign', () => {
    const draft = setTime(turning(), 0, { meter: '2/4' })
    expect(beats(draft)).toEqual([2, 2, 2, 2, 2])
    expect(timePattern(draft, 0)).toBeNull()
  })

  it('ends where one of its own metres is chosen, and shows that sign', () => {
    const draft = setTime(turning(), 2, { meter: '2/4' })
    expect(beats(draft)).toEqual([3, 2, 2, 2, 2])
    expect(barsOf(draft)[2]?.bar.meterChange).toEqual({ meter: '2/4', with: [] })
  })

  it('goes on in turn in the bars added at the end', () => {
    expect(beats(insertBar(insertBar(turning(), 3), 4))).toEqual([3, 2, 3, 2, 3, 2])
  })

  it('announces metres without placing them', () => {
    const draft = setTime(readDraft(TEN), 0, { meter: '2/4', others: ['3/4'], turns: false })
    expect(beats(draft)).toEqual([2, 2, 2, 2, 2])
    expect(timePattern(draft, 0)?.turns).toBe(false)
  })

  it('mixes 6/8 and 3/4', () => {
    const draft = setTime(readDraft(TEN), 0, { meter: '6/8', others: ['3/4'], turns: true })
    expect(draft.meter).toBe('[3+3]/8')
    expect(beats(draft)).toEqual([3, 3, 3, 3])
  })
})
