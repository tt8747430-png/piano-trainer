import type { PhoneSheetView } from '@piano/ui/lib'
import { createContext, use } from 'react'
import { useStore } from 'zustand'
import type { CommandId, CommandVia } from './commands'
import type { EditorAction, EditorState } from './state'
import type { EditorStore } from './store'
import type { PlayHandle } from '@/shared/api/audio'
import type { Midi, Tick } from '@piano/music'
import type { StaffId, NamedCue } from '@piano/music/notation'
import type { Scheduled } from '@/shared/lib/schedule'
import type { SheetField } from './sheet-field'
import type { EditorTakes } from './editor-takes'
import type { EditorTarget } from './editor-target'

export type CreditsFrom = 'menu' | 'score'

export type EditorDialog = 'transformScale' | 'mapPitches'

export interface Heard {
  readonly handle: PlayHandle
  readonly pass: Scheduled
  readonly written?: (tick: Tick) => Tick
}

interface EditorScreenState {
  readonly takes: EditorTakes
  readonly heard: Heard | null
  readonly transport: {
    readonly speed: number
    readonly setSpeed: (speed: number) => void
    readonly click: boolean
    readonly setClick: (on: boolean) => void
    readonly looping: boolean
    readonly toggleLoop: () => void
  }
  readonly view: {
    readonly chordSymbols: boolean
    readonly lyrics: boolean
    readonly fingers: boolean
    readonly menu: boolean
    readonly setMenu: (open: boolean) => void
    readonly menuPlace: string | null
    readonly setMenuPlace: (place: string | null) => void
    readonly credits: CreditsFrom | null
    readonly setCredits: (from: CreditsFrom | null) => void
    readonly layout: PhoneSheetView
    readonly hidden: readonly StaffId[]
    readonly transposing: boolean
    readonly cues: readonly NamedCue[] | undefined
    readonly field: SheetField | null
    readonly goingTo: boolean
    readonly setGoingTo: (open: boolean) => void
    readonly lasso: boolean
    readonly setLasso: (on: boolean) => void
    readonly dialog: EditorDialog | null
    readonly setDialog: (dialog: EditorDialog | null) => void
    readonly openField: (field: SheetField | null) => void
    readonly openNotations: () => void
    readonly onPage: (systemStarts: () => readonly number[]) => void
  }
  readonly meta: {
    readonly id: EditorTarget['id']
    readonly title: string
    readonly playing: boolean
    readonly kind: EditorTarget['kind']
    readonly ver?: string
    readonly unsaved: boolean
  }
}

interface EditorControls {
  readonly store: EditorStore
  readonly actions: {
    readonly dispatch: (action: EditorAction) => void
    readonly play: (key: Midi) => void
    readonly togglePlay: () => void
    readonly replay: () => void
    readonly goToStart: () => void
    readonly close: () => void
    readonly dismissUnsaved: () => void
    readonly goToBar: (printed: number) => void
    readonly run: (command: CommandId, via?: CommandVia) => boolean
    readonly keysType: () => () => void
  }
}

export interface ScoreEditorValue extends EditorControls, EditorScreenState {}

export const EditorControlsContext = createContext<EditorControls | null>(null)
export const EditorScreenContext = createContext<EditorScreenState | null>(null)

function inEditor<T>(value: T | null): T {
  if (value === null) throw new Error('The score editor was read outside <ScoreEditor>')
  return value
}

export const useEditorStore = (): EditorStore => inEditor(use(EditorControlsContext)).store

export const useEditorActions = (): EditorControls['actions'] =>
  inEditor(use(EditorControlsContext)).actions

export const useScoreEditorContext = (): EditorScreenState => inEditor(use(EditorScreenContext))

export function useEditorState<Selected>(selector: (state: EditorState) => Selected): Selected {
  return useStore(useEditorStore(), selector)
}
