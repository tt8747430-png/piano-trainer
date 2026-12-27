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
