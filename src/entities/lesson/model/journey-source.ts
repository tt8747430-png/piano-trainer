import {
  everyRead,
  fieldsFrom,
  readSource,
  tagOf,
  writeSource,
  type Catalogs,
  type SourceBlock,
  type Written,
} from '@/shared/lib/content-source'
import type { Parsed } from '@/shared/lib/schema'
import { parseJourney, type Journey, type JourneyStep } from './journey'

const stepFields = (step: JourneyStep) => {
  switch (step.kind) {
    case 'lesson':
      return { lesson: step.lessonId }
    case 'chords':
      return { chords: step.family }
    case 'scale':
      return { scale: step.scale }
  }
}

function stepOf(fields: Record<string, unknown>): Parsed<unknown> {
  const { lesson, chords, scale } = fields
  if (lesson !== undefined) return { ok: true, value: { kind: 'lesson', lessonId: lesson } }
  if (chords !== undefined) return { ok: true, value: { kind: 'chords', family: chords } }
  if (scale !== undefined) return { ok: true, value: { kind: 'scale', scale } }
  return { ok: false, field: 'step', problem: 'A step names a lesson, chords or a scale' }
}

export function decompileJourney({ id, stage, title, goal, chapters }: Journey): Written {
  return writeSource({
    front: { id, stage },
    texts: { title, goal },
    body: chapters.flatMap(({ id: chapter, title: heading, steps }): SourceBlock[] => [
      { kind: 'heading', text: heading, data: { id: chapter } },
      ...steps.map((step) => tagOf('step', stepFields(step))),
    ]),
  })
}

interface Chapter {
  readonly id: unknown
  readonly title: unknown
  readonly steps: Parsed<unknown>[]
}

export function compileJourney(source: string, catalogs: Catalogs): Parsed<Journey> {
  const read = readSource(source, catalogs)
  if (!read.ok) return read
  const { front, texts, body } = read.value
  const chapters: Chapter[] = []
  for (const block of body) {
    const chapter = chapters.at(-1)
    if (block.kind === 'heading') chapters.push({ id: block.data.id, title: block.text, steps: [] })
    else if (block.kind === 'tag' && block.name === 'step' && chapter) {
      const fields = fieldsFrom(block)
      chapter.steps.push(fields.ok ? stepOf(fields.value) : fields)
    } else return { ok: false, field: 'chapters', problem: 'A chapter is a heading and its steps' }
  }
  const readChapters = everyRead(
    chapters.map(({ id, title, steps }): Parsed<unknown> => {
      const each = everyRead(steps)
      return each.ok ? { ok: true, value: { id, title, steps: each.value } } : each
    }),
  )
  if (!readChapters.ok) return readChapters
  const id = typeof front.id === 'string' ? front.id : ''
  return parseJourney(id, { ...front, ...texts, chapters: readChapters.value })
}
