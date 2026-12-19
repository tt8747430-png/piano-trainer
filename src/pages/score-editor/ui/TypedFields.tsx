import { useTranslation } from 'react-i18next'
import {
  barTicks,
  beatUnit,
  TICKS_PER_BEAT,
  EXPRESSIONS,
  expressionWords,
  CLEFS,
  OCTAVE_LINES,
  ORNAMENTS,
  PEDALS,
  PEDAL_CODES,
  TECHNIQUE_ARTICULATIONS,
  TECHNIQUE_CODES,
  TRILL_ACCIDENTALS,
  type Clef,
  type Articulation,
  type Meter,
  meterParts,
  meterSymbol,
  parseTempoChange,
  parseTempoEquation,
  parseTypedKey,
  parseTypedTempo,
  parseTypedTime,
  keySymbol,
  sameKey,
  tempoMark,
  tempoTermWritten,
  typedTempoSaid,
  typedTimeSaid,
} from '@/shared/lib/music'
import {
  shownValue,
  takesTuplet,
  tupletChosen,
  type BarMarkChoice,
  type EditorAction,
  type EditorState,
  HOLD_CODES,
  holdsCode,
  octaveCode,
  ORNAMENT_CODES,
  ornamentsCode,
  techniquesCode,
  TRILL_CODES,
  chosenTick,
  markTick,
  marksForField,
  tempoChangeAt,
} from '@/features/edit-score'
import { barAt, barsOf, isHandLayer, meterAt } from '@/entities/piece'
import { TUPLET_COUNTS } from '@/shared/lib/notation'
import { localText, useLocale } from '@/shared/i18n'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useClefAt } from '../model/use-clef-at'
import { useFieldText } from '../model/use-field-text'
import { useKeyAt } from '../model/use-key-at'
import { useSignatureFrom } from '../model/use-signature-from'
import { SheetField } from './SheetField'
import { tempoAtCaret } from '../model/caret-marks'
import { useMarkDispatch } from '../model/use-mark-dispatch'

interface Typed {
  readonly kind:
    | 'tempo'
    | 'key'
    | 'time'
    | 'section'
    | 'interval'
    | 'moveBy'
    | 'bars'
    | 'holds'
    | 'clef'
    | 'repeats'
    | 'ornaments'
    | 'techniques'
    | 'tuplet'
  readonly shown: string
  readonly write: (text: string) => boolean
  readonly hint?: string
}

const typedName = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[\s.-]+/g, '')

function TypedField({ anchor, kind, shown, write, hint }: Typed & { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { view } = useScoreEditorContext()
  const at = useEditorState((state) => `${state.layer} ${state.caret}`)
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)
  const close = () => view.openField(null)
  return (
    <SheetField
      kind={kind}
      anchor={anchor}
      label={t(`typed.${kind}`)}
      text={text}
      onText={setText}
      at={at}
      error={wrong ? t('typed.notKnown') : undefined}
      maxLength={40}
      hint={hint}
      onGo={() => {
        if ((kind !== 'section' && text.trim() === '') || write(text)) close()
        else markWrong()
      }}
      onClose={close}
    />
  )
}

export function TempoField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions, store } = useScoreEditorContext()
  const markDispatch = useMarkDispatch()
  const shown = useEditorState((state) => {
    const { draft } = state
    const tick = chosenTick(state)
    const change = tick > 0 ? tempoChangeAt(draft, tick) : undefined
    if (change) {
      const meter = meterAt(draft, tick)
      return typedTempoSaid(change.tempo, change.unit ?? beatUnit(meter), change.text)
    }
    const unit = draft.tempoUnit ?? beatUnit(draft.meter)
    return typedTempoSaid(
      Math.round(tempoMark(draft.tempo, unit, draft.meter)),
      unit,
      draft.tempoText,
    )
  })
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const change = parseTempoChange(text)
    if (change) {
      if (markTick(store.getState()) === null) return false
      markDispatch({ type: 'mark', mark: { kind: 'expression', expression: change } })
      return true
    }
    const equation = parseTempoEquation(text)
    if (equation) {
      if (markTick(store.getState()) === null) return false
      markDispatch({ type: 'mark', mark: { kind: 'tempoEquation', equation } })
      return true
    }
    const typed = parseTypedTempo(text)
    if (!typed) return false
    const tick = chosenTick(store.getState())
    if (tick > 0) {
      if (typed.mark === null) return false
      const term = typed.text === null ? undefined : tempoTermWritten(typed.text)
      actions.dispatch({
        type: 'tempoChange',
        tempo: typed.mark,
        ...(typed.unit ? { unit: typed.unit } : {}),
        ...(term ? { word: term.id } : typed.text ? { text: typed.text } : {}),
      })
      return true
    }
    const { draft } = store.getState()
    const unit = typed.unit ?? draft.tempoUnit ?? beatUnit(draft.meter)
    const mark =
      typed.mark ?? Math.round(tempoMark(tempoAtCaret(store.getState()), unit, draft.meter))
    actions.dispatch({ type: 'tempo', mark, unit, text: typed.text })
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="tempo"
      shown={shown}
      write={write}
      hint={t('typedHint.tempo')}
    />
  )
}

