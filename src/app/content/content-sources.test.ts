import { describe, expect, it } from 'vitest'
import { decompileCatalog } from '@/entities/course'
import { parseLesson } from '@/entities/lesson'
import { compileText, contentSources } from '@/features/edit-text'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { readPo, writePo } from '@/shared/lib/content-source'

const { sources, refused } = contentSources(SNAPSHOT_FIXTURE)

const TEXT_KINDS: readonly string[] = ['lesson', 'course', 'journey']

describe('content sources', () => {
  it('holds every lesson, course and journey row, and no row of another kind', () => {
    expect(refused).toStrictEqual([])
    expect(sources.map(({ kind, id }) => `${kind} ${id}`)).toStrictEqual(
      SNAPSHOT_FIXTURE.filter(({ kind }) => TEXT_KINDS.includes(kind)).map(
        ({ kind, id }) => `${kind} ${id}`,
      ),
    )
  })

  it.each(sources.map((each) => [`${each.kind} ${each.id}`, each] as const))(
    'compiles %s back to what it was written from',
    (_, { kind, source, catalog, body }) => {
      expect(compileText(kind, source, { ru: catalog })).toEqual({ ok: true, value: body })
    },
  )

  it('compiles the course catalog, its order and its about, back', () => {
    const lesson = sources.find(({ kind }) => kind === 'lesson')
    const read = lesson ? parseLesson(lesson.id, lesson.body) : undefined
    const about = read?.ok ? read.value.sections : undefined
    const order = {
      courses: sources.flatMap(({ kind, id }) => (kind === 'course' ? [id] : [])),
      about,
    }
    const { source, catalog } = decompileCatalog(order)
    expect(compileText('catalog', source, { ru: catalog })).toEqual({ ok: true, value: order })
  })

  it('carries every catalog through PO unchanged', () => {
    for (const { catalog } of sources)
      expect(readPo(writePo(catalog, 'ru'))).toEqual({ ok: true, value: catalog })
  })
})
