import { Button, Slider } from '@piano/ui'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { chosenVelocity, useEditorState, useEditorActions } from '@/features/edit-score'
import { NOTE_VELOCITY } from '@piano/music'
import { useNotesToSpell } from './use-notes-chosen'

const STAFF_VELOCITY = 64

export function VelocityField() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const chosen = useNotesToSpell()
  const dragging = useRef(false)
  const velocity = useEditorState(chosenVelocity)
  if (!chosen) return <p className="text-sm text-muted-foreground">{t('reason.chooseNote')}</p>
  return (
    <div className="flex flex-col gap-1">
      <Slider
        layout="beside"
        label={t('velocity.label')}
        end={velocity ?? t('velocity.usual')}
        min={NOTE_VELOCITY.min}
        max={NOTE_VELOCITY.max}
        value={velocity ?? STAFF_VELOCITY}
        onChange={(value) => {
          actions.dispatch({ type: 'velocity', velocity: value, joins: dragging.current })
          dragging.current = true
        }}
        onCommit={() => {
          dragging.current = false
        }}
      />
      {velocity === null ? null : (
        <Button
          tone="ghost"
          className="-ms-4 self-start"
          onClick={() => actions.dispatch({ type: 'velocity', velocity: null })}
        >
          {t('velocity.reset')}
        </Button>
      )}
    </div>
  )
}
