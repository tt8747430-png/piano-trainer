import * as kit from '@piano/ui'
import * as music from '@piano/ui/music'
import * as score from '@piano/ui/score'
import * as smufl from '@piano/ui/smufl'
import { expect, it } from 'vitest'
import { GROUPS, neighbours } from './pages'

const PARTS: Readonly<Record<string, string>> = {
  InlineText: 'a line of the score typed in place, in ScoreTitle and ScoreCredits',
  PianoKeyboard: 'the 2D keys of Piano',
  PageTurn:
    'shows the next line at the top before the page turns, inside PageCanvas and the score’s scrolling views',
  PianoHands: 'the 3D hands of Piano',
  PageToolbarHost: 'mounted once by the app, holds the page’s Toolbar',
  AskHost: 'mounted once by the app, shows what confirm() and askName() ask',
  ScreenFooter: 'keeps a keyboard or actions at the foot of a page',
  TabPanel: 'wraps the panel of a tab, draws nothing',
  ReservedHeight: 'keeps a height, draws nothing',
  HoverTips: 'mounted once by the app, shows every hover name',
  ToolsPaused: 'context',
  RailButton: 'shown inside Rail',
  RailPanel: 'shown inside Rail',
  RailPanelWindow: 'context',
  PanelPlaceMenu: 'the menu of places in the head of Rail’s panel',
  PanelMemoryContext: 'context',
  HiddenPanel: 'what Rail leaves at the edge once it is hidden',
  PanelEdge: 'the edge Rail’s panel, the sidebar and the keyboard are resized by',
  LessonPath: 'shown around LessonRow',
  LessonPathStep: 'shown around LessonRow',
  SheetTrigger: 'shown inside Sheet',
  ToolbarItem: 'shown inside Toolbar',
  RibbonGroup: 'shown inside Ribbon',
  RibbonTool: 'shown inside Ribbon',
  ToolSeparator: 'shown inside Toolbar',
  RowFace: 'the face of a Row inside another control',
  ShelfItem: 'shown inside Shelf',
  AppLogo: 'shown on Icons',
  FilterIcon: 'shown on Icons',
  KeysIcon: 'shown on Icons',
  Chevron: 'shown on Icons',
  ScaleIcon: 'shown on Icons',
  BreathMarkIcon: 'shown on Icons',
  SoloIcon: 'shown on Icons',
  SelectionBarIcon: 'shown on Icons',
  ViewIcon: 'shown on Icons',
  SheetContent: 'shown inside Sheet',
  EmbeddedScreen: 'context',
  ShrinkToFit: 'shrinks its content to fit, draws nothing',
  RouteShellContext: 'context',
  ScreenBarProvider: 'context',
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
  ButtonPlaceContext: 'context',
  GroupsHeaded: 'context',
  PickerLayoutContext: 'context',
  SheetToolsContext: 'context',
  TempoLookShown: 'context',
  TranslatedVerses: 'context',
  PlayerModeTabs: 'the Practice and Edit tabs of the Player’s bar',
  ModeScreen: 'keeps the Player’s two modes, draws nothing',
  ModePanel: 'keeps the Player’s two modes, draws nothing',
  FieldRow: 'shown inside TempoForm',
  HiddenTitle: 'read out, not drawn',
  LabelRow: 'placed over a score by its layout',
  StickyClefMargin: 'keeps the clef and key in view while a score scrolls',
  PickerGrid: 'lays out the signs of the ClefPicker',
  PickerCell: 'shown inside PickerGrid',
  ScoreCornerTools: 'holds the buttons in the corner of a score',
  ScoreSkeleton: 'shown on ScoreView',
  AnswerNotehead: 'shown inside RunSummary of a sight-reading run',
  StaffLines: 'shown behind AnswerNotehead',
  RunStaff: 'shown inside RunResults',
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
  ['shape', 'type', 'layout'],
  ['writing', 'states', 'Button'],
  ['SearchTrigger', 'SideNav', undefined],
] as const)('leads from %s to its neighbours', (page, before, after) => {
  expect(neighbours(page)).toEqual({ before, after })
})
