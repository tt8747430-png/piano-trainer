import { Eye, Piano } from 'lucide-react'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { PanelMemoryContext } from './panel-memory'
import { Rail } from './Rail'
import { RailButton } from './RailButton'

it('keeps the longest Russian name inside the rail, chosen too', async () => {
  const { container } = await render(
    <Rail id="test-rail" label="Панели" value="players">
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

it('leaves a named strip when hidden, which brings it back', async () => {
  function Remembered() {
    const [hidden, setHidden] = useState<readonly string[]>([])
    return (
      <PanelMemoryContext
        value={{
          hidden,
          hide: (panels, next) => setHidden(next ? panels : []),
          sizeOf: () => undefined,
          remember: () => undefined,
        }}
      >
        <Rail id="test-rail" label="Score settings" value={null}>
          <RailButton label="View" icon={Eye} value="view" onClick={() => undefined} />
        </Rail>
      </PanelMemoryContext>
    )
  }
  await render(<Remembered />)
  const view = page.getByRole('tab', { name: 'View' })
  await page.getByRole('button', { name: 'Hide' }).click()
  await expect.element(view).not.toBeInTheDocument()
  await page.getByRole('button', { name: 'Score settings' }).click()
  await expect.element(view).toBeVisible()
})
