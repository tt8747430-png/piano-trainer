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
import { useLocale, type Locale, unbroken } from '@piano/ui/lib'
import { useReadingSection } from '@/shared/lib'
import { sectionId } from '../model/section-id'
import { useQuestionTurn } from '../model/use-question-turn'
import { questionAnswers } from '../model/lesson-question'
import { Glossed, glossedTexts } from './glossary-words-context'
import { StyledBlock } from './LessonBlock'
import { RichText } from './RichText'
import { QuestionBlock } from './QuestionBlock'
import { Button, Row, Sheet, Toolbar } from '@piano/ui'

const sectionName = (lesson: Lesson, at: number, locale: Locale): string =>
  unbroken(
    localText(lesson.sections[at]?.heading ?? lesson.title, locale) ||
      localText(lesson.title, locale),
  )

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
            className="flex min-h-11 items-center gap-3 rounded-inner px-2 text-sm font-medium reacts data-reading:chosen-row"
          >
            <span
              aria-hidden
              className="flex size-6 shrink-0 items-center justify-center rounded-control bg-muted text-sm font-semibold tabular-nums in-data-reading:bg-card"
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
    <Row
      as="link"
      icon={CornerLeftUp}
      title={up.title}
      detail={up.label}
      opens={false}
      press={{ onClick: onGo }}
      render={up.link}
    />
  )
}

export interface Onward {
  readonly link: ReactElement
  readonly label: string
  readonly ahead: boolean
  readonly ready: boolean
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
    <Toolbar at="page" label={t('lessonBar')}>
      <Sheet
        laptop="popover"
        side="bottom"
        width="w-130"
        open={open}
        onOpenChange={setOpen}
        title={t('contents')}
        footer={<UpRow up={up} onGo={() => setOpen(false)} />}
        button={
          <Button
            label={`${t('sectionOf', { at: at + 1, of })}. ${sectionName(lesson, at, locale)}`}
            icon={<>{`${at + 1}/${of}`}</>}
            aria-haspopup="dialog"
            roomFor={lesson.sections.map((_, s) => sectionName(lesson, s, locale))}
          >
            {sectionName(lesson, at, locale)}
          </Button>
        }
      >
        <nav aria-label={t('contents')}>
          <SectionLinks lesson={lesson} reading={sectionId(at)} onGo={() => setOpen(false)} />
        </nav>
      </Sheet>
      <Button
        tone={onward.ready ? 'primary' : 'outline'}
        {...(onward.ahead ? { icon: ChevronRight } : {})}
        render={onward.link}
        onClick={onward.onGo}
      >
        {onward.label}
      </Button>
    </Toolbar>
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
  const askedAs = useQuestionTurn()
  return (
    <RichText
      sections={lesson.sections}
      question={(block, id, section) => {
        const answer = answers.get(id)
        if (!answer) throw new RangeError(`A lesson's question at ${id} has no answer`)
        const asked = (
          <QuestionBlock
            key={id}
            ref={section === listening ? askedAs(id) : undefined}
            ask={block.ask}
            said={block.answer}
            answer={answer}
            listening={section === listening}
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
      }}
    />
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
      <div className="mx-auto flex w-full min-w-0 flex-col gap-8 lg:max-w-190">
        {head}
        <LessonSections lesson={lesson} listening={at} onDone={answered} />
        {lesson.sections.length > 0 ? (
          <LessonBar lesson={lesson} at={at} up={up} onward={onward} />
        ) : null}
      </div>
    </Glossed>
  )
}
