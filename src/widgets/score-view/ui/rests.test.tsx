import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { CHOOSE_AT_HOOK } from '@piano/ui'
import { elementIn, elementsIn } from '@piano/ui/lib'
import type { ScoreLayout } from '@piano/ui/score'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Rests } from './Rests'

await allLocalesReady()

const layout: ScoreLayout = {
  width: 200,
  height: 100,
  staffTop: 40,
  staffBottom: 72,
  staves: { treble: { top: 40, bottom: 72 } },
  measures: [{ startTick: 0, ticks: 4, x: 0, width: 200, notes: 20 }],
  rests: [{ staff: 'treble', tick: 0, voice: 1, left: 90, right: 110, top: 48, bottom: 56 }],
  onsets: [],
}

const SYSTEM = {
  section: 0,
  system: 0,
  start: 0,
  bars: [],
  labels: [],
  numbers: [],
  pickup: false,
}

it('hands a double click on a rest to its bar, which writes the note there', async () => {
  const write = vi.fn()
  const { container } = await render(
    <div style={{ position: 'relative', width: 200, height: 100 }}>
      <button
        type="button"
        aria-label="Bar 1"
        {...CHOOSE_AT_HOOK.on(0)}
        style={{ position: 'absolute', inset: 0 }}
        onDoubleClick={(event) => write(event.clientX, event.clientY)}
      />
      <Rests
        layout={layout}
        system={SYSTEM}
        chosen={null}
        staves={[]}
        written={null}
        onPlace={() => undefined}
        onItemMove={() => false}
      />
    </div>,
  )
  const box = elementIn(container, '[data-slot=rest-target]', HTMLElement)?.getBoundingClientRect()
  if (!box) throw new Error('The rest was not drawn')
  const at = { clientX: Math.round(box.x + 10), clientY: Math.round(box.y + 8) }
  document
    .elementFromPoint(at.clientX, at.clientY)
    ?.dispatchEvent(new MouseEvent('dblclick', { ...at, bubbles: true, detail: 2 }))
  expect(write).toHaveBeenCalledExactlyOnceWith(at.clientX, at.clientY)
})

it('lets a finger scroll from a rest of the other hand at the chosen beat', async () => {
  const both: ScoreLayout = {
    ...layout,
    staves: { treble: { top: 10, bottom: 42 }, bass: { top: 60, bottom: 92 } },
    rests: [
      { staff: 'treble', tick: 0, voice: 1, left: 90, right: 110, top: 18, bottom: 26 },
      { staff: 'bass', tick: 0, voice: 1, left: 90, right: 110, top: 68, bottom: 76 },
    ],
  }
  const { container } = await render(
    <div style={{ position: 'relative', width: 200, height: 100 }}>
      <Rests
        layout={both}
        system={SYSTEM}
        chosen={0}
        staves={['rh']}
        written={null}
        onPlace={() => undefined}
        onItemMove={() => false}
      />
    </div>,
  )
  const actions = elementsIn(container, '[data-slot=rest-target]', HTMLElement).map(
    (rest) => getComputedStyle(rest).touchAction,
  )
  expect(actions).toEqual(['none', 'manipulation'])
})
