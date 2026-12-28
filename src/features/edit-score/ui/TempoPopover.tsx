import { SignPicker, UnitNote, FieldRow, TempoForm, type TempoValue } from '@piano/ui/music'
import { Plus, X } from 'lucide-react'
import { useState, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { fullLayout, PIECE_TEMPO, TEMPO_LOOKS, type TempoLook } from '@/entities/piece'
import {
  beatUnit,
  tempoMark,
  tempoUnitsFor,
  unitNote,
  type Meter,
  type TempoUnit,
  type Tick,
} from '@piano/music'
import { Choice, Stepper } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { tempoHere, tempoMarkedAt } from '../model/caret-marks'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useHearTempo } from './use-hear-tempo'

function markRange(unit: TempoUnit, meter: Meter) {
  return {
    low: Math.ceil(tempoMark(PIECE_TEMPO.min, unit, meter)),
    high: Math.floor(tempoMark(PIECE_TEMPO.max, unit, meter)),
  }
}

const CHANGE = { low: 20, high: 400 } as const
const RANGE_STEP = 12

function UpTo({
  mark,
  upTo,
  high,
  onChange,
}: {
  mark: number
  upTo: number | null
  high: number
  onChange: (upTo: number | null) => void
}) {
  const { t } = useTranslation(['editor', 'music'])
  return (
    <FieldRow name={t('tempo.upTo')}>
      {upTo === null ? (
        <Button
          type="button"
          variant="outline"
          disabled={mark >= high}
          className="large-text:button-wraps"
          onClick={() => onChange(Math.min(high, mark + RANGE_STEP))}
        >
          <Plus aria-hidden />
          {t('tempo.addRange')}
        </Button>
      ) : (
        <div className="flex items-center gap-2">
          <Stepper
            typed
            look="apart"
            value={upTo}
            min={mark + 1}
            max={high}
            label={t('tempo.upTo')}
            onChange={onChange}
            decrease={t('music:tempoForm.slower')}
            increase={t('music:tempoForm.faster')}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t('tempo.clearRange')}
            title={t('tempo.clearRange')}
            className="shrink-0"
            onClick={() => onChange(null)}
          >
            <X aria-hidden />
          </Button>
        </div>
      )}
    </FieldRow>
  )
}

function Actions({
  onSave,
  onDelete,
  changed,
}: {
  onSave: () => void
  onDelete?: (() => void) | undefined
  changed: boolean
}) {
  const { t } = useTranslation('editor')
  return (
    <div className="flex items-center justify-end gap-2 pt-1">
      {onDelete ? (
        <Button variant="ghost" className="mr-auto text-destructive" onClick={onDelete}>
          {t('tempo.delete')}
        </Button>
      ) : null}
      <Button disabled={!changed} onClick={onSave}>
        {t('tempo.save')}
      </Button>
    </div>
  )
}

