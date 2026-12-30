import '@/styles/index.css'
import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import { AskHost } from '@piano/ui'
import { writeBackup } from '../model/backup'
import { BackupFields } from './BackupFields'

await allLocalesReady()

const Guest = ({ children }: { children: ReactNode }) => <SignedOut>{children}</SignedOut>
const Learner = ({ children }: { children: ReactNode }) => <SignedIn>{children}</SignedIn>
const EVERYWHERE = page.getByText(/your account and on your other devices/)

it.each([
  ['a guest', Guest, 0],
  ['a signed-in learner', Learner, 1],
])('tells %s how far a restored backup reaches', async (_, As, times) => {
  await render(
    <As>
      <BackupFields storage={createMemoryStorage()} onRestored={() => undefined} />
      <AskHost />
    </As>,
  )
  const backup = writeBackup(createMemoryStorage(), new Date('2026-12-01T12:00:00Z'))
  await page
    .elementLocator(document.querySelector('input[type=file]') ?? document.body)
    .upload(new File([backup], 'backup.json', { type: 'application/json' }))
  await expect.element(page.getByText(/Everything on this device/)).toBeVisible()
  expect(EVERYWHERE.elements()).toHaveLength(times)
  await page.getByRole('button', { name: 'Cancel' }).click()
})
