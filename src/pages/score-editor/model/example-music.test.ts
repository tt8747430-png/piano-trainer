import { describe, expect, it } from 'vitest'
import { musicToSave, readDraft, type PieceMusic, type PieceStaff } from '@/entities/piece'
import { exampleBlock, exampleMusic, type NotesBlock } from './example-music'

const block = (rest: Partial<NotesBlock>): NotesBlock => ({
  kind: 'notes',
  clef: 'treble',
  notes: 'C4 D4 E4 F4',
  ...rest,
})
const written = (from: NotesBlock): PieceMusic => {
  const music = musicToSave(readDraft(exampleMusic(from)))
  if (!music) throw new Error('This example cannot be saved')
  return music
}
const opened = (from: NotesBlock) => exampleBlock(written(from), from)

const withLines = (music: PieceMusic, change: (line: string) => string): PieceMusic => ({
  ...music,
  lines: music.lines.map(change),
})
const withStaff = (music: PieceMusic, change: Partial<PieceStaff>): PieceMusic => ({
  ...music,
  staves: (music.staves ?? []).map((staff) => ({ ...staff, ...change })),
})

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
    expect(opened(from)).toEqual({ block: from, refused: null })
  })

  it('is not kept without a note', () => {
    expect(emptied(block({}), 'rh')).toEqual({ block: null, refused: 'empty' })
  })

  it.each([
    ['rh', block({ clef: 'bass', notes: 'C3/1' })],
    ['lh', block({ notes: 'C5/1' })],
  ] as const)('becomes one line when its %s is emptied', (hand, left) => {
    expect(emptied(block({ notes: 'C5/1', bass: 'C3/1' }), hand)).toEqual({
      block: left,
      refused: null,
    })
  })

  it.each<[string, (music: PieceMusic) => PieceMusic, string]>([
    [
      'a chord symbol',
      (music) => withLines(music, (line) => line.replace(/ [^ ]+$/, ' G')),
      'chordSymbols',
    ],
    ['a repeat', (music) => withLines(music, (line) => `${line} :|`), 'marks'],
    ['another tempo', (music) => ({ ...music, tempo: 120 }), 'notesOnly'],
    ['a composer', (music) => ({ ...music, header: { composer: 'Bach' } }), 'notesOnly'],
    ['an alto clef', (music) => withStaff(music, { clef: 'alto' }), 'clef'],
    ['a named staff', (music) => withStaff(music, { name: 'Flute' }), 'notesOnly'],
  ])('keeps its notes without %s', (_, change, refused) => {
    const from = block({})
    expect(exampleBlock(change(written(from)), from)).toEqual({ block: from, refused })
  })

  it('keeps nothing of a tune over a bass that got another staff', () => {
    const from = block({ notes: 'C5/1', bass: 'C3/1' })
    const music = { ...written(from), staves: [{ notes: 'C5/1' }] }
    expect(exampleBlock(music, from)).toEqual({ block: null, refused: 'staves' })
  })
})
