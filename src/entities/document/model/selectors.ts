import { contentOfKind, perContentRevision } from '@/shared/api/content'
import {
  parseDocument,
  type AppDocument,
  type DocumentId,
  type DocumentSection,
} from './document-schema'

const documents = perContentRevision(
  () => new Map(contentOfKind('document', parseDocument).map((doc) => [doc.id, doc] as const)),
)

export function documentOf(id: DocumentId): AppDocument {
  const doc = documents().get(id)
  if (!doc) throw new Error(`No document "${id}" in the content`)
  return doc
}

export const glossarySections = (): readonly DocumentSection[] =>
  documents().get('glossary')?.sections ?? []
