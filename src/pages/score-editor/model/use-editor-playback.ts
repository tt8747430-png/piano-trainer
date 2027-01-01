import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { barAt, barsOf, musicToSave, usePiecesStoreApi } from '@/entities/piece'
import { selectPlayback, useSettings } from '@/entities/settings'
import { arrangeDraft, type ScoreEditorValue } from '@/features/edit-score'
import { withLiveTempo, writtenTicks, type PlayerStaves } from '@/features/playback'
import type { PlayHandle } from '@/shared/api/audio'
import { audibleHands, schedule, type Scheduled } from '@/shared/lib/schedule'
import { usePlayback, useServices } from '@/shared/lib/services'
import type { Tick } from '@piano/music'
import { useLatestCallback } from '@piano/ui/lib'
import { heardSounds } from './heard-staves'
import { playedFrom, soundingFrom } from './played-from'

export function useEditorPlayback(
  store: ScoreEditorValue['store'],
  songId: string,
  staves: PlayerStaves,
) {
  const pieces = usePiecesStoreApi()
  const playback = usePlayback<'piece'>()
  const { audio } = useServices()
  const [pass, setPass] = useState<Scheduled | null>(null)
  const [speed, setSpeed] = useState(1)
  const [click, setClick] = useState(false)
  const [looping, setLooping] = useState(false)
  const { countdown, repeats, repeatsAfterJump, espressivo, rubato, balance, finalGap } =
    useSettings(selectPlayback)
  const [written, setWritten] = useState<((tick: Tick) => Tick) | null>(null)
  const startedAt = useRef<Tick | null>(null)
  const sounds = () => {
    const { draft, caret, selection } = store.getState()
    if (musicToSave(draft) === null) return []
    const bar = barAt(draft, caret)
    startedAt.current = caret
    const span = selection
      ? {
          from: Math.min(selection.anchor.from, selection.head.from),
          to: Math.max(selection.anchor.to, selection.head.to),
        }
      : { from: bar.start, to: barsOf(draft)[bar.index + 1]?.start ?? Number.MAX_SAFE_INTEGER }
    const unfold = repeats && !looping
    const arranged = arrangeDraft(draft, { unfold, again: repeatsAfterJump })
    const live = pieces.getState().liveTempo?.[songId]
    const starts = barsOf(draft).map((each) => each.start)
    const performance = withLiveTempo(arranged, live, starts)
    const played = schedule(performance, {
      tempo: draft.tempo * speed,
      hands: audibleHands('both'),
      fromTick: looping
        ? span.from
        : soundingFrom(
            performance.notes,
            unfold ? playedFrom(performance, bar.index, bar.start) : bar.start,
          ),
      ...(looping ? { toTick: span.to } : {}),
      countIn: countdown !== 'none',
      metronome: click,
      espressivo,
      rubato,
      balance,
      finalGap,
    })
    setPass(played)
    setWritten(() => (unfold ? writtenTicks(performance, starts) : null))
    return heardSounds(played.sounds, staves)
  }
  const wanted = useRef(false)
  const togglePlay = () => {
    wanted.current = playback.playing !== 'piece'
    playback.toggle('piece', sounds)
  }
  const replay = () => {
    const from = startedAt.current
    if (from === null) return togglePlay()
    store.dispatch({ type: 'place', tick: from, layer: store.getState().layer })
    wanted.current = true
    playback.start('piece', sounds())
  }
  const playFromStart = () => {
    store.dispatch({ type: 'place', tick: 0, layer: store.getState().layer })
    wanted.current = true
    playback.start('piece', sounds())
  }
  const { handle } = playback
  const lastPass = useRef<PlayHandle | null>(null)
  useEffect(() => {
    if (handle) lastPass.current = handle
  }, [handle])
  const onSounding = useEffectEvent(() => {
    const stopped = lastPass.current
    if (stopped === null || audio.isPlaying(stopped)) return
    lastPass.current = null
    const ranOut = audio.now() >= stopped.until
    if (ranOut && looping && wanted.current) playback.start('piece', sounds())
  })
  useEffect(() => audio.onSounding(onSounding), [audio])
  const heard = useMemo(
    () => (handle && pass ? { handle, pass, ...(written ? { written } : {}) } : null),
    [handle, pass, written],
  )

  const transport = useMemo(
    () => ({
      speed,
      setSpeed,
      click,
      setClick,
      looping,
      toggleLoop: () => setLooping((on) => !on),
    }),
    [speed, click, looping],
  )

  return {
    heard,
    playing: playback.playing === 'piece',
    sounding: playback.playing !== null,
    togglePlay: useLatestCallback(togglePlay),
    replay: useLatestCallback(replay),
    playFromStart: useLatestCallback(playFromStart),
    transport,
  }
}
