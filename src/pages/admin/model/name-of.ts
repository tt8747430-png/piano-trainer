import type { AdminAccount } from '@/shared/api/admin'

export const nameOf = (account: AdminAccount) => account.name.trim() || account.email

export const emailUnder = (account: AdminAccount) =>
  account.name.trim() ? account.email : undefined

export function accountsNamed(
  accounts: readonly AdminAccount[],
  typed: string,
): readonly AdminAccount[] {
  const wanted = typed.toLowerCase()
  const byEmail = accounts.filter((account) => account.email.toLowerCase() === wanted)
  return byEmail.length > 0
    ? byEmail
    : accounts.filter((account) => nameOf(account).toLowerCase() === wanted)
}
