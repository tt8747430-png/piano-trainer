import type { AuthGateway } from '@/shared/api/auth'
import type { ProfilePort } from '@/shared/api/profile'
import { createMemoryStorage } from '@/shared/lib'
import { createSyncRunner } from '@/shared/lib/sync'

const unreachable = () => Promise.resolve({ ok: false, reason: 'offline' } as const)

export const signedOut: AuthGateway = {
  current: () => Promise.resolve(null),
  signUp: unreachable,
  resendConfirmation: unreachable,
  signIn: unreachable,
  signInWith: unreachable,
  completeRedirect: unreachable,
  requestPasswordReset: unreachable,
  updatePassword: unreachable,
  updateEmail: unreachable,
  updateName: unreachable,
  requestDeletion: unreachable,
  pendingDeletion: unreachable,
  cancelDeletion: unreachable,
  signOut: () => Promise.resolve({ ok: true, value: undefined }),
  onChange: () => () => undefined,
}

export const noProfile: ProfilePort = {
  read: unreachable,
  save: unreachable,
  handleAvailable: unreachable,
  uploadAvatar: unreachable,
  removeAvatar: unreachable,
}

export const clara: ProfilePort = {
  ...noProfile,
  read: () =>
    Promise.resolve({
      ok: true,
      value: {
        name: 'Clara',
        handle: null,
        bio: '',
        avatar: null,
        public: false,
        joined: '2026-01-01',
      },
    }),
}

export const createUnsynced = () =>
  createSyncRunner({
    cloud: { fetch: unreachable, push: unreachable },
    saves: [],
    storage: createMemoryStorage(),
    announce: () => undefined,
  })

export const unsynced = createUnsynced()
