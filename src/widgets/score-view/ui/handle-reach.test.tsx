import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementIn, elementsIn } from '@piano/ui/lib'
import type { ScoreLayout } from '@piano/ui/score'
import { allLocalesReady } from '@/shared/i18n'
import { mainlyTouch } from '@/shared/lib'
import '@/styles/index.css'
import type { SystemBars } from '../model/system-music'
import { ArcGrip } from './ArcGrip'
import { LineEnd } from './LineEnd'
import { LoopHandle } from './LoopHandle'
import { NoteGrip } from './NoteGrip'

await allLocalesReady()

const SYSTEM: SystemBars = {
  section: 0,
  system: 0,
  start: 0,
  bars: [],
  labels: [],
  numbers: [],
  pickup: false,
}
const HEAD = { left: 100, right: 111, top: 80, bottom: 90 }
const LAYOUT: ScoreLayout = {
  width: 400,
  height: 200,
  staffTop: 60,
  staffBottom: 100,
  staves: { treble: { top: 60, bottom: 100 } },
  measures: [{ startTick: 0, ticks: 1, x: 0, width: 400, notes: 100 }],
  onsets: [{ tick: 0, x: 100 }],
  heads: [{ id: 'n1', staff: 'treble', tick: 0, index: 0, voice: 1, ...HEAD }],
  columns: [{ staff: 'treble', tick: 0, voice: 1, left: 100, right: 111, top: 50, bottom: 90 }],
}
const still = () => undefined

const HANDLES = [
  {
    name: 'the arc beside a note',
    handle: (
      <ArcGrip layout={LAYOUT} system={SYSTEM} caret={0} staff="treble" voice={1} onArc={still} />
    ),
    on: { x: 121, y: 85 },
    beside: { x: 121, y: 100 },
  },
  {
    name: 'the end of a line',
    handle: <LineEnd layout={LAYOUT} system={SYSTEM} chosen={false} onLineEnd={still} />,
    on: { x: 400, y: 80 },
    beside: { x: 385, y: 80 },
  },
  {
    name: 'the end of a loop',
    handle: (
      <LoopHandle
        end="end"
        bar={0}
        bars={[{}]}
        pickup={false}
        min={0}
        max={0}
        barAt={() => 0}
        onMove={still}
        style={{ left: 300, top: 60, height: 40 }}
      />
    ),
    on: { x: 300, y: 80 },
    beside: { x: 280, y: 80 },
  },
  {
    name: 'a notehead',
    handle: <NoteGrip layout={LAYOUT} caret={0} staff="treble" onHeads />,
    on: { x: 105, y: 85 },
    beside: { x: 105, y: 65 },
  },
]

it.each(HANDLES)(
  'a mouse drags $name from what is drawn, a finger from beside it too',
  async (each) => {
    const { container } = await render(
      <div style={{ position: 'fixed', inset: 0 }}>{each.handle}</div>,
    )
    const sheet = elementIn(container, 'div', HTMLElement)
    const caught = ({ x, y }: { x: number; y: number }) => {
      const under = document.elementFromPoint(x, y)
      return elementsIn(container, 'div > *', HTMLElement).some(
        (part) => part !== sheet && part.contains(under),
      )
    }
    await expect.poll(() => caught(each.on)).toBe(true)
    expect(caught(each.beside)).toBe(mainlyTouch())
  },
)
