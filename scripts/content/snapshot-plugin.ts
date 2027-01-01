import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import {
  CONTENT_SNAPSHOT_FILE,
  CONTENT_SNAPSHOT_FIXTURE,
  CONTENT_SNAPSHOT_MODULE,
  LESSON_TEXTS_MODULE,
} from '../../src/shared/api/content/snapshot-file.ts'
import { splitSnapshot } from '../../src/shared/api/content/split-snapshot.ts'

export type SnapshotSource = 'pulled' | 'fixture' | 'none'

const fromRoot = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url))
const FILE = fromRoot(CONTENT_SNAPSHOT_FILE)
const MODULES = [CONTENT_SNAPSHOT_MODULE, LESSON_TEXTS_MODULE]

const exported = (rows: unknown) =>
  `export default JSON.parse(${JSON.stringify(JSON.stringify(rows))})`

export function contentSnapshot({
  from,
  lessonTextsApart,
}: {
  from: (mode: string) => SnapshotSource
  lessonTextsApart: boolean
}): Plugin {
  let source: SnapshotSource = 'none'
  return {
    name: 'content-snapshot',
    configResolved({ mode }) {
      source = from(mode)
    },
    resolveId(id) {
      if (!MODULES.includes(id)) return undefined
      return source === 'fixture' ? fromRoot(CONTENT_SNAPSHOT_FIXTURE) : `\0${id}`
    },
    load(id) {
      const module = MODULES.find((name) => id === `\0${name}`)
      if (!module) return undefined
      if (source === 'none') return exported([])
      if (!existsSync(FILE))
        this.error(
          `${CONTENT_SNAPSHOT_FILE} is missing: run npm run content to pull the published content.`,
        )
      this.addWatchFile(FILE)
      const rows: unknown = JSON.parse(readFileSync(FILE, 'utf8'))
      if (!Array.isArray(rows)) this.error(`${CONTENT_SNAPSHOT_FILE} holds no list of rows.`)
      const { first, lessonTexts } = lessonTextsApart
        ? splitSnapshot(rows)
        : { first: rows, lessonTexts: [] }
      return exported(module === LESSON_TEXTS_MODULE ? lessonTexts : first)
    },
  }
}
