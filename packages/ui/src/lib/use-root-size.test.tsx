import { useState } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { useRootSize } from './use-root-size'

const ROOM = { inline: '--test-room' }

function Box({ width }: { width: number }) {
  const [box, setBox] = useState<HTMLElement | null>(null)
  useRootSize(box, ROOM)
  return <div ref={setBox} style={{ width }} />
}

const room = () => document.documentElement.style.getPropertyValue('--test-room')

it('keeps the newer size when the one it replaced leaves later', async () => {
  const screen = await render([<Box key="old" width={100} />])
  expect(room()).toBe('100px')
  await screen.rerender([<Box key="old" width={100} />, <Box key="new" width={200} />])
  expect(room()).toBe('200px')
  await screen.rerender([<Box key="new" width={200} />])
  expect(room()).toBe('200px')
  await screen.rerender([])
  expect(room()).toBe('')
})

const LATE_ROOM = { inline: '--test-late-room', onceLetGo: true }

function LateBox({ width }: { width: number }) {
  const [box, setBox] = useState<HTMLElement | null>(null)
  useRootSize(box, LATE_ROOM)
  return <div ref={setBox} style={{ width }} />
}

it('waits for the hand to let go where the page need not follow a drag', async () => {
  const late = () => document.documentElement.style.getPropertyValue('--test-late-room')
  const screen = await render(<LateBox width={100} />)
  expect(late()).toBe('100px')
  window.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9 }))
  await screen.rerender(<LateBox width={140} />)
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)))
  expect(late()).toBe('100px')
  window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 9 }))
  expect(late()).toBe('140px')
})
