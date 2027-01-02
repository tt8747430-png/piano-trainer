import { beforeEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import type { ProfilePort } from '@/shared/api/profile'
import { useLearnerIdentity, useShownLearner } from './learner-identity'
import { useAccount } from './hooks'
import { useLearnerProfile } from './profile-context'
import { SignedIn } from './testing/signed-in'
import { clara, signedOut, unsynced } from './testing/ports'
import { AccountProvider } from './account'
import { keepIdentity, lastHere } from './last-identity'
import { ProfileProvider } from './profile'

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

it('goes on showing who was here while the account cannot be read', async () => {
  keepIdentity('clara', { name: 'Clara Wieck', avatar: null })
  const unreadable = { ...signedOut, current: () => Promise.reject(new Error('offline')) }
  const { getByText } = await render(
    <AccountProvider auth={unreadable} sync={unsynced}>
      <ProfileProvider port={clara}>
        <Shown />
      </ProfileProvider>
    </AccountProvider>,
  )
  await expect.element(getByText('shown: Clara Wieck')).toBeVisible()
  expect(lastHere()).toMatchObject({ name: 'Clara Wieck' })
})

it('keeps the name just saved when an older read answers after it', async () => {
  const read = await clara.read()
  if (!read.ok) throw new Error('Clara is read')
  let answer: (result: Awaited<ReturnType<ProfilePort['read']>>) => void = () => undefined
  const port: ProfilePort = {
    ...clara,
    read: () => new Promise((resolve) => (answer = resolve)),
    save: () => Promise.resolve({ ok: true, value: { ...read.value, name: 'Clara Schumann' } }),
  }
  function Rename() {
    const { save } = useLearnerProfile()
    return (
      <button type="button" onClick={() => void save({ name: 'Clara Schumann' })}>
        rename
      </button>
    )
  }
  const { getByRole, getByText } = await render(
    <SignedIn profile={port}>
      <Name />
      <Rename />
    </SignedIn>,
  )
  await getByRole('button').click()
  await expect.element(getByText('Clara Schumann')).toBeVisible()
  answer(read)
  await new Promise((resolve) => setTimeout(resolve, 50))
  await expect.element(getByText('Clara Schumann')).toBeVisible()
})

it('saves one change after another, so the last one pressed is the one kept', async () => {
  const read = await clara.read()
  if (!read.ok) throw new Error('Clara is read')
  const asked: string[] = []
  const answers: (() => void)[] = []
  const port: ProfilePort = {
    ...clara,
    save: ({ name = '' }) => {
      asked.push(name)
      return new Promise((resolve) =>
        answers.push(() => resolve({ ok: true, value: { ...read.value, name } })),
      )
    },
  }
  function Names() {
    const { save } = useLearnerProfile()
    return ['First', 'Second'].map((name) => (
      <button key={name} type="button" onClick={() => void save({ name })}>
        {name}
      </button>
    ))
  }
  const { getByRole, getByText } = await render(
    <SignedIn profile={port}>
      <Name />
      <Names />
    </SignedIn>,
  )
  await expect.element(getByText('Clara')).toBeVisible()
  await getByRole('button', { name: 'First' }).click()
  await getByRole('button', { name: 'Second' }).click()
  expect(asked).toEqual(['First'])
  answers[0]?.()
  await expect.poll(() => asked).toEqual(['First', 'Second'])
  answers[1]?.()
  await expect.element(getByRole('paragraph')).toHaveTextContent('Second')
})
