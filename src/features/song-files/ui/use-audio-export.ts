import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useServices } from '@/shared/lib/services'
import { say, sayWhile } from '@/shared/ui'
import { exportAudio, type HeardMusic } from '../model/export-audio'

export function useAudioExport(): (music: HeardMusic) => (click?: boolean) => void {
  const { t } = useTranslation(['songs', 'common'])
  const { audio } = useServices()
  const making = useRef(false)
  return (music) =>
    function make(click = false) {
      if (making.current) return
      making.current = true
      sayWhile(t('songs:export.makingAudio'))
      void exportAudio(audio, music, click)
        .then((made) =>
          made
            ? say(t('songs:export.saidAudio'))
            : say(t('songs:export.audioFailed'), {
                label: t('common:errors.retry'),
                onClick: () => make(click),
              }),
        )
        .finally(() => {
          making.current = false
        })
    }
}
