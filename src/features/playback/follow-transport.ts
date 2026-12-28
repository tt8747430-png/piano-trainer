import { TICKS_PER_BEAT, type Midi, type Tick } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import type { AudioOutput, SoundGain, SoundPan } from '@/shared/api/audio'
import { beatGroupSounds, type Audible } from '@/shared/lib/schedule'
import { steadyTicker } from '@/shared/lib/ticker'
import { followerAt, followNote, reachedTick, soundsAt } from './tempo-follower'
import type { Transport } from './transport'

const FOLLOW_INTERVAL_MS = 25
const AHEAD = 0.05

interface FollowOptions {
  readonly tempo: number
  readonly practised: (note: Performance['notes'][number]) => boolean
  readonly heard: () => Audible
  readonly passage: { readonly from: Tick; readonly to: Tick }
  readonly from: Tick
  readonly again: boolean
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

export function startFollowing(
  audio: Pick<AudioOutput, 'now' | 'play' | 'stop'>,
  performance: Performance,
  { tempo, practised, heard, passage, from, again, gain, pan }: FollowOptions,
  on: FollowEvents,
): FollowingTransport {
  const groups = performance.beatGroups.flatMap(({ tick, notes }, index) =>
    tick >= passage.from && tick < passage.to ? [{ tick, notes, index }] : [],
  )
  const onsetsFrom = (first: Tick) =>
    groups.flatMap(({ tick, notes }) => {
      const keys = notes.flatMap((index) => {
        const note = performance.notes[index]
        return note && practised(note) ? [note.midi] : []
      })
      return tick >= first && keys.length > 0 ? [{ tick, keys }] : []
    })
  const waitingAt = (first: Tick) => groups.filter(({ tick }) => tick >= first)

  let follower = followerAt(onsetsFrom(from), tempo, { tick: from, time: audio.now() })
  let left = waitingAt(from)
  let sounding = tempo

  const playDue = () => {
    const now = audio.now()
    const reached = reachedTick(follower, now + AHEAD)
    const next = follower.onsets[follower.at + 1]?.tick ?? Infinity
    const waits = left.findIndex(({ tick }) => tick > reached || tick >= next)
    const due = waits === -1 ? left : left.slice(0, waits)
    left = left.slice(due.length)
    for (const { tick, index } of due) {
      if (tick < follower.from.tick) continue
      const sounds = beatGroupSounds(performance, index, { tempo: sounding, hands: heard() })
      audio.play(sounds, Math.max(now, soundsAt(follower, tick)), gain, pan)
    }
    const last = due.at(-1)
    if (last) on.reach(last.index)
  }

  const follow = () => {
    playDue()
    if (left.length > 0 || reachedTick(follower, audio.now()) < passage.to) return
    if (!again) {
      stopTicking()
      on.end()
      return
    }
    follower = followerAt(onsetsFrom(passage.from), sounding, {
      tick: passage.from,
      time: soundsAt(follower, passage.to),
    })
    left = waitingAt(passage.from)
    playDue()
  }
  const stopTicking = steadyTicker(FOLLOW_INTERVAL_MS)(follow)

  return {
    stop() {
      stopTicking()
      audio.stop()
    },
    tickAt: (time) => reachedTick(follower, time),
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