export function KeyField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const { from, song } = useSignatureFrom()
  const key = useKeyAt()
  const shown = keySymbol(key)
  const write = (text: string) => {
    const next = parseTypedKey(text)
    if (!next) return false
    if (!sameKey(next, key))
      actions.dispatch(
        song ? { type: 'settings', key: next } : { type: 'barKey', bar: from, key: next },
      )
    return true
  }
  return (
    <TypedField anchor={anchor} kind="key" shown={shown} write={write} hint={t('typedHint.key')} />
  )
}

const beatTicks = (meter: Meter) => barTicks(meter) / meterParts(meter).count

export function TimeField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const { from, song } = useSignatureFrom()
  const shown = useEditorState(({ draft }) => {
    const bar = barsOf(draft)[from]
    const meter = bar ? meterAt(draft, bar.start) : draft.meter
    const first = barsOf(draft)[0]?.bar.ticks ?? barTicks(draft.meter)
    const pickup =
      song && first < barTicks(draft.meter) ? Math.round(first / beatTicks(draft.meter)) : 0
    return typedTimeSaid(meter, pickup)
  })
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const typed = parseTypedTime(text)
    if (!typed || (typed.pickup > 0 && !song)) return false
    actions.dispatch({
      type: 'time',
      bar: from,
      time: {
        meter: typed.meter,
        grouping: typed.grouping ?? null,
        ...(meterSymbol(typed.meter) !== null ? { timeSymbol: typed.symbol } : {}),
        ...(typed.pickup > 0 ? { pickup: typed.pickup * beatTicks(typed.meter) } : {}),
      },
    })
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="time"
      shown={shown}
      write={write}
      hint={t('typedHint.time')}
    />
  )
}

export function SectionWordsField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions } = useScoreEditorContext()
  const locale = useLocale()
  const section = useEditorState(({ draft, caret }) => barAt(draft, caret).section)
  const detail = useEditorState(({ draft }) => draft.sections[section]?.mark.detail)
  const shown = detail ? localText(detail, locale) : ''
  const write = (text: string) => {
    if (text.trim() !== shown) actions.dispatch({ type: 'sectionWords', section, words: text })
    return true
  }
  return <TypedField anchor={anchor} kind="section" shown={shown} write={write} />
}

const TYPED_INTERVAL = /^(t)?([+-])?([1-9]|1[0-5])$/

export function IntervalField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const typed = TYPED_INTERVAL.exec(text.trim().toLowerCase().replace(/\s+/g, ''))
    if (!typed) return false
    const [, moved, sign, size] = typed
    const steps = (Number(size) - 1) * (sign === '-' ? -1 : 1)
    if (steps === 0) return true
    actions.dispatch(moved ? { type: 'step', steps } : { type: 'interval', steps })
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="interval"
      shown=""
      write={write}
      hint={t('typedHint.interval')}
    />
  )
}

const TYPED_TUPLET = /^([2-9])(?::([1-9]))?$/

export function TupletField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions, store } = useScoreEditorContext()
  const shown = useEditorState((state) => {
    const tuplet = shownValue(state)?.tuplet
    return tuplet ? `${tuplet.num}:${tuplet.numbase}` : ''
  })
  const write = (text: string) => {
    const [, num, numbase] = TYPED_TUPLET.exec(text.trim().replace(/\s+/g, '')) ?? []
    const count = TUPLET_COUNTS.find((each) => String(each) === num)
    if (count === undefined) return false
    const state = store.getState()
    const chosen = shownValue(state) ?? state.value
    const meter = state.draft.meter
    const base = numbase === undefined ? undefined : Number(numbase)
    const tuplet = tupletChosen(count, meter, base)
    if (!tuplet || !takesTuplet(chosen.value, count, meter, tuplet.numbase)) return false
    if (chosen.tuplet?.num === tuplet.num && chosen.tuplet.numbase === tuplet.numbase) return true
    actions.dispatch({ type: 'tuplet', num: count, numbase: tuplet.numbase })
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="tuplet"
      shown={shown}
      write={write}
      hint={t('typedHint.tuplet')}
    />
  )
}

