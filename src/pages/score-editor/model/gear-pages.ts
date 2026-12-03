/**
 * The pages of the editor's one gear (R32-B, Flat's document menu): its first page (`main`) with the
 * score's pages and its Settings, each a row to its page (the MIDI keyboard's a row to its one home
 * in Settings). Credits are a layer of their own (`CreditsForm`), not a page here. The gear holds nothing the score prints and sets
 * where it prints it: no key, time, tempo or bars.
 */
export const GEAR_PAGES = [
  'main',
  'view',
  'transpose',
  'record',
  'instruments',
  'layout',
  'input',
  'recording',
] as const
export type GearPage = (typeof GEAR_PAGES)[number]

/** Where Back goes from a page: the first page, however it was opened; the sheet shuts from it. */
export const gearBack = (page: GearPage): GearPage | null => (page === 'main' ? null : 'main')
