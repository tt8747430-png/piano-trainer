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
} from '@/shared/lib/music'
import { Choice } from '@/shared/ui/Choice'
import { Button } from '@/shared/ui/primitives/button'
import { FieldRow, MarkStepper, TempoField, type TempoValue } from '@/shared/ui/pickers/tempo-field'
import { tempoMarkedAt } from '../model/caret-marks'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { SignPicker } from './SignPicker'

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
  const { t } = useTranslation('editor')
  return (
    <FieldRow name={t('tempo.upTo')}>
      {upTo === null ? (
        <Button
          type="button"
          variant="outline"
          disabled={mark >= high}
          onClick={() => onChange(Math.min(high, mark + RANGE_STEP))}
        >
          <Plus aria-hidden />
          {t('tempo.addRange')}
        </Button>
      ) : (
        <div className="flex items-center gap-2">
          <MarkStepper
            mark={upTo}
            low={mark + 1}
            high={high}
            label={t('tempo.upTo')}
            onChange={onChange}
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
      <TempoField
        value={value}
        units={tempoUnitsFor(meter)}
        low={low}
        high={high}
        onChange={(next) => {
          const range = markRange(next.unit, meter)
          setValue({ ...next, mark: Math.min(range.high, Math.max(range.low, next.mark)) })
        }}
      >
        <UpTo mark={value.mark} upTo={upTo} high={high} onChange={setUpTo} />
      </TempoField>
      <div className="flex min-h-11 items-center gap-3">
        <span aria-hidden className="w-24 shrink-0 text-sm">
          {t('tempo.shown')}
        </span>
        <div className="min-w-0 flex-1">
          <Choice
            label={t('tempo.shown')}
            value={look === 'words' && !words ? 'mark' : look}
            options={TEMPO_LOOKS.filter((each) => each !== 'words' || words).map((each) => ({
              value: each,
              label:
                each === 'words'
                  ? words
                  : `${words ? `${words} ` : ''}${each === 'approx' ? 'c. ' : ''}${unitNote(value.unit)} = ${value.mark}${upTo === null ? '' : `–${upTo}`}`,
            }))}
            onChange={setLook}
          />
        </div>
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
  const unit = useEditorState((state) => beatUnit(state.draft.meter))
  const song = useEditorState((state) => Math.round(state.draft.tempo))
  const marked = useEditorState((state) => tempoMarkedAt(state, at))
  const [value, setValue] = useState<TempoValue>({ mark: marked ?? song, unit, text: null })
  return (
    <div className="flex flex-col gap-3">
      <TempoField
        value={value}
        units={null}
        words={false}
        low={CHANGE.low}
        high={CHANGE.high}
        onChange={setValue}
      />
      <Actions
        changed={value.mark !== marked}
        onSave={() => {
          actions.dispatch({ type: 'tempoChange', tempo: value.mark, at })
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
