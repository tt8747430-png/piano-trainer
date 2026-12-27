export const PAGES = {
  colours: ['palette', 'roles'],
  type: ['sizes', 'faces'],
  shape: ['corners', 'layers'],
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

export type DesignPageId = keyof typeof PAGES

export const FIRST_PAGE: DesignPageId = 'colours'

export const isDesignPage = (value: string): value is DesignPageId => Object.hasOwn(PAGES, value)

export const PAGE_IDS = Object.keys(PAGES).filter(isDesignPage)

const FOUNDATIONS: ReadonlySet<DesignPageId> = new Set(['colours', 'type', 'shape'])

export const NAV = {
  foundations: PAGE_IDS.filter((page) => FOUNDATIONS.has(page)),
  components: PAGE_IDS.filter((page) => !FOUNDATIONS.has(page)),
} as const
