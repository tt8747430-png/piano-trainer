import { useSearch } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useState } from 'react'
import { isOwnSongId, selectOwnSong, usePiecesStoreApi, type PieceId } from '@/entities/piece'
import { useProgressStoreApi } from '@/entities/progress'
import {
  selectRecorder,
  useSettings,
  useSettingsStoreApi,
  type RecorderCountIn,
} from '@/entities/settings'
import {
  feedbackOf,
  midiFile,
  quantise,
  quantisePedal,
  selectRoomLeft,
  takeFileName,
  useTakesStoreApi,
  type Take,
  type TakeId,
  type HandSplit,
  type QuantiseChoice,
} from '@/entities/take'
import { deleteTake, saveTake } from '@/features/manage-takes'
import { recordTakeAccuracy } from '@/features/record-practised'
import {
  useRecorder,
  type Along,
  type RecorderProgressSource,
  type RecorderStage,
} from '@/features/record-take'
import {
  barAt,
  barsOf,
  takeParts,
  type Draft,
  type EditorStore,
  type TakeInto,
} from '@/features/score-editor'
import { downloadFile, useSetSearch } from '@/shared/lib'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import type { Duration } from '@/shared/lib/notation'
import type { GridBar } from '@/shared/lib/schedule'
import type { EditSearch } from './edit-search'
import { arrangeDraft } from './arrange-draft'
import { hasTune, tuneOf } from './tune'

interface WriteChoice {
  readonly into: TakeInto
  readonly split: HandSplit
  readonly grid: Duration
  readonly notate: QuantiseChoice
  readonly overdub: boolean
}

export interface WrittenBars {
  readonly first: number
  readonly last: number
}

export type TakesPage =
  | { readonly kind: 'takes'; readonly nothingPlayed: boolean }
  | { readonly kind: 'write'; readonly id: TakeId }

export const TAKES_PAGE: TakesPage = { kind: 'takes', nothingPlayed: false }

export interface EditorTakes {
  readonly pieceId: PieceId
  readonly stage: RecorderStage
  readonly progress: RecorderProgressSource
  readonly fromBar: number
  readonly open: boolean
  readonly page: TakesPage
  readonly show: (page: TakesPage | null) => void
  readonly asked: boolean
  readonly answered: () => void
  readonly record: () => void
  readonly recall: () => void
  readonly stop: () => void
  readonly write: (take: Take, choice: WriteChoice) => WrittenBars | null
  readonly download: (take: Take) => void
  readonly remove: (id: TakeId) => () => void
}

const gridBars = (draft: Draft): GridBar[] =>
  barsOf(draft).map(({ start, bar, section }) => {
    const meter = draft.sections[section]?.heading.meter
    return { startTick: start, beats: bar.ticks / TICKS_PER_BEAT, ...(meter ? { meter } : {}) }
  })

export function useEditorTakes(pieceId: PieceId, store: EditorStore, title: string): EditorTakes {
  const takes = useTakesStoreApi()
  const pieces = usePiecesStoreApi()
  const settings = useSettingsStoreApi()
  const progress = useProgressStoreApi()
  const search: Partial<EditSearch> = useSearch({ strict: false })
  const open = search.takes === true
  const asked = search.record === true
  const changeView = useSetSearch<EditSearch>()
  const [shown, setShown] = useState<TakesPage>(TAKES_PAGE)
  const [fromBar, setFromBar] = useState(1)

  const show = (page: TakesPage | null) => {
    if (page) setShown(page)
    if (open !== (page !== null)) changeView({ takes: page !== null })
  }

  const recorder = useRecorder((played, plan, ending) => {
    const nothingPlayed = played.notes.length === 0
    const songGone = isOwnSongId(pieceId) && !selectOwnSong(pieces.getState(), pieceId)
    let saved: TakeId | null = null
    if (!nothingPlayed && !songGone) {
      const take = {
        pieceId,
        made: Date.now(),
        tempo: plan.tempo,
        meter: plan.meter,
        fromBar: plan.from + 1,
        ...played,
      }
      saved = saveTake(takes, take)
      const { percent } = feedbackOf(arrangeDraft(store.getState().draft), { id: saved, ...take })
      recordTakeAccuracy(progress, percent)
    }
    if (ending === 'stopped')
      show(saved ? { kind: 'write', id: saved } : { kind: 'takes', nothingPlayed })
  })

  const along = useSettings(selectRecorder)
  const follow = useEffectEvent((next: Along) => recorder.along(next))
  useEffect(() => follow(along), [along])

  const planOf = (countIn: RecorderCountIn) => {
    const { draft, caret } = store.getState()
    const from = barAt(draft, caret).index
    setFromBar(from + 1)
    return {
      bars: gridBars(draft),
      meter: draft.meter,
      from,
      tempo: draft.tempo,
      room: selectRoomLeft(takes.getState()),
      tune: hasTune(draft) ? tuneOf(draft, from) : [],
      along: settings.getState().recorder,
      countIn,
    }
  }
  const start = (countIn: RecorderCountIn) => recorder.start(planOf(countIn))
  const recall = () => recorder.recall(planOf(0))
  const record = () => {
    show(null)
    start(settings.getState().recorder.countIn)
  }
  const recount = useEffectEvent((bars: RecorderCountIn) => {
    if (recorder.stage !== 'waiting' || bars === 0) return
    recorder.stop()
    start(bars)
  })
  useEffect(
    () =>
      settings.subscribe((now, before) => {
        if (now.recorder.countIn !== before.recorder.countIn) recount(now.recorder.countIn)
      }),
    [settings],
  )

  const write = (
    take: Take,
    { into, split, grid, notate, overdub }: WriteChoice,
  ): WrittenBars | null => {
    const parts = takeParts(quantise(take, grid, notate), into, split)
    const before = store.getState()
    const first = barAt(before.draft, before.caret)
    const end = parts
      .flatMap((part) => part.notes)
      .reduce((latest, n) => Math.max(latest, n.startTick + n.durationTicks), 0)
    store.dispatch({ type: 'take', parts, pedal: quantisePedal(take, grid), overdub })
    show(null)
    if (end === 0) return null
    const last = barAt(store.getState().draft, first.start + end - 1)
    return { first: first.index, last: last.index }
  }

  return {
    pieceId,
    stage: recorder.stage,
    progress: recorder.progress,
    fromBar,
    open,
    page: shown,
    show,
    asked,
    answered: () => changeView({ record: false }),
    record,
    recall,
    stop: recorder.stop,
    write,
    download: (take) => downloadFile(midiFile(take), takeFileName(title, take.made), 'audio/midi'),
    remove: (id) => deleteTake(takes, id),
  }
}
