import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { figureBook, type AccompanimentChoice, type PatternFit } from '@/entities/pattern'
import { type PracticeLibraryView } from '@/features/manage-items'
import { PATTERN_VIEW } from '../model/pattern-folds'
import type { FigureChange } from '../model/setup-params'
import { FigurePage } from './FigurePage'
import { PatternFilterPage } from './PatternFilterPage'
import { PatternPage } from './PatternPage'
import { SettingsSheet } from './SettingsSheet'
import { SetupContext, type SetupPage } from './setup-context'
import type { SettingsRow } from './setup-extras'
import { localText, useLocale } from '@/shared/i18n'
import { elementIn } from '@/shared/lib'
import { SETUP_PAGE_HOOK } from './dom-hooks'

export interface MusicPage extends SettingsRow {
  readonly content: ReactNode
  readonly listed?: boolean
}

export function PlayerSetup({
  figures,
  fit,
  onFigures,
  pages = [],
  children,
}: {
  figures: AccompanimentChoice
  fit: PatternFit
  onFigures: (change: FigureChange) => void
  pages?: readonly MusicPage[]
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
  const [from, setFrom] = useState('main')
  const openPage = (next: SetupPage) => {
    setOpened(next)
    setFrom(page)
    setPage(next)
  }
  const choose = (change: FigureChange) => {
    onFigures(change)
    setPage(from)
  }
  const toMain = () => setPage(from)
  const [patternView, setPatternView] = useState<PracticeLibraryView>(PATTERN_VIEW)
  const onPatternView = (change: Partial<PracticeLibraryView>) =>
    setPatternView((now) => ({ ...now, ...change }))
  const own = pages.find((each) => each.id === page)
  const inner = own
    ? {
        title: own.label,
        onBack: () => setPage('main'),
        content: (
          <SetupContext value={{ figures, fit, openPage, onFigures }}>{own.content}</SetupContext>
        ),
      }
    : page === 'pattern'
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
              onFilter={() => setPage('patternFilter')}
            />
          ),
        }
      : page === 'patternFilter'
        ? {
            title: t('common:library.filters.sortTitle'),
            onBack: () => setPage('pattern'),
            content: (
              <PatternFilterPage
                view={patternView}
                chosen={figures.pattern}
                onView={onPatternView}
                onDone={() => setPage('pattern')}
              />
            ),
          }
        : page === 'rh'
          ? {
              title: t('rh'),
              onBack: toMain,
              content: (
                <FigurePage
                  hand="rh"
                  label={t('rh')}
                  ids={figureBook().rh.ids}
                  sections={figureBook().rh.groups.map((group) => ({
                    label: localText(group.name, locale),
                    ids: group.figures,
                  }))}
                  figures={figureBook().rh}
                  value={figures.rh}
                  fit={fit}
                  onChoose={(rh) => choose({ rh })}
                />
              ),
            }
          : page === 'lh'
            ? {
                title: t('lh'),
                onBack: toMain,
                content: (
                  <FigurePage
                    hand="lh"
                    label={t('lh')}
                    ids={figureBook().lh.ids}
                    sections={figureBook().lh.groups.map((group) => ({
                      label: localText(group.name, locale),
                      ids: group.figures,
                    }))}
                    figures={figureBook().lh}
                    value={figures.lh}
                    fit={fit}
                    onChoose={(lh) => choose({ lh })}
                  />
                ),
              }
            : null
  return (
    <SettingsSheet
      page={page}
      onPage={(next) => {
        setPage(next)
        setOpened(null)
        setFrom('main')
      }}
      inner={inner}
      music={pages.filter((each) => each.listed !== false)}
    >
      <SetupContext value={{ figures, fit, openPage, onFigures }}>
        <div ref={main} className="flex flex-col gap-5 empty:hidden">
          {children}
        </div>
      </SetupContext>
    </SettingsSheet>
  )
}
