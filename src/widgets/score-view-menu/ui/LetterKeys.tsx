import { useTranslation } from 'react-i18next'
import {
  EDITOR_LETTERS,
  selectEditorLetters,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setEditorLetters } from '@/features/set-preference'
import { GroupSegmented } from '@/shared/ui'

export function LetterKeys() {
  const { t } = useTranslation('music')
  const store = useSettingsStoreApi()
  const letters = useSettings(selectEditorLetters)
  return (
    <GroupSegmented
      label={t('view.letters.label')}
      setting="editorLetters"
      value={letters}
      options={EDITOR_LETTERS.map((each) => ({ value: each, label: t(`view.letters.${each}`) }))}
      onChange={(next) => setEditorLetters(store, next)}
    />
  )
}
