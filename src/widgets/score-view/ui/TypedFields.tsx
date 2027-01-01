import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import {
  barTicks,
  beatUnit,
  type Meter,
  meterParts,
  endingToken,
  meterSymbol,
  parseTempoChange,
  parseTempoEquation,
  parseTypedKey,
  parseTypedTempo,
  openTimeSaid,
  parseTypedTime,
  keySymbol,
  sameKey,
  tempoMark,
  tempoFlagsOf,
  tempoLookOf,
  tempoTermOf,
  tempoTermWritten,
  typedTempoSaid,
  plainMeter,
  typedTimeSaid,
} from '@piano/music'
import {
  shownValue,
  tupletChosen,
  tupletRefusal,
  holdsCode,
  octaveCode,
  ornamentsCode,
  techniquesCode,
  chosenLine,
  chosenTick,
  tempoHere,
  markFits,
  markTick,
  midBarlineRefusal,
  tempoChangeAt,
  openLook,
  useEditorState,
  useEditorActions,
  useEditorStore,
  useScoreEditorContext,
  useClefAt,
  useKeyAt,
  timePattern,
  useSignatureFrom,
  chosenBars,
  endingAt,
} from '@/features/edit-score'
import { barAt, barMeter, barsOf, meterAt, meterChangeAt, startsOnPickup } from '@/entities/piece'
import { localText } from '@/shared/i18n'
import { fieldPlace, REFUSED, useFieldText, type Refusal } from '../model/use-field-text'
import { useWriteOnLeave } from '../model/use-write-on-leave'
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
import { added, useMarkDispatch } from '../model/use-mark-dispatch'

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
    | 'lineWords'
  readonly shown: string
  readonly write: (text: string) => boolean | Refusal
}

const FREE_WORDS: ReadonlySet<Typed['kind']> = new Set(['section', 'lineWords'])

function TypedField({ anchor, kind, shown, write }: Typed & { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { view } = useScoreEditorContext()
  const store = useEditorStore()
  const at = useEditorState(fieldPlace)
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)
  const given = (FREE_WORDS.has(kind) || text.trim() !== '') && text.trim() !== shown
  const closing = useWriteOnLeave(() => {
    if (given && fieldPlace(store.getState()) === at && write(text) === true) setText(shown)
  })
  const close = () => {
    closing()
    view.openField(null)
  }
  const keep = () => {
    const taken = !given || write(text)
    if (taken === true) close()
    else markWrong(undefined, taken || undefined)
  }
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
      onGo={keep}
      onClose={(dropped) => (dropped || wrong ? close() : keep())}
    />
  )
}

export function TempoField({ anchor }: { anchor: HTMLElement | null }) {
  const actions = useEditorActions()
  const store = useEditorStore()
  const markDispatch = useMarkDispatch()
  const shown = useEditorState((state) => {
    const { draft } = state
    const tick = chosenTick(state)
    const change = tick > 0 ? tempoChangeAt(draft, tick) : undefined
    if (change) {
      const meter = meterAt(draft, tick)
      return typedTempoSaid({
        mark: change.tempo,
        to: change.to,
        unit: change.unit ?? beatUnit(meter),
        text: change.text ?? (change.word && tempoTermOf(change.word)?.text),
        flags: change,
      })
    }
    if (tick > 0) return typedTempoSaid(tempoHere(state))
    const unit = draft.tempoUnit ?? beatUnit(draft.meter)
    const markOf = (tempo: number) => tempoMark(tempo, unit, draft.meter)
    return typedTempoSaid({
      mark: markOf(draft.tempo),
      to: draft.tempoTo === undefined ? undefined : markOf(draft.tempoTo),
      unit,
      text: draft.tempoText,
      flags: tempoFlagsOf(openLook(state).tempoLook),
    })
  })
  const write = (text: string): boolean | Refusal => {
    const change = parseTempoChange(text)
    if (change) {
      const mark = { kind: 'expression', ...change } as const
      if (!markFits(store.getState(), mark)) return 'chooseNote'
      markDispatch({ type: 'mark', mark })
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
        to: typed.to,
        flags: typed.flags,
        ...(typed.unit ? { unit: typed.unit } : {}),
        ...(term ? { word: term.id } : typed.text ? { text: typed.text } : {}),
      })
      return true
    }
    const look = tempoLookOf(typed.flags)
    if (look === null) return false
    const { draft } = store.getState()
    const unit = typed.unit ?? draft.tempoUnit ?? beatUnit(draft.meter)
    const mark = typed.mark ?? Math.round(tempoMark(draft.tempo, unit, draft.meter))
    actions.dispatch({ type: 'tempo', mark, unit, text: typed.text, to: typed.to, look })
    return true
  }
  return <TypedField anchor={anchor} kind="tempo" shown={shown} write={write} />
}

