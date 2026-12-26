import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { localeReady } from '@/shared/i18n'
import { ConfirmDialog } from './ConfirmDialog'

await localeReady

function Asked() {
  const [asking, setAsking] = useState<'Delete' | null>(null)
  const ask = asking ?? 'Leave'
  return (
    <>
      <style>
        {'[data-slot=alert-dialog-content][data-closed] { animation-duration: 5s !important }'}
      </style>
      <button type="button" onClick={() => setAsking('Delete')}>
        Open
      </button>
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => {
          if (!open) setAsking(null)
        }}
        title={`${ask} the group?`}
        body={`${ask} it for good.`}
        action={ask}
        onConfirm={() => setAsking(null)}
      />
    </>
  )
}

it('keeps its words while it closes', async () => {
  await render(<Asked />)
  await page.getByRole('button', { name: 'Open' }).click()
  await page.getByRole('button', { name: 'Delete' }).click()
  const closing = () =>
    document.querySelector('[data-slot=alert-dialog-content][data-closed]')?.textContent ?? ''
  await expect.poll(closing).toContain('the group?')
  expect(closing()).toContain('Delete the group?')
  expect(closing()).not.toContain('Leave')
})
