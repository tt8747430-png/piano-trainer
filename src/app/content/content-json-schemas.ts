import * as v from 'valibot'
import { toJsonSchema } from '@valibot/to-json-schema'
import { courseOrderSchema, courseRecordSchema } from '@/entities/course'
import { journeySchema, lessonSchema } from '@/entities/lesson'
import { madeSongSchema, pieceRecordSchema } from '@/entities/piece'
import { progressionSchema } from '@/entities/progression-library'
import type { ContentKind } from '@/shared/api/content'

const SCHEMAS: Readonly<Record<ContentKind, v.GenericSchema>> = {
  piece: v.union([pieceRecordSchema, madeSongSchema]),
  lesson: lessonSchema,
  course: courseRecordSchema,
  journey: journeySchema,
  catalog: courseOrderSchema,
  progression: progressionSchema,
}

export const contentJsonSchemas = () =>
  Object.entries(SCHEMAS).map(([kind, schema]) => ({
    kind,
    schema: toJsonSchema(schema, { errorMode: 'ignore' }),
  }))