const TYPED_BARS = /^([+-])(\d{1,3})$/
const TYPED_BARLINES: Readonly<Record<string, BarMarkChoice>> = {
  '||': 'double',
  '|:': 'repeatStart',
  ':|': 'repeatEnd',
  end: 'final',
}

const TYPED_MOVE = /^([+-]?)(\d+(?:\.\d+)?)(?:\/(\d+))?$/

export function MoveByField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const typed = TYPED_MOVE.exec(text.trim().replace(/\s+/g, ''))
    if (!typed) return false
    const [, sign, size, over] = typed
    const beats = Number(size) / (over ? Number(over) : 1)
    const ticks = Math.round(beats * TICKS_PER_BEAT)
    if (ticks === 0 || !Number.isFinite(ticks)) return false
    actions.dispatch({ type: 'markStep', direction: sign === '-' ? -1 : 1, ticks })
    return true
  }
  return (
    <TypedField anchor={anchor} kind="moveBy" shown="" write={write} hint={t('typedHint.moveBy')} />
  )
}

export function BarsField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const typed = text.trim().toLowerCase().replace(/\s+/g, '')
    const barline = TYPED_BARLINES[typed]
    if (barline) {
      actions.dispatch({ type: 'barMarks', choice: barline })
      return true
    }
    const counted = TYPED_BARS.exec(typed)
    if (!counted) return false
    const [, sign, size] = counted
    actions.dispatch({ type: 'barsBy', count: Number(size) * (sign === '-' ? -1 : 1) })
    return true
  }
  return (
    <TypedField anchor={anchor} kind="bars" shown="" write={write} hint={t('typedHint.bars')} />
  )
}

const TYPED_HOLDS: ReadonlyMap<string, Articulation> = new Map(
  Object.entries(HOLD_CODES).map(([code, articulation]) => [typedName(code), articulation]),
)

export function HoldsField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(holdsCode)
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const articulation = TYPED_HOLDS.get(typedName(text))
    if (!articulation) return false
    markDispatch({ type: 'mark', mark: { kind: 'articulation', articulation } })
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="holds"
      shown={shown}
      write={write}
      hint={t('typedHint.holds')}
    />
  )
}

const TYPED_CLEFS: Readonly<Record<string, Clef>> = {
  ...Object.fromEntries(CLEFS.map((clef) => [typedName(clef), clef])),
  g: 'treble',
  f: 'bass',
  c: 'alto',
  treble8ba: 'treble-8vb',
  treble15: 'treble-15ma',
  bass8ba: 'bass-8vb',
  bass15: 'bass-15ma',
}

const isOctaveCode = (text: string) => OCTAVE_LINES.find((each) => each === typedName(text))

export function ClefField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const { staff, bar, to, current } = useClefAt()
  const shown = useEditorState(octaveCode)
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const octave = isOctaveCode(text)
    if (octave) {
      if (staff === null) return false
      actions.dispatch({ type: 'line', line: octave })
      return true
    }
    const clef = TYPED_CLEFS[typedName(text)]
    if (!clef || staff === null) return false
    if (clef !== current || to !== undefined)
      actions.dispatch({
        type: 'clef',
        staff,
        clef,
        bar,
        ...(to !== undefined && isHandLayer(staff) ? { to } : {}),
      })
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="clef"
      shown={shown}
      write={write}
      hint={t('typedHint.clef')}
    />
  )
}

const TYPED_REPEATS: Readonly<Record<string, BarMarkChoice>> = {
  '1': 'ending1',
  '2': 'ending2',
  '3': 'ending3',
  '4': 'ending4',
  dc: 'dc',
  dcalfine: 'dc-fine',
  dcalcoda: 'dc-coda',
  ds: 'ds',
  dsalfine: 'ds-fine',
  dsalcoda: 'ds-coda',
  segno: 'segno',
  coda: 'coda',
  tocoda: 'toCoda',
  fine: 'fine',
  '%': 'barRepeat1',
  '%1': 'barRepeat1',
  '%2': 'barRepeat2',
  '%4': 'barRepeat4',
}

