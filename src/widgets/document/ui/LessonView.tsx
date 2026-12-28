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
import { localText } from '@/shared/i18n'
import { cn, useLocale, type Locale } from '@piano/ui/lib'
import { useReadingSection } from '@/shared/lib'
import { questionAnswers } from '../model/lesson-question'
import { Glossed, glossedTexts } from './glossary-words-context'
import { LessonBlock, StyledBlock } from './LessonBlock'
import { SectionHeading, Takeaway } from './SectionParts'
import { QuestionBlock } from './QuestionBlock'
import {
  ButtonLink,
  FloatingActions,
  FloatingBar,
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'

const sectionId = (index: number) => `section-${index + 1}`

const sectionName = (lesson: Lesson, at: number, locale: Locale): string =>
  localText(lesson.sections[at]?.heading ?? lesson.title, locale) || localText(lesson.title, locale)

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
      {lesson.sections.map((_, s) => (
        <li key={sectionId(s)}>
          <Link
            to="."
            hash={sectionId(s)}
            replace
            activeOptions={{ includeHash: true }}
            data-reading={reading === sectionId(s) || undefined}
            onClick={onGo}
            className="flex min-h-11 items-center gap-2.5 rounded-inner px-2 text-subhead transition-colors hover:bg-muted data-reading:bg-muted data-reading:font-semibold"
          >
            <span
              aria-hidden
              className="flex size-6 shrink-0 items-center justify-center rounded-control bg-muted text-footnote font-bold tabular-nums in-data-reading:bg-card"
            >
              {s + 1}
            </span>
            {sectionName(lesson, s, locale)}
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
  readonly ahead: boolean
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
  return (
    <FloatingBar
      label={t('lessonBar')}
      className="in-bar:w-auto in-bar:max-w-none in-bar:bg-transparent in-bar:p-0 in-bar:shadow-none in-bar:backdrop-filter-none"
    >
      <Sheet at={{ side: 'bottom', width: 'w-130' }} open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              title={t('contents')}
              className="h-12.5 min-w-0 flex-1 flex-col items-start gap-0 px-3 leading-tight small-phone:px-2 large-text:min-w-fit large-text:px-1.5 in-bar:h-11 in-bar:max-w-100"
            />
          }
        >
          <span className="text-footnote leading-none font-normal text-muted-foreground narrow-phone:sr-only in-bar:leading-tight">
            {t('sectionOf', { at: at + 1, of })}
          </span>
          <span className="hyphens-long-words line-clamp-2 max-w-full shrink-0 text-start text-subhead leading-[1.15] font-bold text-balance whitespace-normal narrow-phone:sr-only in-bar:line-clamp-1">
            {sectionName(lesson, at, locale)}
          </span>
          <span
            aria-hidden
            className="hidden text-subhead font-bold whitespace-nowrap tabular-nums narrow-phone:inline"
          >
            {at + 1}/{of}
          </span>
        </SheetTrigger>
        <SheetContent title={t('contents')} footer={<UpRow up={up} onGo={() => setOpen(false)} />}>
          <nav aria-label={t('contents')}>
            <SectionLinks lesson={lesson} reading={sectionId(at)} onGo={() => setOpen(false)} />
          </nav>
        </SheetContent>
      </Sheet>
      <ButtonLink
        size="lg"
        className={cn(
          'shrink-0 gap-1 large-text:shrink large-text:text-[5vw]/[1.2] large-text:whitespace-normal in-bar:h-11',
          onward.ahead
            ? 'ps-5 pe-4 small-phone:gap-0 small-phone:ps-4 small-phone:pe-2 large-text:ps-3 large-text:pe-1'
            : 'px-5 large-text:px-3',
        )}
        render={onward.link}
        onClick={onward.onGo}
      >
        {onward.label}
        {onward.ahead ? <ChevronRight aria-hidden className="size-5" /> : null}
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
  const locale = useLocale()
  const answers = useMemo(() => questionAnswers(lesson), [lesson])
  return (
    <>
      {lesson.sections.map((section, s) => (
        <section
          key={sectionId(s)}
          id={sectionId(s)}
          className="flex flex-col gap-3 text-lg/[1.55] *:[p]:max-w-[65ch] *:[p]:text-pretty"
        >
          {localText(section.heading, locale) ? (
            <SectionHeading text={section.heading} style={section.style} />
          ) : null}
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
        {lesson.sections.length > 0 ? (
          <FloatingActions>
            <LessonBar lesson={lesson} at={at} up={up} onward={onward} />
          </FloatingActions>
        ) : null}
      </div>
    </Glossed>
  )
}
