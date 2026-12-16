import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useReportError } from '@/shared/lib/error-reports'
import { useServices } from '@/shared/lib/services'
import { say, sayWhile } from '@/shared/ui'
import { exportAudio, type HeardMusic } from '../model/export-audio'

export function useAudioExport(): (music: HeardMusic) => (click?: boolean) => void {
  const { t } = useTranslation(['songs', 'common'])
  const { audio } = useServices()
  const report = useReportError()
  const making = useRef(false)
  return (music) =>
    function make(click = false) {
      if (making.current) return
      making.current = true
      sayWhile(t('songs:export.makingAudio'))
      void exportAudio(audio, music, click)
        .then((made) => {
          if (made.ok) return say(t('songs:export.saidAudio'))
          if (made.problem === 'failed') report(made.error, window.location.pathname)
          say(t('songs:export.audioFailed'), {
            label: t('common:errors.retry'),
            onClick: () => make(click),
          })
        })
        .finally(() => {
          making.current = false
        })
    }
}
