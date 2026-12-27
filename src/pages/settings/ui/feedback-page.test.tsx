import '@/styles/index.css'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { ErrorReporter } from '@/shared/api/errors'
import { allLocalesReady } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import { createErrorReports, ErrorReportsProvider } from '@/shared/lib/error-reports'
import { Toaster } from '@/shared/ui'
import { FeedbackPage } from './FeedbackPage'

await allLocalesReady()

async function open(report: ErrorReporter['report']) {
  const root = createRootRoute({
    component: () => (
      <UpProvider findUp={() => ({ to: '/' })}>
        <FeedbackPage />
        <Toaster />
      </UpProvider>
    ),
  })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <SignedOut>
      <ErrorReportsProvider reports={createErrorReports({ report }, () => true)}>
        <RouterProvider router={router} />
      </ErrorReportsProvider>
    </SignedOut>,
  )
}

const field = page.getByRole('textbox', { name: 'Description' })
const send = page.getByRole('button', { name: 'Send report' })

it('keeps the words when the report did not arrive, and clears them once it has', async () => {
  let arrives = false
  await open(() =>
    Promise.resolve(arrives ? { ok: true, value: undefined } : { ok: false, reason: 'failed' }),
  )
  await field.fill('The metronome skips a beat')
  await send.click()
  await expect.element(page.getByText('The report wasn’t sent. Try again.')).toBeVisible()
  await expect.element(field).toHaveValue('The metronome skips a beat')
  arrives = true
  await send.click()
  await expect.element(page.getByText('Report sent. Thank you.')).toBeVisible()
  await expect.element(field).toHaveValue('')
})

it('takes no more words than one report can carry', async () => {
  await open(() => Promise.resolve({ ok: true, value: undefined }))
  await expect.element(field).toHaveAttribute('maxlength', '992')
})
