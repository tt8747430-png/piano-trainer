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
  const said: string[] = []
  const closing = new MutationObserver(() => {
    const dialog = document.querySelector('[data-slot=alert-dialog-content][data-closed]')
    if (dialog) said.push(dialog.textContent)
  })
  closing.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: ['data-closed'],
  })
  await render(<Asked />)
  await page.getByRole('button', { name: 'Open' }).click()
  await page.getByRole('button', { name: 'Delete' }).click()
  await expect.poll(() => said.length).toBeGreaterThan(0)
  await expect.element(page.getByRole('alertdialog')).not.toBeInTheDocument()
  closing.disconnect()
  expect(said.filter((words) => !words.includes('Delete the group?'))).toEqual([])
  expect(said.filter((words) => words.includes('Leave'))).toEqual([])
})
