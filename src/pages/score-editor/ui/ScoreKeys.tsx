import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { BARLINE_CHOICES, JUMP_CHOICES, type BarMarkChoice } from '@/features/score-editor'
import {
  EXPRESSION_GROUP_IDS,
  EXPRESSION_GROUPS,
  EXPRESSION_TEXT,
  type ExpressionGroup,
} from '@/shared/lib/music'
import { KeysWait } from '@/shared/ui'
import { useScoreEditorContext } from '../model/editor-context'
import { isJumpWords, JUMP_SIGNS, JUMP_WORDS } from '../model/palette-categories'
import { isTool } from '../model/shortcuts'
import { useNotesChosen } from '../model/use-notes-chosen'
import { FieldKey } from './FieldKey'
import { CodaSign, FieldIcon } from './palette-icons'
import { TempoChangePopover } from './TempoPopover'
import { GroupName, KeyGrid, PaletteKey, Printed, SignTile, TermKey } from './palette-keys'
import { useClefAt } from '../model/use-clef-at'
import { ClefPicker } from './ClefPicker'
import { BarlinePicture } from './sign-pictures'

const TEXT_GROUPS = EXPRESSION_GROUP_IDS.filter((group) => group !== 'tempo')

export function ClefKeys() {
  const at = useClefAt()
  if (!at.staff) return null
  return <ClefPicker staff={at.staff} bar={at.bar} to={at.to} current={at.current} />
}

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
            <CodaSign />
          </span>
        ) : (
          <Printed text={JUMP_SIGNS.segno} music />
        )}
      </PaletteKey>
    )
  const words = JUMP_CHOICES.filter(isJumpWords)
  const signs = JUMP_CHOICES.filter((choice) => !isJumpWords(choice))
  return (
    <>
      <KeyGrid label={t('barlines')}>
        {BARLINE_CHOICES.map((choice) => (
          <SignTile
            key={choice}
            label={t(`barline.${choice}`)}
            tool={isTool(choice) ? choice : undefined}
            onClick={mark(choice)}
          >
            <BarlinePicture choice={choice} />
          </SignTile>
        ))}
      </KeyGrid>
      <GroupName name={t('jumps')} />
      <KeyGrid label={t('jumps')}>
        {signs.map(key)}
        {words.map(key)}
      </KeyGrid>
    </>
  )
}

function NumeralKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  return (
    <PaletteKey
      label={t('words.numeral')}
      tool="numeral"
      onClick={() => actions.dispatch({ type: 'numeral' })}
    >
      <span aria-hidden className="font-display text-lg font-semibold leading-none">
        IV<sup className="text-[0.6em]">6</sup>
      </span>
    </PaletteKey>
  )
}

function ExpressionKeys({ group }: { group: ExpressionGroup }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  return EXPRESSION_GROUPS[group].map((expression) => (
    <TermKey
      key={expression}
      label={t(`marks.${expression}`)}
      term={EXPRESSION_TEXT[expression]}
      meaning={t(`meaning.${expression}`)}
      onClick={() => actions.dispatch({ type: 'mark', mark: { kind: 'expression', expression } })}
    />
  ))
}

export function TempoKeys() {
  const { t } = useTranslation('editor')
  const chosen = useNotesChosen()
  return (
    <KeysWait value={chosen ? null : t('reason.chooseNote')}>
      <GroupName name={t('expressions.tempo')} />
      <KeyGrid label={t('expressions.tempo')}>
        <TempoChangePopover
          trigger={
            <PaletteKey label={t('tempo.change')}>
              <span aria-hidden className="size-7">
                <FieldIcon field="tempo" />
              </span>
            </PaletteKey>
          }
        />
        <ExpressionKeys group="tempo" />
      </KeyGrid>
    </KeysWait>
  )
}

export function TextKeys() {
  const { t } = useTranslation('editor')
  const chosen = useNotesChosen()
  return (
    <>
      <KeyGrid>
        <FieldKey field="lyrics" />
        <FieldKey field="chord" />
        <KeysWait value={chosen ? null : t('reason.chooseNote')}>
          <NumeralKey />
        </KeysWait>
        <FieldKey field="text" />
      </KeyGrid>
      <KeysWait value={chosen ? null : t('reason.chooseNote')}>
        {TEXT_GROUPS.map((group) => (
          <Fragment key={group}>
            <GroupName name={t(`expressions.${group}`)} />
            <KeyGrid label={t(`expressions.${group}`)}>
              <ExpressionKeys group={group} />
            </KeyGrid>
          </Fragment>
        ))}
      </KeysWait>
    </>
  )
}
