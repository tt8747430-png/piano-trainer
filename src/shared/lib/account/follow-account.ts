import type { Account, AuthGateway } from '@/shared/api/auth'

export const ASK_AGAIN_MS = 10_000

export function followAccount(
  auth: Pick<AuthGateway, 'current' | 'onChange'>,
  enter: (account: Account | null) => void,
): () => void {
  let leave = () => {}
  const follow = () => {
    let settled = false
    let again: ReturnType<typeof setTimeout> | undefined
    const settle = (account: Account | null) => {
      if (settled) return false
      settled = true
      enter(account)
      return true
    }
    void auth.current().then(settle, () => {
      if (!settle(null)) return
      again = setTimeout(() => {
        leave()
        follow()
      }, ASK_AGAIN_MS)
    })
    const stop = auth.onChange((changed) => {
      settled = true
      enter(changed)
    })
    leave = () => {
      settled = true
      clearTimeout(again)
      stop()
    }
  }
  follow()
  return () => leave()
}
