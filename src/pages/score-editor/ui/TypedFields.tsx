import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  beatUnit,
  TICKS_PER_BEAT,
  EXPRESSIONS,
  EXPRESSION_TEXT,
  TREMOLO_STROKES,
  CLEFS,
  type Clef,
  type Articulation,
  meterSymbol,
  parseTypedKey,
  parseTypedTempo,
  parseTypedTime,
  keySymbol,
  sameKey,
  tempoMark,
  typedTempoSaid,
} from '@/shared/lib/music'
import {
  barAt,
  barsOf,
  isHandLayer,
  meterAt,
  shownValue,
  takesTuplet,
  tupletChosen,
  type BarMarkChoice,
  type EditorAction,
} from '@/features/score-editor'
import { TUPLET_COUNTS } from '@/shared/lib/notation'
import { localText, useLocale } from '@/shared/i18n'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useClefAt } from '../model/use-clef-at'
import { useKeyAt } from '../model/use-key-at'
import { useSignatureFrom } from '../model/use-signature-from'
import { SheetField } from './SheetField'
import { tempoAtCaret } from '../model/caret-marks'

type Typed = {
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

function TypedField({ anchor, kind, shown, write, hint }: Typed & { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { view } = useScoreEditorContext()
  const at = useEditorState((state) => `${state.layer} ${state.caret}`)
  const [text, setText] = useState(shown)
  const close = () => view.openField(null)
  return (
    <SheetField
      kind={kind}
      anchor={anchor}
      label={t(`typed.${kind}`)}
      text={text}
      onText={setText}
      at={at}
      maxLength={40}
      hint={hint}
      onGo={() => {
        if ((kind !== 'section' && text.trim() === '') || write(text)) close()
      }}
      onClose={close}
    />
  )
}

export function TempoField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions, store } = useScoreEditorContext()
  const shown = useEditorState(({ draft }) => {
    const unit = draft.tempoUnit ?? beatUnit(draft.meter)
    return typedTempoSaid(
      Math.round(tempoMark(draft.tempo, unit, draft.meter)),
      unit,
      draft.tempoText,
    )
  })
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const typed = parseTypedTempo(text)
    if (!typed) return false
    const { draft } = store.getState()
    const unit = typed.unit ?? draft.tempoUnit ?? beatUnit(draft.meter)
    const mark =
      typed.mark ?? Math.round(tempoMark(tempoAtCaret(store.getState()), unit, draft.meter))
    actions.dispatch({ type: 'tempo', mark, unit, text: typed.text })
    return true
  }
  return <TypedField anchor={anchor} kind="tempo" shown={shown} write={write} />
}

export function KeyField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions } = useScoreEditorContext()
  const { from, song } = useSignatureFrom()
  const key = useKeyAt()
  const shown = keySymbol(key)
  const write = (text: string) => {
    const next = parseTypedKey(text)
    if (!next) return false
    if (!sameKey(next, key))
      actions.dispatch(
        song ? { type: 'settings', key: next } : { type: 'sectionKey', bar: from, key: next },
      )
    return true
  }
  return <TypedField anchor={anchor} kind="key" shown={shown} write={write} />
}

