import { useTranslation } from 'react-i18next'
import { chosenBars, type ScoreEditorValue } from '@/features/edit-score'
import { useGraphicsExport } from '@/features/files'
import {
  barsOf,
  staffNamesOf,
  startsOnPickup,
  useBarRangeText,
  useStaffTitle,
  writeDraft,
  type LayoutRef,
} from '@/entities/piece'
import { useLocale } from '@piano/ui/lib'

export function useBarsPicture(
  store: ScoreEditorValue['store'],
  title: string,
  layout: LayoutRef,
): () => void {
  const { t } = useTranslation('songs')
  const locale = useLocale()
  const staffTitle = useStaffTitle()
  const rangeText = useBarRangeText()
  const graphicsOf = useGraphicsExport()
  return () => {
    const state = store.getState()
    const { draft } = state
    const bars = chosenBars(state)
    const range = rangeText(
      { first: bars.from, last: bars.to },
      startsOnPickup(draft),
      barsOf(draft).map(({ bar }) => bar),
    )
    void graphicsOf(
      writeDraft(draft),
      {
        title: t('export.files.bars', { title, bars: range }),
        staffNames: staffNamesOf(draft.staves, locale),
        staffTitle,
        credits: {},
      },
      'png',
      layout,
      bars,
    )()
  }
}
