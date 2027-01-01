import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { midi } from '@piano/music'
import { SLOT_HOOK } from '@piano/ui/lib'
import type { ScoreLayout } from '@piano/ui/score'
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
      voice: 1,
      midi: midi(66),
      ...NOTE,
      accid: { left: 88, right: 96, top: 72, bottom: 98 },
    },
  ],
  columns: [{ staff: 'treble', tick: 0, voice: 1, left: 100, right: 111, top: 50, bottom: 90 }],
}

it('leaves the notehead free for dragging the note itself', async () => {
  await render(
    <div data-testid="sheet" style={{ position: 'fixed', inset: 0 }}>
      <ArcGrip
        layout={LAYOUT}
        system={SYSTEM}
        caret={0}
        staff="treble"
        voice={1}
        onArc={() => undefined}
      />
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

it('fades the accidental of its own system while it is dragged off', async () => {
  const systems = [0, 1]
  await render(
    <>
      {systems.map((index) => (
        <div
          key={index}
          {...SLOT_HOOK.on('sheet-system')}
          style={{ position: 'relative', height: 200 }}
        >
          <svg>
            <g id="n1">
              <g className="accid" />
            </g>
          </svg>
          <AccidGrips
            layout={LAYOUT}
            system={{ ...SYSTEM, system: index }}
            caret={0}
            staff="treble"
            onAccidOff={() => undefined}
          />
        </div>
      ))}
    </>,
  )
  const second = document.querySelectorAll('[data-slot="accid-grip"]')[1]
  const send = (type: string, clientX: number) =>
    second?.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        buttons: 1,
        clientX,
        clientY: 285,
      }),
    )
  send('pointerdown', 92)
  send('pointermove', 60)
  send('pointermove', 40)
  const faded = () =>
    [...document.querySelectorAll('g.accid')].map((sign) => sign.getAttribute('opacity'))
  await expect.poll(faded).toEqual([null, '0.3'])
  send('pointerup', 40)
  await expect.poll(faded).toEqual([null, null])
})
