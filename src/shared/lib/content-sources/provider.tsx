import type { ReactNode } from 'react'
import type { ContentSourcesPort } from '@/shared/api/content-sources'
import { Context } from './context'

export function ContentSourcesProvider({
  sources,
  children,
}: {
  sources: ContentSourcesPort
  children: ReactNode
}) {
  return <Context value={sources}>{children}</Context>
}
