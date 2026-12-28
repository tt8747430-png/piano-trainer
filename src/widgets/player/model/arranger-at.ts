export type ArrangerAt = 'panel' | 'dock' | 'phone' | 'float' | 'header'

export function arrangerAt(screen: {
  readonly laptop: boolean
  readonly sideways: boolean
  readonly inPanel: boolean
  readonly full: boolean
}): ArrangerAt {
  if (screen.laptop) return screen.inPanel ? 'panel' : 'dock'
  if (!screen.sideways) return 'phone'
  return screen.full ? 'float' : 'header'
}
