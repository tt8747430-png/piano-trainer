import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { figureBook, type AccompanimentChoice, type PatternFit } from '@/entities/pattern'
import { type PracticeLibraryView } from '@/features/manage-items'
import { PATTERN_VIEW } from '../model/pattern-folds'
import type { FigureChange } from '../model/setup-params'
import { FigurePage } from './FigurePage'
import { PatternPage } from './PatternPage'
import { PlayerSettingsSheet } from './PlayerSettingsSheet'
import { SetupContext, type SetupPage } from './setup-context'
import { localText } from '@/shared/i18n'
import { elementIn, useLocale } from '@piano/ui/lib'
import { SETUP_PAGE_HOOK } from './dom-hooks'

export function AccompanimentSettings({
  figures,
  fit,
  onFigures,
  children,
}: {
  figures: AccompanimentChoice
  fit: PatternFit
  onFigures: (change: FigureChange) => void
  children?: ReactNode
}) {
  const { t } = useTranslation(['player', 'common'])
  const locale = useLocale()
  const [page, setPage] = useState<string>('main')
  const main = useRef<HTMLDivElement>(null)
  const [opened, setOpened] = useState<SetupPage | null>(null)
  useEffect(() => {
    if (page !== 'main' || opened === null) return
    elementIn(main.current, SETUP_PAGE_HOOK.is(opened), HTMLElement)?.focus()
  }, [page, opened])
  const openPage = (next: SetupPage) => {
    setOpened(next)
    setPage(next)
  }
  const toMain = () => setPage('main')
  const choose = (change: FigureChange) => {
    onFigures(change)
    toMain()
  }
  const [patternView, setPatternView] = useState<PracticeLibraryView>(PATTERN_VIEW)
  const onPatternView = (change: Partial<PracticeLibraryView>) =>
    setPatternView((now) => ({ ...now, ...change }))
  const inner =
    page === 'pattern'
      ? {
          title: t('pattern'),
          onBack: toMain,
          content: (
            <PatternPage
              value={figures.pattern}
              fit={fit}
              view={patternView}
              onView={onPatternView}
              onChoose={(pattern) => choose({ pattern })}
            />
          ),
        }
      : page === 'rh' || page === 'lh'
        ? {
            title: t(page),
            onBack: toMain,
            content: (
              <FigurePage
                hand={page}
                label={t(page)}
                sections={figureBook()[page].groups.map((group) => ({
                  label: localText(group.name, locale),
                  ids: group.figures,
                }))}
                figures={figureBook()[page]}
                value={figures[page]}
                fit={fit}
                onChoose={(figure) => choose({ [page]: figure })}
              />
            ),
          }
        : null
  return (
    <PlayerSettingsSheet
      page={page}
      onPage={(next) => {
        setPage(next)
        setOpened(null)
      }}
      inner={inner}
    >
      <SetupContext value={{ figures, fit, openPage, onFigures }}>
        <div ref={main} className="flex flex-col gap-6 empty:hidden">
          {children}
        </div>
      </SetupContext>
    </PlayerSettingsSheet>
  )
}
