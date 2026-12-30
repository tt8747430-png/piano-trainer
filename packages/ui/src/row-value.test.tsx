import '@/styles/index.css'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Group } from './Group'
import { Row } from './Row'

const LONG = 'Rhapsodieüberdreißigwunderschönealtevolksliederausdemschwarzwald'

it('breaks a value that is one very long word, and keeps a short one whole', async () => {
  await render(
    <div style={{ width: 320 }}>
      <Group>
        <Row as="static" title="Title" value={LONG} />
        <Row as="static" title="A tempo marking with quite a long name of its own" value="80 BPM" />
      </Group>
    </div>,
  )
  const right = (text: string) =>
    page.getByText(text, { exact: true }).element().getBoundingClientRect()
  await expect.element(page.getByText('Title', { exact: true })).toBeVisible()
  expect(right(LONG).right).toBeLessThanOrEqual(right('Title').left + 320)
  expect(right('Title').width).toBeGreaterThan(20)
  expect(right('80 BPM').width).toBeGreaterThanOrEqual(30)
})

it('keeps short words and figures with the word after them in its name, detail and value', async () => {
  await render(<Row as="static" title="Клавиатура и стан" detail="Урок в 2 частях" value="Op. 9" />)
  const said = (slot: string) => document.querySelector(`[data-slot="${slot}"]`)?.textContent
  expect(said('row-title')).toBe('Клавиатура и\u00a0стан')
  expect(said('row-detail')).toBe('Урок в\u00a02\u00a0частях')
  expect(said('row-value')).toBe('Op.\u00a09')
})