function TempoPicker({ onDone }: { onDone: () => void }) {
  const { actions } = useScoreEditorContext()
  const meter = useEditorState((state) => state.draft.meter)
  const wasUnit = useEditorState((state) => state.draft.tempoUnit ?? beatUnit(state.draft.meter))
  const wasMark = useEditorState((state) =>
    tempoMark(state.draft.tempo, wasUnit, state.draft.meter),
  )
  const wasText = useEditorState((state) => state.draft.tempoText ?? null)
  const wasUpTo = useEditorState((state) =>
    state.draft.tempoTo === undefined
      ? null
      : tempoMark(state.draft.tempoTo, wasUnit, state.draft.meter),
  )
  const wasLook = useEditorState((state) => fullLayout(state.draft.layouts.score).tempoLook)
  const was: TempoValue = { unit: wasUnit, mark: wasMark, text: wasText }
  const hearTempo = useHearTempo()
  const [value, setValue] = useState<TempoValue>(was)
  const [chosenUpTo, setUpTo] = useState<number | null>(wasUpTo)
  const [look, setLook] = useState<TempoLook>(wasLook)
  const { low, high } = markRange(value.unit, meter)
  const upTo =
    chosenUpTo === null || value.mark >= high
      ? null
      : Math.min(high, Math.max(value.mark + 1, chosenUpTo))
  const { t } = useTranslation('editor')
  const words = value.text?.trim() ?? ''
  const changed =
    value.mark !== was.mark ||
    value.unit !== was.unit ||
    value.text !== was.text ||
    upTo !== wasUpTo ||
    look !== wasLook
  return (
    <div className="flex flex-col gap-3">
      <TempoForm
        value={value}
        onHear={hearTempo}
        units={tempoUnitsFor(meter)}
        low={low}
        high={high}
        onChange={(next) => {
          const range = markRange(next.unit, meter)
          setValue({ ...next, mark: Math.min(range.high, Math.max(range.low, next.mark)) })
        }}
      >
        <UpTo mark={value.mark} upTo={upTo} high={high} onChange={setUpTo} />
      </TempoForm>
      <div className="flex flex-col gap-2">
        <span aria-hidden className="text-sm">
          {t('tempo.shown')}
        </span>
        <Choice
          look="rows"
          label={t('tempo.shown')}
          value={look === 'words' && !words ? 'mark' : look}
          options={TEMPO_LOOKS.filter((each) => each !== 'words' || words).map((each) => {
            if (each === 'words') return { value: each, label: words }
            const before = `${words ? `${words} ` : ''}${each === 'approx' ? 'c. ' : ''}`
            const after = ` = ${value.mark}${upTo === null ? '' : `–${upTo}`}`
            return {
              value: each,
              label: `${before}${unitNote(value.unit)}${after}`,
              face: (
                <>
                  {before}
                  <UnitNote unit={value.unit} />
                  {after}
                </>
              ),
            }
          })}
          onChange={setLook}
        />
      </div>
      <Actions
        changed={changed}
        onSave={() => {
          actions.dispatch({
            type: 'tempo',
            mark: value.mark,
            unit: value.unit,
            text: words || null,
            to: upTo,
            look,
          })
          onDone()
        }}
      />
    </div>
  )
}

function TempoChangePicker({ onDone, at }: { onDone: () => void; at?: Tick | undefined }) {
  const { actions } = useScoreEditorContext()
  const unit = useEditorState((state) => tempoHere(state, at).unit)
  const mark = useEditorState((state) => tempoHere(state, at).mark)
  const marked = useEditorState((state) => tempoMarkedAt(state, at))
  const hearTempo = useHearTempo()
  const [value, setValue] = useState<TempoValue>({ mark, unit, text: null })
  return (
    <div className="flex flex-col gap-3">
      <TempoForm
        value={value}
        onHear={hearTempo}
        units={null}
        words={false}
        low={CHANGE.low}
        high={CHANGE.high}
        onChange={setValue}
      />
      <Actions
        changed={value.mark !== marked}
        onSave={() => {
          actions.dispatch({ type: 'tempoChange', tempo: value.mark, keepsWords: true, at })
          onDone()
        }}
        onDelete={
          marked === undefined
            ? undefined
            : () => {
                actions.dispatch({ type: 'tempoChange', tempo: null, at })
                onDone()
              }
        }
      />
    </div>
  )
}

export function TempoPopover({ trigger }: { trigger: ReactElement }) {
  const { t } = useTranslation('editor')
  return (
    <SignPicker title={t('song.tempo')} trigger={trigger}>
      {(close) => <TempoPicker onDone={close} />}
    </SignPicker>
  )
}

export function TempoChangePopover({
  trigger,
  opens = 'click',
  at,
}: {
  trigger: ReactElement
  opens?: 'click' | 'double'
  at?: Tick | undefined
}) {
  const { t } = useTranslation('editor')
  return (
    <SignPicker title={t('tempo.change')} trigger={trigger} opens={opens}>
      {(close) => <TempoChangePicker onDone={close} at={at} />}
    </SignPicker>
  )
}
