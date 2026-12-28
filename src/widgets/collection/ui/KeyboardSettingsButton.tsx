import { useTranslation } from 'react-i18next'
import { useMidiSummary, PianoSheet, useFoldKeys, type KeysScreen } from '@/features/playback'
import { IconButton, KeysIcon } from '@piano/ui'

export function KeyboardSettingsButton({ screen = 'reading' }: { screen?: KeysScreen }) {
  const { t } = useTranslation('player')
  const { folded, fold } = useFoldKeys(screen)
  const midi = useMidiSummary()
  return (
    <PianoSheet
      midi={midi}
      keys={!folded}
      onKeys={(shown) => fold(!shown)}
      trigger={<IconButton label={t('pianoSheet.title')} icon={KeysIcon} aria-haspopup="dialog" />}
    />
  )
}
