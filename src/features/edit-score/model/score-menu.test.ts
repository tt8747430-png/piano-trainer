import { expect, it } from 'vitest'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { choosesThing } from './score-menu'
import { createEditorStore } from './store'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  hands: { rh: 'E5/4 | C5/4', lh: '- | -' },
}

const at = (tick: number, layer: 'chords' | 'rh') => {
  const store = createEditorStore(readDraft(MUSIC), () => undefined)
  store.dispatch({ type: 'place', tick, layer })
  return choosesThing(store.getState())
}

it('takes a note or a chord symbol under the caret as the chosen thing', () => {
  expect(at(0, 'rh')).toBe(true)
  expect(at(0, 'chords')).toBe(true)
})

it('takes the space after a note or a chord symbol as an empty place', () => {
  expect(at(2 * TICKS_PER_BEAT, 'rh')).toBe(false)
  expect(at(2 * TICKS_PER_BEAT, 'chords')).toBe(false)
})
