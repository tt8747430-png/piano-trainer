import { useReportError } from '@piano/ui/lib'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ArrangerStatus } from '@/shared/api/midi'
import {
  arrangerCues,
  clocksPerBeat,
  isIntro,
  mainOf,
  SECTION,
  sectionControl,
  type ChordSheet,
} from '@piano/music/arrangement'
import { beatsPerBar, type Meter } from '@piano/music'
import { PLAY_DELAY } from '@/shared/api/audio'
import { useServices } from '@/shared/lib/services'

const MIDI_START = [0xfa] as const
const MIDI_STOP = [0xfc] as const
const MIDI_CLOCK = [0xf8] as const
const CLOCK_AHEAD_MS = 120
const CLOCK_EVERY_MS = 25
const ENDING_BARS = 8

interface ArrangerLink {
  readonly status: ArrangerStatus | null
  readonly section: number | null
  readonly waiting: boolean
  readonly reports: boolean
  running(): boolean
  start(at: number, bar: number, pressed: readonly number[]): void
  startWithIntro(pressed: readonly number[], main: (at: number) => void): void
  pace(at: number, tempo: number): void
  bar(bar: number, at: number): void
  stop(ending?: boolean): void
  press(section: number): void
  reconnect(): void
}

interface Pace {
  readonly at: number
  readonly gap: number
}

interface Clock {
  next: number
  gap: number
  readonly paces: Pace[]
  timer: ReturnType<typeof setInterval> | null
  until: number | null
  started: number | null
}

const clockGap = (tempo: number, meter: Meter): number => 60_000 / (tempo * clocksPerBeat(meter))

function takePaces(clock: Clock) {
  for (let pace = clock.paces[0]; pace && pace.at <= clock.next; pace = clock.paces[0]) {
    clock.paces.shift()
    clock.next = pace.at + ((clock.next - pace.at) / clock.gap) * pace.gap
    clock.gap = pace.gap
  }
}

export function useArrangerFollow(
  sheet: ChordSheet,
  on: boolean,
  tempo: number,
  loop: number | null,
): ArrangerLink {
  const { arranger, audio } = useServices()
  const report = useReportError()
  const cues = useMemo(() => arrangerCues(sheet, loop), [sheet, loop])
  const { meter } = sheet
  const [status, setStatus] = useState<ArrangerStatus | null>(null)
  const [section, setSection] = useState<number | null>(null)
  const [waiting, setWaiting] = useState(false)
  const clock = useRef<Clock>({
    next: 0,
    gap: 0,
    paces: [],
    timer: null,
    until: null,
    started: null,
  })
  const onMain = useRef<((at: number) => void) | null>(null)
  const plan = useRef({ cues, tempo, meter })
  useLayoutEffect(() => {
    plan.current = { cues, tempo, meter }
    if (onMain.current || clock.current.until !== null) clock.current.gap = clockGap(tempo, meter)
  }, [cues, tempo, meter])
  const [reports, setReports] = useState(false)
  const connect = useRef<() => void>(() => undefined)

  const send = useCallback(
    (sections: readonly number[], at?: number) =>
      sections.forEach((ss) => {
        arranger.send(sectionControl(ss), at)
        setSection(ss)
      }),
    [arranger],
  )
  const halt = useCallback(() => {
    const each = clock.current
    if (each.timer) clearInterval(each.timer)
    clock.current = { ...each, timer: null, until: null }
    onMain.current = null
    setWaiting(false)
  }, [])

  useEffect(() => {
    if (!on) return
    const offStatus = arranger.onStatus((linked) => {
      setStatus(linked)
      if (linked.state !== 'connected') halt()
      if (linked.state === 'failed') report(linked.error, window.location.pathname)
    })
    const offTransport = arranger.onTransport((event) => {
      if (event.kind === 'section') {
        setReports(true)
        setSection(event.section)
        const main = onMain.current
        if (main && mainOf(event.section) !== null && !isIntro(event.section)) {
          onMain.current = null
          setWaiting(false)
          main(audio.audioTimeAt(event.time))
        }
      } else if (event.kind === 'stop' && clock.current.until !== null) halt()
    })
    connect.current = () => void arranger.connect()
    connect.current()
    return () => {
      if (clock.current.timer) arranger.send(MIDI_STOP)
      halt()
      offStatus()
      offTransport()
      arranger.disconnect()
      setStatus(null)
      setSection(null)
    }
  }, [on, arranger, audio, send, halt, report])

  const opening = cues.start.join(',')
  useEffect(() => {
    if (on && status?.state === 'connected' && !clock.current.timer)
      send(opening.split(',').filter(Boolean).map(Number))
  }, [on, status, opening, send])

  const acts = useMemo(() => {
    const toPage = (at: number) => {
      const now = performance.now()
      return now + (at - audio.audioTimeAt(now)) * 1000
    }
    const run = (at: number, opening: readonly number[]) => {
      halt()
      send(opening)
      const { tempo, meter } = plan.current
      const each: Clock = {
        next: at,
        gap: clockGap(tempo, meter),
        paces: [],
        timer: null,
        until: null,
        started: null,
      }
      const pump = () => {
        const horizon = performance.now() + CLOCK_AHEAD_MS
        while (each.next <= horizon) {
          takePaces(each)
          if (each.until !== null && each.next >= each.until) {
            halt()
            arranger.send(MIDI_STOP)
            return
          }
          if (each.started === null) {
            each.started = each.next
            arranger.send(MIDI_START, each.next)
          }
          arranger.send(MIDI_CLOCK, each.next)
          each.next += each.gap
        }
      }
      clock.current = each
      pump()
      each.timer = setInterval(pump, CLOCK_EVERY_MS)
    }
    return {
      running: () => clock.current.timer !== null && clock.current.until === null,
      start(begin: number, bar: number, pressed: readonly number[]) {
        const main = plan.current.cues.mains[bar]
        run(toPage(begin), [
          ...(main ? [SECTION.main[main]] : []),
          ...pressed.filter((ss) => !isIntro(ss)),
        ])
      },
      startWithIntro(pressed: readonly number[], main: (at: number) => void) {
        run(toPage(audio.now() + PLAY_DELAY), [...plan.current.cues.start, ...pressed])
        onMain.current = main
        setWaiting(true)
      },
      pace(at: number, tempo: number) {
        const gap = clockGap(tempo, plan.current.meter)
        const last = clock.current.paces.at(-1)?.gap ?? clock.current.gap
        if (clock.current.timer && gap !== last) clock.current.paces.push({ at: toPage(at), gap })
      },
      bar(bar: number, at: number) {
        if (clock.current.timer) send(plan.current.cues.bars[bar] ?? [], toPage(at))
      },
      stop(ending = false) {
        if (!clock.current.timer || clock.current.until !== null) return
        if (ending) {
          const { tempo, meter } = plan.current
          clock.current.until =
            performance.now() + (60_000 / tempo) * beatsPerBar(meter) * ENDING_BARS
          return
        }
        const { started } = clock.current
        halt()
        arranger.send(MIDI_STOP, Math.max(started ?? 0, performance.now()))
        send(plan.current.cues.start)
      },
      press(ss: number) {
        send([ss])
      },
      reconnect: () => connect.current(),
    }
  }, [arranger, audio, send, halt])

  return { status, section, waiting, reports, ...acts }
}
