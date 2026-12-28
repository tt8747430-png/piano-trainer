import { Button } from '@piano/ui'
import { LetterText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { selectPaletteNames, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setPaletteNames } from '@/features/preferences'

export function NamesKey() {
  const { t } = useTranslation('editor')
  const settings = useSettingsStoreApi()
  const names = useSettings(selectPaletteNames)
  return (
    <Button
      tone="ghost"
      label={t('palette.names')}
      title={t(names ? 'palette.hideNames' : 'palette.showNames')}
      icon={LetterText}
      pressed={names}
      onClick={() => setPaletteNames(settings, !names)}
    />
  )
}
