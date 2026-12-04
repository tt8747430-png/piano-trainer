import { useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  ownName,
  ownPatternId,
  patternBook,
  usePatternsStoreApi,
  type OwnPatternId,
} from '@/entities/pattern'
import { saveOwnPattern, type OwnPatternDraft } from '@/features/manage-patterns'
import { useUp } from '@/shared/lib'
import { usePatternSample } from '@/widgets/pattern-music'

const HEARD = ownPatternId(1)

export function usePatternEditor(start: OwnPatternDraft, id?: OwnPatternId) {
  const store = usePatternsStoreApi()
  const navigate = useNavigate()
  const up = useUp()
  const cancel = id
    ? () =>
        void navigate({
          to: '/practice/accompaniment/patterns/$patternRef',
          params: { patternRef: id },
          replace: true,
        })
    : up
  const [draft, setDraft] = useState(start)
  const change = (part: Partial<OwnPatternDraft>) => setDraft((was) => ({ ...was, ...part }))
  const { rh, lh } = draft
  const book = useMemo(() => patternBook([{ id: HEARD, name: '', rh, lh }]), [rh, lh])
  const sample = usePatternSample(book.require(HEARD), book)
  const save = () => {
    const saved = saveOwnPattern(store, draft, id)
    if (!saved) return
    void navigate({
      to: '/practice/accompaniment/patterns/$patternRef',
      params: { patternRef: saved },
      replace: true,
    })
  }
  return { draft, change, sample, save, cancel, savable: ownName(draft.name) !== null }
}
