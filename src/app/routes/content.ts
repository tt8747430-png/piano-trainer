import { notFound } from '@tanstack/react-router'
import type { ContentKind, ContentPort } from '@/shared/api/content'
import type { Readiness } from '@/shared/lib'

export async function onDevice(
  readiness: Promise<Readiness>,
  kind: ContentKind,
  id: string,
): Promise<void> {
  const result = await readiness
  if (result.ok) return
  if (result.reason === 'refused') throw notFound()
  throw new Error(`The ${kind} ${id} could not be brought onto the device: ${result.reason}`, {
    cause: result,
  })
}

export const ensureContent = (content: ContentPort, kind: ContentKind, id: string): Promise<void> =>
  onDevice(content.ensure(kind, id), kind, id)
