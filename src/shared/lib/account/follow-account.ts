import type { Account, AuthGateway } from '@/shared/api/auth'

export const ASK_AGAIN_MS = 10_000

export type AccountReading = 'read' | 'unreadable'

export function followAccount(
  auth: Pick<AuthGateway, 'current' | 'onChange'>,
  enter: (account: Account | null, reading: AccountReading) => void,
): () => void {
  let leave = () => {}
  const follow = () => {
    let settled = false
    let again: ReturnType<typeof setTimeout> | undefined
    const settle = (account: Account | null, reading: AccountReading) => {
      settled = true
      enter(account, reading)
    }
    const read = (account: Account | null) => {
      if (!settled) settle(account, 'read')
    }
    void auth.current().then(read, () => {
      if (settled) return
      settle(null, 'unreadable')
      again = setTimeout(() => {
        leave()
        follow()
      }, ASK_AGAIN_MS)
    })
    const stop = auth.onChange((changed) => settle(changed, 'read'))
    leave = () => {
      settled = true
      clearTimeout(again)
      stop()
    }
  }
  follow()
  return () => leave()
}
