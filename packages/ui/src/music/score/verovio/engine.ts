import { engravedCache } from './engraved-cache'
import { engraverWorker } from './engraver-worker'
import type { EngraveOptions } from './engrave-options'

const inWorker = engraverWorker(
  () => new Worker(new URL('./verovio.worker.ts', import.meta.url), { type: 'module' }),
)

let coming: Promise<void> | undefined

export function warmEngraver(): void {
  coming ??= inWorker.warm().catch(() => {
    coming = undefined
  })
}

export const afterEngraver = (): Promise<void> => coming ?? Promise.resolve()

const ENGRAVED_MOST = 8_000_000
const engraved = engravedCache(ENGRAVED_MOST)

export const engrave = (
  mei: string,
  options: EngraveOptions,
  signal?: AbortSignal,
): Promise<string[]> =>
  engraved(
    `${JSON.stringify(options)}\n${mei}`,
    (wanted) => inWorker.engrave(mei, options, wanted),
    signal,
  )
