import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { TimeTiles } from './TimeTiles'
import { NamedPickers } from './named-pickers'
import { PickerCell, PickerGrid } from './PickerGrid'

const clefs = (
  <PickerGrid
    label="Clefs"
    rows={[
      {
        id: 'g',
        label: 'G clefs',
        cells: [
          <PickerCell key="treble" label="Treble clef" pressed={false} onClick={() => {}}>
            <i />
          </PickerCell>,
        ],
      },
    ]}
  />
)

it.each([
  [true, 'Treble clef'],
  [false, ''],
])('writes each sign’s name beside it when names are on: %s', async (on, words) => {
  await render(<NamedPickers value={on}>{clefs}</NamedPickers>)
  expect(page.getByRole('button', { name: 'Treble clef' }).element().textContent).toBe(words)
})

it('leaves a time signature without words, which would only repeat it', async () => {
  await render(
    <NamedPickers value={true}>
      <TimeTiles value={{ meter: '4/4', symbol: false }} onChange={() => {}} />
    </NamedPickers>,
  )
  const tile = page.getByRole('button', { name: '3/4', exact: true }).element()
  expect(tile.querySelector('[data-slot=tool-name]')).toBeNull()
})
