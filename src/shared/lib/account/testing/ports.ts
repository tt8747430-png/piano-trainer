import type { AuthGateway } from '@/shared/api/auth'
import type { ProfilePort } from '@/shared/api/profile'
import { createMemoryStorage } from '@/shared/lib'
import { createSyncRunner } from '@/shared/lib/sync'

const refused = () => Promise.resolve({ ok: false, reason: 'offline' } as const)

export const signedOut: AuthGateway = {
  current: () => Promise.resolve(null),
  signUp: refused,
  signIn: refused,
  signInWith: refused,
  completeRedirect: refused,
  requestPasswordReset: refused,
  updatePassword: refused,
  updateEmail: refused,
  updateName: refused,
  requestDeletion: refused,
  pendingDeletion: refused,
  cancelDeletion: refused,
  signOut: () => Promise.resolve(),
  onChange: () => () => undefined,
}

export const noProfile: ProfilePort = {
  read: refused,
  save: refused,
  handleAvailable: refused,
  uploadAvatar: refused,
  removeAvatar: refused,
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

export const unsynced = createSyncRunner({
  cloud: { fetch: refused, push: refused },
  saves: [],
  storage: createMemoryStorage(),
  announce: () => undefined,
})
