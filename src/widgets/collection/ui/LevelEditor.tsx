import { ItemPicture } from '@piano/ui/music'
import { openingOf } from '@/features/edit-score'
import { Link, useNavigate } from '@tanstack/react-router'
import { Plus, KeyboardMusic, Trash2 } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  lessonById,
  lessonIds,
  type Chapter,
  type Journey,
  type JourneyStep,
} from '@/entities/lesson'
import { PublishDraftButton, useAddLesson, useJourneyDraft } from '@/features/edit-score'
import { useFixedT, localText } from '@/shared/i18n'
import { useLocale, type Locale } from '@piano/ui/lib'
import { slug } from '@/shared/lib'
import {
  Button,
  Row,
  ActionMenu,
  say,
  sayUndo,
  AddItemDialog,
  ReorderableList,
  type RowOrder,
  Field,
  StatusMessage,
  ScaleIcon,
} from '@piano/ui'
import { rowKey, stepsByRow, withOrder } from '../model/journey-order'
import { LessonsFrame } from './LessonsFrame'
import { useStepTitle } from '@/entities/course'

function ChapterHead({
  chapter,
  at,
  count,
  locale,
  onRename,
  onRemove,
}: {
  chapter: Chapter
  at: number
  count: number
  locale: Locale
  onRename: (title: Chapter['title']) => void
  onRemove: () => void
}) {
  const { t } = useTranslation('learn')
  const shown = useLocale()
  const words = useFixedT(locale, 'learn')
  const name = localText(chapter.title, shown) || chapter.id
  const menu = t('edit.doc.chapterMenu', { title: name })
  return (
    <div className="flex items-center gap-3">
      <div className="flex min-w-0 flex-1 flex-col pt-2">
        <span className="text-sm font-medium text-muted-foreground">
          {t('edit.journey.chapterN', { n: at + 1 })}
        </span>
        <Field
          bare="heading"
          label={t('edit.journey.chapterName')}
          placeholder={words('edit.doc.chapterName')}
          lang={locale}
          value={chapter.title[locale]}
          onChange={(typed) => onRename({ ...chapter.title, [locale]: typed })}
        />
      </div>
      <ActionMenu
        tone="ghost"
        label={menu}
        actions={[
          {
            key: 'remove',
            label: t('edit.journey.removeChapter'),
            icon: Trash2,
            destructive: true,
            hidden: count === 1,
            onSelect: onRemove,
          },
        ]}
      />
    </div>
  )
}

