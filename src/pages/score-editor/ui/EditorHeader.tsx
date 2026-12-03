import { Play, Redo2, Square, Undo2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { modifierCaps, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { Button } from '@/shared/ui/primitives/button'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

/** A lesson's example's bar lead (its canvas): Close, the one way out, a glass circle over the music. */
export function EditorLead() {
  const { t } = useTranslation('common')
  const { actions } = useScoreEditorContext()
  return (
    <Button
      variant="bar"
      size="icon"
      aria-label={t('close')}
      title={t('close')}
      onClick={actions.close}
    >
      <X aria-hidden />
    </Button>
  )
}

/**
 * A lesson's example's bar end: on a laptop Undo and Redo, waiting for Stop while a take records
 * (a phone has them in the acts row under its bar), then Play from here, the screen's one honey
 * control, Stop while it sounds.
 */
export function EditorActions({ phone = false }: { phone?: boolean }) {
  const { t } = useTranslation('editor')
  const { actions, meta, takes } = useScoreEditorContext()
  const canUndo = useEditorState((state) => state.past.length > 0)
  const canRedo = useEditorState((state) => state.future.length > 0)
  const recording = takes.stage !== 'idle'
  // Each tooltip names its key too (Flat's; the owner: "Shortcuts in every tooltip").
  const mac = useShortcutsPlatform()
  const { mod, shift } = modifierCaps(mac)
  const join = (...caps: string[]) => caps.join(mac ? '' : '+')
  const play = meta.playing ? t('stop') : t('playFromHere')
  return (
    <div className="flex items-center gap-2">
      {phone ? null : (
        // Undo and redo in one glass pill, floating over the music as the editor board draws them.
        <div className="flex items-center rounded-pill glass">
          <Button
            variant="tool"
            size="icon"
            aria-label={t('undo')}
            title={`${t('undo')} (${join(mod, 'Z')})`}
            disabled={!canUndo || recording}
            onClick={() => actions.dispatch({ type: 'undo' })}
          >
            <Undo2 aria-hidden />
          </Button>
          <Button
            variant="tool"
            size="icon"
            aria-label={t('redo')}
            title={`${t('redo')} (${join(shift, mod, 'Z')})`}
            disabled={!canRedo || recording}
            onClick={() => actions.dispatch({ type: 'redo' })}
          >
            <Redo2 aria-hidden />
          </Button>
        </div>
      )}
      <Button
        size="icon"
        aria-label={play}
        title={`${play} (${t('shortcuts.space')})`}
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
