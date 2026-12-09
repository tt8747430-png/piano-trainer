import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { selectRoomLeft, useTakes } from '@/entities/take'
import { isMidiConnected, useMidiConnection } from '@/features/connect-midi'
import { say } from '@/shared/ui'
import { useScoreEditorContext } from './editor-context'

interface RecordTake {
  readonly connected: boolean
  readonly room: boolean
  readonly record: () => void
  readonly recall: () => void
}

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
  const recall = () => {
    if (!room) return say(t('recorder.full'))
    if (!connected) return say(t('recorder.needsMidi'))
    view.setMenu(false)
    takes.recall()
  }
  return { connected, room, record, recall }
}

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
