import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { elementIn } from '@piano/ui/lib'
import type { ScoreLayout } from '@piano/ui/score'
import '@/styles/index.css'
import { StaffGaps } from './StaffGaps'

await allLocalesReady()

const layoutWith = (gap: number): ScoreLayout => ({
  width: 400,
  height: 300,
  staffTop: 0,
  staffBottom: 80 + gap * 10,
  staves: { treble: { top: 0, bottom: 40 }, bass: { top: 40 + gap * 10, bottom: 80 + gap * 10 } },
  measures: [],
  onsets: [],
})

function Sheet({ onSpace }: { onSpace: (spaces: number, joins: boolean) => void }) {
  const [gap, setGap] = useState(8)
  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <StaffGaps
        layout={layoutWith(gap)}
        gap={gap}
        onSpace={(spaces, joins) => {
          onSpace(spaces, joins)
          setGap(spaces)
        }}
      />
    </div>
  )
}

it('goes on with one drag past the first step', async () => {
  const onSpace = vi.fn()
  const { container } = await render(<Sheet onSpace={onSpace} />)
  const shown = () => elementIn(container, '[data-slot=staff-gap]', HTMLElement)
  const grip = shown()
  const send = (type: string, clientY: number) =>
    grip?.dispatchEvent(
      new PointerEvent(type, { pointerId: 1, pointerType: 'mouse', clientY, bubbles: true }),
    )
  send('pointerdown', 100)
  send('pointermove', 110)
  await expect.poll(() => shown()?.style.top).toBe('79px')
  expect(onSpace.mock.lastCall).toEqual([9, false])
  send('pointermove', 120)
  await expect.poll(() => onSpace.mock.lastCall).toEqual([10, true])
  send('pointerup', 120)
  send('pointermove', 130)
  expect(onSpace).toHaveBeenCalledTimes(2)
})
