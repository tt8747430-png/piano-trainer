import { beforeEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import type { ProfilePort } from '@/shared/api/profile'
import { useLearnerIdentity, useShownLearner } from './learner-identity'
import { useAccount } from './hooks'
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

beforeEach(() => localStorage.clear())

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

const Name = () => <p>{useLearnerIdentity()?.name}</p>

it('shows the name last seen on this device while the profile cannot be read', async () => {
  const named: ProfilePort = {
    ...clara,
    read: async () => {
      const read = await clara.read()
      return read.ok ? { ok: true, value: { ...read.value, name: 'Clara Wieck' } } : read
    },
  }
  const first = await render(
    <SignedIn profile={named}>
      <Name />
    </SignedIn>,
  )
  await expect.element(first.getByText('Clara Wieck')).toBeVisible()
  await first.unmount()
  const away: ProfilePort = {
    ...clara,
    read: () => Promise.resolve({ ok: false, reason: 'offline' }),
  }
  const { getByText } = await render(
    <SignedIn profile={away}>
      <Name />
    </SignedIn>,
  )
  await expect.element(getByText('Clara Wieck')).toBeVisible()
})

function Shown() {
  const learner = useShownLearner()
  const { ready } = useAccount()
  return ready ? <p>shown: {typeof learner === 'string' ? learner : learner.name}</p> : null
}

it('never shows the email in place of a name that is still being read', async () => {
  const slow: ProfilePort = { ...clara, read: () => new Promise(() => undefined) }
  const { getByText } = await render(
    <SignedIn name="" profile={slow}>
      <Shown />
    </SignedIn>,
  )
  await expect.element(getByText('shown: unknown')).toBeVisible()
})
