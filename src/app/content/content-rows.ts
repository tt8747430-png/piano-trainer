import { lastPart } from '@/shared/lib'
import { parseCollection, type CollectionRow } from '@/entities/book'
import {
  isWholeCourse,
  parseCourseOrder,
  parseCourseRecord,
  parseTemplate,
} from '@/entities/course'
import { parseDocument } from '@/entities/document'
import { parseExercise } from '@/entities/exercise'
import { parseGroup } from '@/entities/group'
import {
  parseJourney,
  parseLesson,
  unreadExample,
  type Lesson,
  type LessonSection,
} from '@/entities/lesson'
import { parseFigureRow, parsePattern, parseStyle } from '@/entities/pattern'
import {
  lineMark,
  parseCollectionSong,
  parsePieceRecord,
  type CollectionSong,
  type PieceRecord,
} from '@/entities/piece'
import { parseProgression } from '@/entities/progression-library'
import { drillsOf, TRAINER_IDS } from '@/features/trainer'
import type { ContentKind } from '@/shared/api/content'
import type { Parsed } from '@/shared/lib/schema'

export interface ContentRow {
  readonly kind: ContentKind
  readonly id: string
  readonly body: unknown
}

interface DanglingLink {
  readonly kind: ContentKind
  readonly id: string
  readonly field: string
  readonly to: string
}

function parsePieceRow(id: string, body: unknown): Parsed<PieceRecord | CollectionSong> {
  if (typeof body === 'object' && body !== null && 'collection' in body)
    return parseCollectionSong(id, body)
  const parsed = parsePieceRecord(body)
  if (!parsed.ok || parsed.value.id === id) return parsed
  return { ok: false, field: 'id', problem: `Expected "${id}" but received "${parsed.value.id}"` }
}

const PARSERS: Readonly<Record<ContentKind, (id: string, body: unknown) => Parsed<unknown>>> = {
  piece: parsePieceRow,
  lesson: (id, body) => parseLesson(lastPart(id), body),
  course: parseCourseRecord,
  journey: parseJourney,
  catalog: (_, body) => parseCourseOrder(body),
  progression: parseProgression,
  pattern: parsePattern,
  exercise: parseExercise,
  collection: parseCollection,
  template: parseTemplate,
  style: parseStyle,
  figure: parseFigureRow,
  document: parseDocument,
  group: parseGroup,
}

export const parseContentRow = ({ kind, id, body }: ContentRow): Parsed<unknown> =>
  PARSERS[kind](id, body)

interface Link {
  readonly field: string
  readonly to: string
}

const sectionLinks = (sections: readonly LessonSection[], at: string): Link[] =>
  sections.flatMap((section, s) =>
    section.blocks.flatMap((block, b): Link[] => {
      const field = `${at}${s}.blocks.${b}`
      if (block.kind === 'pattern')
        return [
          { field: `${field}.pattern`, to: `pattern ${block.pattern}` },
          { field: `${field}.piece`, to: `piece ${block.piece}` },
        ]
      if (block.kind !== 'link') return []
      const { target } = block
      if (target.opens === 'lesson')
        return [{ field: `${field}.target.lesson`, to: `lesson ${target.lesson}` }]
      if (target.opens === 'exercise')
        return [{ field: `${field}.target.exercise`, to: `exercise ${target.exercise}` }]
      if (target.opens === 'quiz')
        return [
          { field: `${field}.target.trainer`, to: `trainer ${target.trainer}` },
          ...(target.drill
            ? [{ field: `${field}.target.drill`, to: `trainer ${target.trainer}/${target.drill}` }]
            : []),
        ]
      if (target.opens === 'piece')
        return [
          { field: `${field}.target.piece`, to: `piece ${target.piece}` },
          ...(target.pattern
            ? [{ field: `${field}.target.pattern`, to: `pattern ${target.pattern}` }]
            : []),
        ]
      return []
    }),
  )

const lessonLinks = (lesson: Lesson): Link[] => sectionLinks(lesson.sections, 'sections.')

