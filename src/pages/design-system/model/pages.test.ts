import * as kit from '@piano/ui'
import { expect, it } from 'vitest'
import { GROUPS, neighbours } from './pages'

const PARTS: Readonly<Record<string, string>> = {
  Confirmer: 'mounted once by the app, asks through ConfirmDialog',
  ControlsPanel: 'the tabs inside the Player’s bar',
  DialogField: 'shown inside FormDialog',
  Docked: 'places the keyboard at the foot of a page',
  FilterChoice: 'shown inside FilterSheet',
  FilterFoot: 'shown inside FilterSheet',
  FilterGroup: 'shown inside FilterSheet',
  FloatingActions: 'places a Fab on the screen',
  FloatingContext: 'context',
  FloatingHost: 'places a Fab on the screen',
  Glyph: 'draws a music sign, shown inside the score tools',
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
  SelectAct: 'shown inside SelectDock',
  SheetTrigger: 'shown inside Sheet',
  ToolbarItem: 'shown inside Toolbar',
  SheetContent: 'shown inside Sheet',
  SheetPart: 'shown inside MakeSheet',
}

it('shows every component of the kit', () => {
  const shown = new Set<string>(Object.values(GROUPS).flat())
  const components = Object.keys(kit).filter((name) => /^[A-Z][a-z]/.test(name))
  expect(components.filter((name) => !shown.has(name) && !(name in PARTS))).toEqual([])
})

it.each([
  ['colours', undefined, 'type'],
  ['shape', 'type', 'Button'],
  ['FabLink', 'Fab', undefined],
] as const)('leads from %s to its neighbours', (page, before, after) => {
  expect(neighbours(page)).toEqual({ before, after })
})
