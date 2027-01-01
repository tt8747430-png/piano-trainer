import { useTranslation } from 'react-i18next'
import { useServices } from '@/shared/lib/services'
import { useShortcuts } from '@piano/ui/lib'
import { say } from '@piano/ui'

export const ALL_NOTES_OFF_KEYS = { code: 'KeyO', shift: true, alt: true } as const

export function useAllNotesOff(stop: () => void): () => void {
  const { t } = useTranslation('player')
  const { audio } = useServices()
  const run = () => {
    stop()
    audio.stop()
    audio.letGo()
    say(t('playerBar.notesOff'))
  }
  useShortcuts(t('shortcuts.group'), [
    { label: t('playerBar.notesOff'), combo: ALL_NOTES_OFF_KEYS, run },
  ])
  return run
}
