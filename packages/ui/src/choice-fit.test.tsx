import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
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

it('gives each choice its own row with large text when one is too long for half the width', async () => {
  const was = { width: window.innerWidth, height: window.innerHeight }
  await page.viewport(201, 425)
  const { container } = await render(
    <Choice
      label="Режим"
      value="Играть"
      options={['Играть', 'Ожидание', 'За моим темпом', 'Ритм'].map((label) => ({
        value: label,
        label,
      }))}
      onChange={() => undefined}
    />,
  )
  const items = [...container.querySelectorAll('[role=radio]')]
  const fits = items.map((item) => item.scrollWidth <= item.clientWidth)
  await page.viewport(was.width, was.height)
  expect(fits).toEqual([true, true, true, true])
})

it('wraps a chip that is longer than its row, so no word is lost', async () => {
  const label = 'Walking bass 1–3–5, one step to the next chord, then an octave up'
  const { getByRole } = await render(
    <div style={{ width: 240 }}>
      <Choice
        look="chips"
        label="Left hand"
        value={null}
        options={[{ value: 'walk', label }]}
        onChange={() => undefined}
      />
    </div>,
  )
  const words = getByRole('radio', { name: label }).element().querySelector('span')
  expect(words?.scrollWidth).toBeLessThanOrEqual(words?.clientWidth ?? 0)
  expect(words?.clientHeight).toBeGreaterThan(24)
})

it('keeps three long choices inside a side panel', async () => {
  const { container } = await render(
    <div style={{ width: 316 }}>
      <Choice
        label="Отступы"
        value={null}
        options={['Компактные', 'Стандартные', 'Просторные'].map((label) => ({
          value: label,
          label,
        }))}
        onChange={() => undefined}
      />
    </div>,
  )
  await document.fonts.ready
  const group = container.querySelector('[role=radiogroup]')
  expect(group?.scrollWidth).toBeLessThanOrEqual(group?.clientWidth ?? 0)
})
