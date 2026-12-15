import {
  libraryParam,
  libraryProgression,
  progressionMode,
  type LibraryProgression,
} from '@/entities/progression-library'
import type { PatternRef } from '@/entities/pattern'
import type { ProgressionsSettings } from '@/entities/settings'
import {
  keyFromParam,
  keyParam,
  isMinorMode,
  numeralsParam,
  parseNumerals,
  readInMode,
  withLeadIns,
  writtenKey,
  type ChordSize,
  type ChurchMode,
  type Inversion,
  type KeyParam,
  type LeadIn,
  type Numeral,
  type RowPosition,
} from '@/shared/lib/music'

export interface ProgressionsView {
  readonly key: KeyParam
  readonly p: string
  readonly mode?: ChurchMode
  readonly size: ChordSize
  readonly lead?: LeadIn
}

export function playedNumerals(view: ProgressionsView): Numeral[] {
  const key = keyFromParam(view.key)
  const written = parseNumerals(view.p) ?? []
  const numerals = view.mode ? readInMode(written, key, view.mode) : written
  return view.lead ? withLeadIns(numerals, view.lead, key) : numerals
}

export const rowPosition = ({
  voicing,
  inversion,
}: Pick<ProgressionsSettings, 'voicing' | 'inversion'>): RowPosition & {
  readonly inversion: Inversion
} => (voicing === 'block' ? { inversion: 0, nearest: false } : { inversion, nearest: true })

export const viewProgression = (view: ProgressionsView): LibraryProgression | undefined =>
  libraryProgression(view.p, keyFromParam(view.key).minor)

export function changedView(
  view: ProgressionsView,
  change: Partial<ProgressionsView>,
): ProgressionsView {
  const asked = { ...view, ...change }
  const { tonic, minor: keyMinor } = keyFromParam(asked.key)
  const next: ProgressionsView =
    !asked.mode || isMinorMode(asked.mode) === keyMinor
      ? asked
      : 'mode' in change
        ? { ...asked, key: keyParam(writtenKey({ tonic, minor: isMinorMode(asked.mode) })) }
        : withoutMode(asked)
  if (change.p !== undefined) return next
  const { minor } = keyFromParam(next.key)
  if (minor === keyFromParam(view.key).minor) return next
  const shown = viewProgression(view)
  return shown && progressionMode(shown, minor) === minor
    ? { ...next, p: libraryParam(shown, minor) }
    : next
}

export function chosenView(
  view: ProgressionsView,
  progression: LibraryProgression,
): ProgressionsView {
  const { tonic, minor } = keyFromParam(view.key)
  const mode = progressionMode(progression, minor)
  return {
    ...withoutMode(view),
    key: mode === minor ? view.key : keyParam(writtenKey({ tonic, minor: mode })),
    p: libraryParam(progression, mode),
    size: progression.size ?? view.size,
    ...(progression.mode ? { mode: progression.mode } : {}),
  }
}

function withoutMode(view: ProgressionsView): ProgressionsView {
  const { mode: _mode, ...rest } = view
  return rest
}

export interface InPlayer {
  readonly p: string
  readonly key: KeyParam
  readonly chordSize?: Exclude<ChordSize, 'triads'>
  readonly pattern?: PatternRef
  readonly inversion?: Inversion
  readonly nearest?: boolean
}

export function playerSearch(view: ProgressionsView, settings: ProgressionsSettings): InPlayer {
  const pattern = viewProgression(view)?.pattern
  return {
    p: numeralsParam(playedNumerals(view)),
    key: view.key,
    ...(view.size === 'triads' ? {} : { chordSize: view.size }),
    ...(pattern ? { pattern } : {}),
    ...rowPosition(settings),
  }
}

export interface ProgressionSearch {
  readonly key: KeyParam
  readonly size?: ChordSize
  readonly lead?: LeadIn
}

const baseView = ({ size: _size, ...search }: ProgressionSearch): ProgressionsView => ({
  ...search,
  p: '',
  size: 'triads',
})

export function libraryView(
  search: ProgressionSearch,
  progression: LibraryProgression,
): ProgressionsView {
  const view = chosenView(baseView(search), progression)
  return search.size ? { ...view, size: search.size } : view
}

export interface KeptLine {
  readonly line: string
  readonly minor: boolean
  readonly mode?: ChurchMode
}

export function keptView(search: ProgressionSearch, kept: KeptLine): ProgressionsView {
  const { tonic, minor } = keyFromParam(search.key)
  return {
    ...baseView(search),
    key: minor === kept.minor ? search.key : keyParam(writtenKey({ tonic, minor: kept.minor })),
    p: kept.line,
    size: search.size ?? 'triads',
    ...(kept.mode ? { mode: kept.mode } : {}),
  }
}

export const progressionSearch = ({ key, size, lead }: ProgressionsView): ProgressionSearch => ({
  key,
  size,
  lead,
})
