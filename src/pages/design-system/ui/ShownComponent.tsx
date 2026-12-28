import { useMemo, type JSX } from 'react'
import { groupOf, type ComponentName, type GroupId } from '../model/pages'
import { Bars } from './groups/Bars'
import { Blocks } from './groups/Blocks'
import { Buttons } from './groups/Buttons'
import { Choices } from './groups/Choices'
import { Docs } from './groups/Docs'
import { Floating } from './groups/Floating'
import { Playing } from './groups/Playing'
import { Library } from './groups/Library'
import { PlayerSettings } from './groups/PlayerSettings'
import { Lessons } from './groups/Lessons'
import { Songs } from './groups/Songs'
import { Pages } from './groups/Pages'
import { Settings } from './groups/Settings'
import { Chords } from './groups/Chords'
import { Pickers } from './groups/Pickers'
import { Scores } from './groups/Scores'
import { Transport } from './groups/Transport'
import { Signs } from './groups/Signs'
import { Dialogs } from './groups/Dialogs'
import { Feedback } from './groups/Feedback'
import { Fields } from './groups/Fields'
import { Filters } from './groups/Filters'
import { Lists } from './groups/Lists'
import { Menus } from './groups/Menus'
import { Music } from './groups/Music'
import { Rows } from './groups/Rows'
import { Tools } from './groups/Tools'
import { ShownContext } from './shown'

const SPECIMENS: Readonly<Record<GroupId, () => JSX.Element>> = {
  buttons: Buttons,
  choices: Choices,
  fields: Fields,
  rows: Rows,
  menus: Menus,
  dialogs: Dialogs,
  feedback: Feedback,
  tools: Tools,
  filters: Filters,
  lists: Lists,
  music: Music,
  chords: Chords,
  pickers: Pickers,
  scores: Scores,
  transport: Transport,
  signs: Signs,
  bars: Bars,
  floating: Floating,
  pages: Pages,
  settings: Settings,
  blocks: Blocks,
  playing: Playing,
  songs: Songs,
  library: Library,
  playerSettings: PlayerSettings,
  lessons: Lessons,
  docs: Docs,
}

export function ShownComponent({ name, bare = false }: { name: ComponentName; bare?: boolean }) {
  const shown = useMemo(() => ({ name, bare }), [name, bare])
  const group = groupOf(name)
  if (!group) return null
  const Specimens = SPECIMENS[group]
  return (
    <ShownContext value={shown}>
      <Specimens />
    </ShownContext>
  )
}
