import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { note } from '@piano/music'
import '@/styles/index.css'
import { NotePicker } from './NotePicker'

it.each([
  ['major', 'D♭', note('D', -1)],
  ['minor', 'C♯', note('C', 1)],
] as const)('spells an open note as the tonic of a %s key', async (keyOf, name, spelled) => {
  const onChange = vi.fn()
  await render(
    <NotePicker
      look="open"
      naming="chord"
      label="Root"
      keyOf={keyOf}
      value={note('C')}
      onChange={onChange}
    />,
  )
  await expect.element(page.getByRole('radio', { name: 'C', exact: true })).toBeChecked()
  await page.getByRole('radio', { name, exact: true }).click()
  expect(onChange).toHaveBeenCalledExactlyOnceWith(spelled)
})
