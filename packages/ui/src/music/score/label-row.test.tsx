import { afterEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { labelRow } from './label-row'
import { LabelRow } from './LabelRow'

const LAYOUT = {
  width: 320,
  height: 120,
  staffTop: 40,
  staffBottom: 64,
  measures: [{ startTick: 0, ticks: 1920, x: 40, width: 280, notes: 1 }],
  staves: { rh: { top: 40, bottom: 64 } },
  onsets: [{ tick: 0, x: 60 }],
}

afterEach(() => {
  document.documentElement.style.fontSize = ''
})

const boxes = async () => {
  await render(
    <div style={{ position: 'relative', marginTop: 200 }}>
      <LabelRow
        layout={LAYOUT}
        labels={[{ section: 0, tempo: 100 }]}
        headings={['Part A']}
        chords={[{ startTick: 0, symbol: 'G' }]}
        meter="4/4"
        row={labelRow(true)}
      />
    </div>,
  )
  const box = (slot: string) =>
    document.querySelector(`[data-slot=${slot}]`)?.getBoundingClientRect() ?? new DOMRect()
  return { label: box('bar-label'), chord: box('chord-symbol') }
}

it.each(['16px', '32px'])('keeps a part’s name above the chords with text at %s', async (size) => {
  document.documentElement.style.fontSize = size
  const { label, chord } = await boxes()
  expect(label.height).toBeGreaterThan(0)
  expect(chord.height).toBeGreaterThan(0)
  expect(label.bottom).toBeLessThanOrEqual(chord.top + 0.5)
})
