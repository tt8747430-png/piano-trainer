import { PlayButton, Button } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { useScoreEditorContext, UndoKeys } from '@/features/edit-score'

export function EditorLead() {
  const { actions } = useScoreEditorContext()
  return <Button leaves="close" onClick={actions.close} />
}

export function EditorActions({ phone = false }: { phone?: boolean }) {
  const { t } = useTranslation('editor')
  const { actions, meta, takes } = useScoreEditorContext()
  const recording = takes.stage !== 'idle'
  return (
    <div className="flex items-center gap-2">
      {phone ? null : (
        <div className="flex items-center rounded-control docked">
          <UndoKeys />
        </div>
      )}
      <PlayButton
        label={t('playFromHere')}
        playing={meta.playing}
        title={t('shortcuts.withSpace', { action: t(meta.playing ? 'stop' : 'playFromHere') })}
        disabled={recording}
        onPlay={actions.togglePlay}
      />
    </div>
  )
}
