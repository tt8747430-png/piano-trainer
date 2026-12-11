import { ArrowLeftRight, EyeOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  BARLINE_CHOICES,
  chordToLook,
  chordToRename,
  hasRepeats,
  JUMP_CHOICES,
  type BarMarkChoice,
  type TextStyle,
} from '@/features/score-editor'
import {
  EXPRESSION_GROUP_IDS,
  EXPRESSION_GROUPS,
  isUprightExpression,
  expressionGlyph,
  EXPRESSION_TEXT,
  type ExpressionGroup,
  TEMPO_TERMS,
  type ChordLook,
  type TempoTerm,
} from '@/shared/lib/music'
import { cn } from '@/shared/lib'
import { KeysWait } from '@/shared/ui'
import { SMUFL, SmuflGlyph, type SmuflName } from '@/shared/ui/smufl'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { isJumpWords, JUMP_SIGNS, JUMP_WORDS } from '../model/palette-categories'
import { isTool } from '../model/shortcuts'
import { useNotesChosen } from '../model/use-notes-chosen'
import { FieldKey } from './FieldKey'
import { CodaSign } from './palette-icons'
import { PassKeys } from './PassKeys'
import { TempoChangePopover } from './TempoPopover'
import { tempoAtCaret } from '../model/caret-marks'
import {
  KeyGrid,
  PaletteKey,
  PanelGroup,
  Printed,
  SERIF_SIGN,
  SignTile,
  TermKey,
} from './palette-keys'
import { useClefAt } from '../model/use-clef-at'
import { ClefPicker } from './ClefPicker'
import { BarlinePicture } from './sign-pictures'
import { caretMarks } from '../model/caret-marks'

const TEXT_GROUPS = EXPRESSION_GROUP_IDS.filter(
  (group) => group !== 'tempo' && group !== 'function' && group !== 'conductor',
)

export function ClefKeys() {
  const at = useClefAt()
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
    <KeyGrid>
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
      {signs.map(key)}
      {words.map(key)}
      <PassKeys />
      <UnrollKey />
    </KeyGrid>
  )
}

function UnrollKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const repeats = useEditorState((state) => hasRepeats(state.draft))
  return (
    <PaletteKey
      label={t('bars.unroll')}
      disabled={!repeats}
      reason={t('reason.noRepeats')}
      onClick={() => actions.dispatch({ type: 'bars', edit: 'unroll' })}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-6"
      >
        <path d="M3 6v12 M6 6v12 M8.5 10.5v.01 M8.5 13.5v.01 M12 12h9 M18 9l3 3-3 3" />
      </svg>
    </PaletteKey>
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
      <span aria-hidden className={SERIF_SIGN}>
        IV
      </span>
    </PaletteKey>
  )
}

function NashvilleKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  return (
    <PaletteKey
      label={t('words.nashville')}
      onClick={() => actions.dispatch({ type: 'nashville' })}
    >
      <span aria-hidden className={SERIF_SIGN}>
        4
      </span>
    </PaletteKey>
  )
}

function RenameChordKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const renamed = useEditorState((state) => chordToRename(state) !== undefined)
  return (
    <PaletteKey
      label={t('renameChord')}
      tool="renameChord"
      disabled={!renamed}
      reason={t('reason.noEquivalent')}
      onClick={() => actions.dispatch({ type: 'renameChord' })}
    >
      <span aria-hidden className="flex items-center gap-px">
        <span className={SERIF_SIGN}>C⁶</span>
        <ArrowLeftRight className="size-3!" strokeWidth={2.5} />
      </span>
    </PaletteKey>
  )
}

const CHORD_LOOK_KEYS: Readonly<
  Record<ChordLook, { readonly id: string; readonly label: 'chordBrackets' | 'hide' }>
> = {
  bracketed: { id: 'chordBrackets', label: 'chordBrackets' },
  hidden: { id: 'chordHide', label: 'hide' },
}

