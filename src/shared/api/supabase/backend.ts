import type { PianoClient } from './client'

export type Backend = () => Promise<PianoClient>

export function lazyBackend(url: string, publishableKey: string): Backend {
  let client: Promise<PianoClient> | undefined
  return () =>
    (client ??= import('./client').then(({ createSupabaseClient }) =>
      createSupabaseClient(url, publishableKey),
    ))
}

export const backendOf =
  (client: PianoClient): Backend =>
  async () =>
    client
