import { MusicSign } from '@piano/ui/music'
import { MID_BARLINES } from '@piano/music'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import {
  BARLINE_CHOICES,
  commandFor,
  ENDING_CHOICES,
  JUMP_CHOICES,
  JUMP_PLACE_CHOICES,
  chosenBars,
  hasBarMark,
  useEditorActions,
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

const CHOICES = [...BARLINE_CHOICES, ...ENDING_CHOICES, ...JUMP_CHOICES, ...JUMP_PLACE_CHOICES]

export function RepeatKeys() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const placed = useEditorState(
    useShallow((state) =>
      CHOICES.filter((choice) => hasBarMark(state.draft, chosenBars(state), choice)),
    ),
  )
  const toggle = (choice: (typeof CHOICES)[number]) => ({
    label: t(`barline.${choice}`),
    pressed: placed.includes(choice),
    onClick: () => actions.dispatch({ type: 'barMarks', choice }),
  })
  const lineKey = (choice: (typeof BARLINE_CHOICES | typeof ENDING_CHOICES)[number]) => (
    <PaletteKey
      key={choice}
      span="wide"
      command={commandFor({ type: 'barMarks', choice })}
      {...toggle(choice)}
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
        term={JUMP_WORDS[choice]}
        meaning={t(`jumpMeaning.${choice}`)}
        {...toggle(choice)}
      />
    ) : (
      <PaletteKey key={choice} {...toggle(choice)}>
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
  const actions = useEditorActions()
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
