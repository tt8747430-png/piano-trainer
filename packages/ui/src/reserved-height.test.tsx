import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementIn } from './lib/elements'
import '@/styles/index.css'
import { ReservedHeight } from './ReservedHeight'

const list = (rows: number, held: boolean) => (
  <ReservedHeight held={held}>
    {Array.from({ length: rows }, (_, i) => (
      <p key={i} style={{ height: 40 }}>
        {i}
      </p>
    ))}
  </ReservedHeight>
)

it('keeps the full list’s height while it is filtered, and lets go after', async () => {
  const { container, rerender } = await render(list(8, false))
  const height = () => elementIn(container, 'div', HTMLDivElement)?.offsetHeight
  expect(height()).toBe(320)
  await rerender(list(1, true))
  expect(height()).toBe(320)
  await rerender(list(3, true))
  expect(height()).toBe(320)
  await rerender(list(2, false))
  expect(height()).toBe(80)
})
