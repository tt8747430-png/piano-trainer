import { ArrowLeftRight, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BARLINE_CHOICES,
  chordToLook,
  chordToRename,
  hasRepeats,
  JUMP_CHOICES,
  characterFlagsOf,
  type BarMarkChoice,
  type TextFlag,
} from '@/features/edit-score'
import type { CharacterFlag } from '@/shared/lib/notation'
import {
  EXPRESSION_GROUP_IDS,
  expressionsIn,
  isUprightExpression,
  expressionGlyph,
  expressionMeaning,
  expressionName,
  expressionWords,
  type Expression,
  TEMPO_TERMS,
  type ChordLook,
  TEMPO_QUALIFIERS,
  TEMPO_QUALIFIER_TEXT,
  isRelativeTempo,
  type TempoQualifier,
  tempoEquationSaid,
  unitNote,
  type TempoUnit,
} from '@/shared/lib/music'
import { localText, useLocale } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import { KeysWait } from '@/shared/ui'
import { SMUFL, SmuflGlyph, type SmuflName } from '@/shared/ui/smufl'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { MarkSetKey } from './MarkSetKey'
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
import { chosenMarks } from '../model/caret-marks'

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

type KeyedLook = Exclude<ChordLook, 'answer'>

const CHORD_LOOK_KEYS: Readonly<
  Record<KeyedLook, { readonly id: string; readonly label: 'chordBrackets' | 'hide' }>
> = {
  bracketed: { id: 'chordBrackets', label: 'chordBrackets' },
  hidden: { id: 'chordHide', label: 'hide' },
}

function ChordLookKey({ look }: { look: KeyedLook }) {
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
        className="grid size-6 place-items-center rounded-mark border-[1.5px] border-current font-sans text-footnote font-bold"
      >
        A
      </span>
    </PaletteKey>
  )
}

const isSmuflName = (name: string): name is SmuflName => Object.hasOwn(SMUFL, name)

