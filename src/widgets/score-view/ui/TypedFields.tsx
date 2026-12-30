import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import {
  barTicks,
  beatUnit,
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
} from '@piano/music'
import {
  shownValue,
  takesTuplet,
  tupletChosen,
  type EditorState,
  holdsCode,
  octaveCode,
  ornamentsCode,
  techniquesCode,
  chosenTick,
  markTick,
  marksForField,
  tempoChangeAt,
  useEditorState,
  useScoreEditorContext,
  useClefAt,
  useKeyAt,
  useSignatureFrom,
} from '@/features/edit-score'
import { barAt, barsOf, isHandLayer, meterAt } from '@/entities/piece'
import { localText } from '@/shared/i18n'
import { useFieldText, type Refusal } from '../model/use-field-text'
import { SheetField } from './SheetField'
import {
  typedBars,
  typedClef,
  typedHold,
  typedInterval,
  typedMove,
  typedOctaveLine,
  typedOrnament,
  typedRepeat,
  typedTechnique,
  typedTuplet,
} from '../model/typed-text'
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
  readonly write: (text: string) => boolean | Refusal
}

const REFUSED = {
  notKnown: 'typed.notKnown',
  chooseNote: 'reason.chooseNote',
} as const satisfies Readonly<Record<Refusal, string>>

function TypedField({ anchor, kind, shown, write }: Typed & { anchor: HTMLElement | null }) {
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
      error={wrong ? t(REFUSED[wrong]) : undefined}
      maxLength={40}
      hint={kind === 'section' ? undefined : t(`typedHint.${kind}`)}
      onGo={() => {
        const taken = (kind !== 'section' && text.trim() === '') || write(text)
        if (taken === true) close()
        else markWrong(undefined, taken || undefined)
      }}
      onClose={close}
    />
  )
}

export function TempoField({ anchor }: { anchor: HTMLElement | null }) {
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
  const write = (text: string): boolean | Refusal => {
    if (text.trim() === shown) return true
    const change = parseTempoChange(text)
    if (change) {
      if (markTick(store.getState()) === null) return 'chooseNote'
      markDispatch({ type: 'mark', mark: { kind: 'expression', ...change } })
      return true
    }
    const equation = parseTempoEquation(text)
    if (equation) {
      if (markTick(store.getState()) === null) return 'chooseNote'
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
    const mark = typed.mark ?? Math.round(tempoMark(draft.tempo, unit, draft.meter))
    actions.dispatch({ type: 'tempo', mark, unit, text: typed.text })
    return true
  }
  return <TypedField anchor={anchor} kind="tempo" shown={shown} write={write} />
}

export function KeyField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions } = useScoreEditorContext()
  const { from } = useSignatureFrom()
  const key = useKeyAt()
  const shown = keySymbol(key)
  const write = (text: string) => {
    const next = parseTypedKey(text)
    if (!next) return false
    if (!sameKey(next, key)) actions.dispatch({ type: 'barKey', bar: from, key: next })
    return true
  }
  return <TypedField anchor={anchor} kind="key" shown={shown} write={write} />
}

const beatTicks = (meter: Meter) => barTicks(meter) / meterParts(meter).count

export function TimeField({ anchor }: { anchor: HTMLElement | null }) {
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
  return <TypedField anchor={anchor} kind="time" shown={shown} write={write} />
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

export function IntervalField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const typed = typedInterval(text)
    if (!typed) return false
    const { moves, steps } = typed
    if (steps !== 0) actions.dispatch({ type: moves ? 'step' : 'interval', steps })
    return true
  }
  return <TypedField anchor={anchor} kind="interval" shown="" write={write} />
}

export function TupletField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions, store } = useScoreEditorContext()
  const shown = useEditorState((state) => {
    const tuplet = shownValue(state)?.tuplet
    return tuplet ? `${tuplet.num}:${tuplet.numbase}` : ''
  })
  const write = (text: string) => {
    const typed = typedTuplet(text)
    if (!typed) return false
    const { count, inPlaceOf } = typed
    const state = store.getState()
    const chosen = shownValue(state) ?? state.value
    const meter = state.draft.meter
    const tuplet = tupletChosen(count, meter, inPlaceOf)
    if (!tuplet || !takesTuplet(chosen.value, count, meter, tuplet.numbase)) return false
    if (chosen.tuplet?.num === tuplet.num && chosen.tuplet.numbase === tuplet.numbase) return true
    actions.dispatch({ type: 'tuplet', num: count, numbase: tuplet.numbase })
    return true
  }
  return <TypedField anchor={anchor} kind="tuplet" shown={shown} write={write} />
}

export function MoveByField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const ticks = typedMove(text)
    if (ticks === null) return false
    actions.dispatch({ type: 'markStep', direction: ticks < 0 ? -1 : 1, ticks: Math.abs(ticks) })
    return true
  }
  return <TypedField anchor={anchor} kind="moveBy" shown="" write={write} />
}

export function BarsField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const action = typedBars(text)
    if (!action) return false
    actions.dispatch(action)
    return true
  }
  return <TypedField anchor={anchor} kind="bars" shown="" write={write} />
}

export function HoldsField({ anchor }: { anchor: HTMLElement | null }) {
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(holdsCode)
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const articulation = typedHold(text)
    if (!articulation) return false
    markDispatch({ type: 'mark', mark: { kind: 'articulation', articulation } })
    return true
  }
  return <TypedField anchor={anchor} kind="holds" shown={shown} write={write} />
}

export function ClefField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions } = useScoreEditorContext()
  const { staff, bar, to, current } = useClefAt()
  const shown = useEditorState(octaveCode)
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const octave = typedOctaveLine(text)
    if (octave) {
      if (staff === null) return false
      actions.dispatch({ type: 'line', line: octave })
      return true
    }
    const clef = typedClef(text)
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
  return <TypedField anchor={anchor} kind="clef" shown={shown} write={write} />
}

export function RepeatsField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const choice = typedRepeat(text)
    if (!choice) return false
    actions.dispatch({ type: 'barMarks', choice })
    return true
  }
  return <TypedField anchor={anchor} kind="repeats" shown="" write={write} />
}

const trilled = (state: EditorState) => marksForField(state)?.ornament === 'trill'

export function OrnamentsField({ anchor }: { anchor: HTMLElement | null }) {
  const { store } = useScoreEditorContext()
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(ornamentsCode)
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const typed = typedOrnament(text)
    if (!typed) return false
    const kept =
      typed.length > 1 && trilled(store.getState())
        ? typed.filter((action) => action.type !== 'mark')
        : typed
    markDispatch(...kept)
    return true
  }
  return <TypedField anchor={anchor} kind="ornaments" shown={shown} write={write} />
}

export function TechniquesField({ anchor }: { anchor: HTMLElement | null }) {
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(techniquesCode)
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const action = typedTechnique(text)
    if (!action) return false
    markDispatch(action)
    return true
  }
  return <TypedField anchor={anchor} kind="techniques" shown={shown} write={write} />
}