function pieceLinks(piece: PieceRecord | CollectionSong): Link[] {
  const book = piece.source ? [{ field: 'source.book', to: `collection ${piece.source.book}` }] : []
  const lines =
    'lines' in piece ? piece.lines : typeof piece.progression === 'string' ? [] : piece.progression
  const collection =
    'collection' in piece
      ? [{ field: 'collection', to: `song collection ${piece.collection}` }]
      : []
  return [
    ...book,
    ...collection,
    { field: 'pattern', to: `pattern ${piece.pattern}` },
    ...lines.flatMap((line, n) => {
      const pattern = lineMark(line)?.pattern
      return pattern ? [{ field: `lines.${n}`, to: `pattern ${pattern}` }] : []
    }),
  ]
}

function collectionLinks(collection: CollectionRow): Link[] {
  if (collection.kind === 'shelf' && collection.book)
    return [{ field: 'book', to: `collection ${collection.book}` }]
  if (collection.kind !== 'songs') return []
  return collection.collections.flatMap(({ book, entries }, c): Link[] => [
    ...(book ? [{ field: `collections.${c}.book`, to: `collection ${book}` }] : []),
    ...entries.flatMap((entry, e): Link[] => {
      const field = `collections.${c}.entries.${e}`
      if (typeof entry === 'string') return [{ field, to: `piece ${entry}` }]
      return entry.source
        ? [{ field: `${field}.source.book`, to: `collection ${entry.source.book}` }]
        : []
    }),
  ])
}

const songCollectionsOf = (row: ContentRow): string[] => {
  if (row.kind !== 'collection') return []
  const parsed = parseCollection(row.id, row.body)
  return parsed.ok && parsed.value.kind === 'songs'
    ? parsed.value.collections.flatMap(({ id, studies }) =>
        studies ? [] : [`song collection ${id}`],
      )
    : []
}

const parsedLinks = <T>(parsed: Parsed<T>, links: (value: T) => Link[]): Link[] =>
  parsed.ok ? links(parsed.value) : []

function linksOf(row: ContentRow): Link[] {
  const { kind, id, body } = row
  switch (kind) {
    case 'lesson': {
      const lesson = parseLesson(lastPart(id), body)
      return lesson.ok ? lessonLinks(lesson.value) : []
    }
    case 'journey': {
      const journey = parseJourney(id, body)
      if (!journey.ok) return []
      return journey.value.chapters.flatMap((chapter, c) =>
        chapter.steps.flatMap((step, s): Link[] =>
          step.kind === 'lesson'
            ? [{ field: `chapters.${c}.steps.${s}.lessonId`, to: `lesson ${step.lessonId}` }]
            : [],
        ),
      )
    }
    case 'course': {
      const course = parseCourseRecord(id, body)
      if (!course.ok) return []
      const { lessons = [], songs = [], about = [] } = course.value
      return [
        ...(course.value.shelf
          ? [{ field: 'shelf', to: `group course-shelf/${course.value.shelf}` }]
          : []),
        ...lessons.map((lesson, n) => ({ field: `lessons.${n}`, to: `lesson ${id}/${lesson}` })),
        ...songs.map((song, n) => ({ field: `songs.${n}`, to: `piece ${song}` })),
        ...sectionLinks(about, 'about.'),
      ]
    }
    case 'catalog': {
      const order = parseCourseOrder(body)
      if (!order.ok) return []
      const { courses, about = [] } = order.value
      return [
        ...courses.map((course, n) => ({ field: `courses.${n}`, to: `course ${course}` })),
        ...sectionLinks(about, 'about.'),
      ]
    }
    case 'piece':
      return parsedLinks(parsePieceRow(id, body), pieceLinks)
    case 'progression':
      return parsedLinks(parseProgression(id, body), ({ pattern, style }) => [
        { field: 'style', to: `group progression-style/${style}` },
        ...(pattern ? [{ field: 'pattern', to: `pattern ${pattern}` }] : []),
      ])
    case 'pattern':
      return parsedLinks(parsePattern(id, body), ({ group, rh, lh }) => [
        { field: 'group', to: `collection ${group}` },
        { field: 'rh', to: `figure rh-${rh}` },
        { field: 'lh', to: `figure lh-${lh}` },
      ])
    case 'collection':
      return parsedLinks(parseCollection(id, body), collectionLinks)
    case 'template':
      return parsedLinks(parseTemplate(id, body), ({ lessons }) =>
        lessons.map((lesson, n) => ({ field: `lessons.${n}`, to: `lesson ${id}/${lesson}` })),
      )
    case 'style':
      return parsedLinks(parseStyle(id, body), ({ family, variations }) => [
        { field: 'family', to: `group style-family/${family}` },
        ...variations.flatMap(({ rh, lh }, n) => [
          { field: `variations.${n}.rh`, to: `figure rh-${rh}` },
          { field: `variations.${n}.lh`, to: `figure lh-${lh}` },
        ]),
      ])
    case 'figure':
      return parsedLinks(parseFigureRow(id, body), ({ hand, group, figure }) => [
        { field: 'group', to: `group ${hand}-figure-group/${group}` },
        ...(figure.kind === 'tune'
          ? [
              ...(figure.use === 'ends'
                ? [{ field: 'figure.between', to: `figure rh-${figure.between}` }]
                : []),
              { field: 'figure.withoutTune', to: `figure rh-${figure.withoutTune}` },
            ]
          : []),
      ])
    case 'exercise':
      return parsedLinks(parseExercise(id, body), ({ group }) => [
        { field: 'group', to: `group exercise-group/${group}` },
      ])
    case 'group':
      return parsedLinks(parseGroup(id, body), ({ shelf }) =>
        shelf ? [{ field: 'shelf', to: `group exercise-shelf/${shelf}` }] : [],
      )
    case 'document':
      return []
  }
}

