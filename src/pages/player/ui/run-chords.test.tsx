import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import type { StaffNote } from '@/entities/progress'
import '@/styles/index.css'
import { RunChords } from './RunChords'

const C: StaffNote = { step: 0, accidental: 0 }

it.each([4, 8])('shows all %i chords in a narrow page', async (count) => {
  const { container } = await render(
    <div style={{ width: 340 }}>
      <RunChords chords={Array.from({ length: count }, () => [C])} />
    </div>,
  )
  await expect.poll(() => container.querySelectorAll('svg').length).toBeGreaterThan(count)
  const edge = container.getBoundingClientRect().left + 340
  for (const cell of container.querySelectorAll('svg'))
    expect(cell.getBoundingClientRect().right).toBeLessThanOrEqual(edge + 1)
})
