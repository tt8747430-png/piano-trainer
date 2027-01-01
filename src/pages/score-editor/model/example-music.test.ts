import { describe, expect, it } from 'vitest'
import { musicToSave, readDraft } from '@/entities/piece'
import { exampleBlock, exampleMusic, type NotesBlock } from './example-music'

const block = (rest: Partial<NotesBlock>): NotesBlock => ({
  kind: 'notes',
  clef: 'treble',
  notes: 'C4 D4 E4 F4',
  ...rest,
})
const opened = (from: NotesBlock) => {
  const music = musicToSave(readDraft(exampleMusic(from)))
  return music && exampleBlock(music, from)
}

const emptied = (from: NotesBlock, hand: 'rh' | 'lh') => {
  const draft = readDraft(exampleMusic(from))
  const music = musicToSave({
    ...draft,
    staves: draft.staves.map((staff) => ({ ...staff, notes: [] })),
    hands: { ...draft.hands, [hand]: [] },
  })
  return music && exampleBlock(music, from)
}

describe('a lesson example opened in the editor', () => {
  it.each([
    ['one line', block({})],
    ['a note held over the bar line', block({ notes: 'C4/2 D4/1 E4/2' })],
    ['two hands', block({ notes: 'C5/1', bass: 'C3/2 G3/2' })],
    ['6/8', block({ meter: '6/8', notes: 'C4/8 D4/8 E4/8 F4/4.' })],
  ])('keeps %s as it was written', (_, from) => {
    expect(opened(from)).toEqual({ ok: true, block: from })
  })

  it('is not kept without a note', () => {
    expect(emptied(block({}), 'rh')).toEqual({ ok: false, why: 'empty' })
  })

  it.each([
    ['rh', block({ clef: 'bass', notes: 'C3/1' })],
    ['lh', block({ notes: 'C5/1' })],
  ] as const)('becomes one line when its %s is emptied', (hand, left) => {
    expect(emptied(block({ notes: 'C5/1', bass: 'C3/1' }), hand)).toEqual({ ok: true, block: left })
  })

  it.each([
    ['a chord symbol', (line: string) => line.replace(/ [^ ]+$/, ' G'), 'chordSymbols'],
    ['a repeat', (line: string) => `${line} :|`, 'marks'],
  ])('is not kept with %s', (_, change, why) => {
    const from = block({})
    const music = exampleMusic(from)
    const changed = { ...music, lines: music.lines.map(change) }
    expect(exampleBlock(changed, from)).toEqual({ ok: false, why })
  })
})
