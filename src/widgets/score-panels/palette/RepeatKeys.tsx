import { MusicSign } from '@piano/ui/music'
import { MID_BARLINES } from '@piano/music'
import { useTranslation } from 'react-i18next'
import {
  BARLINE_CHOICES,
  commandFor,
  ENDING_CHOICES,
  JUMP_CHOICES,
  JUMP_PLACE_CHOICES,
  type BarMarkChoice,
  useScoreEditorContext,
  isJumpWords,
  JUMP_WORDS,
  useClefAt,
  midBarlineHere,
  midBarlineRefusal,
  useEditorState,
} from '@/features/edit-score'
import { EndingKey } from './EndingKey'
import { PassKeys } from './PassKeys'
import { CommandKey, KeyGroup, PaletteKey, TermKey } from './palette-keys'
import { ClefPicker } from './ClefPicker'
import { BarlinePicture } from './sign-pictures'

export function RepeatKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const mark = (choice: BarMarkChoice) => () => actions.dispatch({ type: 'barMarks', choice })
  const lineKey = (choice: (typeof BARLINE_CHOICES | typeof ENDING_CHOICES)[number]) => (
    <PaletteKey
      key={choice}
      span="wide"
      label={t(`barline.${choice}`)}
      command={commandFor({ type: 'barMarks', choice })}
      onClick={mark(choice)}
    >
      <span aria-hidden className="flex h-9 shrink-0 justify-center">
        <BarlinePicture choice={choice} />
      </span>
    </PaletteKey>
  )
  const jumpKey = (choice: (typeof JUMP_CHOICES | typeof JUMP_PLACE_CHOICES)[number]) =>
    isJumpWords(choice) ? (
      <TermKey
        key={choice}
        label={t(`barline.${choice}`)}
        term={JUMP_WORDS[choice]}
        meaning={t(`jumpMeaning.${choice}`)}
        onClick={mark(choice)}
      />
    ) : (
      <PaletteKey key={choice} label={t(`barline.${choice}`)} onClick={mark(choice)}>
        <span aria-hidden className="size-7">
          <MusicSign sign={choice} em={28} />
        </span>
      </PaletteKey>
    )
  return (
    <>
      <KeyGroup fold="repeats/barlines" title={t('palette.groups.barlines')}>
        {BARLINE_CHOICES.map(lineKey)}
      </KeyGroup>
      <MidBarlineKeys />
      <KeyGroup fold="repeats/endings" title={t('palette.groups.repeatEndings')}>
        {ENDING_CHOICES.map(lineKey)}
        <EndingKey />
        <PassKeys />
        <CommandKey command="score/unroll" />
      </KeyGroup>
      <KeyGroup fold="repeats/jumps" title={t('palette.groups.repeatJumps')}>
        {JUMP_CHOICES.map(jumpKey)}
      </KeyGroup>
      <KeyGroup fold="repeats/sections" title={t('palette.groups.repeatSections')}>
        {JUMP_PLACE_CHOICES.map(jumpKey)}
      </KeyGroup>
    </>
  )
}

function MidBarlineKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const here = useEditorState(midBarlineHere)
  const refused = useEditorState(midBarlineRefusal)
  return (
    <KeyGroup fold="repeats/mid-barlines" title={t('palette.groups.midBarlines')}>
      {MID_BARLINES.map((barline) => (
        <PaletteKey
          key={barline}
          span="wide"
          label={t('barline.inside', { line: t(`barline.${barline}`) })}
          pressed={here === barline}
          reason={refused && !here ? t(`reason.${refused}`) : undefined}
          onClick={() => actions.dispatch({ type: 'midBarline', barline })}
        >
          <span aria-hidden className="flex h-9 shrink-0 justify-center">
            <BarlinePicture choice={barline} />
          </span>
        </PaletteKey>
      ))}
    </KeyGroup>
  )
}

export function ClefKeys() {
  const at = useClefAt()
  return <ClefPicker staff={at.staff} bar={at.bar} to={at.to} current={at.current} />
}
