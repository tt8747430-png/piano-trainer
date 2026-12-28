import { Button, Slider } from '@piano/ui'
import { Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  chosenVelocity,
  passesLimited,
  playedOnPass,
  spellNotes,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { NOTE_VELOCITY, PLAY_PASSES, type PlayPass } from '@piano/music'
import { KeyGrid, PaletteKey, PopoverKey } from './palette-keys'

function PassKey({ pass }: { pass: PlayPass }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState((state) => spellNotes(state).length > 0)
  const plays = useEditorState(playedOnPass(pass))
  return (
    <PaletteKey
      label={t('playOnPass.pass', { pass })}
      reason={chosen ? undefined : t('reason.chooseNote')}
      pressed={plays}
      onClick={() => actions.dispatch({ type: 'pass', pass })}
    >
      <span aria-hidden className="text-base font-semibold tabular-nums">
        {pass}
      </span>
    </PaletteKey>
  )
}

const STAFF_VELOCITY = 64

function VelocityField() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState((state) => spellNotes(state).length > 0)
  const velocity = useEditorState(chosenVelocity)
  if (!chosen) return null
  return (
    <div className="flex flex-col gap-1 pt-3">
      <Slider
        layout="beside"
        label={t('velocity.label')}
        start={t('velocity.label')}
        end={velocity ?? t('velocity.usual')}
        min={NOTE_VELOCITY.min}
        max={NOTE_VELOCITY.max}
        value={velocity ?? STAFF_VELOCITY}
        onChange={(value) => actions.dispatch({ type: 'velocity', velocity: value, joins: true })}
      />
      {velocity === null ? null : (
        <Button
          tone="ghost"
          className="-ms-3 self-start"
          onClick={() => actions.dispatch({ type: 'velocity', velocity: null })}
        >
          {t('velocity.reset')}
        </Button>
      )}
    </div>
  )
}

export function PassKeys() {
  const { t } = useTranslation('editor')
  const limited = useEditorState(passesLimited)
  const label = t('playOnPass.label')
  return (
    <PopoverKey label={label} pressed={limited} span="wide" face={<Play className="size-5" />}>
      <KeyGrid label={label} fit>
        {PLAY_PASSES.map((pass) => (
          <PassKey key={pass} pass={pass} />
        ))}
      </KeyGrid>
      <VelocityField />
    </PopoverKey>
  )
}
