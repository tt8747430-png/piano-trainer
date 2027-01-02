import * as v from 'valibot'
import { list } from '@/shared/lib/schema'
import {
  STYLE_NAME_MAX,
  TEXT_ALIGNS,
  TEXT_FONTS,
  TEXT_SIZINGS,
  type CharacterStyle,
  type ParagraphStyle,
  type TextStyles,
} from '@piano/music/notation'

const styleId = (kind: 'paragraph' | 'character') =>
  v.pipe(v.string(), v.regex(new RegExp(`^${kind}\\.[a-z0-9][a-z0-9.-]{0,47}$`)))

const characterFields = {
  name: v.optional(v.pipe(v.string(), v.minLength(1), v.maxLength(STYLE_NAME_MAX))),
  font: v.optional(v.picklist(TEXT_FONTS)),
  size: v.optional(v.pipe(v.number(), v.minValue(4), v.maxValue(96))),
  bold: v.optional(v.boolean()),
  italic: v.optional(v.boolean()),
  underline: v.optional(v.boolean()),
  strikethrough: v.optional(v.boolean()),
}

const paragraphStyle: v.GenericSchema<unknown, ParagraphStyle> = v.strictObject({
  id: styleId('paragraph'),
  parent: v.optional(styleId('paragraph')),
  ...characterFields,
  sizing: v.optional(v.picklist(TEXT_SIZINGS)),
  align: v.optional(v.picklist(TEXT_ALIGNS)),
  border: v.optional(v.boolean()),
})

const characterStyle: v.GenericSchema<unknown, CharacterStyle> = v.strictObject({
  id: styleId('character'),
  ...characterFields,
})

export const textStylesSchema: v.GenericSchema<unknown, TextStyles> = v.strictObject({
  paragraph: v.optional(list(paragraphStyle)),
  character: v.optional(list(characterStyle)),
})
