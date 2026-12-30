import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import type { StaffStep } from '@piano/music'
import '@/styles/index.css'
import { RunStaves } from './RunStaves'

await allLocalesReady()

const TRIAD: readonly StaffStep[] = [0, 2, 4].map((step) => ({ step, accidental: 0 }))

it('keeps four chords on one line on a 360 px phone', async () => {
  const { container } = await render(
    <div style={{ width: 328 }}>
      <RunStaves
        chords={[TRIAD, TRIAD, TRIAD, TRIAD]}
        steps={['clean', 'slip', 'clean', 'clean']}
      />
    </div>,
  )
  await expect
    .poll(() => container.querySelectorAll('g.notehead').length, { timeout: 8000 })
    .toBe(12)
  expect(container.querySelectorAll('g.clef')).toHaveLength(1)
  expect(container.scrollWidth).toBeLessThanOrEqual(container.clientWidth)
})
