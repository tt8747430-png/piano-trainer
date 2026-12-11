import { useTranslation } from 'react-i18next'
import { useMidiSummary, PianoSheet, useFoldKeys, type KeysScreen } from '@/features/playback'
import { RoundButton, KeysIcon } from '@/shared/ui'

export function PianoButton({ screen = 'reading' }: { screen?: KeysScreen }) {
  const { t } = useTranslation('player')
  const { folded, fold } = useFoldKeys(screen)
  const midi = useMidiSummary()
  return (
    <PianoSheet
      midi={midi}
      keys={!folded}
      onKeys={(shown) => fold(!shown)}
      trigger={<RoundButton label={t('pianoSheet.title')} icon={KeysIcon} aria-haspopup="dialog" />}
    />
  )
}
