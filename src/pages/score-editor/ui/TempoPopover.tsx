import { useState, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { fullLayout, PIECE_TEMPO, TEMPO_LOOKS, type TempoLook } from '@/entities/piece'
import { notesOf, type EditorState } from '@/features/score-editor'
import {
  beatUnit,
  tempoMark,
  tempoUnitsFor,
  unitNote,
  type Meter,
  type TempoUnit,
} from '@/shared/lib/music'
import { Segmented } from '@/shared/ui/Segmented'
import { Button } from '@/shared/ui/primitives/button'
import { TempoField, type TempoValue } from '@/shared/ui/pickers/tempo-field'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { SignPicker } from './SignPicker'

function markRange(unit: TempoUnit, meter: Meter) {
  return {
    low: Math.ceil(tempoMark(PIECE_TEMPO.min, unit, meter)),
    high: Math.floor(tempoMark(PIECE_TEMPO.max, unit, meter)),
  }
}

const CHANGE = { low: 20, high: 400 } as const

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
  const layout = useEditorState((state) => state.draft.layout)
  const wasLook = fullLayout(layout).tempoLook
  const was: TempoValue = { unit: wasUnit, mark: wasMark, text: wasText }
  const [value, setValue] = useState<TempoValue>(was)
  const [look, setLook] = useState<TempoLook>(wasLook)
  const { low, high } = markRange(value.unit, meter)
  const { t } = useTranslation('editor')
  const words = value.text?.trim() ?? ''
  const changed =
    value.mark !== was.mark ||
    value.unit !== was.unit ||
    value.text !== was.text ||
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
      />
      <div className="flex min-h-11 items-center gap-3">
        <span aria-hidden className="w-24 shrink-0 text-sm">
          {t('tempo.shown')}
        </span>
        <div className="min-w-0 flex-1">
          <Segmented
            label={t('tempo.shown')}
            value={look === 'words' && !words ? 'mark' : look}
            options={TEMPO_LOOKS.filter((each) => each !== 'words' || words).map((each) => ({
              value: each,
              label:
                each === 'words'
                  ? words
                  : `${each === 'approx' ? 'c. ' : ''}${unitNote(value.unit)} = ${value.mark}`,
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
          })
          if (look !== wasLook)
            actions.dispatch({ type: 'layout', layout: { ...layout, tempoLook: look } })
          onDone()
        }}
      />
    </div>
  )
}

function tempoMarkedAtCaret(state: EditorState) {
  return state.layer === 'chords'
    ? undefined
    : notesOf(state.draft, state.layer).find((n) => n.startTick === state.caret)?.marks?.tempo
}

export const tempoAtCaret = (state: EditorState) => tempoMarkedAtCaret(state) ?? state.draft.tempo

function TempoChangePicker({ onDone }: { onDone: () => void }) {
  const { actions } = useScoreEditorContext()
  const unit = useEditorState((state) => beatUnit(state.draft.meter))
  const song = useEditorState((state) => Math.round(state.draft.tempo))
  const marked = useEditorState(tempoMarkedAtCaret)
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
          actions.dispatch({ type: 'tempoChange', tempo: value.mark })
          onDone()
        }}
        onDelete={
          marked === undefined
            ? undefined
            : () => {
                actions.dispatch({ type: 'tempoChange', tempo: null })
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
}: {
  trigger: ReactElement
  opens?: 'click' | 'double'
}) {
  const { t } = useTranslation('editor')
  return (
    <SignPicker title={t('tempo.change')} trigger={trigger} opens={opens}>
      {(close) => <TempoChangePicker onDone={close} />}
    </SignPicker>
  )
}
