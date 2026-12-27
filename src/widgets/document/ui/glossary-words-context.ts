import type { Locale, LocalText } from '@piano/ui/lib'
import { createContext } from 'react'
import {
  glossaryEntries,
  glossarySections,
  withGlossaryWords,
  type TextPart,
} from '@/entities/document'
import type { Lesson } from '@/entities/lesson'
import { localText } from '@/shared/i18n'
import { inlineParts } from '@/shared/lib/inline-markup'

export type GlossedTexts = ReadonlyMap<string, readonly (readonly TextPart[])[]>

export const Glossed = createContext<GlossedTexts>(new Map())

const textsOf = (lesson: Lesson): readonly LocalText[] =>
  lesson.sections.flatMap(({ blocks }) =>
    blocks.flatMap((block): readonly LocalText[] =>
      block.kind === 'text' || block.kind === 'note'
        ? [block.text]
        : block.kind === 'steps'
          ? block.steps
          : block.kind === 'bullets'
            ? block.bullets
            : block.kind === 'table'
              ? block.rows.flat()
              : [],
    ),
  )

export function glossedTexts(lesson: Lesson, locale: Locale): GlossedTexts {
  const entries = glossaryEntries(glossarySections(), locale)
  const told = new Set<string>()
  return new Map(
    textsOf(lesson).map((text) => {
      const words = localText(text, locale)
      return [
        words,
        inlineParts(words).map(({ text: part, href }) =>
          href === undefined ? withGlossaryWords(part, entries, locale, told) : [part],
        ),
      ]
    }),
  )
}
