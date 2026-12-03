import { Eye, SlidersHorizontal } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
  type MusicView,
} from '@/entities/settings'
import { useFold } from '@/features/fold-section'
import { setScoreView } from '@/features/set-preference'
import { SHEET_VIEWS } from '@/shared/lib'
import { MenuSection, PanelField, PanelFold, Segmented } from '@/shared/ui'
import { useOwnLayout } from '../model/layout-context'
import { DiagramsFields } from './DiagramsFields'
import { GridFields } from './GridFields'
import { LyricsFields } from './LyricsFields'
import { SheetViewFields } from './SheetViewFields'
import { ViewCards } from './ViewCards'

/**
 * The sheet music's layout, saved for every score (or the screen's own, `OwnLayoutContext`): one
 * segment each, as the board's View panel.
 */
function LayoutField() {
  const { t } = useTranslation('music')
  const store = useSettingsStoreApi()
  const saved = useSettings((state) => selectScoreView(state).layout)
  const own = useOwnLayout()
  const layout = own?.layout ?? saved
  const label = t('sheet.layout.label')
  return (
    <PanelField label={label}>
      <Segmented
        label={label}
        value={layout}
        options={SHEET_VIEWS.map((each) => ({ value: each, label: t(`sheet.layout.${each}`) }))}
        onChange={(chosen) =>
          own ? own.onLayout(chosen) : setScoreView(store, { layout: chosen })
        }
      />
    </PanelField>
  )
}

/**
 * The view shown's own options (ADR 0108), nothing of another view's, as the board's View panel draws
 * them: the sheet music's Layout, then what it shows On the page (`SheetViewFields`); Diagrams' beat
 * strip and lyrics line; Chords over lyrics' text size, chord diagrams and beat strip; the Grid's bars
 * a row. Diagrams' lyrics line is greyed where the music has no words (`words`), saying why.
 */
export function ViewOptions({
  view,
  words,
}: {
  view: MusicView
  /** Whether the music has words, sung on some note. */
  words: boolean
}) {
  const { t } = useTranslation('player')
  const noWords = words ? undefined : t('views.noWords')
  switch (view) {
    case 'sheet':
      return (
        <>
          <LayoutField />
          <SheetViewFields />
        </>
      )
    case 'diagrams':
      return <DiagramsFields noWords={noWords} />
    case 'lyrics':
      return <LyricsFields />
    case 'grid':
      return <GridFields />
  }
}

/** The view shown's options under its name, a section of a phone's Display page. */
export function ViewSection({ view, words }: { view: MusicView; words: boolean }) {
  const { t } = useTranslation('player')
  return (
    <MenuSection title={t(`views.${view}`)} className="gap-3">
      <ViewOptions view={view} words={words} />
    </MenuSection>
  )
}

/**
 * The laptop's View panel, as the board's (`VIEWPANEL`): Views, the ways to read the music as picture
 * cards, then the view shown's options; each a fold of the panel, folded as the learner left it.
 */
export function ViewPanel({
  view,
  words,
  reasons,
  onPick,
}: {
  view: MusicView
  words: boolean
  /** The views the music cannot show, with what each needs. */
  reasons: Partial<Record<MusicView, string>>
  onPick: (view: MusicView) => void
}) {
  const { t } = useTranslation('player')
  const views = useFold('player.view.views')
  const options = useFold('player.view.options')
  return (
    <div className="flex flex-col">
      <PanelFold icon={Eye} title={t('views.title')} fold={views}>
        <ViewCards value={view} reasons={reasons} onChange={onPick} />
      </PanelFold>
      <PanelFold
        icon={SlidersHorizontal}
        title={t('views.options', { view: t(`views.short.${view}`) })}
        fold={options}
      >
        <ViewOptions view={view} words={words} />
      </PanelFold>
    </div>
  )
}
