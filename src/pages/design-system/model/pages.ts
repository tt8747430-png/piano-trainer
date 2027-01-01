export const FOUNDATIONS = {
  colours: ['palette', 'steps', 'roles'],
  type: ['sizes', 'faces'],
  shape: ['corners', 'shadows', 'layers'],
  layout: ['spacing', 'margins', 'targets'],
  motion: ['durations', 'curve'],
  states: ['everyState'],
  writing: ['buttons', 'messages', 'figures'],
} as const

export const GROUPS = {
  buttons: ['Button', 'PlayButton', 'FavouriteButton'],
  choices: ['Choice', 'Picker', 'Switch', 'Checkbox', 'Slider', 'Stepper'],
  fields: ['Field', 'KeptField', 'NumberInput', 'RenameField', 'SearchBox'],
  rows: ['Group', 'Row', 'Listbox', 'ItemTable', 'LessonRow', 'Shelf', 'StatusMessage'],
  menus: ['ActionMenu', 'SearchWindow'],
  dialogs: ['Dialog', 'Sheet', 'PublishedVersionsDialog'],
  feedback: [
    'Notice',
    'Toaster',
    'Spinner',
    'Skeleton',
    'ProgressBar',
    'LevelMark',
    'StatusDot',
    'Badge',
    'Avatar',
    'ItemPicture',
    'Kbd',
  ],
  tools: ['Toolbar', 'TileGrid', 'Ribbon'],
  filters: ['FilterRow'],
  lists: ['ReorderableList', 'AddItemDialog'],
  music: ['KeyDiagram', 'ChordSymbol'],
  chords: [
    'ChordFunctionTiles',
    'PlayedChords',
    'ProgressionField',
    'SongChordList',
    'PrintedChordList',
  ],
  pickers: ['MusicPicker', 'TempoPicker'],
  scores: ['ScoreView', 'ScorePaper', 'ScoreText', 'NoteRoll', 'RunSummary'],
  transport: ['PlayerBar', 'CountInBeat'],
  signs: ['MusicSign'],
  bars: ['Rail'],
  pages: ['ScreenHeader'],
  blocks: [
    'AppNav',
    'PlayableScore',
    'Palette',
    'PropertiesPanel',
    'TempoPopover',
    'PracticeCalendar',
    'SettingsScreen',
    'ModePrompt',
    'TapPad',
    'RecordingBar',
  ],
  playing: ['Piano', 'PianoSettings', 'MidiSettings', 'WrittenMusic'],
  songs: ['SongPreview', 'SongChartView', 'ChordDetailsSheet'],
  library: [
    'SongTable',
    'PracticeLibrary',
    'MoveSheet',
    'SharePlaylistSheet',
    'ReportDialog',
    'PublicLibraryForm',
    'PublishDraftButton',
    'DraftHistoryRows',
    'DraftStatus',
    'DraftScreen',
    'DraftPublishScreen',
  ],
  playerSettings: [
    'PlayerSettingsSheet',
    'AccompanimentSettings',
    'ScoreViewSettings',
    'SoundSettings',
    'AudioRecordings',
    'ScoreLayoutRows',
    'ScoreLayouts',
    'SongVersions',
  ],
  lessons: [
    'RichText',
    'RichTextEditor',
    'LearningStepHeader',
    'ProgressionPractice',
    'SaveProgressionSheet',
    'TrainerBoard',
  ],
  docs: ['CodeBlock', 'ExampleFrame', 'ControlRow', 'SideNav'],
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

export function relatedTo(component: ComponentName): readonly ComponentName[] {
  const group = groupOf(component)
  return group ? GROUPS[group].filter((other) => other !== component) : []
}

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

const CHOICES = [
  ['Button', 'PlayButton', 'FavouriteButton', 'AddItemDialog'],
  ['Choice', 'Picker', 'Listbox', 'Switch', 'Checkbox'],
  ['Slider', 'Stepper', 'NumberInput'],
  ['Field', 'KeptField', 'RenameField', 'SearchBox'],
  ['SearchBox', 'FilterRow', 'SearchWindow'],
  ['ActionMenu', 'Picker', 'Sheet'],
  ['Group', 'ItemTable', 'ReorderableList', 'Shelf'],
  ['Row', 'LessonRow', 'ItemTable'],
  ['Sheet', 'Dialog'],
  ['Notice', 'Toaster', 'StatusMessage'],
  ['Spinner', 'Skeleton', 'ProgressBar'],
  ['Badge', 'StatusDot', 'LevelMark'],
  ['Avatar', 'ItemPicture'],
  ['Piano', 'KeyDiagram'],
  ['Toolbar', 'Ribbon', 'Rail'],
] as const satisfies readonly (readonly ComponentName[])[]

type Chosen = (typeof CHOICES)[number][number]

export const choicesBeside = (component: ComponentName): readonly Chosen[] => [
  ...new Set(
    CHOICES.flatMap((names): readonly Chosen[] =>
      names.some((name) => name === component) ? names : [],
    ),
  ),
]

export const ALSO_CALLED: Partial<Record<ComponentName, string>> = {
  TileGrid: 'button grid palette keypad',
  Toolbar: 'footer toolbar dock',
  ActionMenu: 'dropdown context menu more',
  Dialog: 'modal popup window prompt alert confirm',
  Avatar: 'profile picture user',
  Badge: 'tag label chip status',
  Choice: 'radio group segmented control tabs chips toggle group',
  FilterRow: 'filter sort chips',
  Group: 'card section panel settings',
  ItemTable: 'data table grid',
  Kbd: 'shortcut hotkey',
  FavouriteButton: 'toggle favourite like heart',
  Notice: 'alert banner callout',
  Picker: 'dropdown select combobox listbox',
  PlayButton: 'start stop pause',
  ProgressBar: 'meter loading',
  Row: 'list item cell',
  SearchWindow: 'command palette spotlight',
  NumberInput: 'numeric input unit size measure',
  KeptField: 'saves on blur enter refuses wrong entry',
  RenameField: 'inline edit rename title in place',
  Listbox: 'select search list options choose one',
  Shelf: 'carousel scroller row of covers',
  Sheet: 'drawer popover side panel bottom sheet',
  Skeleton: 'placeholder loading shimmer',
  Slider: 'range volume pan mixer',
  Spinner: 'loader loading',
  StatusMessage: 'empty state error offline',
  Stepper: 'number input counter plus minus',
  Switch: 'toggle on off',
  Field: 'input textarea form',
  Toaster: 'toast snackbar notification undo',
  Ribbon: 'toolbar tabs word commands',
}
