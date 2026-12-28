import { lazyRouteComponent, notFound } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { NotFoundPage } from '@/pages/not-found'
import type { AuthGateway } from '@/shared/api/auth'
import { useAccount } from '@/shared/lib/account'

export async function adminsOnly({
  context,
}: {
  context: { readonly signedIn: AuthGateway['current'] }
}): Promise<void> {
  const account = await context.signedIn()
  if (account?.role !== 'admin') throw notFound()
}

export function forAdmins(load: () => Promise<() => ReactNode>) {
  const Page = lazyRouteComponent(async () => ({ Shown: await load() }), 'Shown')
  function AdminOnly() {
    const { account, ready } = useAccount()
    return ready && account?.role !== 'admin' ? <NotFoundPage way="learn" /> : <Page />
  }
  return Object.assign(AdminOnly, { preload: Page.preload })
}
