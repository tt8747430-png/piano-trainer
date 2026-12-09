import { ChevronDown, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { passesLimited, playedOnPass, spellNotes } from '@/features/score-editor'
import { PLAY_PASSES, type PlayPass } from '@/shared/lib/music'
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
      </PopoverContent>
    </Popover>
  )
}