export function RepeatsField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const choice = TYPED_REPEATS[typedName(text)]
    if (!choice) return false
    actions.dispatch({ type: 'barMarks', choice })
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="repeats"
      shown=""
      write={write}
      hint={t('typedHint.repeats')}
    />
  )
}

const TYPED_ORNAMENTS: Readonly<Record<string, readonly EditorAction[]>> = {
  ...Object.fromEntries(
    ORNAMENTS.map((ornament) => [
      typedName(ORNAMENT_CODES[ornament]),
      [{ type: 'mark', mark: { kind: 'ornament', ornament } }],
    ]),
  ),
  ...Object.fromEntries(
    TRILL_ACCIDENTALS.map((accidental) => [
      `tr${TRILL_CODES[accidental]}`,
      [
        { type: 'mark', mark: { kind: 'ornament', ornament: 'trill' } },
        { type: 'trillAccidental', accidental },
      ],
    ]),
  ),
  trill: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'trill' } }],
  trillline: [{ type: 'line', line: 'trill-line' }],
  invmordent: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'lower-mordent' } }],
  invturn: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'inverted-turn' } }],
  delayedturn: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'delayed-turn' } }],
  delayedinvturn: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'delayed-inverted-turn' } }],
  slashturn: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'slashed-turn' } }],
  haydn: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'haydn' } }],
  schleifer: [{ type: 'mark', mark: { kind: 'ornament', ornament: 'schleifer' } }],
  arp: [{ type: 'mark', mark: { kind: 'arpeggio', arpeggio: true } }],
  arpup: [{ type: 'mark', mark: { kind: 'arpeggio', arpeggio: 'up' } }],
  arpdown: [{ type: 'mark', mark: { kind: 'arpeggio', arpeggio: 'down' } }],
  nonarp: [{ type: 'mark', mark: { kind: 'arpeggio', arpeggio: 'nonarp' } }],
  gliss: [{ type: 'line', line: 'gliss' }],
  scoop: [{ type: 'mark', mark: { kind: 'articulation', articulation: 'scoop' } }],
  plop: [{ type: 'mark', mark: { kind: 'articulation', articulation: 'plop' } }],
  doit: [{ type: 'mark', mark: { kind: 'articulation', articulation: 'doit' } }],
  fall: [{ type: 'mark', mark: { kind: 'articulation', articulation: 'fall' } }],
}

const trilled = (state: EditorState) => marksForField(state)?.ornament === 'trill'

export function OrnamentsField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { store } = useScoreEditorContext()
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(ornamentsCode)
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const each = TYPED_ORNAMENTS[typedName(text)]
    if (!each) return false
    const kept =
      each.length > 1 && trilled(store.getState())
        ? each.filter((action) => action.type !== 'mark')
        : each
    markDispatch(...kept)
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="ornaments"
      shown={shown}
      write={write}
      hint={t('typedHint.ornaments')}
    />
  )
}

const TYPED_TECHNIQUES: Readonly<Record<string, EditorAction>> = {
  ...Object.fromEntries(
    EXPRESSIONS.flatMap((expression) => {
      const action = { type: 'mark', mark: { kind: 'expression', expression } }
      return [
        [typedName(expression), action],
        [typedName(expressionWords(expression)), action],
      ]
    }),
  ),
  ...Object.fromEntries(
    PEDALS.map((pedal) => [PEDAL_CODES[pedal], { type: 'mark', mark: { kind: 'pedal', pedal } }]),
  ),
  ...Object.fromEntries(
    TECHNIQUE_ARTICULATIONS.map((articulation) => [
      TECHNIQUE_CODES[articulation],
      { type: 'mark', mark: { kind: 'articulation', articulation } },
    ]),
  ),
  tempo1: { type: 'mark', mark: { kind: 'expression', expression: 'tempo-i' } },
  pedal: { type: 'mark', mark: { kind: 'pedal', pedal: 'down' } },
  retake: { type: 'mark', mark: { kind: 'pedal', pedal: 'change' } },
  pedchange: { type: 'mark', mark: { kind: 'pedal', pedal: 'change' } },
}

export function TechniquesField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(techniquesCode)
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const action = TYPED_TECHNIQUES[typedName(text)]
    if (!action) return false
    markDispatch(action)
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="techniques"
      shown={shown}
      write={write}
      hint={t('typedHint.techniques')}
    />
  )
}
