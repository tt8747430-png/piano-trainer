import { use } from 'react'
import { ServicesContext } from './services-context'
import type { Services } from './types'

export function useServices(): Services {
  const services = use(ServicesContext)
  if (!services) throw new Error('useServices was called outside <ServicesProvider>')
  return services
}
