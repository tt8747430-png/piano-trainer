export const FOUNDATIONS = {
  colours: ['palette', 'roles'],
  type: ['sizes', 'faces'],
  shape: ['corners', 'shadows', 'layers'],
} as const

export const GROUPS = {
  buttons: [
    'Button',
    'ButtonLink',
    'RoundButton',
    'PlayButton',
    'PlayToggle',
    'HeartToggle',
    'RoundLink',
    'WideLink',
    'HeadingAction',
  ],
  choices: [
    'Choice',
    'Picker',
    'Switch',
    'Checkbox',
    'Slider',
    'Stepper',
    'NumberEntry',
    'PickerList',
  ],
  fields: [
    'Input',
    'Textarea',
    'FormField',
    'SearchField',
    'InlineText',
    'NameField',
    'TypedField',
    'Labelled',
    'SettingField',
  ],
  rows: ['Group', 'Row', 'LoadingRows', 'Said'],
  menus: [
    'ActionMenu',
    'MoreMenu',
    'NewMenu',
    'SortMenu',
    'CountSort',
    'ActionSearch',
    'PanelPopover',
    'InfoTip',
  ],
  dialogs: ['Sheet', 'MakeSheet', 'NewSheet', 'FormDialog', 'ConfirmDialog'],
  feedback: [
    'Notice',
    'Toaster',
    'Problem',
    'Spinner',
    'Skeleton',
    'ProgressBar',
    'ProgressMeter',
    'ProgressRing',
    'RankMark',
    'StatusMark',
    'CheckMark',
    'Avatar',
    'TileMark',
    'PlayTile',
    'ThingHead',
    'Kbd',
    'KeysIcon',
    'FilterIcon',
    'OpensMark',
  ],
  tools: ['Toolbar', 'ToolKey', 'Toggle', 'ResizeGrip', 'DragHandle'],
  filters: ['FilterSheet', 'FilterChips', 'FilteredNotice'],
  lists: ['RowGroups', 'SwipeRow', 'Listbox', 'AddRow', 'FoldSection', 'ShowAll'],
  music: ['PianoKeyboard', 'KeyDiagram', 'MiniKeys', 'ChordButton', 'ChordText'],
  bars: ['Rail', 'SelectDock', 'FloatingBar', 'Fab', 'FabLink'],
} as const

export type FoundationId = keyof typeof FOUNDATIONS
export type GroupId = keyof typeof GROUPS
export type ComponentName = (typeof GROUPS)[GroupId][number]
export type DesignPageId = FoundationId | ComponentName

export const isFoundation = (value: string): value is FoundationId =>
  Object.hasOwn(FOUNDATIONS, value)
const isGroup = (value: string): value is GroupId => Object.hasOwn(GROUPS, value)

export const FOUNDATION_IDS = Object.keys(FOUNDATIONS).filter(isFoundation)
export const GROUP_IDS = Object.keys(GROUPS).filter(isGroup)

const GROUP_OF: ReadonlyMap<string, GroupId> = new Map(
  GROUP_IDS.flatMap((group) =>
    GROUPS[group].map((name): [ComponentName, GroupId] => [name, group]),
  ),
)

export const COMPONENTS: readonly ComponentName[] = GROUP_IDS.flatMap((group) => [...GROUPS[group]])

export const groupOf = (component: ComponentName): GroupId | undefined => GROUP_OF.get(component)

export const isDesignPage = (value: string): value is DesignPageId =>
  isFoundation(value) || GROUP_OF.has(value)

const ORDER: readonly DesignPageId[] = [...FOUNDATION_IDS, ...COMPONENTS]

export function neighbours(page: DesignPageId): {
  readonly before: DesignPageId | undefined
  readonly after: DesignPageId | undefined
} {
  const at = ORDER.indexOf(page)
  return { before: ORDER[at - 1], after: ORDER[at + 1] }
}