function LevelDocument({
  initial,
  locale,
  onChange,
  onAddLesson,
}: {
  initial: Journey
  locale: Locale
  onChange: (journey: Journey) => void
  onAddLesson: (journey: Journey, chapterId: string, name: string) => Promise<boolean>
}) {
  const { t } = useTranslation(['learn', 'common'])
  const shown = useLocale()
  const stepTitle = useStepTitle()
  const words = useFixedT(locale, 'learn')
  const [journey, setJourney] = useState(initial)
  const latest = useRef(initial)
  const known = useRef(stepsByRow(initial))
  const change = (next: Journey) => {
    latest.current = next
    setJourney(next)
    onChange(next)
  }
  const chapters = (next: readonly Chapter[]) => change({ ...journey, chapters: next })
  const reorder = (order: RowOrder) => {
    known.current = new Map([...known.current, ...stepsByRow(journey)])
    change(withOrder(journey, order, known.current))
  }
  const rowOf = (chapter: Chapter, step: JourneyStep) => {
    const key = rowKey(chapter, step)
    if (step.kind !== 'lesson')
      return {
        key,
        title: stepTitle(step).primary,
        detail: t('edit.journey.check'),
        lead: (
          <ItemPicture
            picture={{
              kind: 'icon',
              icon: step.kind === 'chords' ? KeyboardMusic : ScaleIcon,
              paint: 'lilac',
            }}
            size="small"
          />
        ),
      }
    const lesson = lessonById(step.lessonId)
    return {
      key,
      title: lesson ? localText(lesson.title, locale) : step.lessonId,
      detail: lesson ? undefined : t('edit.order.unpublished'),
      link: <Link to="/lessons/$lessonId/edit" params={{ lessonId: step.lessonId }} />,
    }
  }
  const removeChapter = (chapter: Chapter, name: string) => {
    const at = journey.chapters.indexOf(chapter)
    chapters(journey.chapters.filter((each) => each !== chapter))
    sayUndo(t('common:removed', { title: name }), () => {
      const now = latest.current
      change({ ...now, chapters: now.chapters.toSpliced(at, 0, chapter) })
    })
  }
  return (
    <LessonsFrame
      about={
        <>
          <Field
            bare="title"
            label={t('edit.kinds.title')}
            placeholder={words('edit.doc.journeyTitle')}
            lang={locale}
            value={journey.title[locale]}
            onChange={(typed) =>
              change({ ...journey, title: { ...journey.title, [locale]: typed } })
            }
          />
          <Field
            bare="text"
            label={t('edit.journey.goal')}
            placeholder={words('edit.doc.journeyGoal')}
            lang={locale}
            value={journey.goal[locale]}
            onChange={(typed) => change({ ...journey, goal: { ...journey.goal, [locale]: typed } })}
          />
        </>
      }
    >
      <ReorderableList
        groups={journey.chapters.map((chapter, c) => {
          const name = localText(chapter.title, shown) || chapter.id
          return {
            key: chapter.id,
            region: name,
            label: t('edit.journey.steps', { title: name }),
            empty: t('edit.journey.noSteps'),
            head: (
              <ChapterHead
                chapter={chapter}
                at={c}
                count={journey.chapters.length}
                locale={locale}
                onRename={(title) =>
                  chapters(
                    journey.chapters.map((each) => (each === chapter ? { ...each, title } : each)),
                  )
                }
                onRemove={() => removeChapter(chapter, name)}
              />
            ),
            rows: chapter.steps.map((step) => rowOf(chapter, step)),
            foot: (
              <AddItemDialog
                button={<Row tone="link" icon={Plus} title={t('edit.order.addLesson')} />}
                title={t('edit.order.newLesson')}
                createLabel={t('edit.order.create')}
                save={async (lesson) =>
                  (await onAddLesson(journey, chapter.id, lesson))
                    ? null
                    : t('edit.order.addFailed')
                }
              />
            ),
          }
        })}
        onChange={reorder}
      />
      <div className="mt-6 flex">
        <AddItemDialog
          button={
            <Button tone="outline" icon={Plus}>
              {t('edit.order.addChapter')}
            </Button>
          }
          title={t('edit.order.newChapter')}
          createLabel={t('edit.order.create')}
          save={(name) => {
            const id = slug(
              name,
              journey.chapters.map((chapter) => chapter.id),
              'chapter',
            )
            const title = { en: '', ru: '', [locale]: name }
            chapters([...journey.chapters, { id, title, steps: [] }])
            say(t('edit.journey.chapterAdded', { title: name }))
            return null
          }}
        />
      </div>
    </LessonsFrame>
  )
}

export function LevelEditor({
  journey,
  bar,
}: {
  journey: Journey
  bar: (actions: ReactNode) => ReactNode
}) {
  const { t } = useTranslation(['learn', 'editor', 'common'])
  const locale = useLocale()
  const draft = useJourneyDraft(journey)
  const addLesson = useAddLesson()
  const navigate = useNavigate()
  const [written, setWritten] = useState<{ opened: number; journey: Journey } | null>(null)
  const { load } = draft
  const save = (next: Journey) => {
    setWritten({ opened: draft.opened, journey: next })
    draft.save(next)
  }
  const add = async (current: Journey, chapterId: string, name: string) => {
    const made = await addLesson(name, lessonIds())
    if (!made.ok) return false
    save({
      ...current,
      chapters: current.chapters.map((chapter) =>
        chapter.id === chapterId
          ? { ...chapter, steps: [...chapter.steps, { kind: 'lesson', lessonId: made.value }] }
          : chapter,
      ),
    })
    await draft.flush()
    await navigate({ to: '/lessons/$lessonId/edit', params: { lessonId: made.value } })
    return true
  }
  return (
    <>
      {bar(
        load.state === 'ready' ? (
          <PublishDraftButton
            draft={draft}
            unreadable={t('learn:edit.journey.unreadable')}
            onReset={draft.reopen}
          />
        ) : null,
      )}
      {load.state !== 'ready' ? (
        <StatusMessage kind={openingOf(load)} onRetry={draft.reopen} />
      ) : (
        <LevelDocument
          key={`${draft.opened}-${locale}`}
          locale={locale}
          initial={written?.opened === draft.opened ? written.journey : load.value}
          onChange={save}
          onAddLesson={add}
        />
      )}
    </>
  )
}
