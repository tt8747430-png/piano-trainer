import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import type { ScoreLayout } from '@/shared/ui/score'
import '@/styles/index.css'
import { NoteGrip } from './NoteGrip'
import { ScoreTarget } from './ScoreTarget'

await allLocalesReady()

const HEAD = { left: 100, right: 111, top: 60, bottom: 68 }
const LEDGER = { left: 100, right: 111, top: 150, bottom: 158 }

const layoutOf = (head: typeof HEAD): ScoreLayout => ({
  width: 400,
  height: 200,
  staffTop: 60,
  staffBottom: 100,
  staves: { treble: { top: 60, bottom: 100 } },
  measures: [],
  onsets: [{ tick: 0, x: 100 }],
  heads: [{ id: 'n1', staff: 'treble', tick: 0, index: 0, ...head }],
})

const slotOn = (head: typeof HEAD) => {
  const under = document.elementFromPoint(
    (head.left + head.right) / 2,
    (head.top + head.bottom) / 2,
  )
  return under instanceof HTMLElement ? under.dataset['slot'] : undefined
}

it('lies over the chosen notehead, above a chord symbol that reaches down to it', async () => {
  await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <NoteGrip layout={layoutOf(HEAD)} caret={0} staff="treble" onHeads />
      <ScoreTarget
        name="G"
        data-slot="chord-target"
        box={{ left: 80, top: 30, width: 60, height: 44 }}
      />
    </div>,
  )
  await expect.poll(() => slotOn(HEAD)).toBe('note-grip')
})

it('reaches a note on ledger lines far from the staff', async () => {
  await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <NoteGrip layout={layoutOf(LEDGER)} caret={0} staff="treble" onHeads />
    </div>,
  )
  await expect.poll(() => slotOn(LEDGER)).toBe('note-grip')
})
