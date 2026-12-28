import { PaletteAt } from './PaletteAt'
import { MusicSign } from '@piano/ui/music'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { meterAt } from '@/entities/piece'
import {
  BARLINE_CHOICES,
  commandFor,
  JUMP_CHOICES,
  type BarMarkChoice,
  useEditorState,
  useScoreEditorContext,
  isJumpWords,
  JUMP_SIGNS,
  JUMP_WORDS,
  TempoChangePopover,
  tempoHere,
  chosenTick,
  useClefAt,
  chosenMarks,
} from '@/features/edit-score'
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
  TEMPO_QUALIFIERS,
  TEMPO_QUALIFIER_TEXT,
  isRelativeTempo,
  type TempoQualifier,
  beatUnit,
  tempoEquationSaid,
  unitNote,
  type TempoUnit,
} from '@piano/music'
import { localText } from '@/shared/i18n'
import { useLocale } from '@piano/ui/lib'
import { ToolsPaused } from '@piano/ui'
import { SMUFL, type SmuflName } from '@piano/ui/smufl'
import { useNotesChosen } from './use-notes-chosen'
import { PassKeys } from './PassKeys'
import { SERIF_SIGN } from './faces/key-face'
import {
  CommandKey,
  CommandKeys,
  KeyGrid,
  PaletteKey,
  FoldingPaletteGroup,
  Printed,
  SignTile,
  TermKey,
} from './palette-keys'
import { ClefPicker } from './ClefPicker'
import { BarlinePicture } from './sign-pictures'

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
        <SignTile
          key={choice}
          label={t(`barline.${choice}`)}
          command={commandFor({ type: 'barMarks', choice })}
          onClick={mark(choice)}
        >
          <BarlinePicture choice={choice} />
        </SignTile>
      ))}
      {signs.map(key)}
      {words.map(key)}
      <PassKeys />
      <CommandKey command="score/unroll" />
    </KeyGrid>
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
        <MusicSign sign={glyph} em={16} />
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
    <ToolsPaused value={chosen ? null : t('reason.chooseNote')}>
      <FoldingPaletteGroup fold="comments/conductor" title={t('palette.groups.conductor')}>
        <KeyGrid>
          <ExpressionKeys expressions={expressionsIn('conductor')} />
        </KeyGrid>
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="comments/function" title={t('palette.groups.function')}>
        <KeyGrid>
          <ExpressionKeys expressions={expressionsIn('function')} />
        </KeyGrid>
      </FoldingPaletteGroup>
    </ToolsPaused>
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
  const unit = useEditorState((state) => tempoHere(state).unit)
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
        label={t('tempo.tapCreate', { mark: `${unitNote(unit)} = ${tapped ?? '…'}` })}
        span="wide"
        reason={
          tapped === null || !chosen
            ? t(chosen ? 'reason.tapFirst' : 'reason.chooseNote')
            : undefined
        }
        onClick={() => {
          if (tapped !== null)
            actions.dispatch({ type: 'tempoChange', tempo: tapped, keepsWords: true })
        }}
      >
        <span aria-hidden className="text-sm font-semibold tabular-nums">
          <MusicSign sign={{ note: unit }} /> = {tapped ?? '…'}
        </span>
      </PaletteKey>
    </>
  )
}

