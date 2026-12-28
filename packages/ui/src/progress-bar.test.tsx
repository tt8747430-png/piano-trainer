import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { ProgressBar } from './ProgressBar'

it.each(['end', 'above'] as const)('draws its bar with the count %s', async (countPlace) => {
  await render(
    <div className="w-80">
      <ProgressBar label="Lessons" done={3} total={8} count="3 of 8" countPlace={countPlace} />
    </div>,
  )
  const track = page.getByRole('meter', { name: 'Lessons' }).element().firstElementChild
  const { width, height } = track?.getBoundingClientRect() ?? { width: 0, height: 0 }
  expect(height).toBe(8)
  expect(width).toBeGreaterThan(200)
})

it('draws its bar in a column, where nothing gives it a height', async () => {
  await render(
    <div className="flex w-80 flex-col">
      <ProgressBar label="Lessons" done={3} total={8} />
    </div>,
  )
  const track = page.getByRole('meter', { name: 'Lessons' }).element().firstElementChild
  expect(track?.getBoundingClientRect().height).toBe(8)
})
