import type { PublicLibrary } from '@/shared/api/public-library'
import { queryMatcher } from '@piano/ui/lib'

export async function browseForgiving(
  library: Pick<PublicLibrary, 'browse'>,
  ask: Parameters<PublicLibrary['browse']>[0],
): ReturnType<PublicLibrary['browse']> {
  const found = await library.browse(ask)
  if (!found.ok || found.value.length > 0 || ask.query.trim() === '') return found
  const listed = await library.browse({ ...ask, query: '' })
  if (!listed.ok) return listed
  const near = queryMatcher(
    listed.value,
    (entry) => [entry.title, entry.meta.composer ?? ''],
    ask.query,
  )
  return { ok: true, value: listed.value.filter(near) }
}
