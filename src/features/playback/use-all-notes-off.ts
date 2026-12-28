import { useTranslation } from 'react-i18next'
import type { PedalKind } from '@/shared/lib/schedule'
import { useServices } from '@/shared/lib/services'
import { useShortcuts } from '@piano/ui/lib'
import { say } from '@piano/ui'

const PEDALS: readonly PedalKind[] = ['sustain', 'soft', 'sostenuto']

export const ALL_NOTES_OFF_KEYS = { code: 'KeyO', shift: true, alt: true } as const

export function useAllNotesOff(stop: () => void): () => void {
  const { t } = useTranslation('player')
  const { audio } = useServices()
  const run = () => {
    stop()
    audio.stop()
    for (const key of audio.live()) audio.release(key)
    const down = audio.pedals()
    for (const pedal of PEDALS) if (down[pedal]) audio.pedal(pedal, false)
    say(t('playerBar.notesOff'))
  }
  useShortcuts(t('shortcuts.group'), [
    { label: t('playerBar.notesOff'), combo: ALL_NOTES_OFF_KEYS, run },
  ])
  return run
}
