import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { elementIn, elementsIn } from './lib'
import { Group } from './Group'
import { Row } from './Row'

it('draws its lines between the rows that show, and none under the last of them', async () => {
  const { container } = await render(
    <Group>
      <p>Save a backup</p>
      <p>Restore from a file</p>
      <input type="file" hidden />
    </Group>,
  )
  const lines = elementsIn(container, 'p', HTMLElement).map(
    (row) => getComputedStyle(row, '::after').height,
  )
  expect(lines).toEqual(['1px', 'auto'])
})

it('gives its first and last row the corners of the card, so a focus ring follows them', async () => {
  const { container } = await render(
    <Group>
      <Row title="Versions" onClick={() => {}} />
      <Row title="Transpose" onClick={() => {}} />
      <Row title="Print" onClick={() => {}} />
      <input type="file" hidden />
    </Group>,
  )
  const card = getComputedStyle(elementIn(container, '.card', HTMLElement) ?? container)
  const corners = elementsIn(container, 'button', HTMLElement).map((row) => {
    const { borderTopLeftRadius, borderBottomRightRadius } = getComputedStyle(row)
    return [borderTopLeftRadius, borderBottomRightRadius]
  })
  const round = card.borderTopLeftRadius
  expect(round).toBe('12px')
  expect(corners).toEqual([
    [round, '0px'],
    ['0px', '0px'],
    ['0px', round],
  ])
})

it('keeps a key’s name whole in its title', async () => {
  const { container } = await render(<Group title="Chords in C major">I</Group>)
  expect(elementIn(container, 'h2', HTMLElement)?.textContent).toBe('Chords in\u00a0C\u00a0major')
})
