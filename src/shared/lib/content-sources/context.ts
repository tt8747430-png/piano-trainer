import { createContext } from 'react'
import type { ContentSourcesPort } from '@/shared/api/content-sources'

export const Context = createContext<ContentSourcesPort | null>(null)
