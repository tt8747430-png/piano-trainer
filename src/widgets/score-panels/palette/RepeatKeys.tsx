import { MusicSign } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import {
  BARLINE_CHOICES,
  commandFor,
  JUMP_CHOICES,
  type BarMarkChoice,
  useScoreEditorContext,
  isJumpWords,
  JUMP_SIGNS,
  JUMP_WORDS,
  useClefAt,
} from '@/features/edit-score'
import { PassKeys } from './PassKeys'
import { CommandKey, KeyGrid, PaletteKey, Printed, TermKey } from './palette-keys'
import { ClefPicker } from './ClefPicker'
import { BarlinePicture } from './sign-pictures'

export function RepeatKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const mark = (choice: BarMarkChoice) => () => actions.dispatch({ type: 'barMarks', choice })
  const key = (choice: BarMarkChoice) =>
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
        {choice === 'coda' ? (
          <span aria-hidden className="size-7">
            <MusicSign sign="coda" />
          </span>
        ) : (
          <Printed text={JUMP_SIGNS.segno} music />
        )}
      </PaletteKey>
    )
  const words = JUMP_CHOICES.filter(isJumpWords)
  const signs = JUMP_CHOICES.filter((choice) => !isJumpWords(choice))
  return (
    <KeyGrid>
      {BARLINE_CHOICES.map((choice) => (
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
      ))}
      {signs.map(key)}
      {words.map(key)}
      <PassKeys />
      <CommandKey command="score/unroll" />
    </KeyGrid>
  )
}

export function ClefKeys() {
  const at = useClefAt()
  return <ClefPicker staff={at.staff} bar={at.bar} to={at.to} current={at.current} />
}
