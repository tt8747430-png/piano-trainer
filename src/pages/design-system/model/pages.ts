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
  buttons: ['Button', 'PlayButton', 'MarkButton'],
  choices: ['Choice', 'ColourChoice', 'Picker', 'Switch', 'Checkbox', 'Slider', 'Stepper'],
  fields: [
    'TextField',
    'SearchField',
    'InlineText',
    'LabelledControl',
    'LocalizedTextArea',
    'AddNameForm',
    'ShareRightsCheckbox',
  ],
  rows: ['Group', 'Row', 'Listbox', 'ItemTable', 'LessonRow', 'Shelf', 'StatusMessage'],
  menus: ['ActionMenu', 'ActionSearch', 'SearchWindow', 'InfoTip'],
  dialogs: ['AdaptiveDialog', 'Sheet', 'NameDialog', 'ConfirmDialog', 'PublishedVersionsDialog'],
  feedback: [
    'Notice',
    'Toaster',
    'FieldError',
    'Spinner',
    'Skeleton',
    'ProgressBar',
    'NoteProgress',
    'LevelMark',
    'StatusDot',
    'Badge',
    'Avatar',
    'IconTile',
    'Kbd',
  ],
  tools: ['Toolbar', 'Ribbon', 'ToolButton', 'ResizeHandle', 'DragHandle'],
  filters: ['FilteredSearch'],
  lists: ['ReorderableList', 'AddItemButton'],
  music: ['PianoKeyboard', 'KeyDiagram', 'WeekKeys', 'ChordDiagram', 'ChordSymbol'],
  chords: [
    'ChordFunctionTiles',
    'ProgressionField',
    'SongChordList',
    'PianoHands',
    'OptionPicture',
  ],
  pickers: ['KeyPicker', 'KeysChecklist', 'NotePicker', 'TimeSignaturePicker', 'TempoForm'],
  scores: [
    'ScoreView',
    'LazyScoreView',
    'Playhead',
    'ScoreMark',
    'LoopHandle',
    'ScorePaper',
    'PhoneScorePaper',
    'PageCanvas',
    'ScoreTitle',
    'ScoreCredits',
    'ScoreEditHandle',
    'RunSummary',
    'RunResults',
    'RunLegend',
    'PatternRoll',
    'TakeRoll',
    'CoverFields',
    'ItemPicture',
    'OpeningNotes',
  ],
  transport: [
    'PlayerBar',
    'PlayerTitle',
    'PlayerTransport',
    'TempoStepper',
    'MixerSlider',
    'CountInBeat',
  ],
  signs: ['MusicSign', 'Icons'],
  bars: ['ActionBar', 'Rail'],
  pages: ['ScreenHeader', 'BackButton', 'PageSection', 'ToolPage', 'PageFailure'],
  settings: ['ItemActionRows', 'DeleteGroup'],
  blocks: [
    'AppNav',
    'SongPlayerBar',
    'PlayableScore',
    'PaletteSheet',
    'NotesZone',
    'NotationsZone',
    'PropertiesPanel',
    'NoteInputKeys',
    'TempoPopover',
    'ChordExplorer',
    'IntervalExplorer',
    'PracticeCalendar',
    'SettingsList',
    'SettingsScreen',
    'WaitModePrompt',
    'TapPad',
    'TimeLeft',
  ],
  playing: [
    'LiveKeyboard',
    'ScreenKeyboard',
    'ExampleKeyboard',
    'LiveHands',
    'KeyboardSettings',
    'MidiSettingsRows',
    'ConnectMidiPiano',
    'TappableStaff',
    'PlayableProgression',
  ],
  songs: ['PieceCover', 'SongPreview', 'SongChartView', 'SongPrint', 'ChordDetailsSheet'],
  library: [
    'SongTable',
    'PracticeLibrary',
    'NewPlaylistSheet',
    'MoveSheet',
    'DeletePlaylistDialog',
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
    'PhoneSongPlayerBar',
  ],
  lessons: [
    'AboutView',
    'AboutTextEditor',
    'LearningStepHeader',
    'ProgressionPractice',
    'SaveProgressionSheet',
    'TrainerBoard',
  ],
  docs: ['CodeBlock', 'ExampleFrame', 'ControlRow', 'SideNav', 'SearchTrigger'],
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

const CHOICES = [
  ['Button', 'PlayButton', 'MarkButton', 'ToolButton', 'AddItemButton'],
  ['Choice', 'Picker', 'Listbox', 'Switch', 'Checkbox'],
  ['Slider', 'Stepper'],
  ['TextField', 'InlineText', 'SearchField'],
  ['SearchField', 'FilteredSearch', 'SearchWindow', 'ActionSearch'],
  ['ActionMenu', 'Picker', 'Sheet'],
  ['Group', 'ItemTable', 'ReorderableList', 'Shelf'],
  ['Sheet', 'AdaptiveDialog', 'NameDialog', 'ConfirmDialog'],
  ['Notice', 'Toaster', 'FieldError', 'StatusMessage'],
  ['Spinner', 'Skeleton', 'ProgressBar', 'NoteProgress'],
  ['Badge', 'StatusDot', 'LevelMark'],
  ['Avatar', 'IconTile', 'ItemPicture'],
  ['PianoKeyboard', 'KeyDiagram', 'ChordDiagram'],
  ['ScoreView', 'LazyScoreView'],
  ['ActionBar', 'Toolbar', 'Ribbon', 'Rail'],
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
  ActionBar: 'footer toolbar dock',
  ActionMenu: 'dropdown context menu more',
  AdaptiveDialog: 'modal popup window',
  Avatar: 'profile picture user',
  Badge: 'tag label chip status',
  Choice: 'radio group segmented control tabs chips toggle group',
  ConfirmDialog: 'modal alert dialog',
  FieldError: 'validation message',
  FilteredSearch: 'filter sort',
  Group: 'card section panel settings',
  InlineText: 'editable text rename',
  ItemTable: 'data table grid',
  Kbd: 'shortcut hotkey',
  MarkButton: 'toggle favourite like heart',
  NameDialog: 'modal prompt',
  Notice: 'alert banner callout',
  Picker: 'dropdown select combobox listbox',
  PlayButton: 'start stop pause',
  ProgressBar: 'meter loading',
  NoteProgress: 'progress notehead lesson',
  Row: 'list item cell',
  SearchWindow: 'command palette spotlight',
  Listbox: 'select list options choose one',
  Shelf: 'carousel scroller row of covers',
  Sheet: 'drawer popover side panel bottom sheet',
  Skeleton: 'placeholder loading shimmer',
  Slider: 'range volume',
  Spinner: 'loader loading',
  StatusMessage: 'empty state error offline',
  Stepper: 'number input counter plus minus',
  Switch: 'toggle on off',
  TextField: 'input textarea form',
  Toaster: 'toast snackbar notification undo',
  ToolButton: 'toggle icon button',
  Ribbon: 'toolbar tabs word commands',
}
