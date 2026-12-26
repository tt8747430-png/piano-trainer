import { notFound } from '@tanstack/react-router'
import { lazy, type ComponentType, type JSX } from 'react'
import { NotFoundPage } from '@/pages/not-found'
import type { AuthGateway } from '@/shared/api/auth'
import { useAccount } from '@/shared/lib/account'
import { RoutePending } from '../RoutePending'

export async function adminsOnly({
  context,
}: {
  context: { readonly signedIn: AuthGateway['current'] }
}): Promise<void> {
  const account = await context.signedIn()
  if (account?.role !== 'admin') throw notFound()
}

export function forAdmins(load: () => Promise<ComponentType>): () => JSX.Element {
  const Page = lazy(async () => ({ default: await load() }))
  return function AdminOnly() {
    const { account, ready } = useAccount()
    if (!ready) return <RoutePending />
    return account?.role === 'admin' ? <Page /> : <NotFoundPage way="learn" />
  }
}
