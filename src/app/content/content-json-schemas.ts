import * as v from 'valibot'
import { toJsonSchema } from '@valibot/to-json-schema'
import { collectionSchema } from '@/entities/book'
import { documentSchema } from '@/entities/document'
import { courseOrderSchema, courseRecordSchema } from '@/entities/course'
import { exerciseSchema } from '@/entities/exercise'
import { groupSchema } from '@/entities/group'
import { journeySchema, lessonSchema } from '@/entities/lesson'
import { templateSchema } from '@/entities/course'
import { figureSchema, patternSchema, styleSchema } from '@/entities/pattern'
import { collectionSongSchema, pieceRecordSchema } from '@/entities/piece'
import { progressionSchema } from '@/entities/progression-library'
import type { ContentKind } from '@/shared/api/content'

const SCHEMAS: Readonly<Record<ContentKind, v.GenericSchema>> = {
  piece: v.union([pieceRecordSchema, collectionSongSchema]),
  lesson: lessonSchema,
  course: courseRecordSchema,
  journey: journeySchema,
  catalog: courseOrderSchema,
  progression: progressionSchema,
  pattern: patternSchema,
  exercise: exerciseSchema,
  collection: collectionSchema,
  template: templateSchema,
  style: styleSchema,
  figure: figureSchema,
  document: documentSchema,
  group: groupSchema,
}

export const contentJsonSchemas = () =>
  Object.entries(SCHEMAS).map(([kind, schema]) => ({
    kind,
    schema: toJsonSchema(schema, { errorMode: 'ignore' }),
  }))
