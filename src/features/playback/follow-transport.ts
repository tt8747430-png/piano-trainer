import { TICKS_PER_BEAT, type Midi, type Tick } from '@piano/music'
import { isAsked, type Performance } from '@piano/music/arrangement'
import type { AudioOutput, SoundGain, SoundPan } from '@/shared/api/audio'
import {
  beatGroupSounds,
  placer,
  songClicks,
  type Audible,
  type ClickVoicing,
  type SwingFeel,
} from '@/shared/lib/schedule'
import { steadyTicker } from '@/shared/lib/ticker'
import { followerAt, followNote, reachedTick, soundsAt } from './tempo-follower'
import type { Transport } from './transport'

const FOLLOW_INTERVAL_MS = 25
const AHEAD = 0.05

interface FollowOptions {
  readonly tempo: number
  readonly swing?: SwingFeel
  readonly practised: (note: Performance['notes'][number]) => boolean
  readonly heard: () => Audible
  readonly passage: { readonly from: Tick; readonly to: Tick }
  readonly from: Tick
  readonly again: boolean
  readonly clicking: () => boolean
  readonly voicing?: ClickVoicing | undefined
  readonly gain?: SoundGain
  readonly pan?: SoundPan
}

interface FollowEvents {
  readonly reach: (beatGroup: number) => void
  readonly tempo: (tempo: number) => void
  readonly end: () => void
}

interface FollowingTransport extends Transport {
  note(key: Midi, time: number): void
}

const tempoOf = (pace: number) => Math.round(60 / (pace * TICKS_PER_BEAT))

function writtenTick(
  performance: Performance,
  place: (tick: Tick) => Tick,
  { from, to }: FollowOptions['passage'],
): (placed: Tick) => Tick {
  const marks = [
    from,
    ...performance.beatGroups.flatMap(({ tick }) => (tick > from && tick < to ? [tick] : [])),
    to,
  ].map((tick) => ({ tick, placed: place(tick) }))
  return (placed) => {
    const before = marks.findLastIndex((mark) => mark.placed <= placed)
    const here = marks[before]
    const next = marks[before + 1]
    if (!here || !next) return here?.tick ?? from
    const share = (placed - here.placed) / (next.placed - here.placed)
    return here.tick + share * (next.tick - here.tick)
  }
}

export function startFollowing(
  audio: Pick<AudioOutput, 'now' | 'play' | 'stop'>,
  performance: Performance,
  {
    tempo,
    swing,
    practised,
    heard,
    passage,
    from,
    again,
    clicking,
    voicing,
    gain,
    pan,
  }: FollowOptions,
  on: FollowEvents,
): FollowingTransport {
  const place = placer(performance, swing === undefined ? { tempo } : { tempo, swing })
  const groups = performance.beatGroups.flatMap(({ tick, notes }, index) =>
    tick >= passage.from && tick < passage.to ? [{ tick: place(tick), notes, index }] : [],
  )
  const ends = place(passage.to)
  const written = writtenTick(performance, place, passage)
  const onsetsFrom = (first: Tick) =>
    groups.flatMap(({ tick, notes }) => {
      const keys = notes.flatMap((index) => {
        const note = performance.notes[index]
        return note && isAsked(note) && practised(note) ? [note.midi] : []
      })
      return tick >= first && keys.length > 0 ? [{ tick, keys }] : []
    })
  const clicks = songClicks(performance, voicing)
    .filter(({ tick }) => tick < passage.to)
    .map((click) => ({ ...click, tick: place(click.tick) }))
  const waitingAt = (first: Tick) => ({
    groups: groups.filter(({ tick }) => tick >= first),
    clicks: clicks.filter(({ tick }) => tick >= first),
  })

  const begins = place(from)
  let follower = followerAt(onsetsFrom(begins), tempo, { tick: begins, time: audio.now() })
  let left = waitingAt(begins)
  let sounding = tempo
  let shown: number | undefined

  const reach = (index: number) => {
    if (index === shown) return
    shown = index
    on.reach(index)
  }

  const playDue = () => {
    const now = audio.now()
    const reached = reachedTick(follower, now + AHEAD)
    const next = follower.onsets[follower.at + 1]?.tick ?? Infinity
    const isDue = ({ tick }: { readonly tick: Tick }) => tick <= reached && tick < next
    const due = left.groups.filter(isDue)
    const beats = left.clicks.filter(isDue)
    left = {
      groups: left.groups.filter((group) => !isDue(group)),
      clicks: left.clicks.filter((click) => !isDue(click)),
    }
    for (const { tick, soundsAt: clickAt } of clicking() ? beats : []) {
      if (tick >= follower.from.tick)
        audio.play(clickAt(0), Math.max(now, soundsAt(follower, tick)), gain, pan)
    }
    for (const { tick, index } of due) {
      if (tick < follower.from.tick) continue
      const sounds = beatGroupSounds(performance, index, { tempo: sounding, hands: heard() })
      audio.play(sounds, Math.max(now, soundsAt(follower, tick)), gain, pan)
    }
    const last = due.at(-1)
    const awaited = reached >= next ? groups.find(({ tick }) => tick === next) : undefined
    const at = awaited ?? last
    if (at) reach(at.index)
  }

  const follow = () => {
    playDue()
    if (left.groups.length > 0 || reachedTick(follower, audio.now()) < ends) return
    if (!again) {
      stopTicking()
      on.end()
      return
    }
    const first = place(passage.from)
    follower = followerAt(onsetsFrom(first), sounding, {
      tick: first,
      time: soundsAt(follower, ends),
    })
    left = waitingAt(first)
    playDue()
  }
  const stopTicking = steadyTicker(FOLLOW_INTERVAL_MS)(follow)
  let stopped = false

  return {
    stop() {
      if (stopped) return
      stopped = true
      stopTicking()
      audio.stop()
    },
    tickAt: (time) => written(reachedTick(follower, time)),
    note(key, time) {
      const followed = followNote(follower, key, time)
      if (followed === follower) return
      follower = followed
      const kept = tempoOf(follower.pace)
      if (kept !== sounding) {
        sounding = kept
        on.tempo(kept)
      }
      playDue()
    },
  }
}
