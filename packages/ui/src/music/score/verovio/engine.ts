import { engravedCache } from './engraved-cache'
import { engraverWorker } from './engraver-worker'
import type { EngraveOptions } from './toolkit'

const inWorker = engraverWorker(
  () => new Worker(new URL('./verovio.worker.ts', import.meta.url), { type: 'module' }),
)

const HERE = import.meta.env.MODE === 'test'

export function warmEngraver(): void {
  if (HERE) void import('./toolkit').then((toolkit) => toolkit.loadToolkit())
  else inWorker.warm()
}

const ENGRAVED_MOST = 8_000_000
const engraved = engravedCache(ENGRAVED_MOST)

const engraveNow = (mei: string, options: EngraveOptions): Promise<string[]> =>
  HERE
    ? import('./toolkit').then((toolkit) => toolkit.engraveMei(mei, options))
    : inWorker.engrave(mei, options)

export const engrave = (mei: string, options: EngraveOptions): Promise<string[]> =>
  engraved(`${JSON.stringify(options)}\n${mei}`, () => engraveNow(mei, options))
