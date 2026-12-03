import { createContext, use } from 'react'
import { useStore } from 'zustand'
import type { EditorAction, EditorState, EditorStore } from '@/features/score-editor'
import type { PlayHandle } from '@/shared/api/audio'
import type { SheetView } from '@/shared/lib'
import type { OwnLayout } from '@/widgets/score-view-menu'
import type { Midi } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import type { Scheduled } from '@/shared/lib/schedule'
import type { SheetField } from '@/widgets/score-sheet'
import type { EditorTakes } from './use-editor-takes'
import type { EditorTarget } from './editor-target'

/** What Play plays, while it plays: its pass, and where it started on the audio clock. */
/** Where Credits were opened from: ☰ on a phone (Back reopens it), or the score's title and the band's menu. */
export type CreditsFrom = 'menu' | 'score'

export interface Heard {
  readonly handle: PlayHandle
  readonly pass: Scheduled
}

/** What the editor's parts share (composition: each reads what it needs, none knows how it is kept). */
export interface ScoreEditorValue {
  readonly store: EditorStore
  /** The recorder and the piece's takes. */
  readonly takes: EditorTakes
  /** What Play plays while it plays, which the playhead follows (ADR 0096); null while it does not. */
  readonly heard: Heard | null
  /** The band's transport in Edit: Playback speed (1 the score's tempo), the click, the loop. */
  readonly transport: {
    readonly speed: number
    readonly setSpeed: (speed: number) => void
    readonly click: boolean
    readonly setClick: (on: boolean) => void
    /** Loop on: Play repeats the notes chosen, or the caret's bar. */
    readonly looping: boolean
    readonly toggleLoop: () => void
  }
  readonly actions: {
    readonly dispatch: (action: EditorAction) => void
    /** A key played on the keys, the computer keyboard or MIDI: written at the caret, unless a take records. */
    readonly play: (key: Midi) => void
    /** Play from the caret's bar to the end, or Stop. */
    readonly togglePlay: () => void
    /** The caret to the first beat (the band's Go to start). */
    readonly goToStart: () => void
    readonly close: () => void
    /** Closes the notice of a change that could not be saved. */
    readonly dismissUnsaved: () => void
    /** The caret to a bar's first beat, by its printed number (Go to bar, ⌘G). */
    readonly goToBar: (printed: number) => void
  }
  /** What the sheet shows and which of the page's sheets is open: chosen here, never saved. */
  readonly view: {
    /** Chord names over the staff, and the chord row they are written in. */
    readonly chordNames: boolean
    /** The words under the tune, the View's switch (ADR 0097). */
    readonly lyrics: boolean
    /** The notes' fingers printed, the View's Finger numbers: the fingering field types them there. */
    readonly fingers: boolean
    /** ☰ on a phone (R74, PHMENU): open or shut. */
    readonly menu: boolean
    readonly setMenu: (open: boolean) => void
    /**
     * Credits open over the score (Flat's Edit Score Credits), a page on a phone and a form on a
     * laptop, and where they were opened from: the menu (Back returns to it) or the score; null shut.
     */
    readonly credits: CreditsFrom | null
    readonly setCredits: (from: CreditsFrom | null) => void
    /**
     * How the score is laid out: the View's, on A4 pages or as one line across; on a phone held upright
     * the editor's own, Panorama as it opens (the Editor board's first view, Flat's phone editor's track
     * view), never saved.
     */
    readonly layout: SheetView
    /** The phone's own layout, while it is held upright; null where the View's saved one holds. */
    readonly own: OwnLayout | null
    /** The staves out of sight (A40, the Instruments' eye): the Player's `staves`. */
    readonly hidden: readonly StaffId[]
    /** The field open over the sheet at the caret, typing what is printed there (ADR 0096); null while none is. */
    readonly field: SheetField | null
    /** Go to bar's card over the sheet's head open (⌘G, research F11). */
    readonly goingTo: boolean
    readonly setGoingTo: (open: boolean) => void
    /**
     * Opens a field at the caret where it can open (the chord symbol's taking the caret to its beat in
     * the chord row, the Lyrics field to the tune's note), or closes the one open (null), the caret
     * back on the staff it came from.
     */
    readonly openField: (field: SheetField | null) => void
  }
  readonly meta: {
    /** The piece's id: its Player's and its editor's. */
    readonly id: string
    readonly title: string
    readonly playing: boolean
    /** Whose music: a catalog piece's version, an own song, or a built-in song's original (an editor's). */
    readonly kind: EditorTarget['kind']
    /**
     * Whether the last change could not be saved (an edit the song's music cannot be written with):
     * the song keeps the music last saved.
     */
    readonly unsaved: boolean
  }
}

export const ScoreEditorContext = createContext<ScoreEditorValue | null>(null)

export function useScoreEditorContext(): ScoreEditorValue {
  const value = use(ScoreEditorContext)
  if (!value) throw new Error('An editor part was rendered outside the score editor')
  return value
}

/** A narrow read of the editor's state: a part re-renders only when what it reads changes. */
export function useEditorState<Selected>(selector: (state: EditorState) => Selected): Selected {
  return useStore(useScoreEditorContext().store, selector)
}
