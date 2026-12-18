import { catalogProgressionOfLine, type Progressions } from '@/entities/progression-library'
import { keyFromParam, type KeyParam } from '@/shared/lib/music'

export const progressionPlace = (progressions: Progressions, id: string): string =>
  progressions.item(id)?.style ?? 'all'

export const catalogLineId = (p: string, key: KeyParam): string | undefined =>
  catalogProgressionOfLine(p, keyFromParam(key).minor)?.id
