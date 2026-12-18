import { isOwnProgressionId } from '@/entities/practice-library'
import { libraryProgression, progressionById } from '@/entities/progression-library'
import { keyFromParam, type KeyParam } from '@/shared/lib/music'

export function progressionPlace(id: string): string {
  if (isOwnProgressionId(id)) return 'personal'
  return progressionById(id)?.style ?? 'all'
}

export const isProgressionThere = (id: string, own: readonly { readonly id: string }[]): boolean =>
  isOwnProgressionId(id) ? own.some((each) => each.id === id) : progressionById(id) !== undefined

export const libraryLineId = (p: string, key: KeyParam): string | undefined =>
  libraryProgression(p, keyFromParam(key).minor)?.id
