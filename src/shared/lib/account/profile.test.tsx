import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import type { ProfilePort } from '@/shared/api/profile'
import { useLearnerProfile } from './profile-context'
import { SignedIn } from './testing/signed-in'
import { clara } from './testing/ports'

function Probe() {
  const { state, retry } = useLearnerProfile()
  return (
    <button type="button" onClick={retry}>
      {state.kind}
    </button>
  )
}

it('reads the profile again when asked to after a failed read', async () => {
  let reads = 0
  const port: ProfilePort = {
    ...clara,
    read: () => (++reads === 1 ? Promise.resolve({ ok: false, reason: 'failed' }) : clara.read()),
  }
  const { getByRole } = await render(
    <SignedIn profile={port}>
      <Probe />
    </SignedIn>,
  )
  await expect.element(getByRole('button', { name: 'failed' })).toBeVisible()
  await getByRole('button').click()
  await expect.element(getByRole('button', { name: 'ready' })).toBeVisible()
})
