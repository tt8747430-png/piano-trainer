import { describe, expect, it } from 'vitest'
import { COURSES } from '@/entities/course/content'
import { decompileCatalog } from '@/entities/course'
import { LESSONS } from '@/entities/lesson/content'
import { JOURNEYS } from '@/entities/lesson/content/journeys'
import { PIECES } from '@/entities/piece/content/pieces'
import { readPo, writePo } from '@/shared/lib/content-source'
import { compileSource, contentSources } from './content-sources'
import { fileRows } from './file-rows'

const sources = contentSources(
  fileRows({ pieces: PIECES, lessons: LESSONS, courses: COURSES, journeys: JOURNEYS }),
)

describe('content sources', () => {
  it('holds every built-in lesson, course and journey', () => {
    const count = (kind: string) => sources.filter((each) => each.kind === kind).length
    expect({
      lesson: count('lesson'),
      course: count('course'),
      journey: count('journey'),
    }).toMatchInlineSnapshot(`
      {
        "course": 20,
        "journey": 4,
        "lesson": 202,
      }
    `)
  })

  it.each(sources.map((each) => [`${each.kind} ${each.id}`, each] as const))(
    'compiles %s back to what it was written from',
    (_, { kind, source, catalog, body }) => {
      expect(compileSource(kind, source, { ru: catalog })).toEqual({ ok: true, value: body })
    },
  )

  it('compiles the course catalog, its order and its about, back', () => {
    const order = { courses: COURSES.map(({ id }) => id), about: LESSONS[0]?.sections }
    const { source, catalog } = decompileCatalog(order)
    expect(compileSource('catalog', source, { ru: catalog })).toEqual({ ok: true, value: order })
  })

  it('carries every catalog through PO unchanged', () => {
    for (const { catalog } of sources)
      expect(readPo(writePo(catalog, 'ru'))).toEqual({ ok: true, value: catalog })
  })
})