export function TimeField({ anchor }: { anchor: HTMLElement | null }) {
  const { actions } = useScoreEditorContext()
  const { from } = useSignatureFrom()
  const shown = useEditorState(({ draft }) => {
    const bar = barsOf(draft)[from]
    return bar ? meterAt(draft, bar.start) : draft.meter
  })
  const write = (text: string) => {
    if (text.trim() === shown) return true
    const typed = parseTypedTime(text)
    if (!typed) return false
    actions.dispatch({
      type: 'time',
      bar: from,
      time: {
        meter: typed.meter,
        ...(meterSymbol(typed.meter) !== null ? { timeSymbol: typed.symbol } : {}),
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
  const detail = useEditorState(({ draft }) => draft.sections[section]?.heading.detail)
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

const TYPED_HOLDS: Readonly<Record<string, Articulation>> = {
  fermata: 'fermata',
  shortfermata: 'fermata-short',
  longfermata: 'fermata-long',
  ',': 'breath',
  breath: 'breath',
  '//': 'caesura',
  caesura: 'caesura',
  thickcaesura: 'caesura-thick',
  shortcaesura: 'caesura-short',
}

export function HoldsField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const articulation =
      TYPED_HOLDS[
        text
          .trim()
          .toLowerCase()
          .replace(/[\s-]+/g, '')
      ]
    if (!articulation) return false
    actions.dispatch({ type: 'mark', mark: { kind: 'articulation', articulation } })
    return true
  }
  return (
    <TypedField anchor={anchor} kind="holds" shown="" write={write} hint={t('typedHint.holds')} />
  )
}

const typedName = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '')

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

export function ClefField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const { staff, bar, to, current } = useClefAt()
  const write = (text: string) => {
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
    <TypedField anchor={anchor} kind="clef" shown="" write={write} hint={t('typedHint.clef')} />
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
    const choice =
      TYPED_REPEATS[
        text
          .trim()
          .toLowerCase()
          .replace(/[\s.-]+/g, '')
      ]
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

const TYPED_ORNAMENTS: Readonly<Record<string, EditorAction>> = {
  tr: { type: 'mark', mark: { kind: 'ornament', ornament: 'trill' } },
  trill: { type: 'mark', mark: { kind: 'ornament', ornament: 'trill' } },
  trillline: { type: 'line', line: 'trill-line' },
  mordent: { type: 'mark', mark: { kind: 'ornament', ornament: 'mordent' } },
  longmordent: { type: 'mark', mark: { kind: 'ornament', ornament: 'long-mordent' } },
  invmordent: { type: 'mark', mark: { kind: 'ornament', ornament: 'lower-mordent' } },
  lowermordent: { type: 'mark', mark: { kind: 'ornament', ornament: 'lower-mordent' } },
  turn: { type: 'mark', mark: { kind: 'ornament', ornament: 'turn' } },
  invturn: { type: 'mark', mark: { kind: 'ornament', ornament: 'inverted-turn' } },
  invertedturn: { type: 'mark', mark: { kind: 'ornament', ornament: 'inverted-turn' } },
  arp: { type: 'mark', mark: { kind: 'arpeggio', arpeggio: true } },
  arpup: { type: 'mark', mark: { kind: 'arpeggio', arpeggio: 'up' } },
  arpdown: { type: 'mark', mark: { kind: 'arpeggio', arpeggio: 'down' } },
  gliss: { type: 'line', line: 'gliss' },
  scoop: { type: 'mark', mark: { kind: 'articulation', articulation: 'scoop' } },
  plop: { type: 'mark', mark: { kind: 'articulation', articulation: 'plop' } },
  doit: { type: 'mark', mark: { kind: 'articulation', articulation: 'doit' } },
  fall: { type: 'mark', mark: { kind: 'articulation', articulation: 'fall' } },
  buzz: { type: 'mark', mark: { kind: 'ornament', ornament: 'buzz-roll' } },
  ...Object.fromEntries(
    TREMOLO_STROKES.map((strokes) => [
      '/'.repeat(strokes),
      { type: 'mark', mark: { kind: 'ornament', ornament: `tremolo-${strokes}` } },
    ]),
  ),
}

export function OrnamentsField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const action =
      TYPED_ORNAMENTS[
        text
          .trim()
          .toLowerCase()
          .replace(/[\s.-]+/g, '')
      ]
    if (!action) return false
    actions.dispatch(action)
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="ornaments"
      shown=""
      write={write}
      hint={t('typedHint.ornaments')}
    />
  )
}

const techniqueName = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[\s.-]+/g, '')

const TYPED_TECHNIQUES: Readonly<Record<string, EditorAction>> = {
  ...Object.fromEntries(
    EXPRESSIONS.flatMap((expression) => {
      const action = { type: 'mark', mark: { kind: 'expression', expression } }
      return [
        [techniqueName(expression), action],
        [techniqueName(EXPRESSION_TEXT[expression]), action],
      ]
    }),
  ),
  tempoi: { type: 'mark', mark: { kind: 'expression', expression: 'tempo-primo' } },
  tempo1: { type: 'mark', mark: { kind: 'expression', expression: 'tempo-primo' } },
  ped: { type: 'mark', mark: { kind: 'pedal', pedal: 'down' } },
  pedal: { type: 'mark', mark: { kind: 'pedal', pedal: 'down' } },
  '*': { type: 'mark', mark: { kind: 'pedal', pedal: 'up' } },
  pedchange: { type: 'mark', mark: { kind: 'pedal', pedal: 'change' } },
  upbow: { type: 'mark', mark: { kind: 'articulation', articulation: 'upbow' } },
  downbow: { type: 'mark', mark: { kind: 'articulation', articulation: 'downbow' } },
  '+': { type: 'mark', mark: { kind: 'articulation', articulation: 'stopped' } },
  o: { type: 'mark', mark: { kind: 'articulation', articulation: 'open' } },
}

export function TechniquesField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const write = (text: string) => {
    const action = TYPED_TECHNIQUES[techniqueName(text)]
    if (!action) return false
    actions.dispatch(action)
    return true
  }
  return (
    <TypedField
      anchor={anchor}
      kind="techniques"
      shown=""
      write={write}
      hint={t('typedHint.techniques')}
    />
  )
}
