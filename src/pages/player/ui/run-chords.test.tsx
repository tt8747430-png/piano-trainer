import type { StaffStep } from '@piano/music'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { RunChords } from './RunChords'

const chord = (...notes: readonly (readonly [number, StaffStep['accidental']])[]): StaffStep[] =>
  notes.map(([step, accidental]) => ({ step, accidental }))

const C_MAJOR = chord([0, 0], [2, 0], [4, 0])
const D_FLAT_MAJOR = chord([1, -1], [3, 0], [5, -1])
const C_FLAT_NINTH = chord([0, -1], [2, -1], [4, -1], [6, -2], [8, -1])

it.each([4, 8])('shows all %i chords in a narrow page', async (count) => {
  const { container } = await render(
    <div style={{ width: 340 }}>
      <RunChords
        chords={Array.from({ length: count }, () => ({ symbol: 'C', notes: C_MAJOR }))}
        current={0}
      />
    </div>,
  )
  await expect
    .poll(() => container.querySelectorAll('g.notehead').length, { timeout: 8000 })
    .toBe(count * 3)
  const edge = container.getBoundingClientRect().left + 340
  for (const head of container.querySelectorAll('g.notehead'))
    expect(head.getBoundingClientRect().right).toBeLessThanOrEqual(edge + 1)
})

it('writes every accidental, clear of the chord before it', async () => {
  const { container } = await render(
    <div style={{ width: 340 }}>
      <RunChords
        chords={[
          { symbol: 'C', notes: C_MAJOR },
          { symbol: 'Db', notes: D_FLAT_MAJOR },
          { symbol: 'C', notes: C_MAJOR },
          { symbol: 'Cb9', notes: C_FLAT_NINTH },
        ]}
        current={0}
      />
    </div>,
  )
  await expect
    .poll(() => container.querySelectorAll('g.accid use').length, { timeout: 8000 })
    .toBeGreaterThan(6)
  const chords = [...container.querySelectorAll('g.chord')]
  const [, second, , last] = chords
  const heads = (each: Element | undefined) =>
    [...(each?.querySelectorAll('g.notehead') ?? [])].map((head) => head.getBoundingClientRect())
  const signs = (each: Element | undefined) =>
    [...(each?.querySelectorAll('g.accid') ?? [])].map((sign) => sign.getBoundingClientRect())
  expect(signs(second)).toHaveLength(2)
  expect(Math.min(...signs(second).map((sign) => sign.left))).toBeGreaterThan(
    Math.max(...heads(chords[0]).map((head) => head.right)),
  )
  expect(Math.min(...signs(last).map((sign) => sign.left))).toBeGreaterThan(
    Math.max(...heads(chords[2]).map((head) => head.right)),
  )
})

it('names every chord above the staff and marks the one to play', async () => {
  const chords = ['C', 'Dm', 'Em', 'F', 'G', 'Bb'].map((symbol) => ({ symbol, notes: C_MAJOR }))
  await render(
    <div style={{ width: 340 }}>
      <RunChords chords={chords} current={5} />
    </div>,
  )
  const names = page.getByRole('listitem')
  await expect
    .poll(() => names.elements().map((name) => name.textContent))
    .toEqual(['C', 'Dm', 'Em', 'F', 'G', 'B♭'])
  expect(
    names
      .elements()
      .filter((name) => name.ariaCurrent === 'true')
      .map((name) => name.textContent),
  ).toEqual(['B♭'])
})
