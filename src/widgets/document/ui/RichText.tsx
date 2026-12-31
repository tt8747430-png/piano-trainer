import type { ReactNode } from 'react'
import type { Lesson } from '@/entities/lesson'
import { localText } from '@/shared/i18n'
import { useLocale } from '@piano/ui/lib'
import { questionId } from '../model/lesson-question'
import { sectionId } from '../model/section-id'
import { LessonBlock } from './LessonBlock'
import { SectionHeading, Takeaway } from './SectionParts'

type Section = Lesson['sections'][number]
type Block = Section['blocks'][number]
type Question = Extract<Block, { kind: 'question' }>

export function RichText({
  sections,
  question,
}: {
  sections: readonly Section[]
  question?: (block: Question, id: string, section: number) => ReactNode
}) {
  const locale = useLocale()
  return sections.map((section, s) => (
    <section
      key={sectionId(s)}
      id={question ? sectionId(s) : undefined}
      className="flex flex-col gap-3 text-lg/reading *:[p]:max-w-reading *:[p]:text-pretty"
    >
      {localText(section.heading, locale) ? (
        <SectionHeading text={section.heading} style={section.style} />
      ) : null}
      {section.blocks.map((block, b) => {
        const id = questionId(s, b)
        return block.kind === 'question' ? (
          question?.(block, id, s)
        ) : (
          <LessonBlock key={id} block={block} />
        )
      })}
      {section.takeaway ? <Takeaway text={section.takeaway} style={section.takeawayStyle} /> : null}
    </section>
  ))
}
