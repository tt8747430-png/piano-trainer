import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { elementIn } from '@piano/ui/lib'
import { C_MAJOR, TICKS_PER_BEAT } from '@piano/music'
import type { ScoreLayout } from '@piano/ui/score'
import '@/styles/index.css'
import { NoteDrag } from './NoteDrag'

await allLocalesReady()

const PLACES = [0, 1, 2, 3].map((beat) => ({ tick: beat * TICKS_PER_BEAT, x: 50 + beat * 60 }))
const TREBLE = { top: 60, bottom: 100 }
const LAYOUT: ScoreLayout = {
  width: 400,
  height: 300,
  staffTop: 60,
  staffBottom: 240,
  staves: { treble: TREBLE, bass: { top: 200, bottom: 240 } },
  measures: [{ startTick: 0, ticks: 4 * TICKS_PER_BEAT, x: 0, width: 300, notes: 50 }],
  onsets: PLACES,
  columns: PLACES.map(({ tick, x }) => ({
    staff: 'treble',
    tick,
    voice: 1,
    left: x,
    right: x + 10,
    top: 70,
    bottom: 80,
  })),
}
const BAR = {
  index: 0,
  section: 0,
  system: 0,
  start: 0,
  bar: { ticks: 4 * TICKS_PER_BEAT, chords: [] },
}
const SYSTEM = {
  section: 0,
  system: 0,
  bars: [BAR],
  start: 0,
  labels: [],
  pickup: false,
  numbers: [],
}
const START = { x: 115, y: 80 }

async function dragged(
  path: readonly (readonly [number, number])[],
  end = 'pointerup',
  button = 0,
  { places = PLACES.map(({ tick }) => tick), swaps = true } = {},
) {
  const did: unknown[][] = []
  const told =
    (name: string) =>
    (...about: unknown[]) =>
      did.push([name, ...about]) > 0
  const chosen = vi.fn()
  const { container } = await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <NoteDrag
        layout={LAYOUT}
        system={SYSTEM}
        music={tappedLine('C5@0/rh D5@1/rh E5@2/rh F5@3/rh')}
        staff={{ staff: 'treble', ...TREBLE }}
        caret={{ tick: TICKS_PER_BEAT, onNote: true, writes: false }}
        onHeads={false}
        gestures={{
          swapPlacesOf: () => places,
          onDrag: told('drag'),
          onSwap: (...about) => told('swap')(...about) && swaps,
          onCross: told('cross'),
          onLengthen: told('lengthen'),
        }}
        keyAt={() => C_MAJOR}
        onWrite={chosen}
      />
    </div>,
  )
  const grip = elementIn(container, '[data-slot=note-grip]', HTMLElement)
  const send = (type: string, dx: number, dy: number) =>
    grip?.dispatchEvent(
      new PointerEvent(type, {
        pointerId: 1,
        pointerType: 'mouse',
        button,
        bubbles: true,
        clientX: START.x + dx,
        clientY: START.y + dy,
      }),
    )
  send('pointerdown', 0, 0)
  for (const [dx, dy] of path) send('pointermove', dx, dy)
  const [dx, dy] = path.at(-1) ?? [0, 0]
  send(end, dx, dy)
  send('pointermove', 200, -100)
  return did
}

it.each([
  { what: 'stays at a slight slip', path: [[2, 3]], did: [] },
  {
    what: 'goes up a step for each half space, as one change',
    path: [
      [0, -7],
      [30, -11],
      [30, -10],
    ],
    did: [
      ['drag', 1, false],
      ['drag', 1, true],
    ],
  },
  {
    what: 'changes places with its neighbours, one at a time',
    path: [
      [60, 5],
      [120, 40],
    ],
    did: [
      ['swap', 1, false],
      ['swap', 1, true],
    ],
  },
  {
    what: 'passes every neighbour a fast pointer left behind, and comes back past them',
    path: [
      [120, 5],
      [0, 5],
    ],
    did: [
      ['swap', 1, false],
      ['swap', 1, true],
      ['swap', -1, true],
      ['swap', -1, true],
    ],
  },
  {
    what: 'goes to the other staff where it is let go, its steps taken back',
    path: [
      [0, 10],
      [0, 140],
    ],
    did: [
      ['drag', -2, false],
      ['drag', 2, true],
      ['cross', 'below', true],
    ],
  },
] as const)('a dragged note $what', async ({ path, did }) => {
  expect(await dragged(path)).toEqual(did)
})

it('counts the places of its own voice, not every note of the staff', async () => {
  const places = [0, TICKS_PER_BEAT, 3 * TICKS_PER_BEAT]
  expect(await dragged([[120, 5]], 'pointerup', 0, { places })).toEqual([['swap', 1, false]])
})

it('takes no step back for a place it could not change with', async () => {
  const path = [
    [120, 5],
    [0, 5],
  ] as const
  expect(await dragged(path, 'pointerup', 0, { swaps: false })).toEqual([['swap', 1, false]])
})

it('does not cross when the drag is broken off', async () => {
  expect(await dragged([[0, 140]], 'pointercancel')).toEqual([])
})

it('leaves the right button to the score’s menu', async () => {
  expect(await dragged([[0, -11]], 'pointerup', 2)).toEqual([])
})