function ChordLookKey({ look }: { look: ChordLook }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState((state) => chordToLook(state))
  const { id, label } = CHORD_LOOK_KEYS[look]
  return (
    <PaletteKey
      recentName={id}
      label={t(label)}
      pressed={chosen?.look === look}
      disabled={chosen === undefined}
      reason={t('reason.noChordSymbol')}
      onClick={() => actions.dispatch({ type: 'chordLook', look })}
    >
      {look === 'hidden' ? (
        <EyeOff aria-hidden className="size-6" />
      ) : (
        <span aria-hidden className={SERIF_SIGN}>
          (C)
        </span>
      )}
    </PaletteKey>
  )
}

function RehearsalKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  return (
    <PaletteKey
      label={t('barline.rehearsalMark')}
      tool="rehearsalMark"
      onClick={() => actions.dispatch({ type: 'barMarks', choice: 'rehearsalMark' })}
    >
      <span
        aria-hidden
        className="grid size-6 place-items-center rounded-mark border-[1.5px] border-current font-sans text-[13px] font-bold"
      >
        A
      </span>
    </PaletteKey>
  )
}

const isSmuflName = (name: string): name is SmuflName => Object.hasOwn(SMUFL, name)

function ExpressionKeys({ group }: { group: ExpressionGroup }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  return EXPRESSION_GROUPS[group].map((expression) => {
    const glyph = expressionGlyph(expression)
    const add = () => actions.dispatch({ type: 'mark', mark: { kind: 'expression', expression } })
    return glyph && isSmuflName(glyph) ? (
      <PaletteKey
        key={expression}
        label={t(`marks.${expression}`)}
        description={t(`meaning.${expression}`)}
        onClick={add}
      >
        <SmuflGlyph names={[glyph]} em={16} />
      </PaletteKey>
    ) : (
      <TermKey
        key={expression}
        label={t(`marks.${expression}`)}
        term={EXPRESSION_TEXT[expression]}
        meaning={t(`meaning.${expression}`)}
        upright={isUprightExpression(expression)}
        onClick={add}
      />
    )
  })
}

export function BarFermataKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  return (
    <PaletteKey
      label={t('barline.barFermata')}
      onClick={() => actions.dispatch({ type: 'barMarks', choice: 'barFermata' })}
    >
      <span aria-hidden className="relative flex h-7 w-6 items-end justify-center">
        <span className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-current" />
        <Printed text="𝄐" music />
      </span>
    </PaletteKey>
  )
}

export function SymbolKeys() {
  const { t } = useTranslation('editor')
  const chosen = useNotesChosen()
  return (
    <KeysWait value={chosen ? null : t('reason.chooseNote')}>
      <PanelGroup fold="comments/conductor" title={t('palette.groups.conductor')}>
        <KeyGrid>
          <ExpressionKeys group="conductor" />
        </KeyGrid>
      </PanelGroup>
      <PanelGroup fold="comments/function" title={t('palette.groups.function')}>
        <KeyGrid>
          <ExpressionKeys group="function" />
        </KeyGrid>
      </PanelGroup>
    </KeysWait>
  )
}

export function TempoKeys() {
  const { t } = useTranslation('editor')
  const chosen = useNotesChosen()
  const tempo = useEditorState((state) => Math.round(tempoAtCaret(state)))
  return (
    <KeysWait value={chosen ? null : t('reason.chooseNote')}>
      <TempoChangePopover
        trigger={
          <PaletteKey label={t('tempo.change')} span="wide">
            <span aria-hidden className="text-sm font-semibold tabular-nums">
              {t('tempo.mark', { bpm: tempo })}
            </span>
          </PaletteKey>
        }
      />
      <ExpressionKeys group="tempo" />
    </KeysWait>
  )
}

const wordMark = (term: TempoTerm): number =>
  Math.round(term.to === undefined ? term.from + 8 : (term.from + term.to) / 2)

