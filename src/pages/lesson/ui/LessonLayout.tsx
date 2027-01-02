import { Settings } from 'lucide-react'
import { useLocale, unbroken, SLOT_HOOK } from '@piano/ui/lib'
import { Link, type LinkProps } from '@tanstack/react-router'
import { useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Lesson } from '@/entities/lesson'
import type { StepId } from '@/entities/step'
import {
  selectIsLearned,
  selectIsReadThrough,
  selectSectionsRead,
  useProgress,
  useProgressStoreApi,
} from '@/entities/progress'
import { markLearned, unmarkLearned, recordSectionRead } from '@/features/progress'
import { localText } from '@/shared/i18n'
import { useSettingsWindow, type SettingsWindowState } from '@/shared/lib'
import { sayUndo, ScreenHeader, Button } from '@piano/ui'
import { LessonView, type UpLink } from '@/widgets/document'

interface WayLink {
  readonly link: ReactElement
  readonly label: string
  readonly ahead?: boolean
}

export interface LessonTrack {
  readonly up: UpLink
  readonly next: WayLink
}

function useFreshStarts(sectionsRead: number): number {
  const [before, setBefore] = useState(sectionsRead)
  const [starts, setStarts] = useState(0)
  if (before !== sectionsRead) {
    setBefore(sectionsRead)
    if (sectionsRead === 0) setStarts(starts + 1)
  }
  return starts
}

export function LessonLayout({
  lesson,
  step,
  place,
  track,
  onEdit,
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
  track: LessonTrack
  onEdit: (() => void) | undefined
  settings: (shown: SettingsWindowState) => ReactNode
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const settingsWindow = useSettingsWindow()
  const progress = useProgressStoreApi()
  const learned = useProgress(selectIsLearned(step))
  const readThrough = useProgress(selectIsReadThrough(step, lesson.sections.length))
  const sectionsRead = useProgress(selectSectionsRead(step))
  const freshStarts = useFreshStarts(sectionsRead.length)
  const summary = unbroken(localText(lesson.summary, locale))
  const title = localText(lesson.title, locale)
  const goOn = () => {
    if (learned || !readThrough) return
    markLearned(progress, step, new Date())
    sayUndo(t('lessonLearned', { title }), () => unmarkLearned(progress, step))
  }
  return (
    <div className="flex w-full flex-col gap-2 pb-36 print:pb-0 lg:gap-6">
      <ScreenHeader
        title={title}
        back
        settings={
          <Button
            icon={Settings}
            label={t('settings.open')}
            onClick={() => settingsWindow.onOpenChange(true)}
            aria-haspopup="dialog"
          />
        }
        edit={onEdit && { editing: false, onEdit }}
        titleStyle="on-page"
      />
      <LessonView
        key={`${step} ${freshStarts}`}
        lesson={lesson}
        up={track.up}
        onward={{
          link: track.next.link,
          label: track.next.label,
          ahead: track.next.ahead === true,
          ready: learned || readThrough,
          onGo: goOn,
        }}
        sectionsRead={sectionsRead}
        onRead={(section) => recordSectionRead(progress, step, section)}
        head={
          <div className="flex flex-col gap-2">
            <nav
              aria-label={t('placeLabel')}
              className="text-sm/tight font-semibold text-muted-foreground print:hidden"
            >
              {place}
            </nav>
            <p {...SLOT_HOOK.on('printed-title')} aria-hidden className="subject-title">
              {unbroken(title)}
            </p>
            {summary ? (
              <p className="max-w-reading text-lg text-pretty text-muted-foreground">
                {unbroken(summary)}
              </p>
            ) : null}
            {after.length > 0 ? (
              <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground print:hidden">
                <span>{t('afterLinks')}</span>
                {after.map(({ title, n, link }) => (
                  <Button
                    key={title}
                    tone="link"
                    className="large-text:button-wraps"
                    render={<Link {...link} />}
                  >
                    {unbroken(n === undefined ? title : `${n} · ${title}`)}
                  </Button>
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
