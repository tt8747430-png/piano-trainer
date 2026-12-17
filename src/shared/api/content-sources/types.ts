import type { Catalog, Catalogs, Language, Remembered } from '@/shared/lib/content-source'
import type { ContentKind } from '../content'
import type { NetResult } from '../network'

export type TextKind = Extract<ContentKind, 'lesson' | 'course' | 'journey' | 'catalog'>

export interface TextListing {
  readonly kind: TextKind
  readonly id: string
  readonly title: unknown
  readonly catalogs: Readonly<Partial<Record<Language, Catalog>>>
}

interface KeptText {
  readonly source: string
  readonly rev: number
  readonly catalogs: Catalogs
}

interface TextToKeep {
  readonly source: string
  readonly rev: number | null
  readonly catalogs: Catalogs
}

export interface ContentSourcesPort {
  list(): Promise<NetResult<readonly TextListing[]>>
  open(kind: TextKind, id: string): Promise<NetResult<KeptText | null>>
  save(kind: TextKind, id: string, text: TextToKeep): Promise<NetResult<number>>
  memory(language: Language): Promise<NetResult<readonly Remembered[]>>
  remember(language: Language, entries: readonly Remembered[]): Promise<NetResult<void>>
}
