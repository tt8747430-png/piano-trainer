import '@/styles/index.css'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage, createSavedStore } from '@/shared/lib'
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

it('puts the backup in place of a change made just before, which is saved a moment later', async () => {
  const storage = createMemoryStorage()
  const progress = (learned: string) => JSON.stringify({ state: { learned }, version: 1 })
  storage.setItem('pt-progress', progress('in the backup'))
  const backup = writeBackup(storage, new Date('2026-12-01T12:00:00Z'))
  const store = createSavedStore(
    {
      key: 'pt-progress',
      version: 1,
      initial: { learned: '' },
      read: () => ({ learned: '' }),
    },
    { storage, otherTabs: new EventTarget() },
  )
  const restored = vi.fn<() => void>()
  await render(
    <Guest>
      <BackupFields storage={storage} onRestored={restored} />
      <AskHost />
    </Guest>,
  )
  await page
    .elementLocator(document.querySelector('input[type=file]') ?? document.body)
    .upload(new File([backup], 'backup.json', { type: 'application/json' }))
  const confirm = page.getByRole('button', { name: 'Restore' }).last()
  await expect.element(confirm).toBeVisible()
  confirm.element().addEventListener('pointerdown', () => store.setState({ learned: 'just now' }))
  await confirm.click()
  await expect.poll(() => restored.mock.calls.length).toBe(1)
  await new Promise((resolve) => setTimeout(resolve, 400))
  expect(storage.getItem('pt-progress')).toBe(progress('in the backup'))
})
