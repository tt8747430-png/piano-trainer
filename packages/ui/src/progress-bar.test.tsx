import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { ProgressBar } from './ProgressBar'

it('draws its bar in a column, where nothing gives it a height', async () => {
  await render(
    <div className="flex w-80 flex-col">
      <ProgressBar label="Lessons" done={3} total={8} />
    </div>,
  )
  const track = page.getByRole('meter', { name: 'Lessons' }).element().firstElementChild
  expect(track?.getBoundingClientRect().height).toBe(8)
})
