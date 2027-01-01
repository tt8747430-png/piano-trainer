import { useEffect, useState, type ReactNode } from 'react'
import type { FeaturesPort } from '@/shared/api/admin'
import { useAccount } from '../account'
import { useOnline } from '../use-online'
import { Context } from './context'

export function FeaturesProvider({
  features,
  children,
}: {
  features: FeaturesPort
  children: ReactNode
}) {
  const { account, ready } = useAccount()
  const online = useOnline()
  const [on, setOn] = useState<ReadonlySet<string>>(new Set())
  const accountId = account?.id
  useEffect(() => {
    if (!ready || !online) return
    let current = true
    void features.mine().then((result) => {
      if (current && result.ok) setOn(new Set(result.value))
    })
    return () => {
      current = false
    }
  }, [features, accountId, ready, online])
  return <Context value={on}>{children}</Context>
}
