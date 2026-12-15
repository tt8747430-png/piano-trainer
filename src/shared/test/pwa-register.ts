import { useState } from 'react'
import { vi } from 'vitest'
import { heardUntil, untilTestEnds } from './listeners'

interface FakeRegistration {
  readonly update: () => Promise<undefined>
  readonly waiting: typeof waitingWorker | null
  readonly installing: null
}

interface RegisterOptions {
  immediate?: boolean
  onRegisteredSW?: (url: string, registration: FakeRegistration) => void
  onNeedReload?: () => void
}

const waitingWorker = { state: 'installed', postMessage: vi.fn(), addEventListener: vi.fn() }
const registration = {
  waiting: false,
  worker: {
    update: vi.fn(async () => undefined),
    get waiting() {
      return registration.waiting ? waitingWorker : null
    },
    installing: null,
  },
}
let registeredWith: RegisterOptions = {}

if (!('serviceWorker' in navigator))
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: { addEventListener: () => undefined },
  })

export function useRegisterSW(options: RegisterOptions = {}) {
  useState(() => {
    registeredWith = options
    heardUntil(untilTestEnds(), () => options.onRegisteredSW?.('/sw.js', registration.worker))
  })
  return {
    needRefresh: useState(registration.waiting),
    offlineReady: useState(false),
  }
}

export function stubServiceWorker({ waiting }: { waiting: boolean }) {
  registration.waiting = waiting
  waitingWorker.postMessage.mockReset()
  registration.worker.update.mockReset()
  registeredWith = {}
  return {
    skipWaiting: waitingWorker.postMessage,
    update: registration.worker.update,
    registeredWith: () => registeredWith,
  }
}
