import { ChevronDown, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { chosenVelocity, passesLimited, playedOnPass, spellNotes } from '@/features/edit-score'
import { NOTE_VELOCITY, PLAY_PASSES, type PlayPass } from '@/shared/lib/music'
import { Button } from '@/shared/ui/primitives/button'
import { Slider, SliderLabel } from '@/shared/ui/primitives/slider'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/primitives/popover'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { PaletteFormContext } from './palette-form'
import { KeyGrid, PaletteKey } from './palette-keys'

function PassKey({ pass }: { pass: PlayPass }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState((state) => spellNotes(state).length > 0)
  const plays = useEditorState(playedOnPass(pass))
  return (
    <PaletteKey
      label={t('playOnPass.pass', { pass })}
      disabled={!chosen}
      reason={t('reason.chooseNote')}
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
        min={NOTE_VELOCITY.min}
        max={NOTE_VELOCITY.max}
        step={1}
        value={velocity ?? STAFF_VELOCITY}
        onValueChange={(value) =>
          actions.dispatch({ type: 'velocity', velocity: value, joins: true })
        }
        className="flex min-h-10 items-center gap-3"
      >
        <SliderLabel className="order-first shrink-0 text-sm">{t('velocity.label')}</SliderLabel>
        <span aria-hidden className="order-1 w-24 shrink-0 text-end text-sm tabular-nums">
          {velocity ?? t('velocity.usual')}
        </span>
      </Slider>
      {velocity === null ? null : (
        <Button
          variant="ghost"
          className="-ms-3 h-10 self-start px-3"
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
    <Popover>
      <PopoverTrigger
        render={
          <PaletteKey label={label} pressed={limited} span="wide">
            <span aria-hidden className="flex items-center gap-0.5">
              <Play className="size-5" />
              <ChevronDown className="size-3.5!" strokeWidth={2.5} />
            </span>
          </PaletteKey>
        }
      />
      <PopoverContent aria-label={label} side="top" className="w-72 max-w-[calc(100vw-2rem)] p-3">
        <PaletteFormContext value="grid">
          <KeyGrid label={label} fit>
            {PLAY_PASSES.map((pass) => (
              <PassKey key={pass} pass={pass} />
            ))}
          </KeyGrid>
        </PaletteFormContext>
        <VelocityField />
      </PopoverContent>
    </Popover>
  )
}
