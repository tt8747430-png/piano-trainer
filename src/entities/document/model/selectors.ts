import { contentOfKind, perContentRevision } from '@/shared/api/content'
import { parseDocument, type AppDocument, type DocumentId } from './document-schema'

const documents = perContentRevision(
  () => new Map(contentOfKind('document', parseDocument).map((doc) => [doc.id, doc] as const)),
)

export const documentOf = (id: DocumentId): AppDocument | undefined => documents().get(id)
