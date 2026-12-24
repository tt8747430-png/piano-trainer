import { expect, it } from 'vitest'
import { renameFlow } from './flows'
import { movementTitle, sheetHeader } from './movement-title'
import type { PieceMusic } from './music'

const SONATA: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G'],
}
const named = renameFlow(SONATA, 'f1', 'Allegro')

it('heads the sheet with the movement’s own title beside the song’s credits', () => {
  expect(sheetHeader(named, { composer: 'Clementi' })).toEqual({
    composer: 'Clementi',
    movement: 'Allegro',
  })
  expect(sheetHeader(SONATA, undefined)).toBeUndefined()
})

it('leaves the title off when the layout hides movement titles', () => {
  expect(
    movementTitle({ ...named, layouts: { ...named.layouts, score: { flowHeading: false } } }),
  ).toBeUndefined()
})
