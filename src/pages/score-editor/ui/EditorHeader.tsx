import { PlayButton, Button, useWayBack } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { useEditorActions, useScoreEditorContext } from '@/features/edit-score'

export function EditorLead() {
  const actions = useEditorActions()
  return <Button {...useWayBack({ close: true, onClick: actions.close })} />
}

export function EditorPlay() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const { meta, takes } = useScoreEditorContext()
  const recording = takes.stage !== 'idle'
  return (
    <PlayButton
      label={t('playFromHere')}
      playing={meta.playing}
      title={t('shortcuts.withSpace', { action: t(meta.playing ? 'stop' : 'playFromHere') })}
      reason={recording ? t('reason.whileRecording') : undefined}
      onPlay={actions.togglePlay}
    />
  )
}
