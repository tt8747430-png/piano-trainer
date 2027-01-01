import { useReportError } from '@piano/ui/lib'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ArrangerStatus } from '@/shared/api/midi'
import {
  arrangerCues,
  CLOCKS_PER_BEAT,
  isIntro,
  mainOf,
  sectionControl,
  type ChordSheet,
} from '@piano/music/arrangement'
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
  start(at: number, tempo: number, pressed: readonly number[], main: (at: number) => void): void
  soon(): number
  bar(bar: number, at: number): void
  stop(ending?: boolean): void
  press(section: number): void
  reconnect(): void
}

interface Clock {
  next: number
  gap: number
  timer: ReturnType<typeof setInterval> | null
  until: number | null
}

export function useArrangerFollow(sheet: ChordSheet, on: boolean, tempo: number): ArrangerLink {
  const { arranger, audio } = useServices()
  const report = useReportError()
  const cues = useMemo(() => arrangerCues(sheet), [sheet])
  const [status, setStatus] = useState<ArrangerStatus | null>(null)
  const [section, setSection] = useState<number | null>(null)
  const [waiting, setWaiting] = useState(false)
  const plan = useRef(cues)
  useEffect(() => {
    plan.current = cues
  }, [cues])
  const clock = useRef<Clock>({ next: 0, gap: 0, timer: null, until: null })
  const reports = useRef(false)
  const onMain = useRef<((at: number) => void) | null>(null)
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
      if (linked.state === 'failed') report(linked.error, window.location.pathname)
    })
    const offTransport = arranger.onTransport((event) => {
      if (event.kind === 'section') {
        reports.current = true
        setSection(event.section)
        const main = onMain.current
        if (main && mainOf(event.section) !== null && !isIntro(event.section)) {
          onMain.current = null
          setWaiting(false)
          main(audio.audioTimeAt(event.time))
        }
      } else if (event.kind === 'stop' && clock.current.until !== null) halt()
    })
    connect.current = () =>
      void arranger.connect().then((linked) => {
        if (linked.state === 'connected') send(plan.current.start)
      })
    connect.current()
    return () => {
      if (clock.current.timer) arranger.send(MIDI_STOP)
      halt()
      offStatus()
      offTransport()
      arranger.disconnect()
      setSection(null)
    }
  }, [on, arranger, audio, send, halt, report])

  const opening = cues.start.join(',')
  useEffect(() => {
    if (on && status?.state === 'connected' && !clock.current.timer)
      opening
        .split(',')
        .filter(Boolean)
        .forEach((ss) => arranger.send(sectionControl(Number(ss))))
  }, [on, status, opening, arranger])

  useEffect(() => {
    clock.current.gap = 60_000 / (tempo * CLOCKS_PER_BEAT)
  }, [tempo])

  const acts = useMemo(() => {
    const toPage = (at: number) => {
      const now = performance.now()
      return now + (at - audio.audioTimeAt(now)) * 1000
    }
    return {
      start(begin: number, pace: number, pressed: readonly number[], main: (at: number) => void) {
        halt()
        const at = toPage(begin)
        const opening = [...plan.current.start, ...pressed]
        send(opening)
        if (opening.some(isIntro) && reports.current) {
          onMain.current = main
          setWaiting(true)
        }
        arranger.send(MIDI_START, at)
        const each: Clock = {
          next: at,
          gap: 60_000 / (pace * CLOCKS_PER_BEAT),
          timer: null,
          until: null,
        }
        const pump = () => {
          const horizon = performance.now() + CLOCK_AHEAD_MS
          while (each.next <= horizon) {
            if (each.until !== null && each.next >= each.until) {
              halt()
              arranger.send(MIDI_STOP)
              return
            }
            arranger.send(MIDI_CLOCK, each.next)
            each.next += each.gap
          }
        }
        clock.current = each
        pump()
        each.timer = setInterval(pump, CLOCK_EVERY_MS)
      },
      soon: () => audio.now() + PLAY_DELAY,
      bar(bar: number, at: number) {
        if (clock.current.timer) send(plan.current.bars[bar] ?? [], toPage(at))
      },
      stop(ending = false) {
        if (!clock.current.timer || clock.current.until !== null) return
        if (ending) {
          clock.current.until =
            performance.now() + clock.current.gap * CLOCKS_PER_BEAT * 4 * ENDING_BARS
          return
        }
        halt()
        arranger.send(MIDI_STOP)
        send(plan.current.start)
      },
      press(ss: number) {
        send([ss])
      },
      reconnect: () => connect.current(),
    }
  }, [arranger, audio, send, halt])

  return { status, section, waiting, ...acts }
}
