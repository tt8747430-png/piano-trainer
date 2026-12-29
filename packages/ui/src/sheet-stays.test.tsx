import '@/styles/index.css'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Button } from './Button'
import { Choice } from './Choice'
import { Sheet } from './Sheet'

const LEVELS = [
  { value: 'easy', label: 'Easy' },
  { value: 'hard', label: 'Very hard indeed' },
] as const

function Level() {
  const [level, setLevel] = useState<'easy' | 'hard'>('easy')
  return (
    <div className="flex h-screen items-start justify-center pt-20">
      <Sheet
        laptop="popover"
        title="Level"
        button={<Button>{LEVELS.find(({ value }) => value === level)?.label}</Button>}
      >
        <Choice look="rows" label="Level" value={level} options={LEVELS} onChange={setLevel} />
      </Sheet>
    </div>
  )
}

it('stays where it opened when a choice makes its button wider', async () => {
  await page.viewport(1300, 800)
  await render(<Level />)
  await page.getByRole('button', { name: 'Easy' }).click()
  const sheet = page.getByRole('dialog', { name: 'Level' })
  await expect.element(sheet).toBeVisible()
  const settled = () => new Promise((resolve) => setTimeout(resolve, 400))
  await settled()
  const opened = sheet.element().getBoundingClientRect()
  await userEvent.click(page.getByRole('radio', { name: 'Very hard indeed' }))
  await settled()
  const after = sheet.element().getBoundingClientRect()
  expect([after.left, after.top]).toEqual([opened.left, opened.top])
})
