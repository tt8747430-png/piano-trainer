import { Copy, Play, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { CHORD_BEATS } from '@/shared/lib/arrangement'
import { LayerFloor } from '@/shared/lib/safe-area'
import {
  chordBass,
  chordSymbol,
  isTableQuality,
  printedChord,
  printedNote,
  printedSymbol,
  qualitySuffix,
  readChordSymbol,
  rootsInCapitals,
  sameNote,
  spellChord,
  type Chord,
  type ChordKind,
  type ChordQuality,
  type Key,
} from '@/shared/lib/music'
import {
  LeadSymbol,
  MenuPicker,
  NotePicker,
  Sheet,
  SheetContent,
  Stepper,
  TypedField,
} from '@/shared/ui'
import { likeliestChords } from '../model/key-chords'
import { POP, SheetAct, SheetCard, SheetRow, SheetSection } from './sheet-parts'

/** The bass a chord's choices offer: its root, or one of its other tones under it. */
const BASS_ROLES = ['root', '3rd', '5th', '7th'] as const
/** The chords Musicca's sheet offers by name, as the board draws them (maj m 7 maj7 m7 sus4 sus2 dim add9 6). */
const QUALITIES: readonly ChordQuality[] = [
  'maj',
  'min',
  'd7',
  'maj7',
  'm7',
  'sus4',
  'sus2',
  'dim',
  'add9',
  'six',
]
/** The key's chords suggested, its own seven triads and V7, the chord in hand left out. */
const SUGGESTED = 8

const sameChord = (a: Chord, b: Chord) =>
  sameNote(a.root, b.root) && a.quality === b.quality && a.bass === undefined

/**
 * A chord's sheet as Musicca's dialog (canvas 173), opened by a tap on it chosen, its bar's !, or a
 * letter typed on it (the symbol then typed): titled by its name; Chord (its root ⌄ and quality ⌄),
 * Bass note ⌄, Duration − n beats +, and under them, in crimson, a bar that holds the wrong count; Suggested chords four across (the key's, a tap takes one); then
 * Delete, Duplicate and Play from here at its foot.
 */
export function ChordDialog({
  open,
  onOpenChange,
  chord,
  beats,
  wrong,
  musicKey,
  typed: started,
  onChord,
  onBeats,
  onPlayFrom,
  onDuplicate,
  onRemove,
  floor,
  aside,
}: {
  open: boolean
  onOpenChange(open: boolean): void
  chord: Chord
  beats: number
  /** Where the chord's bar holds other than its time's beats, that said (its bar's !). */
  wrong: string | null
  musicKey: Key
  /** A letter typed on the chord: the symbol starts from it. */
  typed?: string | undefined
  onChord(chord: Chord): void
  onBeats(beats: number): void
  onPlayFrom(): void
  onDuplicate(): void
  onRemove(): void
  /** On a phone, the height of the keys it stands on, over the safe area at the screen's foot. */
  floor?: number
  /** On a phone on its side, the half it stands on, away from the chord (`SheetContent`'s). */
  aside?: 'start' | 'end'
}) {
  const { t } = useTranslation('practice')
  const [typed, setTyped] = useState<string | null>(started ?? null)
  // Opened by a letter typed, the symbol field takes the focus, a phone's sheet too, so the rest is typed on.
  const field = useRef<HTMLInputElement>(null)
  const read = typed === null ? chord : readChordSymbol(rootsInCapitals(typed))
  const tones = spellChord(chord.root, chord.quality)
  const bassRole =
    chord.bass === undefined
      ? 'root'
      : (tones.find((tone) => tone.note.letter === chord.bass?.letter)?.role ?? 'root')
  const kinds: readonly ChordKind[] =
    isTableQuality(chord.quality) && QUALITIES.includes(chord.quality)
      ? QUALITIES
      : [...QUALITIES, chord.quality]
  const suggested = likeliestChords(musicKey)
    .filter((each) => !sameChord(each, chord))
    .slice(0, SUGGESTED)
  /** The chord changed: its bass kept where the new chord holds it. */
  const take = (next: Chord) => {
    setTyped(null)
    onChord(next)
  }
  return (
    <Sheet at={{ width: 'w-115', tall: 420 }} open={open} onOpenChange={onOpenChange}>
      <SheetContent
        title={printedChord(chord)}
        // The chord as the chart sets it, its extension raised (Chordify's chord sheet: C♯m⁷).
        heading={<LeadSymbol text={printedChord(chord)} />}
        {...(floor === undefined ? {} : { foot: `calc(${floor}px + env(safe-area-inset-bottom))` })}
        {...(aside === undefined ? {} : { aside })}
        {...(started === undefined ? {} : { initialFocus: () => field.current ?? true })}
      >
        {/* A picker's list opened here keeps above the keys the sheet stands on. */}
        <LayerFloor value={floor ?? 0}>
          {/* 16 apart in a phone's sheet, 12 in a laptop's popover, as the board's BSHEET and POPOVER. */}
          <div className="flex flex-col gap-4 lg:gap-3">
            {typed !== null ? (
              <TypedField
                ref={field}
                label={t('chordPlayer.chord.symbol')}
                value={typed}
                error={read ? null : t('chordPlayer.unread', { text: typed })}
                onChange={(text) => {
                  setTyped(text)
                  const chosen = readChordSymbol(rootsInCapitals(text))
                  if (chosen) onChord(chosen)
                }}
                // Enter keeps what was typed, as a form's: the sheet closes, the focus back where the letter
                // was typed, so the next chord is typed straight after.
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || !read) return
                  event.preventDefault()
                  onOpenChange(false)
                }}
              />
            ) : null}
            {/* Musicca's rows (R77, `CP_CHORD59`): one white card, Chord root ⌄ quality ⌄, Bass note ⌄, Duration − n beats +. */}
            <div className="flex flex-col gap-2">
              <SheetCard>
                <SheetRow label={t('chordPlayer.chord.name')}>
                  <NotePicker
                    label={t('chordPlayer.chord.root')}
                    bare
                    className={cn(POP, 'min-w-18')}
                    value={chord.root}
                    onChange={(root) => take({ root, quality: chord.quality })}
                  />
                  <MenuPicker
                    label={t('chordPlayer.chord.quality')}
                    bare
                    className={cn(POP, 'min-w-30')}
                    value={qualitySuffix(chord.quality)}
                    options={kinds.map((quality) => ({
                      value: qualitySuffix(quality),
                      label:
                        quality === 'maj'
                          ? t('chordPlayer.chord.major')
                          : quality === 'min'
                            ? t('chordPlayer.chord.minor')
                            : quality === 'dim'
                              ? t('chordPlayer.chord.diminished')
                              : printedSymbol(qualitySuffix(quality)),
                    }))}
                    onChange={(suffix) => {
                      const quality = kinds.find((each) => qualitySuffix(each) === suffix)
                      if (quality) take({ root: chord.root, quality })
                    }}
                  />
                </SheetRow>
                <SheetRow label={t('chordPlayer.chord.bass')}>
                  <MenuPicker
                    label={t('chordPlayer.chord.bass')}
                    bare
                    className={cn(POP, 'min-w-34')}
                    value={bassRole}
                    options={BASS_ROLES.flatMap((role) => {
                      const tone = tones.find((each) => each.role === role)
                      if (!tone && role !== 'root') return []
                      return [
                        {
                          value: role,
                          label:
                            role === 'root' || !tone
                              ? t('chordPlayer.chord.bassRoot', { note: printedNote(chord.root) })
                              : printedNote(tone.note),
                        },
                      ]
                    })}
                    onChange={(role) => {
                      const tone = tones.find((each) => each.role === role)
                      const { bass: _bass, ...plain } = chord
                      take(
                        role === 'root' || !tone
                          ? plain
                          : { ...plain, bass: chordBass(chord.root, chord.quality, tone.note) },
                      )
                    }}
                  />
                </SheetRow>
                <SheetRow label={t('chordPlayer.chord.length')}>
                  <Stepper
                    label={t('chordPlayer.chord.length')}
                    value={beats}
                    min={CHORD_BEATS.min}
                    max={CHORD_BEATS.max}
                    format={(count) => t('chordPlayer.chord.beats', { count })}
                    decrease={t('chordPlayer.chord.shorter')}
                    increase={t('chordPlayer.chord.longer')}
                    onChange={onBeats}
                  />
                </SheetRow>
              </SheetCard>
              {wrong === null ? null : (
                <p role="alert" className="px-4 text-sm text-destructive">
                  {wrong}
                </p>
              )}
            </div>
            <SheetSection title={t('chordPlayer.chord.suggested')}>
              <ul className="grid grid-cols-4 gap-2">
                {suggested.map((each) => (
                  <li key={chordSymbol(each)} className="flex min-w-0">
                    <button
                      type="button"
                      onClick={() => take(each)}
                      className="h-11 min-w-0 flex-1 rounded-control bg-card text-lg font-medium shadow-[0_0_0_1px_var(--color-border)] transition-colors duration-150 ease-out hover:bg-muted"
                    >
                      <LeadSymbol text={printedChord(each)} />
                    </button>
                  </li>
                ))}
              </ul>
            </SheetSection>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onRemove}
                aria-label={t('chordPlayer.chord.remove')}
                title={t('chordPlayer.chord.remove')}
                className="grid size-11 shrink-0 place-items-center rounded-control bg-destructive/12 text-destructive transition-colors duration-150 ease-out hover:bg-destructive/20"
              >
                <Trash2 aria-hidden className="size-5" />
              </button>
              <SheetAct icon={<Copy aria-hidden className="size-5" />} onClick={onDuplicate}>
                {t('chordPlayer.chord.duplicate')}
              </SheetAct>
              <SheetAct
                icon={<Play aria-hidden className="size-5 fill-current" />}
                onClick={onPlayFrom}
              >
                {t('chordPlayer.chord.playFrom')}
              </SheetAct>
            </div>
          </div>
        </LayerFloor>
      </SheetContent>
    </Sheet>
  )
}
