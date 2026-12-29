import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { C_MAJOR, parseChordSymbol } from '@piano/music'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { ChordTile } from './ChordTile'

await allLocalesReady()

it.each([
  { end: 'pointerup', what: 'takes the new length where it is let go', resized: 1 },
  { end: 'pointercancel', what: 'keeps its length when the drag is broken off', resized: 0 },
])('a stretched chord $what', async ({ end, resized }) => {
  const resize = vi.fn()
  await render(
    <ul style={{ width: 400 }}>
      <ChordTile
        id="a"
        chord={parseChordSymbol('C')}
        beats={2}
        columns={4}
        musicKey={C_MAJOR}
        names="chords"
        lit={false}
        litBeat={null}
        selected
        wrong={null}
        wrongAt={0}
        joinStart={false}
        joinEnd={false}
        section={0}
        index={0}
        acts={{
          select: vi.fn(),
          open: vi.fn(),
          play: vi.fn(),
          move: vi.fn(),
          remove: vi.fn(),
          resize,
        }}
      />
    </ul>,
  )
  const handle = page.getByRole('separator').element()
  const box = handle.parentElement?.getBoundingClientRect()
  const beat = (box?.width ?? 0) / 2
  const send = (target: EventTarget, type: string, clientX: number) =>
    target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX }))
  send(handle, 'pointerdown', 100)
  send(window, 'pointermove', 100 + beat)
  send(window, end, 100 + beat)
  expect(resize).toHaveBeenCalledTimes(resized)
  if (resized > 0) expect(resize).toHaveBeenCalledWith({ section: 0, index: 0 }, 3)
})
