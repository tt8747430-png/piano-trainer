import type { ReactNode } from 'react'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import { Context } from './context'

export function ContentEditingProvider({
  editing,
  children,
}: {
  editing: ContentEditingPort
  children: ReactNode
}) {
  return <Context value={editing}>{children}</Context>
}
