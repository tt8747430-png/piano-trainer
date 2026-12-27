import { Fragment } from 'react'
import { hasAbout, type About } from '@/entities/lesson'
import { cn } from '@piano/ui/lib'
import { LessonBlock } from './LessonBlock'
import { SectionHeading, Takeaway } from './SectionParts'

export function AboutView({
  about,
  label,
  className,
}: {
  about: About | undefined
  label: string
  className?: string
}) {
  if (!hasAbout(about)) return null
  return (
    <section
      aria-label={label}
      className={cn('flex max-w-prose flex-col gap-4 text-lg leading-relaxed', className)}
    >
      {about.map((section, s) => (
        <Fragment key={s}>
          {section.heading.en.trim() || section.heading.ru.trim() ? (
            <SectionHeading text={section.heading} style={section.style} />
          ) : null}
          {section.blocks.map((block, b) =>
            block.kind === 'question' ? null : <LessonBlock key={`${s}.${b}`} block={block} />,
          )}
          {section.takeaway ? (
            <Takeaway text={section.takeaway} style={section.takeawayStyle} />
          ) : null}
        </Fragment>
      ))}
    </section>
  )
}
