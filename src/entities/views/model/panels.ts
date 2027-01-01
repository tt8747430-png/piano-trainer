import { PANEL_MODES, type PanelMode } from '@piano/ui'
import { isRecord } from '@/shared/lib'

export const PROPERTIES_PLACES = ['bottom', 'left', 'right'] as const
export type PropertiesPlace = (typeof PROPERTIES_PLACES)[number]

export interface PanelWindow {
  readonly mode: PanelMode
  readonly at: { readonly right: number; readonly top: number }
}

function panelWindowOf(saved: unknown): PanelWindow | null {
  if (!isRecord(saved) || !isRecord(saved.at)) return null
  const mode = PANEL_MODES.find((each) => each === saved.mode)
  const { right, top } = saved.at
  return mode && typeof right === 'number' && typeof top === 'number'
    ? { mode, at: { right, top } }
    : null
}

export const panelWindowsOf = (saved: unknown): Readonly<Record<string, PanelWindow>> =>
  Object.fromEntries(
    Object.entries(isRecord(saved) ? saved : {}).flatMap(([panel, each]) => {
      const window = panelWindowOf(each)
      return window ? [[panel, window]] : []
    }),
  )

export const withHidden = (
  hidden: readonly string[],
  panels: readonly string[],
  next: boolean,
): readonly string[] => [
  ...hidden.filter((panel) => next || !panels.includes(panel)),
  ...(next ? panels.filter((panel) => !hidden.includes(panel)) : []),
]

export const EDITOR_KEYS_PANEL = { panel: 'editor-keys', start: 150, least: 96, most: 260 } as const
export const NOTES_PANEL = { panel: 'notes', start: 288, least: 240, most: 440 } as const
export const NOTATIONS_PANEL = { panel: 'notations', start: 320, least: 264, most: 480 } as const

export const notationsStartOpen = ({
  roomy,
  twoPanels,
  panel,
  hidden,
}: {
  readonly roomy: boolean
  readonly twoPanels: boolean
  readonly panel: unknown
  readonly hidden: readonly string[]
}): boolean => (roomy || (twoPanels && !panel)) && !hidden.includes('notation-signs')

const BESIDE_THE_SCORE: readonly PanelMode[] = ['left', 'right']

export const notesStepAside = ({
  wide,
  railMode,
  panel,
  notations,
  properties,
}: {
  readonly wide: boolean
  readonly railMode: PanelMode | undefined
  readonly panel: unknown
  readonly notations: boolean
  readonly properties: boolean
}): boolean =>
  !wide &&
  (notations ||
    properties ||
    (BESIDE_THE_SCORE.includes(railMode ?? 'left') && panel !== undefined && panel !== 'none'))
