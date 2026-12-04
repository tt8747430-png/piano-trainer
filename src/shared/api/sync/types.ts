import type { SyncDocument } from '@/shared/lib/sync'
import type { NetResult } from '../network'
import type { DocumentTableName } from '../supabase'

export interface CloudSync {
  fetch(table: DocumentTableName): Promise<NetResult<SyncDocument | null>>
  push(
    table: DocumentTableName,
    document: SyncDocument,
    base: SyncDocument | null,
  ): Promise<NetResult<SyncDocument | null>>
}

export const STATE_ID = 'state'
