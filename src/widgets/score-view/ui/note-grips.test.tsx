import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { midi } from '@/shared/lib/music'
import type { ScoreLayout } from '@/shared/ui/score'
import '@/styles/index.css'
import type { SystemBars } from '../model/system-music'
import { AccidGrips } from './AccidGrips'
import { ArcGrip } from './ArcGrip'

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
const NOTE = { left: 100, right: 111, top: 80, bottom: 90 }
const LAYOUT: ScoreLayout = {
  width: 400,
  height: 200,
  staffTop: 60,
  staffBottom: 100,
  staves: { treble: { top: 60, bottom: 100 } },
  measures: [],
  onsets: [],
  heads: [
    {
      id: 'n1',
      staff: 'treble',
      tick: 0,
      index: 0,
      midi: midi(66),
      ...NOTE,
      accid: { left: 88, right: 96, top: 72, bottom: 98 },
    },
  ],
  columns: [{ staff: 'treble', tick: 0, left: 100, right: 111, top: 50, bottom: 90 }],
}

it('leaves the notehead free for dragging the note itself', async () => {
  await render(
    <div data-testid="sheet" style={{ position: 'fixed', inset: 0 }}>
      <ArcGrip layout={LAYOUT} system={SYSTEM} caret={0} staff="treble" onArc={() => undefined} />
      <AccidGrips
        layout={LAYOUT}
        system={SYSTEM}
        caret={0}
        staff="treble"
        onAccidOff={() => undefined}
      />
    </div>,
  )
  const slotAt = (x: number, y: number) => {
    const under = document.elementFromPoint(x, y)
    return under instanceof HTMLElement ? under.dataset['slot'] : undefined
  }
  const middle = (NOTE.top + NOTE.bottom) / 2
  await expect.poll(() => slotAt(NOTE.right + 10, middle)).toBe('arc-grip')
  expect(slotAt(92, middle)).toBe('accid-grip')
  for (const x of [NOTE.left + 1, (NOTE.left + NOTE.right) / 2, NOTE.right - 1])
    expect(slotAt(x, middle), `${x}`).toBeUndefined()
})
