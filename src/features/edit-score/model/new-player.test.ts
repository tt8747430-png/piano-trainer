import { describe, expect, it } from 'vitest'
import { playerStaves, playersOf, readDraft, type Draft } from '@/entities/piece'
import { createEditorStore } from './store'
import { instrumentCount, type ScoreInstrument } from './instrument-ranges'

const pianoSong = () =>
  createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh: 'C5/4', lh: 'C3/4' },
    }),
    () => undefined,
  )

type Editor = ReturnType<typeof pianoSong>

const add = (editor: Editor, instrument: ScoreInstrument) => {
  const { more } = instrumentCount(editor.getState().draft, instrument)
  if (more) editor.dispatch(more)
}

const englishName = (name: string | { readonly en: string } | undefined) =>
  typeof name === 'object' ? name.en : name

const cast = (draft: Draft) =>
  playersOf(draft).map((player) => [englishName(player.name), playerStaves(player)])

describe('New player', () => {
  it('makes a second player of the same instrument, and numbers the two', () => {
    const editor = pianoSong()
    add(editor, 'flute')
    expect(cast(editor.getState().draft)[0]).toEqual(['Flute', ['staff0']])
    add(editor, 'flute')
    expect(cast(editor.getState().draft)).toEqual([
      ['Flute 1', ['staff0']],
      ['Flute 2', ['staff1']],
      [undefined, ['treble', 'bass']],
    ])
    expect(editor.getState().draft.staves.map((staff) => staff.name)).toEqual([
      { en: 'Flute 1', ru: 'Флейта 1' },
      { en: 'Flute 2', ru: 'Флейта 2' },
    ])
  })

  it('adds a second piano on two staves below the first', () => {
    const editor = pianoSong()
    add(editor, 'piano')
    expect(cast(editor.getState().draft)).toEqual([
      ['Piano 1', ['treble', 'bass']],
      ['Piano 2', ['staff0', 'staff1']],
    ])
    expect(editor.getState().draft.staves.map((staff) => staff.clef)).toEqual(['treble', 'bass'])
  })

  it('takes the number off again when only one of the two is left', () => {
    const editor = pianoSong()
    add(editor, 'piano')
    editor.dispatch({ type: 'removeStaff', place: 0, count: 2 })
    expect(cast(editor.getState().draft)).toEqual([[undefined, ['treble', 'bass']]])
  })

  it('is not in a layout made for a player who has left', () => {
    const editor = pianoSong()
    add(editor, 'flute')
    editor.dispatch({
      type: 'customLayout',
      edit: { kind: 'add', name: 'Rehearsal', players: ['staff0', 'piano'] },
    })
    editor.dispatch({ type: 'removeStaff', place: 0 })
    add(editor, 'violin')
    const { draft } = editor.getState()
    const listed = draft.layouts.custom?.[0]?.players ?? []
    expect(playersOf(draft).flatMap(({ id }) => (listed.includes(id) ? [id] : []))).toEqual([
      'piano',
    ])
  })

  it('leaves a name the learner wrote', () => {
    const editor = pianoSong()
    editor.dispatch({ type: 'renamePlayer', id: 'piano', name: 'Secondo' })
    add(editor, 'piano')
    expect(cast(editor.getState().draft).map(([name]) => name)).toEqual(['Secondo', 'Piano'])
  })
})
