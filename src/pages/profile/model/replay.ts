import { loopParam, type BarRange } from '@/features/playback'

export function replayHref(
  href: string,
  { tempo, bars }: { readonly tempo?: number; readonly bars?: BarRange },
): string {
  const [path = '', query = ''] = href.split('?')
  const search = new URLSearchParams(query)
  if (tempo !== undefined) search.set('tempo', String(tempo))
  if (bars) search.set('loop', loopParam(bars))
  return `${path}?${search}`
}
