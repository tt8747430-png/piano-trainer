import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { selectRoomLeft, useTakes } from '@/entities/take'
import { isMidiConnected, useMidiConnection } from '@/features/connect-midi'
import { say } from '@/shared/ui'
import { useScoreEditorContext } from './editor-context'

/** What Record a take needs, and Record itself. */
interface RecordTake {
  /** Whether a MIDI keyboard is connected to record from. */
  readonly connected: boolean
  /** Whether the takes have room for another. */
  readonly room: boolean
  /** Records at once where it can (ADR 0114, Dorico's: no sheet first); else its toast says why. */
  readonly record: () => void
}

/**
 * Record a take (ADR 0114, 0096): with a MIDI keyboard connected and room in the takes, ☰ shuts and
 * the take counts in at once; else a toast says what it needs.
 */
export function useRecordTake(): RecordTake {
  const { t } = useTranslation('editor')
  const { takes, view } = useScoreEditorContext()
  const room = useTakes(selectRoomLeft) > 0
  const connected = isMidiConnected(useMidiConnection().connection)
  const record = () => {
    if (!room) return say(t('recorder.full'))
    if (!connected) return say(t('recorder.needsMidi'))
    view.setMenu(false)
    takes.record()
  }
  return { connected, room, record }
}

/** New song's Record (`takes.asked`, ADR 0096): pressed as the editor opens, once. */
export function useAnswerRecord(): void {
  const { takes } = useScoreEditorContext()
  const { record } = useRecordTake()
  const answer = useEffectEvent(() => {
    takes.answered()
    record()
  })
  useEffect(() => {
    if (takes.asked) answer()
  }, [takes.asked])
}
