import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { Choice } from './Choice'

const DIRECTIONS = ['Вверх', 'Вниз', 'Вверх и вниз', 'По квинтовому кругу']

it.each([
  [300, 2],
  [700, 1],
])('four long choices in %i px stand in %i rows, none cut', async (width, rows) => {
  const { container } = await render(
    <div style={{ width }}>
      <Choice
        label="Направление"
        value="Вверх"
        options={DIRECTIONS.map((label) => ({ value: label, label }))}
        onChange={() => undefined}
      />
    </div>,
  )
  const group = container.querySelector('[role=radiogroup]')
  const items = [...container.querySelectorAll('[role=radio]')]
  expect(items).toHaveLength(4)
  expect(group?.scrollWidth).toBeLessThanOrEqual(group?.clientWidth ?? 0)
  for (const item of items) expect(item.scrollWidth).toBeLessThanOrEqual(item.clientWidth)
  expect(new Set(items.map((item) => Math.round(item.getBoundingClientRect().top))).size).toBe(rows)
})