export function KeyField({ anchor }: { anchor: HTMLElement | null }) {
  const actions = useEditorActions()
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
  const actions = useEditorActions()
  const { from, song } = useSignatureFrom()
  const shown = useEditorState(({ draft }) => {
    const bar = barsOf(draft)[from]
    const meter = bar ? meterAt(draft, bar.start) : draft.meter
    const first = barsOf(draft)[0]?.bar.ticks ?? barTicks(draft.meter)
    const pickup = song && first < barTicks(draft.meter) ? first / beatTicks(draft.meter) : 0
    const change = meterChangeAt(draft, from)
    const open = change ? change.hidden : draft.timeHidden
    if (open) return openTimeSaid(open)
    const pattern = timePattern(draft, from)
    return typedTimeSaid(plainMeter(meter), pickup, pattern?.from === from ? pattern : null)
  })
  const meter = useEditorState(({ draft }) => barMeter(draft, from))
  const hasPickup = useEditorState(({ draft }) => song && startsOnPickup(draft))
  const write = (text: string) => {
    const typed = parseTypedTime(text)
    if (typed && 'open' in typed) {
      const time = { meter, timeHidden: typed.open }
      actions.dispatch({ type: 'time', bar: from, time })
      return true
    }
    if (!typed || (typed.pickup > 0 && !song)) return false
    actions.dispatch({
      type: 'time',
      bar: from,
      time: {
        meter: typed.meter,
        grouping: typed.grouping ?? null,
        timeHidden: false,
        ...(meterSymbol(typed.meter) !== null ? { timeSymbol: typed.symbol } : {}),
        ...(typed.others ? { others: typed.others, turns: typed.turns === true } : {}),
        ...(typed.pickup > 0
          ? { pickup: Math.round(typed.pickup * beatTicks(typed.meter)) }
          : hasPickup
            ? { pickup: barTicks(typed.meter) }
            : {}),
      },
    })
    return true
  }
  return <TypedField anchor={anchor} kind="time" shown={shown} write={write} />
}

export function SectionWordsField({ anchor }: { anchor: HTMLElement | null }) {
  const actions = useEditorActions()
  const locale = useLocale()
  const section = useEditorState(({ draft, caret }) => barAt(draft, caret).section)
  const detail = useEditorState(({ draft }) => draft.sections[section]?.mark.detail)
  const shown = detail ? localText(detail, locale) : ''
  const write = (text: string) => {
    actions.dispatch({ type: 'sectionWords', section, words: text })
    return true
  }
  return <TypedField anchor={anchor} kind="section" shown={shown} write={write} />
}

export function IntervalField({ anchor }: { anchor: HTMLElement | null }) {
  const actions = useEditorActions()
  const write = (text: string) => {
    const action = typedInterval(text)
    if (action) actions.dispatch(action)
    return action !== null
  }
  return <TypedField anchor={anchor} kind="interval" shown="" write={write} />
}

export function TupletField({ anchor }: { anchor: HTMLElement | null }) {
  const actions = useEditorActions()
  const store = useEditorStore()
  const shown = useEditorState((state) => {
    const tuplet = shownValue(state)?.tuplet
    return tuplet ? `${tuplet.num}:${tuplet.numbase}` : ''
  })
  const write = (text: string): boolean | Refusal => {
    const typed = typedTuplet(text)
    if (!typed) return false
    if (typed.dotted) return 'tupletDotted'
    const { count: num, inPlaceOf: numbase, unit } = typed
    const state = store.getState()
    const chosen = shownValue(state) ?? state.value
    const value = unit ?? chosen.value
    const tuplet = tupletChosen(num, state.draft.meter, numbase)
    if (
      tuplet &&
      chosen.value === value &&
      chosen.tuplet?.num === num &&
      chosen.tuplet.numbase === tuplet.numbase
    )
      return true
    const refused = tupletRefusal(state, { num, numbase, value })
    if (refused || !tuplet) return refused ?? false
    actions.dispatch({ type: 'tuplet', num, numbase: tuplet.numbase, value })
    return true
  }
  return <TypedField anchor={anchor} kind="tuplet" shown={shown} write={write} />
}

