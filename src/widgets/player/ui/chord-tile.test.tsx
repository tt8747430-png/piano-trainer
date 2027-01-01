import { DndContext } from '@dnd-kit/core'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { chordSymbol, C_MAJOR, parseChordSymbol } from '@piano/music'
import { allLocalesReady } from '@/shared/i18n'
import { HoverTips } from '@piano/ui'
import '@/styles/index.css'
import { sheetLayout } from '../model/sheet-columns'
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

const CROWDED = [
  ['Fadd9', 4],
  ['Bbmaj7/D', 1],
  ['C7sus4', 1],
  ['Dm7/C', 2],
  ['C#m7b5', 1],
  ['Bbmaj9', 1],
  ['A7/C#', 2],
  ['Dm7', 1],
  ['F#dim7/A', 1],
  ['Gm7', 1],
  ['Bbsus2', 1],
] as const

it.each([358, 620, 1000])(
  'every name stays inside its tile in a sheet %i px wide',
  async (width) => {
    const tiles = CROWDED.map(([symbol, beats]) => ({ chord: parseChordSymbol(symbol), beats }))
    const { columns, template } = sheetLayout(
      [
        tiles.map(({ chord, beats }) => ({
          name: chordSymbol(chord),
          beats,
          inset: beats === 1 ? 4 : 8,
        })),
      ],
      4,
      4,
      width,
    )
    const nothing = vi.fn()
    await render(
      <ul className="grid gap-2" style={{ width, gridTemplateColumns: template }}>
        {tiles.map(({ chord, beats }, index) => (
          <ChordTile
            key={index}
            id={String(index)}
            chord={chord}
            beats={beats}
            columns={columns}
            musicKey={C_MAJOR}
            names="chords"
            lit={false}
            litBeat={null}
            selected={false}
            wrong={null}
            wrongAt={0}
            joinStart={false}
            joinEnd={false}
            section={0}
            index={index}
            acts={{
              select: nothing,
              open: nothing,
              play: nothing,
              move: nothing,
              remove: nothing,
              resize: nothing,
            }}
          />
        ))}
      </ul>,
    )
    await document.fonts.ready
    const outside = [...document.querySelectorAll('[data-slot=chord-symbol]')].flatMap((name) => {
      const range = document.createRange()
      range.selectNodeContents(name)
      const tile = name.closest('[role=button]')?.getBoundingClientRect()
      const inside = [...range.getClientRects()].every(
        (line) => tile && line.right <= tile.right + 0.5 && line.bottom <= tile.bottom + 0.5,
      )
      return inside ? [] : [name.textContent]
    })
    expect(outside).toEqual([])
  },
)

it('a finger that holds a chord lifts it, without the hint meant for a mouse', async () => {
  const nothing = vi.fn()
  await render(
    <>
      <HoverTips />
      <ul style={{ width: 400 }}>
        <ChordTile
          id="a"
          chord={parseChordSymbol('C')}
          beats={4}
          columns={4}
          musicKey={C_MAJOR}
          names="chords"
          lit={false}
          litBeat={null}
          selected={false}
          wrong={null}
          wrongAt={0}
          joinStart={false}
          joinEnd={false}
          section={0}
          index={0}
          acts={{
            select: nothing,
            open: nothing,
            play: nothing,
            move: nothing,
            remove: nothing,
            resize: nothing,
          }}
        />
      </ul>
    </>,
  )
  page
    .getByRole('button')
    .first()
    .element()
    .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
  await new Promise((resolve) => setTimeout(resolve, 600))
  expect(page.getByRole('tooltip').query()).toBeNull()
})

it('tells a screen reader the keys a chord really answers to', async () => {
  const nothing = vi.fn()
  await render(
    <DndContext
      accessibility={{ screenReaderInstructions: { draggable: 'Press Space to pick up' } }}
    >
      <ChordTile
        id="a"
        chord={parseChordSymbol('C')}
        beats={4}
        columns={4}
        musicKey={C_MAJOR}
        names="chords"
        lit={false}
        litBeat={null}
        selected={false}
        wrong={null}
        wrongAt={0}
        joinStart={false}
        joinEnd={false}
        section={0}
        index={0}
        acts={{
          select: nothing,
          open: nothing,
          play: nothing,
          move: nothing,
          remove: nothing,
          resize: nothing,
        }}
      />
    </DndContext>,
  )
  await expect
    .element(page.getByRole('button').first())
    .toHaveAccessibleDescription(/Space to play from it/)
})
