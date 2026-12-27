import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { elementIn } from '@piano/ui/lib'
import { C_MAJOR } from '@/shared/lib/music'
import type { ScoreLayout } from '@/shared/ui/score'
import '@/styles/index.css'
import { ScoreTarget } from './ScoreTarget'
import { SystemLabels } from './SystemLabels'

await allLocalesReady()

const LAYOUT: ScoreLayout = {
  width: 400,
  height: 200,
  staffTop: 60,
  staffBottom: 100,
  staves: { treble: { top: 60, bottom: 100 } },
  measures: [{ startTick: 0, ticks: 1, x: 0, width: 400, notes: 40 }],
  onsets: [{ tick: 0, x: 40 }],
}

const ROW = 40

const show = () =>
  render(
    <div style={{ position: 'absolute', top: 200, left: 0, width: 400, height: 200 }}>
      <SystemLabels
        layout={LAYOUT}
        music={{
          key: C_MAJOR,
          meter: '4/4',
          bars: [],
          notes: [],
          chords: [],
        }}
        labels={[{ section: 0, tempo: 120 }]}
        bars={[0]}
        from={0}
        headings={['Verse']}
        chordSymbols
        row={ROW}
        size={1}
        edit={(_, button) => button}
      />
      <ScoreTarget
        name="G"
        data-slot="chord-target"
        box={{ left: 0, top: -ROW, width: 400, height: 50 }}
      />
    </div>,
  )

const boxOf = (root: HTMLElement, slot: string) =>
  elementIn(root, `[data-slot=${slot}]`, HTMLButtonElement)?.getBoundingClientRect()

const slotAt = (x: number, y: number) => {
  const under = document.elementFromPoint(x, y)?.closest('button')
  return under?.dataset['slot']
}

it.each(['section-name', 'tempo'])(
  'gives a press on the %s to it, though a chord symbol reaches up there',
  async (slot) => {
    const { container } = await show()
    const box = boxOf(container, slot)
    if (!box) throw new Error(`no ${slot}`)
    expect(slotAt(box.left + box.width / 2, box.top + box.height / 2)).toBe(slot)
  },
)

it('reaches above its letters for a finger, and leaves what is under them to the chord', async () => {
  const { container } = await show()
  const box = boxOf(container, 'tempo')
  if (!box) throw new Error('no tempo')
  const middle = box.left + box.width / 2
  expect(slotAt(middle, box.top - 3)).toBe('tempo')
  expect(slotAt(middle, box.bottom + 2)).toBe('chord-target')
})
