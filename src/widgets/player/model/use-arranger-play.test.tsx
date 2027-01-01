import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { defaultBand } from '@/entities/piece'
import { catalogPatterns, styleBook } from '@/entities/pattern'
import { SECTION, textToSheet, type ChordSheet } from '@piano/music/arrangement'
import type { HeldSheet } from './section-moves'
import { useArrangerPlay } from './use-arranger-play'

const services = vi.hoisted(() => {
  const sent: (readonly number[])[] = []
  return {
    audio: {
      now: () => 0,
      audioTimeAt: () => 0,
      play: () => ({ from: 0, until: 100 }),
      isPlaying: () => true,
      stop: () => undefined,
      unlock: () => Promise.resolve(),
      soundsReady: () => Promise.resolve(),
      need: () => Promise.resolve(),
    },
    sent,
    arranger: {
      connect: () => Promise.resolve({ state: 'connected', device: 'Genos' }),
      disconnect: () => undefined,
      onStatus: (listener: (status: unknown) => void) => {
        services.connect = () => listener({ state: 'connected', device: 'Genos' })
        return () => undefined
      },
      onTransport: () => () => undefined,
      send: (bytes: readonly number[]) => services.sent.push(bytes),
    },
    connect: () => {},
  }
})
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

const MIDI_START = 0xfa

async function following(text: string) {
  if (!style) throw new Error('no style')
  services.sent.length = 0
  const hand = held(text)
  const { result, act } = await renderHook(() =>
    useArrangerPlay({
      hand: { ...hand, shown: hand.sheet, tempo: 100 },
      style,
      settings: { ...defaultBand(), countIn: 0 },
      block: false,
      follow: true,
      styleName: 'Pop',
    }),
  )
  await act(() => services.connect())
  services.sent.length = 0
  return { result, act }
}
const pressed = () =>
  services.sent
    .slice(
      0,
      services.sent.findIndex(([byte]) => byte === MIDI_START),
    )
    .map((each) => each[4])

it('plays a sheet with an introduction from its first bar when the arranger reports no sections', async () => {
  const { result, act } = await following('C 4/4; verse i2 mA: C | G')
  await act(() => result.current.toggle())
  expect(result.current.playing).toBe(true)
  expect(result.current.lit).toEqual({ section: 0, index: 0 })
  expect(pressed()).toEqual([SECTION.main.A])
})

it('starts the arranger in the main of the section played from', async () => {
  const { result, act } = await following('C 4/4; verse i2 mA: C; chorus mB: F | G')
  await act(() => result.current.playFrom({ section: 1, index: 0 }))
  expect(pressed()).toEqual([SECTION.main.B])
})
