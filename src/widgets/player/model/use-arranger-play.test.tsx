import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { defaultBand } from '@/entities/piece'
import { catalogPatterns, styleBook } from '@/entities/pattern'
import { textToSheet, type ChordSheet } from '@piano/music/arrangement'
import type { HeldSheet } from './section-moves'
import { useArrangerPlay } from './use-arranger-play'

const services = vi.hoisted(() => ({
  audio: {
    now: () => 0,
    play: () => undefined,
    stop: () => undefined,
    unlock: () => Promise.resolve(),
    soundsReady: () => Promise.resolve(),
    need: () => Promise.resolve(),
  },
}))
vi.mock('@/shared/lib/services', () => ({ useServices: () => services }))

function sheetNamed(text: string): ChordSheet {
  const read = textToSheet(text)
  if (!read) throw new Error(`not a chord sheet: ${text}`)
  return read
}
const [style] = styleBook(catalogPatterns.items()).styles
if (!style) throw new Error('no style')

const VERSE = 'C 4/4; verse: C | G'
const held = (text: string): HeldSheet => ({
  sheet: sheetNamed(text),
  history: { undo: [], redo: [] },
})

it.each<[string, string, boolean, number | null]>([
  ['stops when another sheet opens', 'C 4/4; verse: F | Am', false, null],
  ['plays on, its loop kept, when the sheet is saved under a name', VERSE, true, 0],
])('%s', async (_, next, playing, looped) => {
  const { result, rerender, act } = await renderHook(
    (hand: HeldSheet = held(VERSE)) =>
      useArrangerPlay({
        hand: { ...hand, shown: hand.sheet, tempo: 100 },
        style,
        settings: defaultBand(),
        block: false,
        follow: false,
        styleName: 'Pop',
      }),
    { initialProps: held(VERSE) },
  )
  await act(() => result.current.setLoop(0))
  await act(() => result.current.toggle())
  await expect.poll(() => result.current.playing).toBe(true)
  await rerender(held(next))
  expect(result.current.playing).toBe(playing)
  expect(result.current.looped).toBe(looped)
})