export function TempoKeys() {
  const { t } = useTranslation('editor')
  const chosen = useNotesChosen()
  const unit = useEditorState((state) => tempoHere(state).unit)
  const mark = useEditorState((state) => tempoHere(state).mark)
  const waits = chosen ? null : t('reason.chooseNote')
  const sections = [
    ['tempo/gradual', 'gradualTempo', GRADUAL_TEMPI],
    ['tempo/relative', 'relativeTempo', RELATIVE_TEMPI],
    ['tempo/reset', 'resetTempo', RESET_TEMPI],
  ] as const
  return (
    <>
      <FoldingPaletteGroup fold="tempo/tap" title={t('palette.groups.tapTempo')}>
        <PaletteAt columns={4}>
          <KeyGrid label={t('palette.groups.tapTempo')}>
            <TapTempoKeys />
          </KeyGrid>
        </PaletteAt>
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="tempo/absolute" title={t('palette.groups.absoluteTempo')}>
        <KeyGrid label={t('palette.groups.absoluteTempo')}>
          <ToolsPaused value={waits}>
            <TempoChangePopover
              trigger={
                <PaletteKey label={t('tempo.change')} span="wide">
                  <span aria-hidden className="text-sm font-semibold tabular-nums">
                    <MusicSign sign={{ note: unit }} /> = {mark}
                  </span>
                </PaletteKey>
              }
            />
          </ToolsPaused>
          <TempoWordKeys />
        </KeyGrid>
      </FoldingPaletteGroup>
      {sections.map(([fold, title, expressions]) => (
        <FoldingPaletteGroup key={fold} fold={fold} title={t(`palette.groups.${title}`)}>
          <KeyGrid label={t(`palette.groups.${title}`)}>
            <ToolsPaused value={waits}>
              {fold === 'tempo/relative' ? <TempoQualifierKeys /> : null}
              <ExpressionKeys expressions={expressions} />
            </ToolsPaused>
          </KeyGrid>
        </FoldingPaletteGroup>
      ))}
      <FoldingPaletteGroup fold="tempo/equation" title={t('palette.groups.tempoEquation')}>
        <ToolsPaused value={waits}>
          <PaletteAt columns={4}>
            <TempoEquationKeys />
          </PaletteAt>
        </ToolsPaused>
      </FoldingPaletteGroup>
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
  const { t } = useTranslation(['editor', 'music'])
  return (
    <KeyGrid label={t(`tempo.${said}`, { unit: t(`music:tempoPicker.units.${value}`) })}>
      {EQUATION_UNITS.map((unit) => (
        <PaletteKey
          key={unit}
          label={t(`tempo.${said}`, { unit: t(`music:tempoPicker.units.${unit}`) })}
          pressed={value === unit}
          onClick={() => onChange(unit)}
        >
          <span aria-hidden>
            <MusicSign sign={{ note: unit }} em={24} />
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
      reason={relative ? undefined : t('reason.noRelativeTempo')}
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
  const { t } = useTranslation('editor')
  const locale = useLocale()
  const { actions } = useScoreEditorContext()
  const chosen = useNotesChosen()
  const unit = useEditorState((state) => beatUnit(meterAt(state.draft, chosenTick(state))))
  return (
    <ToolsPaused value={chosen ? null : t('reason.chooseNote')}>
      {TEMPO_TERMS.map((term) => (
        <TermKey
          key={term.id}
          label={term.text}
          term={term.text}
          meaning={`${localText(term.meaning, locale)} · ${unitNote(unit)} = ${term.bpm}`}
          onClick={() => actions.dispatch({ type: 'tempoChange', tempo: term.bpm, word: term.id })}
        />
      ))}
    </ToolsPaused>
  )
}

export function TextKeys() {
  const { t } = useTranslation('editor')
  const chosen = useNotesChosen()
  return (
    <>
      <KeyGrid>
        <CommandKeys
          commands={[
            'score/field-lyrics',
            'score/field-chord',
            'score/rename-chord',
            'score/chord-brackets',
            'score/hide-chord',
            'score/answer',
            'score/numeral',
            'score/nashville',
            'score/field-text',
            'score/text-box',
            'score/bold',
            'score/italic',
            'score/underline',
            'score/strikethrough',
            'score/text-erase',
            'score/text-below',
            'score/text-system',
            'score/field-figures',
            'score/rehearsal-mark',
          ]}
        />
      </KeyGrid>
      <PaletteAt columns="words">
        <KeyGrid label={t('palette.groups.words')}>
          <ToolsPaused value={chosen ? null : t('reason.chooseNote')}>
            {TEXT_GROUPS.map((group) => (
              <ExpressionKeys key={group} expressions={expressionsIn(group)} />
            ))}
          </ToolsPaused>
        </KeyGrid>
      </PaletteAt>
    </>
  )
}
