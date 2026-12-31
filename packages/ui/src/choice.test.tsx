import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { Choice } from './Choice'

const nothing = () => undefined
const HANDS = [
  { value: 'right', label: 'Right hand', detail: 'The melody' },
  { value: 'left', label: 'Left hand', reason: 'This song has one staff' },
]

const hands = { label: 'Hands', value: 'right', options: HANDS, onChange: nothing }
const drawn = ({ label }: { label: string }) => <span>{label}</span>

it.each([
  ['tiles drawn by the caller', <Choice key="t" {...hands} look="tiles" tile={drawn} />],
  ['swatches', <Choice key="s" {...hands} look="swatches" />],
  ['rows', <Choice key="r" {...hands} look="rows" />],
  ['segments', <Choice key="g" {...hands} look="segments" />],
])('describes an option by its detail and why it is off, as %s', async (_, choice) => {
  await render(choice)
  await expect
    .element(page.getByRole('radio', { name: 'Right hand' }))
    .toHaveAccessibleDescription('The melody')
  await expect
    .element(page.getByRole('radio', { name: 'Left hand' }))
    .toHaveAccessibleDescription('This song has one staff')
})

it('still shows what is chosen of several while it is off', async () => {
  await render(
    <Choice
      multiple
      reason="This song has one staff"
      label="Hands"
      value={['right']}
      options={[{ value: 'right', label: 'Right hand' }]}
      onChange={nothing}
    />,
  )
  await expect
    .element(page.getByRole('button', { name: 'Right hand' }))
    .toHaveAttribute('aria-pressed', 'true')
})

it('writes under a field which option is off, and why', async () => {
  await render(
    <Choice
      field
      label="Keyboard"
      value="2d"
      options={[
        { value: '2d', label: '2D' },
        { value: '3d', label: '3D', reason: 'This device can’t draw it' },
      ]}
      onChange={() => undefined}
    />,
  )
  await expect.element(page.getByText('3D: this device can’t draw it')).toBeVisible()
})

it('presses a row’s own button without choosing the row', async () => {
  const onChange = vi.fn()
  const onMore = vi.fn()
  await render(
    <Choice
      {...hands}
      look="rows"
      options={[HANDS[0], { value: 'both', label: 'Both hands' }].filter(
        (each) => each !== undefined,
      )}
      onChange={onChange}
      controls={({ label }) => (
        <button type="button" onClick={onMore}>{`More for ${label}`}</button>
      )}
    />,
  )
  await page.getByRole('button', { name: 'More for Both hands' }).click()
  expect(onMore).toHaveBeenCalledOnce()
  expect(onChange).not.toHaveBeenCalled()
  await page.getByRole('radio', { name: 'Both hands' }).click()
  expect(onChange).toHaveBeenCalledWith('both')
})