export function MoveByField({ anchor }: { anchor: HTMLElement | null }) {
  const actions = useEditorActions()
  const write = (text: string) => {
    const ticks = typedMove(text)
    if (ticks === null) return false
    actions.dispatch({ type: 'markStep', direction: ticks < 0 ? -1 : 1, ticks: Math.abs(ticks) })
    return true
  }
  return <TypedField anchor={anchor} kind="moveBy" shown="" write={write} />
}

export function BarsField({ anchor }: { anchor: HTMLElement | null }) {
  const actions = useEditorActions()
  const store = useEditorStore()
  const write = (text: string): boolean | Refusal => {
    const action = typedBars(text)
    if (!action) return false
    if (action.type === 'midBarline') {
      const refused = midBarlineRefusal(store.getState())
      if (refused) return refused
    }
    actions.dispatch(added(action))
    return true
  }
  return <TypedField anchor={anchor} kind="bars" shown="" write={write} />
}

export function HoldsField({ anchor }: { anchor: HTMLElement | null }) {
  const store = useEditorStore()
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(holdsCode)
  const write = (text: string): boolean | Refusal => {
    const articulation = typedHold(text)
    if (!articulation) return false
    const mark = { kind: 'articulation', articulation } as const
    if (!markFits(store.getState(), mark)) return 'chooseNote'
    markDispatch({ type: 'mark', mark })
    return true
  }
  return <TypedField anchor={anchor} kind="holds" shown={shown} write={write} />
}

export function LineWordsField({ anchor }: { anchor: HTMLElement | null }) {
  const actions = useEditorActions()
  const shown = useEditorState((state) => chosenLine(state)?.words ?? '')
  const write = (text: string) => {
    actions.dispatch({ type: 'lineWords', words: text.trim() })
    return true
  }
  return <TypedField anchor={anchor} kind="lineWords" shown={shown} write={write} />
}

export function ClefField({ anchor }: { anchor: HTMLElement | null }) {
  const actions = useEditorActions()
  const { staff, bar, to, current } = useClefAt()
  const shown = useEditorState(octaveCode)
  const write = (text: string) => {
    const octave = typedOctaveLine(text)
    if (octave) {
      if (staff === null) return false
      actions.dispatch(added({ type: 'line', line: octave }))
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
        ...(to !== undefined ? { to } : {}),
      })
    return true
  }
  return <TypedField anchor={anchor} kind="clef" shown={shown} write={write} />
}

export function RepeatsField({ anchor }: { anchor: HTMLElement | null }) {
  const actions = useEditorActions()
  const shown = useEditorState((state) =>
    endingToken(endingAt(state.draft, chosenBars(state).from)),
  )
  const write = (text: string) => {
    const action = typedRepeat(text)
    if (action) actions.dispatch(action)
    return action !== null
  }
  return <TypedField anchor={anchor} kind="repeats" shown={shown} write={write} />
}

export function OrnamentsField({ anchor }: { anchor: HTMLElement | null }) {
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(ornamentsCode)
  const write = (text: string) => {
    const typed = typedOrnament(text)
    if (!typed) return false
    markDispatch(...typed)
    return true
  }
  return <TypedField anchor={anchor} kind="ornaments" shown={shown} write={write} />
}

export function TechniquesField({ anchor }: { anchor: HTMLElement | null }) {
  const store = useEditorStore()
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(techniquesCode)
  const write = (text: string): boolean | Refusal => {
    const action = typedTechnique(text)
    if (!action) return false
    if (action.type === 'mark' && !markFits(store.getState(), action.mark)) return 'chooseNote'
    markDispatch(action)
    return true
  }
  return <TypedField anchor={anchor} kind="techniques" shown={shown} write={write} />
}
