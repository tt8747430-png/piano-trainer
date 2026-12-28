import * as kit from '@piano/ui'
import * as music from '@piano/ui/music'
import * as score from '@piano/ui/score'
import * as smufl from '@piano/ui/smufl'
import { expect, it } from 'vitest'
import { GROUPS, neighbours } from './pages'

const PARTS: Readonly<Record<string, string>> = {
  ActionBarContext: 'context',
  ActionBarHost: 'mounted once by the app, holds the page’s ActionBar',
  ConfirmHost: 'mounted once by the app, asks through ConfirmDialog',
  ScreenFooter: 'keeps a keyboard or actions at the foot of a page',
  StickyBar: 'keeps its content on screen, draws nothing',
  TabPanel: 'wraps the panel of a tab, draws nothing',
  DecorativeText: 'prints a sign that screen readers and search skip',
  ReservedHeight: 'keeps a height, draws nothing',
  HoverTips: 'mounted once by the app, shows every hover name',
  ToolsPaused: 'context',
  MenuSide: 'context',
  RailButton: 'shown inside Rail',
  RailPanel: 'shown inside Rail',
  RailPanelWidth: 'context',
  RailPanelWindow: 'context',
  LessonPath: 'shown around LessonRow',
  LessonPathStep: 'shown around LessonRow',
  SheetTrigger: 'shown inside Sheet',
  ToolbarItem: 'shown inside Toolbar',
  SheetContent: 'shown inside Sheet',
  EmbeddedScreen: 'context',
  ShrinkToFit: 'shrinks its content to fit, draws nothing',
  PhoneMenuRule: 'shown inside PhoneMenuPanel',
  PropertyRow: 'shown inside PropertyList',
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
  PickerFree: 'context',
  PickerLayoutContext: 'context',
  SheetToolsContext: 'context',
  TempoLookShown: 'context',
  TranslatedVerses: 'context',
  PlayerBarButton: 'shown inside PlayerBar',
  PlayerModeTabs: 'the Practice and Edit tabs of the Player’s bar',
  ModeScreen: 'keeps the Player’s two modes, draws nothing',
  ModePanel: 'keeps the Player’s two modes, draws nothing',
  FieldRow: 'shown inside TempoForm',
  HiddenTitle: 'read out, not drawn',
  LabelRow: 'placed over a score by its layout',
  StickyClefMargin: 'keeps the clef and key in view while a score scrolls',
  PickerCell: 'shown inside PickerGrid',
  PickerActions: 'shown inside SignPicker',
  ChordFunctionTile: 'shown inside ChordFunctionTiles',
  StaffLines: 'shown behind AnswerNotehead',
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
