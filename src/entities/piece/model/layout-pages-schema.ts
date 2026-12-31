import * as v from 'valibot'
import { list } from '@/shared/lib/schema'
import {
  BLANK_STAVES,
  BOX_MM,
  FRAME_ALIGNS,
  FRAME_TEXT_MOST,
  FRAME_KINDS,
  isTemplateId,
  PAGES_MOST,
  TEMPLATE_KINDS,
  TEMPLATE_NAME_MOST,
  type LayoutPages,
  type PageFrame,
  type PageTemplate,
} from '@piano/music/notation'

const templateId = v.pipe(v.string(), v.guard(isTemplateId))
const millimetres = v.optional(v.pipe(v.number(), v.minValue(BOX_MM.min), v.maxValue(BOX_MM.max)))

const frame: v.GenericSchema<unknown, PageFrame> = v.strictObject({
  id: templateId,
  kind: v.picklist(FRAME_KINDS),
  box: v.strictObject({
    left: millimetres,
    right: millimetres,
    top: millimetres,
    bottom: millimetres,
    width: millimetres,
    height: millimetres,
  }),
  text: v.optional(v.pipe(v.string(), v.maxLength(FRAME_TEXT_MOST))),
  style: v.optional(v.pipe(v.string(), v.regex(/^paragraph\.[a-z0-9][a-z0-9.-]{0,47}$/))),
  align: v.optional(v.picklist(FRAME_ALIGNS)),
  count: v.optional(
    v.pipe(v.number(), v.integer(), v.minValue(BLANK_STAVES.min), v.maxValue(BLANK_STAVES.max)),
  ),
  grand: v.optional(v.boolean()),
})

const template: v.GenericSchema<unknown, PageTemplate> = v.strictObject({
  id: templateId,
  kind: v.picklist(TEMPLATE_KINDS),
  name: v.optional(v.pipe(v.string(), v.minLength(1), v.maxLength(TEMPLATE_NAME_MOST))),
  frames: list(frame),
})

const pageNumber = v.pipe(
  v.string(),
  v.regex(/^[1-9]\d{0,2}$/),
  v.check((page) => Number(page) <= PAGES_MOST),
)

export const layoutPagesSchema: v.GenericSchema<unknown, LayoutPages> = v.strictObject({
  templates: v.optional(list(template)),
  overrides: v.optional(v.record(pageNumber, v.strictObject({ template: templateId }))),
})
