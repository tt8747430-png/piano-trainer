import { barKey, barsOf, keyText, type Draft, type DraftBar } from '@/entities/piece'
import type { Key, TempoChange } from '@/shared/lib/music'

const withoutKeyChange = ({ keyChange: _was, ...bar }: DraftBar): DraftBar => bar

const withoutTempoChange = ({ tempoChange: _was, ...bar }: DraftBar): DraftBar => bar

function withBar(draft: Draft, change: (bar: DraftBar, index: number) => DraftBar): Draft {
  let at = 0
  return {
    ...draft,
    sections: draft.sections.map((section) => ({
      ...section,
      lines: section.lines.map((line) => line.map((bar) => change(bar, at++))),
    })),
  }
}

export function setBarKey(draft: Draft, index: number, key: Key): Draft {
  const placed = barsOf(draft)
  if (index < 1 || !placed[index]) return draft
  const now = keyText(key)
  if (keyText(barKey(draft, index)) === now) return draft
  const before = keyText(barKey(draft, index - 1))
  const next = placed.find(({ bar, index: at }) => at > index && bar.keyChange)
  return withBar(draft, (bar, at) => {
    if (at === index) return now === before ? withoutKeyChange(bar) : { ...bar, keyChange: key }
    if (at === next?.index && bar.keyChange && keyText(bar.keyChange) === now)
      return withoutKeyChange(bar)
    return bar
  })
}

const sameTempo = (a: TempoChange | undefined, b: TempoChange | null): boolean =>
  a?.tempo === b?.tempo && a?.unit === b?.unit && a?.text === b?.text

export function setBarTempo(draft: Draft, index: number, tempo: TempoChange | null): Draft {
  const placed = barsOf(draft)[index]
  if (index < 1 || !placed || sameTempo(placed.bar.tempoChange, tempo)) return draft
  return withBar(draft, (bar, at) =>
    at !== index ? bar : tempo ? { ...bar, tempoChange: tempo } : withoutTempoChange(bar),
  )
}
