import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { midi } from '@piano/music'
import { elementIn } from '../lib'
import '@/styles/index.css'
import { NoteRoll } from './NoteRoll'
import type { Roll } from './note-roll'

const TAKE: Roll = {
  length: 1000,
  bars: [{ at: 0, number: 1 }],
  notes: [
    { midi: midi(49), at: 0, held: 500, hand: 'lh' },
    { midi: midi(76), at: 500, held: 500, hand: 'rh' },
  ],
}

function Take({ from = 60 }: { from?: number }) {
  const [split, setSplit] = useState(midi(from))
  return <NoteRoll roll={TAKE} split={{ key: split, onChange: setSplit }} className="h-60" />
}

const LANE_PX = 8

async function splitLine() {
  await render(<Take />)
  const line = page.getByRole('slider')
  const box = line.element().getBoundingClientRect()
  const from = box.top + box.height / 2
  const finger = (type: string, pointerId: number, lanesUp: number, button = 0) =>
    line.element().dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId,
        button,
        clientX: box.left + 20,
        clientY: from - lanesUp * LANE_PX,
      }),
    )
  return { line, finger }
}

it('moves the split only with the finger that holds it', async () => {
  const { line, finger } = await splitLine()
  finger('pointerdown', 1, 0)
  finger('pointermove', 1, 2)
  await expect.element(line).toHaveAttribute('aria-valuenow', '62')
  finger('pointermove', 2, -9)
  finger('pointerup', 2, -9)
  await expect.element(line).toHaveAttribute('aria-valuenow', '62')
  finger('pointermove', 1, 4)
  await expect.element(line).toHaveAttribute('aria-valuenow', '64')
  finger('pointerup', 1, 4)
  finger('pointermove', 1, 8)
  await expect.element(line).toHaveAttribute('aria-valuenow', '64')
})

it('does not move the split when its handle is pressed off its middle or with the right button', async () => {
  const { line, finger } = await splitLine()
  finger('pointerdown', 1, 1)
  finger('pointermove', 1, 1)
  finger('pointerup', 1, 1)
  finger('pointerdown', 1, 0, 2)
  finger('pointermove', 1, 5)
  finger('pointerup', 1, 5)
  elementIn(document, '[role=slider]', HTMLElement)?.focus()
  await userEvent.keyboard('{ArrowUp}')
  await expect.element(line).toHaveAttribute('aria-valuenow', '61')
})

it('names the split beside the notes, never over them', async () => {
  await render(<Take />)
  const name = page.getByText('C4', { exact: true }).element().getBoundingClientRect()
  const notes = page.getByRole('img').element().getBoundingClientRect()
  expect(name.right).toBeLessThanOrEqual(notes.left)
})

it('keeps the line under the finger when it starts outside the notes', async () => {
  await render(<Take from={95} />)
  const line = page.getByRole('slider')
  const middle = () => {
    const box = line.element().getBoundingClientRect()
    return box.top + box.height / 2
  }
  const from = middle()
  const to = from + 120
  for (const [type, clientY] of [
    ['pointerdown', from],
    ['pointermove', to],
  ] as const)
    line.element().dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientY }))
  await expect.element(line).not.toHaveAttribute('aria-valuenow', '95')
  expect(Math.abs(middle() - to)).toBeLessThan(LANE_PX)
})
