import { expect, it } from 'vitest'
import {
  besideStillThere,
  layoutStillThere,
  movedTab,
  openTabs,
  shownAfterClosing,
  withTab,
} from './layout-tabs'
import type { LaidOut, LayoutRef } from './song-layouts'

const REFS: readonly LayoutRef[] = ['score', 'closed', 'part:s', 'part:a']

it.each<[string, readonly string[], LayoutRef, readonly LayoutRef[]]>([
  ['a song never opened shows its full score', [], 'score', ['score']],
  ['an address to a part opens it beside the full score', [], 'part:s', ['score', 'part:s']],
  ['the kept tabs keep their order', ['part:a', 'score'], 'score', ['part:a', 'score']],
  ['a layout that is gone loses its tab', ['part:x', 'closed'], 'closed', ['closed']],
])('%s', (_, saved, shown, open) => {
  expect(openTabs(saved, REFS, shown)).toEqual(open)
})

it('opens a layout after the others, once', () => {
  expect(withTab([], 'score', 'part:s')).toEqual(['score', 'part:s'])
  expect(withTab(['score', 'part:s'], 'score', 'part:s')).toEqual(['score', 'part:s'])
})

it('shows the next tab when the shown one closes, or the one before the last', () => {
  const open: readonly LayoutRef[] = ['score', 'closed', 'part:s']
  expect(shownAfterClosing(open, 'closed', 'closed')).toBe('part:s')
  expect(shownAfterClosing(open, 'part:s', 'part:s')).toBe('closed')
  expect(shownAfterClosing(open, 'part:s', 'score')).toBe('score')
})

it('moves a tab to a place among the others', () => {
  expect(movedTab(['score', 'closed', 'part:s'], 'part:s', 0)).toEqual([
    'part:s',
    'score',
    'closed',
  ])
  expect(movedTab(['score', 'closed'], 'score', 1)).toEqual(['closed', 'score'])
})

const MUSIC: LaidOut = {
  staves: [{ name: 'Flute' }],
  layouts: { custom: [{ id: 'c1', name: 'Student copy', players: [] }] },
}

it.each<[LayoutRef, LayoutRef]>([
  ['closed', 'closed'],
  ['custom:c1', 'custom:c1'],
  ['custom:c2', 'score'],
  ['part:piano', 'part:piano'],
  ['part:violin', 'score'],
  ['staff:treble', 'staff:treble'],
  ['staff:staff7', 'score'],
])('shows %s as %s', (asked, shown) => {
  expect(layoutStillThere(MUSIC, asked)).toBe(shown)
})

it('opens nothing beside for a layout that is gone or already shown', () => {
  expect(besideStillThere(MUSIC, 'part:piano', 'score')).toBe('part:piano')
  expect(besideStillThere(MUSIC, 'part:violin', 'score')).toBeUndefined()
  expect(besideStillThere(MUSIC, 'score', 'score')).toBeUndefined()
})
