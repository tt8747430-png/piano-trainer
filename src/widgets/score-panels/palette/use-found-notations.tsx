import { useTranslation } from 'react-i18next'
import type { SearchedItem } from '@piano/ui'
import { useSettingsStoreApi } from '@/entities/settings'
import { NOTATION_CATEGORIES, useScoreEditorContext } from '@/features/edit-score'
import { setPaletteCategory } from '@/features/preferences'
import { CategorySign } from './CategorySign'

export function useFoundNotations(): readonly SearchedItem[] {
  const { t } = useTranslation('editor')
  const settings = useSettingsStoreApi()
  const { view } = useScoreEditorContext()
  return NOTATION_CATEGORIES.map((category) => ({
    id: `notations/${category}`,
    label: t(`palette.category.${category}`),
    detail: t('palette.notationsToolbox'),
    picture: (
      <span className="flex w-5 shrink-0 justify-center">
        <CategorySign category={category} className="shrink-0" />
      </span>
    ),
    run: () => {
      setPaletteCategory(settings, category)
      view.openNotations()
    },
  }))
}
