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
  buttons: [
    'Button',
    'ButtonLink',
    'IconButton',
    'PlayButton',
    'PlayToggle',
    'HeadingAction',
    'FavouriteButton',
    'LearnedToggle',
    'SortButton',
  ],
  choices: ['Choice', 'Picker', 'Switch', 'Checkbox', 'Slider', 'Stepper', 'PickerList'],
  fields: [
    'Input',
    'Textarea',
    'TextField',
    'SearchField',
    'InlineText',
    'LabelledControl',
    'LocalizedTextArea',
    'AddNameForm',
    'LinkField',
    'ShareRightsCheckbox',
  ],
  rows: ['Group', 'Row', 'RowFace', 'LessonRow', 'LoadingRows', 'StatusMessage'],
  menus: ['ActionMenu', 'SortMenu', 'ActionSearch', 'InfoTip'],
  dialogs: ['AdaptiveDialog', 'Sheet', 'NameDialog', 'ConfirmDialog', 'VersionsWindow'],
  feedback: [
    'Notice',
    'Toaster',
    'Problem',
    'Spinner',
    'Skeleton',
    'ProgressBar',
    'ProgressRing',
    'LevelMark',
    'StatusDot',
    'CheckMark',
    'Avatar',
    'IconTile',
    'ItemSummary',
    'Kbd',
    'KeysIcon',
    'FilterIcon',
    'OpensPageChevron',
    'LearnedBadge',
    'UpNextBadge',
    'SavesCount',
    'AppLogo',
    'StrokeIcon',
  ],
  tools: ['Toolbar', 'ToolSeparator', 'ToolButton', 'Toggle', 'ResizeGrip', 'DragHandle'],
  filters: ['FilterSheet', 'ActiveFilterChips', 'HiddenByFilters'],
  lists: ['ReorderableList', 'SwipeRow', 'Listbox', 'AddItemRow', 'FoldSection', 'ShowAll'],
  music: ['PianoKeyboard', 'KeyDiagram', 'ChordDiagram', 'ChordButton', 'ChordSymbol'],
  chords: [
    'ChordFunctionTiles',
    'ChordFunctionLegend',
    'NumeralTiles',
    'ProgressionField',
    'StartingPositionFields',
    'SongChordList',
    'PianoHands',
    'HandsPicture',
    'PianoPicture',
  ],
  pickers: [
    'KeyPicker',
    'KeySignaturePicker',
    'KeysChecklist',
    'NotePicker',
    'RootChoice',
    'TimeSignatureTiles',
    'TimeSignatureWheels',
    'TempoForm',
    'SignPicker',
    'PickerGrid',
    'ClefSign',
    'UnitNote',
  ],
  scores: [
    'ScoreView',
    'LazyScoreView',
    'Playhead',
    'ScoreMark',
    'LoopGrip',
    'ScoreSkeleton',
    'ScorePaper',
    'PhoneScorePaper',
    'PageCanvas',
    'ScoreCornerTools',
    'ScoreTitle',
    'ScoreCredits',
    'ScoreEndText',
    'EditHandle',
    'HandleShape',
    'AnswerNotehead',
    'PlayableExample',
    'RunReport',
    'RunResults',
    'RunStaff',
    'PractiseMistakesButton',
    'PatternRoll',
    'TakeRoll',
    'CoverFields',
    'ItemPicture',
    'SongPreviewSkeleton',
  ],
  transport: [
    'PlayerBar',
    'PlayerTransport',
    'PlayGlyph',
    'TempoStepper',
    'MixerSlider',
    'CountInBeat',
  ],
  signs: [
    'SmuflGlyph',
    'SmuflPath',
    'SmuflRun',
    'TimeSignatureSign',
    'TupletGlyph',
    'OctaveLineGlyph',
    'KeySignatureIcon',
    'ScaleIcon',
    'BreathMarkIcon',
    'SoloIcon',
    'SelectionBarIcon',
    'ViewIcon',
  ],
  bars: ['ActionBar', 'ActionBarButton', 'ActionBarPlay', 'Rail', 'RailActions', 'PhoneMenuPanel'],
  pages: [
    'ScreenHeader',
    'BackButton',
    'PageTitle',
    'PageSection',
    'ToolPage',
    'EditScreen',
    'PageFailure',
    'PhonePage',
  ],
  settings: [
    'PropertyPickerRow',
    'ItemActionRows',
    'DeleteGroup',
    'SettingsButton',
    'PropertyList',
    'StatTile',
  ],
  blocks: [
    'AppNav',
    'PhoneSearchButton',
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
    'PianoSheet',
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
    'PublishRow',
    'DraftScreen',
    'DraftPublishScreen',
    'ResetStepsRow',
  ],
  playerSettings: [
    'PlayerSettingsSheet',
    'AccompanimentSettings',
    'ViewPanel',
    'AudioPanel',
    'AudioRecordings',
    'LayoutRows',
    'ScoreLayouts',
    'SongVersions',
    'KeyboardSettingsButton',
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
  docs: ['CodeBlock', 'ExampleFrame', 'ControlRow', 'OptionPicker', 'SideNav', 'SearchTrigger'],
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
