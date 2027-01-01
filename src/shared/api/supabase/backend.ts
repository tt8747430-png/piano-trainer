import type { PianoClient } from './client'

export type Backend = () => Promise<PianoClient>

export function lazyBackend(
  url: string,
  publishableKey: string,
  after: Promise<void> = Promise.resolve(),
): Backend {
  let client: Promise<PianoClient> | undefined
  const load = async () => {
    try {
      await after
      const { createSupabaseClient } = await import('./client')
      return createSupabaseClient(url, publishableKey)
    } catch (error) {
      client = undefined
      throw error
    }
  }
  return () => (client ??= load())
}
