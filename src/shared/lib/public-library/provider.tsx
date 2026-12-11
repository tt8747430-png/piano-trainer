import type { ReactNode } from 'react'
import type { PublicLibrary } from '@/shared/api/public-library'
import { Context } from './context'

export function PublicLibraryProvider({
  library,
  children,
}: {
  library: PublicLibrary
  children: ReactNode
}) {
  return <Context value={library}>{children}</Context>
}
