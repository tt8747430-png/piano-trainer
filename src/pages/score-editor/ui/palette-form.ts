import { createContext, use } from 'react'
import { modifierCaps, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { toolCaps, type Tool } from '../model/shortcuts'

/**
 * How the palette's keys are laid out where they stand (its canvas, Flat's): `grid`, a section's
 * tiles wrapping under its title, each key its picture alone, named in its tooltip; `bar`, the phone
 * palette's note-input row (the Editor board's ESS('phone'): 44 bare glyphs in ink, the chosen one
 * honey-deep); `toolbar`, the laptop's toolbar under the band (EditorLaptop's ESS: 44 tools in a
 * filled pill, the chosen one white and lifted).
 */
export type PaletteForm = 'grid' | 'bar' | 'toolbar'

export const PaletteFormContext = createContext<PaletteForm>('grid')

/** How the keys around are laid out. */
export const usePaletteForm = (): PaletteForm => use(PaletteFormContext)

/**
 * Whether the laptop's toolbar stands over the score (R74, EditorLaptop's TOOLBAR_L): its note input
 * (rest, whole to 16th, dot, tie, triplet, ♮ ♯ ♭) then leaves the Notation panel's sections, as the
 * board's sections leave out the toolbar's tools.
 */
export const ToolbarHere = createContext(false)

/**
 * The Recent group's tools, the latest first, around the keys drawn in it (loop round 57, Flat's
 * recent notation); `null` elsewhere. In it a key stands only when it is among them, in their order.
 */
export const RecentTools = createContext<readonly string[] | null>(null)

/**
 * Which side of a key its tooltip opens on (A34): under the toolbar at the screen's top, over the
 * keys at its foot, so a tooltip never covers the bar's words or the music.
 */
export const PaletteTipSide = createContext<'top' | 'bottom'>('top')

/** A key's tooltip, as Flat's: its name, then its shortcut in brackets where it has one. */
export function useKeyTip(label: string, tool?: Tool): string {
  const caps = modifierCaps(useShortcutsPlatform())
  return tool ? `${label} (${toolCaps(tool, caps).join(' ')})` : label
}