function ExpressionKeys({ expressions }: { expressions: readonly Expression[] }) {
  const locale = useLocale()
  const { actions } = useScoreEditorContext()
  return expressions.map((expression) => {
    const glyph = expressionGlyph(expression)
    const add = () => actions.dispatch({ type: 'mark', mark: { kind: 'expression', expression } })
    return glyph && isSmuflName(glyph) ? (
      <PaletteKey
        key={expression}
        label={expressionName(expression, locale)}
        description={expressionMeaning(expression, locale)}
        onClick={add}
      >
        <SmuflGlyph names={[glyph]} em={16} />
      </PaletteKey>
    ) : (
      <TermKey
        key={expression}
        label={expressionName(expression, locale)}
        term={expressionWords(expression)}
        meaning={expressionMeaning(expression, locale)}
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
          <ExpressionKeys expressions={expressionsIn('conductor')} />
        </KeyGrid>
      </PanelGroup>
      <PanelGroup fold="comments/function" title={t('palette.groups.function')}>
        <KeyGrid>
          <ExpressionKeys expressions={expressionsIn('function')} />
        </KeyGrid>
      </PanelGroup>
    </KeysWait>
  )
}

const GRADUAL_TEMPI = [
  'accel',
  'poco-accel',
  'molto-accel',
  'allargando',
  'calando',
  'lentando',
  'morendo',
  'precipitando',
  'rall',
  'rit',
  'poco-rit',
  'molto-rit',
  'smorzando',
  'sostenuto',
  'stringendo',
] as const satisfies readonly Expression[]
const RELATIVE_TEMPI = [
  'lento',
  'mosso',
  'movimento',
  'riten',
  'stretto',
  'rubato',
] as const satisfies readonly Expression[]
const RESET_TEMPI = [
  'listesso',
  'tempo-i',
  'tempo-ii',
  'tempo-primo',
  'tempo-secondo',
  'a-tempo',
] as const satisfies readonly Expression[]

const TAPS_KEPT = 5
const TAP_GAP = 2000
const MINUTE = 60000

const tappedTempo = (taps: readonly number[]): number | null => {
  const first = taps[0]
  const last = taps.at(-1)
  if (first === undefined || last === undefined || taps.length < 2) return null
  return Math.round(MINUTE / ((last - first) / (taps.length - 1)))
}

function TapTempoKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useNotesChosen()
  const [taps, setTaps] = useState<readonly number[]>([])
  const tapped = tappedTempo(taps)
  const tap = () => {
    const now = performance.now()
    setTaps((before) => {
      const last = before.at(-1)
      const kept = last !== undefined && now - last < TAP_GAP ? before : []
      return [...kept, now].slice(-TAPS_KEPT)
    })
  }
  return (
    <>
      <PaletteKey label={t('tempo.tap')} span="wide" onClick={tap}>
        <span aria-hidden className="text-sm font-semibold">
          {t('tempo.tapSign')}
        </span>
      </PaletteKey>
      <PaletteKey
        label={t('tempo.tapCreate', { bpm: tapped ?? '…' })}
        span="wide"
        disabled={tapped === null || !chosen}
        reason={t(chosen ? 'reason.tapFirst' : 'reason.chooseNote')}
        onClick={() => {
          if (tapped !== null) actions.dispatch({ type: 'tempoChange', tempo: tapped })
        }}
      >
        <span aria-hidden className="text-sm font-semibold tabular-nums">
          {tapped === null ? t('tempo.tapWaiting') : t('tempo.mark', { bpm: tapped })}
        </span>
      </PaletteKey>
    </>
  )
}

export function TempoKeys() {
  const { t } = useTranslation('editor')
  const chosen = useNotesChosen()
  const tempo = useEditorState((state) => Math.round(tempoAtCaret(state)))
  const waits = chosen ? null : t('reason.chooseNote')
  const sections = [
    ['tempo/gradual', 'gradualTempo', GRADUAL_TEMPI],
    ['tempo/relative', 'relativeTempo', RELATIVE_TEMPI],
    ['tempo/reset', 'resetTempo', RESET_TEMPI],
  ] as const
  return (
    <>
      <PanelGroup fold="tempo/tap" title={t('palette.groups.tapTempo')}>
        <KeyGrid label={t('palette.groups.tapTempo')}>
          <TapTempoKeys />
        </KeyGrid>
      </PanelGroup>
      <PanelGroup fold="tempo/absolute" title={t('palette.groups.absoluteTempo')}>
        <KeyGrid label={t('palette.groups.absoluteTempo')}>
          <KeysWait value={waits}>
            <TempoChangePopover
              trigger={
                <PaletteKey label={t('tempo.change')} span="wide">
                  <span aria-hidden className="text-sm font-semibold tabular-nums">
                    {t('tempo.mark', { bpm: tempo })}
                  </span>
                </PaletteKey>
              }
            />
          </KeysWait>
          <FieldKey field="tempo" />
          <TempoWordKeys />
        </KeyGrid>
      </PanelGroup>
      {sections.map(([fold, title, expressions]) => (
        <PanelGroup key={fold} fold={fold} title={t(`palette.groups.${title}`)}>
          <KeyGrid label={t(`palette.groups.${title}`)}>
            <KeysWait value={waits}>
              {fold === 'tempo/relative' ? <TempoQualifierKeys /> : null}
              <ExpressionKeys expressions={expressions} />
            </KeysWait>
          </KeyGrid>
        </PanelGroup>
      ))}
      <PanelGroup fold="tempo/equation" title={t('palette.groups.tempoEquation')}>
        <KeysWait value={waits}>
          <TempoEquationKeys />
        </KeysWait>
      </PanelGroup>
    </>
  )
}

const EQUATION_UNITS = [
  '16',
  '8',
  '8.',
  '4',
  '4.',
  '2',
  '2.',
] as const satisfies readonly TempoUnit[]

function TempoUnitKeys({
  value,
  onChange,
  said,
}: {
  value: TempoUnit
  onChange: (unit: TempoUnit) => void
  said: 'equationFrom' | 'equationTo'
}) {
  const { t } = useTranslation('editor')
  return (
    <KeyGrid label={t(`tempo.${said}`, { unit: t(`tempo.units.${value}`) })}>
      {EQUATION_UNITS.map((unit) => (
        <PaletteKey
          key={unit}
          label={t(`tempo.${said}`, { unit: t(`tempo.units.${unit}`) })}
          pressed={value === unit}
          onClick={() => onChange(unit)}
        >
          <span aria-hidden className="font-music text-2xl leading-none">
            {unitNote(unit)}
          </span>
        </PaletteKey>
      ))}
    </KeyGrid>
  )
}

function TempoEquationKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const [from, setFrom] = useState<TempoUnit>('4')
  const [to, setTo] = useState<TempoUnit>('4.')
  const equation = { from, to }
  const said = tempoEquationSaid(equation)
  return (
    <div className="flex flex-col gap-2">
      <TempoUnitKeys value={from} onChange={setFrom} said="equationFrom" />
      <span aria-hidden className="text-center text-muted-foreground">
        =
      </span>
      <TempoUnitKeys value={to} onChange={setTo} said="equationTo" />
      <KeyGrid>
        <PaletteKey
          label={t('tempo.addEquation', { equation: said })}
          span="wide"
          disabled={from === to}
          onClick={() =>
            actions.dispatch({ type: 'mark', mark: { kind: 'tempoEquation', equation } })
          }
        >
          <span aria-hidden className="font-music text-xl leading-none">
            {said}
          </span>
        </PaletteKey>
      </KeyGrid>
    </div>
  )
}

const WIDE: { readonly span: 'wide' } = { span: 'wide' }

function TempoQualifierKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const relative = useEditorState((state) => isRelativeTempo(chosenMarks(state)?.expression))
  const qualifier = useEditorState((state) => chosenMarks(state)?.tempoQualifier)
  return TEMPO_QUALIFIERS.map((each: TempoQualifier) => (
    <PaletteKey
      key={each}
      label={t(`tempoQualifier.${each}`)}
      {...(each.startsWith('non-') ? WIDE : {})}
      pressed={qualifier === each}
      disabled={!relative}
      reason={t('reason.noRelativeTempo')}
      onClick={() =>
        actions.dispatch({ type: 'mark', mark: { kind: 'tempoQualifier', qualifier: each } })
      }
    >
      <span aria-hidden className={`${SERIF_SIGN} text-sm italic`}>
        {TEMPO_QUALIFIER_TEXT[each]}
      </span>
    </PaletteKey>
  ))
}

function TempoWordKeys() {
  const { t } = useTranslation(['editor', 'music'])
  const locale = useLocale()
  const { actions } = useScoreEditorContext()
  const chosen = useNotesChosen()
  return (
    <KeysWait value={chosen ? null : t('reason.chooseNote')}>
      {TEMPO_TERMS.map((term) => {
        const name = localText(term.name, locale)
        return (
          <TermKey
            key={term.id}
            label={name}
            term={name}
            meaning={`${localText(term.meaning, locale)} · ♩ = ${term.bpm}`}
            onClick={() =>
              actions.dispatch({ type: 'tempoChange', tempo: term.bpm, word: term.id })
            }
          />
        )
      })}
    </KeysWait>
  )
}

const CHARACTER_KEYS = {
  bold: { label: 'words.bold', sign: 'B', face: 'font-bold' },
  italic: { label: 'words.italic', sign: 'I', face: 'italic' },
  underline: { label: 'words.underline', sign: 'U', face: 'underline underline-offset-2' },
  strikethrough: { label: 'words.strike', sign: 'S', face: 'line-through' },
} as const

const TEXT_FLAG_KEYS = {
  textErase: { label: 'words.erase', sign: 'A', face: 'rounded-mark bg-muted px-1 italic' },
  textBelow: { label: 'words.below', sign: 'A↓', face: '' },
} as const

function CharacterKey({ flag }: { flag: CharacterFlag }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const written = useEditorState((state) => chosenMarks(state)?.text !== undefined)
  const on = useEditorState((state) =>
    characterFlagsOf(chosenMarks(state), state.draft.styles).has(flag),
  )
  const key = CHARACTER_KEYS[flag]
  return (
    <PaletteKey
      label={t(key.label)}
      disabled={!written}
      reason={t('reason.noText')}
      pressed={on}
      onClick={() => actions.dispatch({ type: 'characterFlag', flag })}
    >
      <span aria-hidden className={cn('font-display text-[17px]', key.face)}>
        {key.sign}
      </span>
    </PaletteKey>
  )
}

function TextFlagKey({ flag }: { flag: TextFlag }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const written = useEditorState((state) => chosenMarks(state)?.text !== undefined)
  const on = useEditorState((state) => chosenMarks(state)?.[flag] === true)
  const key = TEXT_FLAG_KEYS[flag]
  return (
    <PaletteKey
      label={t(key.label)}
      disabled={!written}
      reason={t('reason.noText')}
      pressed={on}
      onClick={() => actions.dispatch({ type: 'textFlag', flag })}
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
  const written = useEditorState((state) => chosenMarks(state)?.text !== undefined)
  const boxed = useEditorState((state) => chosenMarks(state)?.textBox === true)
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
        className="grid h-6 place-items-center rounded-mark border-[1.5px] border-current px-1 font-display text-footnote italic"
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
      <MarkSetKey set="answers" />
      <KeysWait value={chosen ? null : t('reason.chooseNote')}>
        <NumeralKey />
        <NashvilleKey />
      </KeysWait>
      <FieldKey field="text" />
      <TextBoxKey />
      <CharacterKey flag="bold" />
      <CharacterKey flag="italic" />
      <CharacterKey flag="underline" />
      <CharacterKey flag="strikethrough" />
      <TextFlagKey flag="textErase" />
      <TextFlagKey flag="textBelow" />
      <SystemTextKey />
      <FieldKey field="figures" />
      <RehearsalKey />
      <KeysWait value={chosen ? null : t('reason.chooseNote')}>
        {TEXT_GROUPS.map((group) => (
          <ExpressionKeys key={group} expressions={expressionsIn(group)} />
        ))}
      </KeysWait>
    </KeyGrid>
  )
}

function SystemTextKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const written = useEditorState((state) => chosenMarks(state)?.text !== undefined)
  const system = useEditorState((state) => chosenMarks(state)?.textSystem === true)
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
        className="grid h-6 place-items-center border-t-[1.5px] border-current px-1 font-display text-footnote italic"
      >
        Aa
      </span>
    </PaletteKey>
  )
}
