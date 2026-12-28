import { useTranslation } from 'react-i18next'
import { selectKeyboard, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setKeyboard } from '../set-keyboard'
import { Row } from '@piano/ui'

export function TypingSwitch() {
  const { t } = useTranslation('common')
  const store = useSettingsStoreApi()
  const typing = useSettings((state) => selectKeyboard(state).typing)
  return (
    <Row
      as="switch"
      setting="keyboard.typing"
      title={t('keyboardSettings.typing')}
      note={t('keyboardSettings.typingNote')}
      checked={typing}
      onCheckedChange={(on) => setKeyboard(store, { typing: on })}
    />
  )
}
