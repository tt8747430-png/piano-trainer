import '@/styles/index.css'
import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import { AskHost } from '@piano/ui'
import { ResetProgressRow } from './ResetProgressRow'

await allLocalesReady()

const Guest = ({ children }: { children: ReactNode }) => <SignedOut>{children}</SignedOut>
const Learner = ({ children }: { children: ReactNode }) => <SignedIn>{children}</SignedIn>

it.each([
  ['a guest', Guest, /on this device will be cleared/],
  ['a signed-in learner', Learner, /in your account and on all your devices/],
])('tells %s where their progress will be cleared', async (_, As, words) => {
  await render(
    <As>
      <ProgressStoreProvider store={createProgressStore({ storage: createMemoryStorage() })}>
        <ResetProgressRow />
        <AskHost />
      </ProgressStoreProvider>
    </As>,
  )
  await page.getByRole('button', { name: 'Reset progress' }).click()
  await expect.element(page.getByText(words)).toBeVisible()
  await page.getByRole('button', { name: 'Cancel' }).click()
})
