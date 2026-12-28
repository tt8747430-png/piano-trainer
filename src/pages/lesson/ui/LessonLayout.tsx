import { Settings } from 'lucide-react'
import { useLocale, unbroken } from '@piano/ui/lib'
import { Link, type LinkProps } from '@tanstack/react-router'
import { type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Lesson } from '@/entities/lesson'
import type { StepId } from '@/entities/step'
import { selectIsLearned, useProgress, useProgressStoreApi } from '@/entities/progress'
import { markLearned, unmarkLearned, recordSectionRead } from '@/features/progress'
import { localText } from '@/shared/i18n'
import { useSettingsWindow, type SettingsWindowState } from '@/shared/lib'
import { sayUndo, ScreenHeader, type EditAction, Button } from '@piano/ui'
import { LessonView, type UpLink } from '@/widgets/document'

interface WayLink {
  readonly link: ReactElement
  readonly label: string
  readonly title?: string
  readonly ahead?: boolean
}

export interface LessonTrack {
  readonly up: UpLink
  readonly next: WayLink
}

export function LessonLayout({
  lesson,
  step,
  place,
  back,
  track,
  edit,
  settings,
  after = [],
}: {
  lesson: Lesson
  step: StepId
  place: ReactNode
  after?: readonly {
    readonly title: string
    readonly n?: number | undefined
    readonly link: LinkProps
  }[]
  back: ReactNode
  track: LessonTrack
  edit?: EditAction | undefined
  settings: (shown: SettingsWindowState) => ReactNode
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const settingsWindow = useSettingsWindow()
  const progress = useProgressStoreApi()
  const learned = useProgress(selectIsLearned(step))
  const summary = unbroken(localText(lesson.summary, locale))
  const title = localText(lesson.title, locale)
  const goOn = () => {
    if (learned) return
    markLearned(progress, step, new Date())
    sayUndo(t('lessonLearned', { title }), () => unmarkLearned(progress, step))
  }
  return (
    <div className="flex w-full flex-col gap-2 pb-36 lg:gap-6">
      <ScreenHeader
        title={title}
        back={back}
        settings={
          <Button
            icon={Settings}
            label={t('settings.open')}
            onClick={() => settingsWindow.onOpenChange(true)}
            aria-haspopup="dialog"
          />
        }
        edit={edit}
        titleStyle="on-page"
      />
      <LessonView
        key={lesson.id}
        lesson={lesson}
        up={track.up}
        onward={{
          link: track.next.link,
          label: track.next.label,
          ahead: track.next.ahead === true,
          onGo: goOn,
        }}
        onRead={(section) => recordSectionRead(progress, step, section)}
        head={
          <div className="flex flex-col gap-2">
            <nav
              aria-label={t('placeLabel')}
              className="text-sm/[normal] font-semibold text-muted-foreground print:hidden"
            >
              {place}
            </nav>
            <p
              aria-hidden
              className="text-3xl/[1.15] font-semibold tracking-title text-balance wrap-break-word hyphens-long-words large-text:text-[10.5vw]/[1.15] lg:text-[2.25rem]/[1.15]"
            >
              {unbroken(title)}
            </p>
            {summary ? (
              <p className="text-lg/normal text-pretty text-muted-foreground">{summary}</p>
            ) : null}
            {after.length > 0 ? (
              <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground print:hidden">
                <span>{t('afterLinks')}</span>
                {after.map(({ title, n, link }) => (
                  <Link
                    key={title}
                    {...link}
                    className="inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:underline"
                  >
                    {unbroken(n === undefined ? title : `${n} · ${title}`)}
                  </Link>
                ))}
              </p>
            ) : null}
          </div>
        }
      />
      {settings(settingsWindow)}
    </div>
  )
}

export function PlaceLink({ children, ...link }: LinkProps & { children: ReactNode }) {
  return (
    <Link
      {...link}
      className="relative rounded-control font-semibold text-inherit underline-offset-4 after:absolute after:-inset-x-2 after:-top-1.5 after:-bottom-5 hover:underline"
    >
      {children}
    </Link>
  )
}
