import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettingsStoreApi } from '@/entities/settings'
import { selectRoomLeft, useTakesStoreApi } from '@/entities/take'
import { useServices } from '@/shared/lib/services'
import { say } from '@piano/ui'
import { useLatestCallback } from '@piano/ui/lib'

interface RecordTake {
  readonly record: () => void
  readonly recall: () => void
}

export function useRecordTake({
  asked,
  onAnswered,
  onStart,
  record,
  recall,
}: RecordTake & {
  readonly asked: boolean
  readonly onAnswered: () => void
  readonly onStart: () => void
}): RecordTake {
  const { t } = useTranslation('editor')
  const { midi } = useServices()
  const takes = useTakesStoreApi()
  const settings = useSettingsStoreApi()
  const begin = (start: () => void) => {
    if (selectRoomLeft(takes.getState()) === 0) return say(t('recorder.full'))
    if (midi?.current()?.state !== 'connected') return say(t('recorder.needsMidi'))
    onStart()
    start()
  }
  const connected = useEffectEvent(async () => {
    if (midi?.current() === null && selectMidi(settings.getState()).input) await midi.reconnect()
  })
  const answer = useEffectEvent(() => {
    onAnswered()
    begin(record)
  })
  useEffect(() => {
    if (!asked) return
    let left = false
    void connected().then(() => {
      if (!left) answer()
    })
    return () => {
      left = true
    }
  }, [asked])
  return {
    record: useLatestCallback(() => begin(record)),
    recall: useLatestCallback(() => begin(recall)),
  }
}
