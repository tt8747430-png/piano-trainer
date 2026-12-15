import type { ReactNode } from 'react'
import type { AdminPort } from '@/shared/api/admin'
import { Context } from './context'

export function AdminProvider({ admin, children }: { admin: AdminPort; children: ReactNode }) {
  return <Context value={admin}>{children}</Context>
}
