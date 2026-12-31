import { contentHash } from '@/shared/lib/content-hash'

export async function readyCover(facts: string): Promise<string | undefined> {
  const covers: Readonly<Record<string, string>> = (await import('./covers.json')).default
  return covers[contentHash(facts)]
}
