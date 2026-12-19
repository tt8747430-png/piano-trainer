import { Play, Square, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui/primitives/button'
import { useScoreEditorContext } from '../model/editor-context'
import { ACTION_BUTTON, UndoKeys } from './EditActions'

export function CloseKey({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('common')
  return (
    <Button variant="bar" size="icon" aria-label={t('close')} title={t('close')} onClick={onClose}>
      <X aria-hidden />
    </Button>
  )
}

export function EditorLead() {
  const { actions } = useScoreEditorContext()
  return <CloseKey onClose={actions.close} />
}

export function EditorActions({ phone = false }: { phone?: boolean }) {
  const { t } = useTranslation('editor')
  const { actions, meta, takes } = useScoreEditorContext()
  const recording = takes.stage !== 'idle'
  const play = meta.playing ? t('stop') : t('playFromHere')
  return (
    <div className="flex items-center gap-2">
      {phone ? null : (
        <div className="flex items-center rounded-pill glass">
          <UndoKeys className={cn(ACTION_BUTTON, 'rounded-pill text-foreground')} />
        </div>
      )}
      <Button
        size="icon"
        aria-label={play}
        title={t('shortcuts.withSpace', { action: play })}
        disabled={recording}
        className="rounded-pill"
        onClick={actions.togglePlay}
      >
        {meta.playing ? (
          <Square aria-hidden className="fill-current" />
        ) : (
          <Play aria-hidden className="fill-current" />
        )}
      </Button>
    </div>
  )
}
