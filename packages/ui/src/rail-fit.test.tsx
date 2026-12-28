import { Piano } from 'lucide-react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { Rail } from './Rail'
import { RailButton } from './RailButton'

it('keeps the longest Russian name inside the rail, chosen too', async () => {
  const { container } = await render(
    <Rail label="Панели" value="players">
      <RailButton value="players" label="Исполнители" icon={Piano} onClick={() => undefined} />
    </Rail>,
  )
  await document.fonts.ready
  const rail = container.querySelector('nav')?.getBoundingClientRect()
  const name = [...container.querySelectorAll('span')].find(
    (each) => each.textContent === 'Исполнители',
  )
  const text = document.createRange()
  if (name) text.selectNodeContents(name)
  const box = text.getBoundingClientRect()
  expect(box.width).toBeGreaterThan(0)
  expect(box.left).toBeGreaterThanOrEqual((rail?.left ?? 0) + 2)
  expect(box.right).toBeLessThanOrEqual((rail?.right ?? 0) - 2)
})
