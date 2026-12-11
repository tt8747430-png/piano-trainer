import type { MusicView } from '@/entities/settings'
import type { Performance } from '@/shared/lib/arrangement'

type ViewNeed = 'words' | 'chords'

export type ViewNeeds = Readonly<Partial<Record<MusicView, ViewNeed>>>

const FALLS_BACK: Readonly<Record<Exclude<MusicView, 'sheet'>, MusicView>> = {
  lyrics: 'diagrams',
  diagrams: 'sheet',
  grid: 'sheet',
}

export function viewNeeds(performance: Performance): ViewNeeds {
  if (performance.chords.length === 0)
    return { lyrics: 'chords', diagrams: 'chords', grid: 'chords' }
  const sung = performance.notes.some((note) => note.lyrics?.some((syllable) => syllable !== null))
  return sung ? {} : { lyrics: 'words' }
}

export function shownView(saved: MusicView, needs: ViewNeeds): MusicView {
  return saved === 'sheet' || needs[saved] === undefined
    ? saved
    : shownView(FALLS_BACK[saved], needs)
}
