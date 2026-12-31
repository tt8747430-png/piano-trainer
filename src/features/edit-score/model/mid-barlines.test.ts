import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { barsOf, readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { midBarlineRefused, toggleMidBarline } from './bar-changes'
import { joinBars, splitBar } from './bars'

const beat = (n: number) => n * TICKS_PER_BEAT

const music = (first: string, notes = 'C5/2 D5/1 E5/1 | F5/4'): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: [`{verse} ${first}C F`],
  leadSheet: true,
  staves: [{ notes }],
})
const draft = (first = '', notes?: string) => readDraft(music(first, notes))
const lines = (from: ReturnType<typeof draft>) => barsOf(from).map(({ bar }) => bar.midBarlines)

describe('a barline inside a bar', () => {
  it('is saved at its beat in the bar and read back', () => {
    const drawn = toggleMidBarline(draft(), beat(2), 'double')
    expect(writeDraft(drawn).lines[0]).toContain('{barline=double at=2} C')
    expect(lines(readDraft(writeDraft(drawn)))[0]).toEqual([{ at: beat(2), barline: 'double' }])
  })

  it('takes another look in its place, and goes when chosen again', () => {
    const drawn = toggleMidBarline(draft('{barline=double at=2} '), beat(2), 'dashed')
    expect(lines(drawn)[0]).toEqual([{ at: beat(2), barline: 'dashed' }])
    expect(lines(toggleMidBarline(drawn, beat(2), 'dashed'))[0]).toBeUndefined()
  })

  it.each([
    [0, 'barStart'],
    [1, 'heldAcross'],
    [2, null],
    [4, 'barStart'],
  ] as const)('at beat %s it is refused for %s', (at, reason) => {
    expect(midBarlineRefused(draft(), beat(at))).toBe(reason)
    if (reason) expect(toggleMidBarline(draft(), beat(at), 'double')).toEqual(draft())
  })

  it('becomes the barline between the two bars when the bar is split there', () => {
    const split = splitBar(draft('{barline=double at=2} {barline=dashed at=3} '), beat(2))
    expect(barsOf(split).map(({ bar }) => bar.barline)).toEqual(['double', undefined, undefined])
    expect(lines(split)).toEqual([undefined, [{ at: beat(1), barline: 'dashed' }], undefined])
  })

  it('keeps its place in the music when bars are joined', () => {
    const inSecond = toggleMidBarline(draft('', 'C5/4 | F5/2 G5/2'), beat(6), 'dotted')
    expect(lines(joinBars(inSecond, { from: 0, to: 1 }))).toEqual([
      [{ at: beat(6), barline: 'dotted' }],
    ])
  })
})
