import { Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  passesLimited,
  playedOnPass,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { PLAY_PASSES, type PlayPass } from '@piano/music'
import { KeyGrid, PaletteKey, PopoverKey } from './palette-keys'
import { useNotesToSpell } from './use-notes-chosen'

function PassKey({ pass }: { pass: PlayPass }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useNotesToSpell()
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
    </PopoverKey>
  )
}