function sectionsOf({ kind, id, body }: ContentRow): readonly LessonSection[] {
  if (kind === 'lesson') {
    const lesson = parseLesson(lastPart(id), body)
    return lesson.ok ? lesson.value.sections : []
  }
  if (kind !== 'course' && kind !== 'catalog') return []
  const parsed = kind === 'course' ? parseCourseRecord(id, body) : parseCourseOrder(body)
  return (parsed.ok && parsed.value.about) || []
}

function unlistedPieces(rows: readonly ContentRow[]): string[] {
  const listed = new Set(
    rows.flatMap((row) => (row.kind === 'collection' ? linksOf(row).map(({ to }) => to) : [])),
  )
  return rows.flatMap((row) => {
    if (row.kind !== 'piece' || listed.has(`piece ${row.id}`)) return []
    const piece = parsePieceRow(row.id, row.body)
    return piece.ok && !('collection' in piece.value)
      ? [`piece ${row.id}: is in no song collection`]
      : []
  })
}

const TRAINERS = TRAINER_IDS.flatMap((id) => [
  `trainer ${id}`,
  ...drillsOf(id).map((drill) => `trainer ${id}/${drill}`),
])

export function danglingLinks(rows: readonly ContentRow[]): readonly DanglingLink[] {
  const present = new Set([
    ...TRAINERS,
    ...rows.map((row) => `${row.kind} ${row.id}`),
    ...rows.flatMap(songCollectionsOf),
  ])
  return rows.flatMap((row) =>
    linksOf(row)
      .filter((link) => !present.has(link.to))
      .map((link) => ({ kind: row.kind, id: row.id, ...link })),
  )
}

export function contentProblems(rows: readonly ContentRow[]): readonly string[] {
  const refused = rows.flatMap((row) => {
    const parsed = parseContentRow(row)
    return parsed.ok ? [] : [`${row.kind} ${row.id}: ${parsed.field} ${parsed.problem}`]
  })
  const unlisted = rows.flatMap(({ kind, id, body }) => {
    const course = kind === 'course' ? parseCourseRecord(id, body) : undefined
    return course?.ok && !isWholeCourse(course.value)
      ? [`course ${id}: needs its lessons, short description, shelf, stage and weeks to be listed`]
      : []
  })
  const dangling = danglingLinks(rows).map(
    ({ kind, id, field, to }) => `${kind} ${id}: ${field} links to ${to}, which is not there`,
  )
  const unread = rows.flatMap((row) => {
    const problem = unreadExample({ sections: sectionsOf(row) })
    return problem === null ? [] : [`${row.kind} ${row.id}: "${problem}" cannot be read as music`]
  })
  return [...refused, ...unlisted, ...unlistedPieces(rows), ...unread, ...dangling]
}
