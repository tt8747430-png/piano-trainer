import { useUp, useLocale } from '@piano/ui/lib'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { usePatternsRepository, type PatternDraft } from '@/entities/pattern'
import { useUnkeptPatternSample } from '@/features/playback'

export function usePatternEditor(start: PatternDraft, id?: string) {
  const patterns = usePatternsRepository()
  const locale = useLocale()
  const navigate = useNavigate()
  const up = useUp()
  const cancel = id
    ? () =>
        void navigate({
          to: '/practice/accompaniment/patterns/$patternId',
          params: { patternId: id },
          replace: true,
        })
    : up
  const [draft, setDraft] = useState(start)
  const change = (part: Partial<PatternDraft>) => setDraft((was) => ({ ...was, ...part }))
  const { rh, lh } = draft
  const sample = useUnkeptPatternSample(draft)
  const saved = (): string | null => {
    if (id === undefined) return patterns.making?.create(draft) ?? null
    const pattern = patterns.item(id)
    const editing = patterns.editing(id)
    if (!pattern || !editing) return null
    const name = { ...pattern.name, [locale]: draft.name }
    return editing.save(id, { name, rh, lh }) ? id : null
  }
  const save = () => {
    const done = saved()
    if (!done) return
    void navigate({
      to: '/practice/accompaniment/patterns/$patternId',
      params: { patternId: done },
      replace: true,
    })
  }
  return { draft, change, sample, save, cancel, savable: draft.name.trim() !== '' }
}
