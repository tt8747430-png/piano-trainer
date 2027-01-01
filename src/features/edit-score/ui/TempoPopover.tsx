import { MusicSign, TempoPicker, type TempoValue } from '@piano/ui/music'
import { useState, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { PIECE_TEMPO } from '@/entities/piece'
import {
  aroundTempo,
  beatUnit,
  marksRange,
  TEMPO_LOOKS,
  tempoFlagsOf,
  tempoMark,
  tempoUnitsFor,
  unitNote,
  type Meter,
  type TempoLook,
  type TempoUnit,
  type Tick,
} from '@piano/music'
import { Button, Choice, Sheet } from '@piano/ui'
import { tempoHere, tempoMarkedAt } from '../model/caret-marks'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { openLook } from '../model/open-layout'
import { useHearTempo } from './use-hear-tempo'

interface TempoChangeSet {
  readonly mark: number
  readonly upTo: number | null
}

const CHANGE = { low: 20, high: 400 } as const

function markRange(unit: TempoUnit, meter: Meter) {
  return {
    low: Math.ceil(tempoMark(PIECE_TEMPO.min, unit, meter)),
    high: Math.floor(tempoMark(PIECE_TEMPO.max, unit, meter)),
  }
}

interface SongTempo extends Required<TempoValue> {
  readonly look: TempoLook
}

const sameTempo = (a: SongTempo, b: SongTempo) =>
  a.mark === b.mark &&
  a.unit === b.unit &&
  a.text === b.text &&
  a.upTo === b.upTo &&
  a.look === b.look

function Printed({ tempo: { mark, unit, upTo, look } }: { tempo: SongTempo }) {
  const { before, after } = aroundTempo(tempoFlagsOf(look))
  return (
    <span className="whitespace-nowrap">
      {before}
      <MusicSign sign={{ note: unit }} /> = {marksRange(mark, upTo ?? undefined)}
      {after}
    </span>
  )
}

export function TempoPopover({ trigger }: { trigger: ReactElement }) {
  const { t } = useTranslation(['editor', 'common'])
  const { actions } = useScoreEditorContext()
  const meter = useEditorState((state) => state.draft.meter)
  const unit = useEditorState((state) => state.draft.tempoUnit ?? beatUnit(state.draft.meter))
  const mark = useEditorState((state) => tempoMark(state.draft.tempo, unit, state.draft.meter))
  const text = useEditorState((state) => state.draft.tempoText ?? null)
  const upTo = useEditorState((state) =>
    state.draft.tempoTo === undefined
      ? null
      : tempoMark(state.draft.tempoTo, unit, state.draft.meter),
  )
  const look = useEditorState((state) => openLook(state).tempoLook)
  const hearTempo = useHearTempo()
  const written: SongTempo = { mark, unit, text, upTo, look }
  const [staged, setStaged] = useState<SongTempo | null>(null)
  const tempo = staged ?? written
  const words = tempo.text?.trim() ?? ''
  const shown = tempo.look === 'words' && !words ? 'mark' : tempo.look
  return (
    <Sheet
      laptop="popover"
      align="center"
      width="w-80"
      title={t('song.tempo')}
      heading={
        <>
          {words} {shown === 'words' ? null : <Printed tempo={{ ...tempo, look: shown }} />}
        </>
      }
      button={trigger}
      onOpenChange={() => setStaged(null)}
      apply={{
        label: t('tempo.save'),
        reason: sameTempo(tempo, written) ? t('common:notYet.change') : undefined,
        onApply: () =>
          actions.dispatch({
            type: 'tempo',
            mark: tempo.mark,
            unit: tempo.unit,
            text: words || null,
            to: tempo.upTo,
            look: tempo.look,
          }),
      }}
    >
      <TempoPicker
        value={tempo}
        beats={tempoUnitsFor(meter).map((each) => ({ unit: each, ...markRange(each, meter) }))}
        {...markRange(tempo.unit, meter)}
        onHear={hearTempo}
        onChange={setStaged}
      />
      <Choice
        label={t('tempo.shown')}
        value={shown}
        options={TEMPO_LOOKS.filter((each) => each !== 'words' || words).map((each) =>
          each === 'words' || each === 'hidden'
            ? { value: each, label: t(each === 'words' ? 'tempo.wordsOnly' : 'tempo.hidden') }
            : {
                value: each,
                label: `${aroundTempo(tempoFlagsOf(each)).before}${unitNote(tempo.unit)} = ${tempo.mark}`,
                face: <Printed tempo={{ ...tempo, upTo: null, look: each }} />,
              },
        )}
        onChange={(next) => setStaged({ ...tempo, look: next })}
      />
    </Sheet>
  )
}

export function TempoChangePopover({
  trigger,
  opens = 'press',
  at,
}: {
  trigger: ReactElement
  opens?: 'press' | 'double-press'
  at?: Tick | undefined
}) {
  const { t } = useTranslation(['editor', 'common'])
  const { actions } = useScoreEditorContext()
  const unit = useEditorState((state) => tempoHere(state, at).unit)
  const here = useEditorState((state) => tempoHere(state, at).mark)
  const marked = useEditorState((state) => tempoMarkedAt(state, at)?.tempo)
  const upToMarked = useEditorState((state) => tempoMarkedAt(state, at)?.to)
  const hearTempo = useHearTempo()
  const [open, setOpen] = useState(false)
  const [staged, setStaged] = useState<TempoChangeSet | null>(null)
  const { mark, upTo } = staged ?? { mark: here, upTo: upToMarked ?? null }
  const change = (next: boolean) => {
    setOpen(next)
    setStaged(null)
  }
  return (
    <Sheet
      laptop="popover"
      align="center"
      width="w-80"
      title={t('tempo.change')}
      button={trigger}
      opens={opens}
      open={open}
      onOpenChange={change}
      apply={{
        label: t('tempo.save'),
        reason:
          mark === marked && upTo === (upToMarked ?? null) ? t('common:notYet.change') : undefined,
        onApply: () =>
          actions.dispatch({ type: 'tempoChange', tempo: mark, to: upTo, keepsWords: true, at }),
      }}
    >
      <TempoPicker
        value={{ mark, unit, upTo }}
        low={CHANGE.low}
        high={CHANGE.high}
        onHear={hearTempo}
        onChange={(next) => setStaged({ mark: next.mark, upTo: next.upTo })}
      />
      {marked === undefined ? null : (
        <Button
          tone="destructive-ghost"
          className="self-start"
          onClick={() => {
            actions.dispatch({ type: 'tempoChange', tempo: null, at })
            change(false)
          }}
        >
          {t('tempo.delete')}
        </Button>
      )}
    </Sheet>
  )
}
