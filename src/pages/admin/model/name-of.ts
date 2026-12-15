import type { AdminAccount } from '@/shared/api/admin'

export const nameOf = (account: AdminAccount) => account.name.trim() || account.email