export function TempoWordKeys() {
  const { t } = useTranslation(['editor', 'music'])
  const { actions } = useScoreEditorContext()
  const chosen = useNotesChosen()
  return (
    <KeysWait value={chosen ? null : t('reason.chooseNote')}>
      {TEMPO_TERMS.map((term) => {
        const name = t(`music:tempoWord.${term.word}.name`)
        return (
          <TermKey
            key={term.word}
            label={name}
            term={name}
            meaning={`${t(`music:tempoWord.${term.word}.meaning`)} · ♩ = ${wordMark(term)}`}
            onClick={() =>
              actions.dispatch({ type: 'tempoChange', tempo: wordMark(term), word: term.word })
            }
          />
        )
      })}
    </KeysWait>
  )
}

const TEXT_STYLE_KEYS = {
  textBold: { label: 'words.bold', sign: 'B', face: 'font-bold' },
  textItalic: { label: 'words.italic', sign: 'I', face: 'italic' },
  textErase: { label: 'words.erase', sign: 'A', face: 'rounded-mark bg-muted px-1 italic' },
  textUnderline: { label: 'words.underline', sign: 'U', face: 'underline underline-offset-2' },
  textStrike: { label: 'words.strike', sign: 'S', face: 'line-through' },
  textBelow: { label: 'words.below', sign: 'A↓', face: '' },
} as const

function TextStyleKey({ style }: { style: TextStyle }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const written = useEditorState((state) => caretMarks(state)?.text !== undefined)
  const on = useEditorState((state) => caretMarks(state)?.[style] === true)
  const key = TEXT_STYLE_KEYS[style]
  return (
    <PaletteKey
      label={t(key.label)}
      disabled={!written}
      reason={t('reason.noText')}
      pressed={on}
      onClick={() => actions.dispatch({ type: 'textStyle', style })}
    >
      <span aria-hidden className={cn('font-display text-[17px]', key.face)}>
        {key.sign}
      </span>
    </PaletteKey>
  )
}

function TextBoxKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const written = useEditorState((state) => caretMarks(state)?.text !== undefined)
  const boxed = useEditorState((state) => caretMarks(state)?.textBox === true)
  return (
    <PaletteKey
      label={t('words.boxed')}
      disabled={!written}
      reason={t('reason.noText')}
      pressed={boxed}
      onClick={() => actions.dispatch({ type: 'textBox' })}
    >
      <span
        aria-hidden
        className="grid h-6 place-items-center rounded-mark border-[1.5px] border-current px-1 font-display text-[13px] italic"
      >
        Aa
      </span>
    </PaletteKey>
  )
}

export function TextKeys() {
  const { t } = useTranslation('editor')
  const chosen = useNotesChosen()
  return (
    <KeyGrid>
      <FieldKey field="lyrics" />
      <FieldKey field="chord" />
      <RenameChordKey />
      <ChordLookKey look="bracketed" />
      <ChordLookKey look="hidden" />
      <KeysWait value={chosen ? null : t('reason.chooseNote')}>
        <NumeralKey />
        <NashvilleKey />
      </KeysWait>
      <FieldKey field="text" />
      <TextBoxKey />
      <TextStyleKey style="textBold" />
      <TextStyleKey style="textItalic" />
      <TextStyleKey style="textUnderline" />
      <TextStyleKey style="textStrike" />
      <TextStyleKey style="textErase" />
      <TextStyleKey style="textBelow" />
      <SystemTextKey />
      <FieldKey field="figures" />
      <RehearsalKey />
      <KeysWait value={chosen ? null : t('reason.chooseNote')}>
        {TEXT_GROUPS.map((group) => (
          <ExpressionKeys key={group} group={group} />
        ))}
      </KeysWait>
    </KeyGrid>
  )
}

function SystemTextKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const written = useEditorState((state) => caretMarks(state)?.text !== undefined)
  const system = useEditorState((state) => caretMarks(state)?.textSystem === true)
  return (
    <PaletteKey
      label={t('words.system')}
      tool="textSystem"
      disabled={!written}
      reason={t('reason.noText')}
      pressed={system}
      onClick={() => actions.dispatch({ type: 'textSystem' })}
    >
      <span
        aria-hidden
        className="grid h-6 place-items-center border-t-[1.5px] border-current px-1 font-display text-[13px] italic"
      >
        Aa
      </span>
    </PaletteKey>
  )
}
