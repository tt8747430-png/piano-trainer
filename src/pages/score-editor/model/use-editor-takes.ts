import { useRouter, useSearch } from '@tanstack/react-router'
import { useCallback, useEffect, useEffectEvent, useMemo, useState } from 'react'
import { useSongsRepository, barAt, barsOf, forcesOf, type Draft } from '@/entities/piece'
import { useProgressStoreApi } from '@/entities/progress'
import {
  selectRecorder,
  useSettings,
  useSettingsStoreApi,
  type RecorderCountIn,
} from '@/entities/settings'
import {
  feedbackOf,
  quantise,
  quantisePedal,
  selectRoomLeft,
  useTakesStoreApi,
  type Take,
  type TakeId,
  takeOf,
} from '@/entities/take'
import { deleteTake, saveTake } from '@/features/manage-items'
import { recordTakeAccuracy } from '@/features/progress'
import {
  useRecorder,
  type Along,
  takeParts,
  type EditorStore,
  type EditSearch,
  TAKES_PAGE,
  type EditorTakes,
  type TakesPage,
  type WriteChoice,
  type WrittenBars,
  type EditorTarget,
  arrangeDraft,
} from '@/features/edit-score'
import { useSetSearch } from '@/shared/lib'
import { TICKS_PER_BEAT } from '@piano/music'
import { useLatestCallback } from '@piano/ui/lib'
import type { GridBar } from '@/shared/lib/schedule'
import { hasTune, tuneOf } from './tune'
import { useRecordTake } from './use-record-take'
import { downloadTake } from './use-take-download'

const gridBars = (draft: Draft): GridBar[] => {
  const forces = forcesOf(draft)
  return barsOf(draft).map(({ start, bar, index }) => {
    const meter = forces[index]?.meter ?? draft.meter
    const grouping = forces[index]?.grouping
    return {
      startTick: start,
      beats: bar.ticks / TICKS_PER_BEAT,
      ...(meter === draft.meter ? {} : { meter }),
      ...(grouping ? { grouping } : {}),
    }
  })
}

export function useEditorTakes(
  target: EditorTarget,
  store: EditorStore,
  title: string,
  onStart: () => void,
): EditorTakes {
  const pieceId = target.id
  const takes = useTakesStoreApi()
  const songs = useSongsRepository()
  const settings = useSettingsStoreApi()
  const progress = useProgressStoreApi()
  const search: Partial<EditSearch> = useSearch({ strict: false })
  const open = search.takes === true
  const asked = search.record === true
  const changeView = useSetSearch<EditSearch>()
  const router = useRouter()
  const [shown, setShown] = useState<TakesPage>(TAKES_PAGE)
  const [fromBar, setFromBar] = useState(1)
  const [fromPlayer, setFromPlayer] = useState(router.state.location.state.recordings === true)

  const show = useLatestCallback((page: TakesPage | null) => {
    if (page) setShown(page)
    if (open !== (page !== null)) changeView({ takes: page !== null })
  })

  const leave = useLatestCallback(() => {
    if (fromPlayer) router.history.back()
    else show(null)
  })

  const recorder = useRecorder((played, plan, ending) => {
    const nothingPlayed = played.notes.length === 0
    const songGone = target.kind === 'song' && !songs.item(pieceId)
    let saved: TakeId | null = null
    if (!nothingPlayed && !songGone) {
      const performance = arrangeDraft(store.getState().draft)
      const take = takeOf({ pieceId, played, plan, performance })
      saved = saveTake(takes, take)
      recordTakeAccuracy(progress, feedbackOf(performance, { id: saved, ...take }).percent)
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
  const stop = useLatestCallback(() => recorder.stop())
  const { record, recall } = useRecordTake({
    asked,
    onAnswered: () => changeView({ record: false }),
    onStart,
    record: () => {
      show(null)
      recorder.start(planOf(settings.getState().recorder.countIn))
    },
    recall: () => recorder.recall(planOf(0)),
  })
  const write = useLatestCallback(
    (take: Take, { into, split, grid, notate, overdub }: WriteChoice): WrittenBars | null => {
      const parts = takeParts(quantise(take, grid, notate), into, split)
      const before = store.getState()
      const first = barAt(before.draft, before.caret)
      const end = parts
        .flatMap((part) => part.notes)
        .reduce((latest, n) => Math.max(latest, n.startTick + n.durationTicks), 0)
      store.dispatch({ type: 'take', parts, pedal: quantisePedal(take, grid), overdub })
      setFromPlayer(false)
      show(null)
      if (end === 0) return null
      const last = barAt(store.getState().draft, first.start + end - 1)
      return { first: first.index, last: last.index }
    },
  )
  const download = useLatestCallback((take: Take) => downloadTake(take, title))
  const remove = useCallback((id: TakeId) => deleteTake(takes, id), [takes])

  const { stage, progress: recorded, elapsed } = recorder
  return useMemo(
    () => ({
      pieceId,
      stage,
      progress: recorded,
      elapsed,
      fromBar,
      open,
      page: shown,
      show,
      leave,
      record,
      recall,
      stop,
      write,
      download,
      remove,
    }),
    [
      pieceId,
      stage,
      recorded,
      elapsed,
      fromBar,
      open,
      shown,
      show,
      leave,
      record,
      recall,
      stop,
      write,
      download,
      remove,
    ],
  )
}
