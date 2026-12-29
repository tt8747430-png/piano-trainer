import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { elementsIn } from './lib'
import { Group } from './Group'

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
