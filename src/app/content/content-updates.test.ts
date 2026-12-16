import { describe, expect, it } from 'vitest'
import { PROGRESSION_LIBRARY } from '@/entities/progression-library'
import {
  createBrowserContentCache,
  type ContentKind,
  type ContentRemote,
} from '@/shared/api/content'
import { contentHash } from '@/shared/lib'
import { startContentUpdates } from './content-updates'

const [first] = PROGRESSION_LIBRARY

describe('startContentUpdates', () => {
  it('brings only the rows whose published version differs from the one the app ships', async () => {
    const asked: string[] = []
    const remote: ContentRemote = {
      versions: async () => ({
        ok: true,
        value: [
          { kind: 'progression', id: first?.id ?? '', version: contentHash(JSON.stringify(first)) },
          { kind: 'lesson', id: 'first-sounds', version: 'fixture-lesson' },
          { kind: 'piece', id: 'house', version: 'newer' },
        ],
      }),
      bodies: async (kind: ContentKind, ids: readonly string[]) => {
        asked.push(...ids.map((id) => `${kind} ${id}`))
        return { ok: true, value: [] }
      },
    }
    let run: () => void = () => undefined
    const stop = startContentUpdates({
      remote,
      cache: createBrowserContentCache(undefined),
      tabs: new EventTarget(),
      later: (check) => {
        run = check
      },
    })
    run()
    await expect.poll(() => asked, { timeout: 10_000 }).toStrictEqual(['piece house'])
    stop()
  })
})
