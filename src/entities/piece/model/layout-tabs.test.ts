import { expect, it } from 'vitest'
import { layoutStillThere, movedTab, openTabs, shownAfterClosing, withTab } from './layout-tabs'
import type { LayoutRef } from './song-layouts'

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

it('falls back to the full score when the shown layout was deleted', () => {
  const layouts = { custom: [{ id: 'c1', name: 'Student copy', players: [] }] }
  expect(layoutStillThere(layouts, 'custom:c1')).toBe('custom:c1')
  expect(layoutStillThere(layouts, 'custom:c2')).toBe('score')
  expect(layoutStillThere(undefined, 'part:piano')).toBe('part:piano')
})
