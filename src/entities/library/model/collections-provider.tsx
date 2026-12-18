import type { ReactNode } from 'react'
import { CollectionsContext, type CollectionRepositories } from './collections'

export function CollectionsProvider({
  repositories,
  children,
}: {
  repositories: CollectionRepositories
  children: ReactNode
}) {
  return <CollectionsContext value={repositories}>{children}</CollectionsContext>
}
