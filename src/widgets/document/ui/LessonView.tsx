import { Link } from '@tanstack/react-router'
import { ChevronRight, CornerLeftUp } from 'lucide-react'
import {
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import type { Lesson } from '@/entities/lesson'
import { localText, useLocale } from '@/shared/i18n'
import { questionAnswers } from '../model/lesson-question'
import { Glossed, glossedTexts } from './glossary-words-context'
import { LessonBlock, StyledBlock } from './LessonBlock'
import { SectionHeading, Takeaway } from './SectionParts'
import { QuestionBlock } from './QuestionBlock'
import { useReadingSection } from './use-reading-section'
import {
  ButtonLink,
  FloatingActions,
  FloatingBar,
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

const sectionId = (index: number) => `section-${index + 1}`

export interface UpLink {
  readonly link: ReactElement
  readonly label: string
  readonly title: string
}

function SectionLinks({
  lesson,
  reading,
  onGo,
}: {
  lesson: Lesson
  reading: string | null
  onGo?: () => void
}) {
  const locale = useLocale()
  return (
    <ol className="flex flex-col">
      {lesson.sections.map((section, s) => (
        <li key={section.heading.en}>
          <Link
            to="."
            hash={sectionId(s)}
            replace
            activeOptions={{ includeHash: true }}
            data-reading={reading === sectionId(s) || undefined}
            onClick={onGo}
            className="flex min-h-11 items-center gap-2.5 rounded-thumb px-2 text-subhead transition-colors hover:bg-muted data-reading:bg-muted data-reading:font-semibold"
          >
            <span
              aria-hidden
              className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-muted text-footnote font-bold tabular-nums in-data-reading:bg-card"
            >
              {s + 1}
            </span>
            {localText(section.heading, locale)}
          </Link>
        </li>
      ))}
    </ol>
  )
}

function UpRow({ up, onGo }: { up: UpLink; onGo: () => void }) {
  return (
    <ButtonLink
      variant="ghost"
      onClick={onGo}
      className="h-auto min-h-12 justify-start gap-3 rounded-control px-2 py-2 text-left whitespace-normal"
      render={up.link}
    >
      <CornerLeftUp aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      <span className="flex min-w-0 flex-col">
        <span className="text-xs font-medium text-muted-foreground">{up.label}</span>
        <span className="font-semibold text-pretty">{up.title}</span>
      </span>
    </ButtonLink>
  )
}

export interface Onward {
  readonly link: ReactElement
  readonly label: string
  readonly onGo: () => void
}

function LessonBar({
  lesson,
  at,
  up,
  onward,
}: {
  lesson: Lesson
  at: number
  up: UpLink
  onward: Onward
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  const of = lesson.sections.length
  const name = lesson.sections[at] ? localText(lesson.sections[at].heading, locale) : ''
  return (
    <FloatingBar label={t('lessonBar')} className="lg:max-w-130">
      <Sheet at={{ side: 'top', width: 'w-130' }} open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              title={t('contents')}
              className="h-12.5 min-w-0 flex-1 flex-col items-start gap-0 px-3 leading-tight"
            />
          }
        >
          <span className="text-footnote font-normal text-muted-foreground">
            {t('sectionOf', { at: at + 1, of })}
          </span>
          <span className="max-w-full truncate text-subhead font-bold">{name}</span>
        </SheetTrigger>
        <SheetContent title={t('contents')} footer={<UpRow up={up} onGo={() => setOpen(false)} />}>
          <nav aria-label={t('contents')}>
            <SectionLinks lesson={lesson} reading={sectionId(at)} onGo={() => setOpen(false)} />
          </nav>
        </SheetContent>
      </Sheet>
      <ButtonLink
        size="lg"
        className="shrink-0 gap-1 ps-5 pe-4"
        render={onward.link}
        onClick={onward.onGo}
      >
        {onward.label}
        <ChevronRight aria-hidden className="size-5" />
      </ButtonLink>
    </FloatingBar>
  )
}

const sectionAnswered = (lesson: Lesson, section: number, done: ReadonlySet<string>): boolean =>
  (lesson.sections[section]?.blocks ?? []).every(
    (block, b) => block.kind !== 'question' || done.has(`${section}.${b}`),
  )

export function LessonSections({
  lesson,
  listening,
  onDone,
}: {
  lesson: Lesson
  listening: number
  onDone?: (question: string) => void
}) {
  const answers = useMemo(() => questionAnswers(lesson), [lesson])
  return (
    <>
      {lesson.sections.map((section, s) => (
        <section
          key={section.heading.en}
          id={sectionId(s)}
          className="flex flex-col gap-3 text-lg/[1.55] *:[p]:max-w-[65ch] *:[p]:text-pretty"
        >
          <SectionHeading text={section.heading} style={section.style} />
          {section.blocks.map((block, b) => {
            const id = `${s}.${b}`
            if (block.kind !== 'question') return <LessonBlock key={id} block={block} />
            const answer = answers.get(id)
            if (!answer) throw new RangeError(`A lesson's question at ${id} has no answer`)
            const asked = (
              <QuestionBlock
                key={id}
                ask={block.ask}
                said={block.answer}
                answer={answer}
                listening={s === listening}
                onDone={() => onDone?.(id)}
              />
            )
            return block.style ? (
              <StyledBlock key={id} style={block.style}>
                {asked}
              </StyledBlock>
            ) : (
              asked
            )
          })}
          {section.takeaway ? (
            <Takeaway text={section.takeaway} style={section.takeawayStyle} />
          ) : null}
        </section>
      ))}
    </>
  )
}

export function LessonView({
  lesson,
  up,
  onward,
  onRead,
  head,
}: {
  lesson: Lesson
  head?: ReactNode
  up: UpLink
  onward: Onward
  onRead?: (section: number) => void
}) {
  const scrolled = useReadingSection(lesson.sections.map((_, s) => sectionId(s)))
  const scrolledTo = lesson.sections.findIndex((_, s) => sectionId(s) === scrolled)
  const read = scrolledTo < 0 ? null : scrolledTo
  const at = read ?? 0
  const seen = useRef(new Set<number>())
  const done = useRef(new Set<string>())
  const heard = useEffectEvent((section: number) => {
    seen.current.add(section)
    if (sectionAnswered(lesson, section, done.current)) onRead?.(section)
  })
  useEffect(() => {
    if (read !== null) heard(read)
  }, [read])
  const answered = (question: string) => {
    done.current.add(question)
    const section = Number(question.split('.')[0])
    if (seen.current.has(section) && sectionAnswered(lesson, section, done.current))
      onRead?.(section)
  }
  const locale = useLocale()
  const glossed = useMemo(() => glossedTexts(lesson, locale), [lesson, locale])
  return (
    <Glossed value={glossed}>
      <div className="mx-auto flex w-full max-w-190 min-w-0 flex-col gap-8">
        {head}
        <LessonSections lesson={lesson} listening={at} onDone={answered} />
        <FloatingActions className="lg:hidden">
          <LessonBar lesson={lesson} at={at} up={up} onward={onward} />
        </FloatingActions>
        <div className="pointer-events-none fixed inset-x-0 bottom-docked z-40 mb-8 hidden justify-center pr-floating pl-sidebar group-data-[sidebar=collapsed]/main:pl-sidebar-collapsed group-data-[sidebar=focus]/main:pl-focus lg:flex print:hidden">
          <div className="pointer-events-auto flex w-130">
            <LessonBar lesson={lesson} at={at} up={up} onward={onward} />
          </div>
        </div>
      </div>
    </Glossed>
  )
}
