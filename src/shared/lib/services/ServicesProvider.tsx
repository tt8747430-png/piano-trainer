import type { ReactNode } from 'react'
import { ServicesContext } from './services-context'
import type { Services } from './types'

export function ServicesProvider({
  services,
  children,
}: {
  services: Services
  children: ReactNode
}) {
  return <ServicesContext value={services}>{children}</ServicesContext>
}
