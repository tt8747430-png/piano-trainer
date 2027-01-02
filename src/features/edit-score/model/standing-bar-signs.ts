import type { PlacedNote } from '@piano/music/arrangement'
import { voiceOf } from '@piano/music'
import { oncePer, sameValue } from '@/shared/lib'
import { barsOf, withEveryStaff, type Draft } from '@/entities/piece'
import { withNotesOfBar, withoutRuns } from './bar-marks'
import { withBar } from './notes'

const barMusic = oncePer((draft: Draft): readonly (readonly unknown[])[] => {
  const bars = barsOf(draft)
  const rows = bars.map((): unknown[] => [])
  const barOf = (tick: number) => {
    let [low, high] = [0, bars.length - 1]
    while (low < high) {
      const middle = (low + high + 1) >> 1
      if ((bars[middle]?.start ?? 0) <= tick) low = middle
      else high = middle - 1
    }
    return low
  }
  const placed = (startTick: number) => {
    const index = barOf(startTick)
    return { index, startTick: startTick - (bars[index]?.start ?? 0) }
  }
  withEveryStaff(draft, (notes, layer, ossia) => {
    for (const { lyrics: _lyrics, ...n } of notes) {
      const { index, startTick } = placed(n.startTick)
      rows[index]?.push([layer, ossia, { ...n, startTick }])
      const end = n.startTick + n.durationTicks
      for (let next = index + 1; (bars[next]?.start ?? end) < end; next += 1)
        rows[next]?.push([layer, ossia, n.midi, voiceOf(n), end - (bars[next]?.start ?? end)])
    }
    return [...notes]
  })
  for (const rest of draft.rests) {
    const { index, startTick } = placed(rest.startTick)
    rows[index]?.push({ ...rest, startTick })
  }
  return rows
})

function withWordsOf(draft: Draft, before: Draft): Draft {
  const words = new Map<string, PlacedNote['lyrics']>()
  const place = (layer: string, ossia: boolean, n: PlacedNote) =>
    `${layer} ${ossia} ${n.startTick} ${voiceOf(n)}`
  withEveryStaff(before, (notes, layer, ossia) => {
    for (const n of notes) if (n.lyrics) words.set(place(layer, ossia, n), n.lyrics)
    return [...notes]
  })
  if (words.size === 0) return draft
  return withEveryStaff(draft, (notes, layer, ossia) => {
    for (const n of notes) if (n.lyrics) words.delete(place(layer, ossia, n))
    return notes.map((n) => {
      const key = place(layer, ossia, n)
      const lyrics = words.get(key)
      words.delete(key)
      return lyrics ? { ...n, lyrics } : n
    })
  })
}

function withRepeatsFollowing(before: Draft, after: Draft): Draft {
  const [was, bars] = [barsOf(before), barsOf(after)]
  const inPlace =
    was.length === bars.length && bars.every(({ bar }, at) => bar.ticks === was[at]?.bar.ticks)
  return bars.reduce((now, { index, bar: { barRepeat: length } }) => {
    if (length === undefined) return now
    const pairs = Array.from({ length }, (_, part) => ({
      from: index - length + part,
      to: index + part,
    }))
    const repeats = (draft: Draft) =>
      pairs.every(({ from, to }) => sameValue(barMusic(draft)[from], barMusic(draft)[to]))
    const changed = (at: number) => !inPlace || !sameValue(barMusic(before)[at], barMusic(now)[at])
    if (repeats(now) || !pairs.some(({ from, to }) => changed(from) || changed(to))) return now
    const followed = pairs.some(({ to }) => changed(to))
      ? now
      : pairs.reduce((next, { from, to }) => withNotesOfBar(next, from, to), now)
    return repeats(followed)
      ? withWordsOf(followed, now)
      : withBar(now, index, ({ barRepeat: _sign, ...bar }) => bar)
  }, after)
}

function withRestsOverSilence(draft: Draft): Draft {
  const sounding = new Set<number>()
  barMusic(draft).forEach((music, index) => {
    if (music.some(Array.isArray)) sounding.add(index)
  })
  return barsOf(draft).reduce((now, { index, bar: { multiRest = 0 } }) => {
    const covered = Array.from({ length: multiRest }, (_, part) => index + part)
    return covered
      .filter((at) => sounding.has(at))
      .reduce((split, at) => withoutRuns(split, { from: at, to: at }), now)
  }, draft)
}

export function withStandingBarSigns(before: Draft, after: Draft): Draft {
  if (after === before) return after
  const marked = barsOf(after).some(({ bar }) => bar.barRepeat ?? bar.multiRest)
  return marked ? withRestsOverSilence(withRepeatsFollowing(before, after)) : after
}
