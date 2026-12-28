import * as kit from '@piano/ui'
import * as music from '@piano/ui/music'
import * as score from '@piano/ui/score'
import * as smufl from '@piano/ui/smufl'
import { expect, it } from 'vitest'
import { GROUPS, neighbours } from './pages'

const PARTS: Readonly<Record<string, string>> = {
  Confirmer: 'mounted once by the app, asks through ConfirmDialog',
  ControlsPanel: 'wraps the panel of a tab, draws nothing',
  DialogField: 'shown inside FormDialog',
  Docked: 'keeps a keyboard or actions at the foot of a page',
  FilterChoice: 'shown inside FilterSheet',
  FilterFoot: 'shown inside FilterSheet',
  FilterGroup: 'shown inside FilterSheet',
  FloatingActions: 'places a Fab on the screen',
  FloatingContext: 'context',
  FloatingHost: 'places a Fab on the screen',
  Glyph: 'prints a sign that screen readers and search skip',
  HeldHeight: 'keeps a height, draws nothing',
  HoverTips: 'mounted once by the app, shows every hover name',
  KeysWait: 'context',
  MenuSide: 'context',
  Pinned: 'keeps its content on screen, draws nothing',
  RailButton: 'shown inside Rail',
  RailPanel: 'shown inside Rail',
  RailPanelWidth: 'context',
  RailPanelWindow: 'context',
  RowFace: 'shown inside Row',
  LessonLine: 'shown around LessonRow',
  LessonStop: 'shown around LessonRow',
  SelectAct: 'shown inside SelectDock',
  SheetTrigger: 'shown inside Sheet',
  ToolbarItem: 'shown inside Toolbar',
  SheetContent: 'shown inside Sheet',
  EmbeddedScreen: 'context',
  ExitFocus: 'shown inside ScreenHeader',
  FittedRow: 'shrinks its content to fit, draws nothing',
  FloatingPiece: 'shown inside FloatingPieces',
  PhoneMenuRow: 'shown inside PhoneMenuPanel',
  PhoneMenuRule: 'shown inside PhoneMenuPanel',
  PropertyRow: 'shown inside Properties',
  RouteShellContext: 'context',
  ScreenBarProvider: 'context',
  SheetAct: 'shown inside SheetCard',
  SheetRow: 'shown inside SheetCard',
  SheetSection: 'shown around SheetCard',
  AnswersHidden: 'context',
  BarNumbersShown: 'context',
  CanvasHand: 'context',
  CanvasScale: 'context',
  CanvasZoomHost: 'context',
  ChordPrintStyle: 'context',
  ChordsBetween: 'context',
  FollowPlayheadContext: 'context',
  HiddenMarksShown: 'context',
  MovesShown: 'context',
  MusicFontShown: 'context',
  NotationStyleShown: 'context',
  NoteRangesShown: 'context',
  OctaveShift: 'context',
  PageStyles: 'context',
  PickerFree: 'context',
  PickerLayoutContext: 'context',
  SheetToolsContext: 'context',
  TempoLookShown: 'context',
  TranslatedVerses: 'context',
  BandButton: 'shown inside Band',
  BandClose: 'shown inside Band',
  BandPill: 'shown inside Band',
  BandOptions: 'shown inside BandTransport',
  PhoneBandButton: 'shown inside PhoneBand',
  PhoneMenuButton: 'shown inside PhoneBand',
  BandModes: 'the Practice and Edit tabs of the Player’s bar',
  ModeScreen: 'keeps the Player’s two modes, draws nothing',
  ModePanel: 'keeps the Player’s two modes, draws nothing',
  FieldRow: 'shown inside TempoField',
  HiddenTitle: 'read out, not drawn',
  LabelRow: 'placed over a score by its layout',
  MagicMargin: 'keeps the clef and key in view while a score scrolls',
  PickerCell: 'shown inside PickerGrid',
  PickerActions: 'shown inside SignPicker',
  RoleTile: 'shown inside RoleTiles',
  StaffLines: 'shown behind AnswerHead',
  SheetPart: 'shown inside MakeSheet',
}

it('shows every component of the kit', () => {
  const shown = new Set<string>(Object.values(GROUPS).flat())
  const components = Object.keys({ ...kit, ...music, ...score, ...smufl }).filter((name) =>
    /^[A-Z][a-z]/.test(name),
  )
  expect(components.filter((name) => !shown.has(name) && !(name in PARTS))).toEqual([])
  expect(
    Object.keys(PARTS).filter((name) => !components.includes(name) || shown.has(name)),
  ).toEqual([])
})

it.each([
  ['colours', undefined, 'type'],
  ['shape', 'type', 'Button'],
  ['SearchTrigger', 'SideNav', undefined],
] as const)('leads from %s to its neighbours', (page, before, after) => {
  expect(neighbours(page)).toEqual({ before, after })
})
