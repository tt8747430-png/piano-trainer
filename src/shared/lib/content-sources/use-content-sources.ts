import { use } from 'react'
import type { ContentSourcesPort } from '@/shared/api/content-sources'
import { Context } from './context'

export function useContentSources(): ContentSourcesPort {
  const sources = use(Context)
  if (!sources) throw new Error('useContentSources was called outside <ContentSourcesProvider>')
  return sources
}
