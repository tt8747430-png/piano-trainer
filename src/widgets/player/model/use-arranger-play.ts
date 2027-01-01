import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import type { SongBand } from '@/entities/piece'
import type { Style } from '@/entities/pattern'
import { imitatedPlay, isIntro, SECTION } from '@piano/music/arrangement'
import type { ArrangerStatus } from '@/shared/api/midi'
import type { ArrangerTake, BoxPlace } from './engine'
import { useArrangerFollow } from './use-arranger-follow'
import { isAnotherSheet, useSectionMoves, type HeldSheet } from './section-moves'
import type { ChordTrackInHand } from './use-chord-track'
import { useChordTransport } from './use-chord-transport'

export interface ArrangerPanel {
  readonly status: ArrangerStatus | null
  readonly section: number | null
  readonly running: boolean
  readonly playable: boolean
  toggle(): void
  press(section: number): void
  reconnect(): void
}

const NO_TAKE: ArrangerTake = { start: [], presses: [] }

export interface ArrangerPlay {
  readonly playing: boolean
  readonly lit: BoxPlace | null
  readonly beat: number | null
  readonly counting: number | null
  toggle(from?: BoxPlace): void
  playFrom(place: BoxPlace): void
  readonly looped: number | null
  setLoop(section: number | null): void
  readonly panel: ArrangerPanel
  readonly device: string
}

export function useArrangerPlay({
  hand,
  style,
  settings,
  block,
  follow,
  styleName,
}: {
  hand: Pick<ChordTrackInHand, 'sheet' | 'shown' | 'history' | 'tempo'>
  style: Style
  settings: SongBand
  block: boolean
  follow: boolean
  styleName: string
}): ArrangerPlay {
  const { shown: sheet, tempo, sheet: own, history } = hand
  const [looped, setLoop] = useState<number | null>(null)
  useSectionMoves(hand, (place) => setLoop(looped === null ? null : place(looped)))
  const link = useArrangerFollow(sheet, follow, tempo)
  const connected = follow && link.status?.state === 'connected'
  const standIn = follow && !connected
  const [take, setTake] = useState<ArrangerTake>(NO_TAKE)
  const arrangerIntro = connected && sheet.sections[0]?.marks.intro != null
  const started = useRef(false)
  const early = useRef<{ bar: number; at: number }[]>([])
  const transport = useChordTransport(
    {
      sheet,
      style,
      tempo,
      settings: arrangerIntro ? { ...settings, countIn: 0 } : settings,
      block,
      loop: looped,
      ...(connected ? { silent: true } : {}),
      ...(standIn ? { arranger: take } : {}),
    },
    (bar, at) => {
      if (!connected) return
      if (started.current) link.bar(bar, at)
      else early.current.push({ bar, at })
    },
  )
  const playing = transport.playing || link.waiting
  const playable = sheet.sections.some((section) => section.bars.length > 0)

  const ran = useRef(false)
  const endsOnEnding = sheet.sections.at(-1)?.marks.ending != null
  const { stop: stopLink } = link
  useEffect(() => {
    if (ran.current && !transport.playing) {
      stopLink(endsOnEnding)
      started.current = false
      setTake((each) => ({ start: each.start.filter((ss) => !isIntro(ss)), presses: [] }))
    }
    ran.current = transport.playing
  }, [transport.playing, stopLink, endsOnEnding])

  const asked = useRef(0)
  useEffect(
    () => () => {
      asked.current++
    },
    [],
  )
  const start = (from?: BoxPlace) => {
    if (!playable) return
    early.current = []
    started.current = false
    if (!connected) {
      const ask = ++asked.current
      void transport.ready().then(() => {
        if (asked.current === ask) transport.play(from)
      })
      return
    }
    const startLink = (at: number, main: (at: number) => void) => {
      link.start(at, tempo, take.start, main)
      started.current = true
      early.current.forEach((each) => link.bar(each.bar, each.at))
      early.current = []
    }
    if (arrangerIntro && !from && looped === null) {
      startLink(link.soon(), (at) => transport.play(undefined, at))
      return
    }
    startLink(transport.play(from), () => undefined)
  }
  const stop = () => {
    asked.current++
    transport.stop()
    link.stop()
  }
  const held = useRef<HeldSheet>({ sheet: own, history })
  const sheetChanged = useEffectEvent((now: HeldSheet) => {
    if (isAnotherSheet(held.current, now)) stop()
    held.current = now
  })
  useEffect(() => sheetChanged({ sheet: own, history }), [own, history])

  const stoppedLamp = useMemo(() => {
    const opening = imitatedPlay(sheet, take.start)
    return opening.intro
      ? SECTION.intro[opening.intro]
      : opening.opening
        ? SECTION.main[opening.opening]
        : null
  }, [sheet, take.start])
  const panel: ArrangerPanel = {
    status: link.status,
    section: connected ? link.section : playing ? transport.lamp : stoppedLamp,
    running: playing,
    playable,
    toggle: () => (playing ? stop() : start()),
    press: (ss) => {
      const ending = Object.values(SECTION.ending).some((each) => each === ss)
      if (connected) {
        link.press(ss)
        if (ending && playing) {
          transport.stop()
          link.stop(true)
        }
      }
      setTake((each) =>
        playing && !connected
          ? { ...each, presses: [...each.presses, { bar: transport.nextBar(), section: ss }] }
          : playing
            ? each
            : { ...each, start: [...each.start, ss] },
      )
    },
    reconnect: link.reconnect,
  }

  return {
    playing,
    lit: transport.lit,
    beat: transport.beat,
    counting: transport.counting,
    toggle: (from) => (playing ? stop() : start(from)),
    playFrom: (place) => {
      if (playing) stop()
      start(place)
    },
    looped,
    setLoop,
    panel,
    device: link.status?.state === 'connected' ? link.status.device : styleName,
  }
}
