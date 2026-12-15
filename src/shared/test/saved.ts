import { saveNow } from '@/shared/lib'

export function savedIn(storage: Storage, key: string): string | null {
  saveNow()
  return storage.getItem(key)
}
