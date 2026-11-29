import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BAND_PARTS,
  COUNT_INS,
  SHEET_PLAYS,
  SHEET_TEMPO,
  TRANSPOSE_RANGE,
} from '@/entities/chord-sheet'
import { useShelfName, type Style, type StyleBook } from '@/entities/pattern'
import {
  PROGRESSION_NAMES,
  PROGRESSION_VOICINGS,
  selectChordPlayer,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { isMidiConnected, useMidiConnection, useMidiSummary } from '@/features/connect-midi'
import { setChordPlayer } from '@/features/set-preference'
import { formatPercent, localText, useLocale } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import { relayMeter, SHEET_METERS, type SheetMeter } from '@/shared/lib/arrangement'
import { pitchClassOf, tempoWord } from '@/shared/lib/music'
import {
  GroupRow,
  GroupRows,
  GroupSegmented,
  GroupSwitch,
  RootGrid,
  sayUndo,
  Segmented,
  SettingsGroup,
  Stepper,
  SwitchRow,
  TempoSteps,
} from '@/shared/ui'
import { Slider, SliderLabel } from '@/shared/ui/primitives/slider'
import type { ChordSheetInHand } from '../model/use-chord-sheet'

const PERCENT = { style: 'unit', unit: 'percent' } as const
const STEP = 5

/** A section of a panel or page (the board's `_SECT77`): its head at 15/600 in the rail's panel, 16 on a phone's page (PHROWS), over its control, 8 apart. */
function PanelSection({
  title,
  setting,
  children,
}: {
  title: string
  /** The preference it sets (`data-setting`): the one page drawing it is its home (R18). */
  setting?: string
  children: ReactNode
}) {
  return (
    <section aria-label={title} data-setting={setting} className="flex flex-col gap-2">
      <h3 className="font-sans text-base/[normal] font-semibold lg:text-[0.9375rem]/[normal]">
        {title}
      </h3>
      {children}
    </section>
  )
}

/** A level from 0 to 100 %, its name over it. */
function Level({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange(value: number): void
}) {
  const locale = useLocale()
  return (
    <Slider
      min={0}
      max={100}
      step={STEP}
      value={value}
      onValueChange={onChange}
      format={PERCENT}
      locale={locale}
      className="flex flex-col gap-2"
    >
      <div className="flex justify-between gap-3 text-base/[normal] lg:text-[0.9375rem]/[normal]">
        <SliderLabel>{label}</SliderLabel>
        <span className="text-muted-foreground tabular-nums">{formatPercent(locale, value)}</span>
      </div>
    </Slider>
  )
}

/**
 * Audio (the board's `SOUND77`, the Player's Audio page shape): the card of Piano, Bass and Drums,
 * each a switch (at least one on; a part the style has none of not drawn); then Volume, Master and
 * each part that is on, its name and % over a slider, 16 apart; then Voicing, the sections 24 apart.
 */
export function AudioBody({ hand, style }: { hand: ChordSheetInHand; style: Style }) {
  const { t } = useTranslation('practice')
  const prefs = useSettings(selectChordPlayer)
  const settingsStore = useSettingsStoreApi()
  const { settings } = hand.entry
  const drawn = BAND_PARTS.filter(
    (part) => part === 'piano' || (part === 'bass' ? style.hasBass : style.hasDrums),
  )
  const onCount = drawn.filter((part) => settings[part].on).length
  return (
    <div className="flex flex-col gap-6">
      <SettingsGroup flush>
        {drawn.map((part) => {
          const last = settings[part].on && onCount === 1
          return (
            <SwitchRow
              key={part}
              label={t(`chordPlayer.settings.${part}`)}
              checked={settings[part].on}
              disabled={last}
              reason={last ? t('chordPlayer.settings.lastOn') : undefined}
              onCheckedChange={(on) => hand.setSettings({ [part]: { ...settings[part], on } })}
            />
          )
        })}
      </SettingsGroup>
      <PanelSection title={t('chordPlayer.settings.volume')}>
        <div className="flex flex-col gap-4">
          <Level
            label={t('chordPlayer.settings.master')}
            value={settings.volume}
            onChange={(next) => hand.setSettings({ volume: next })}
          />
          {drawn
            .filter((part) => settings[part].on)
            .map((part) => (
              <Level
                key={part}
                label={t(`chordPlayer.settings.${part}`)}
                value={settings[part].level}
                onChange={(level) => hand.setSettings({ [part]: { ...settings[part], level } })}
              />
            ))}
        </div>
      </PanelSection>
      <PanelSection title={t('chordPlayer.settings.voicing')} setting="chordPlayer.voicing">
        <Segmented
          label={t('chordPlayer.settings.voicing')}
          value={prefs.voicing}
          options={PROGRESSION_VOICINGS.map((value) => ({
            value,
            label: t(`chordPlayer.settings.voicings.${value}`),
          }))}
          onChange={(voicing) => setChordPlayer(settingsStore, { voicing })}
        />
      </PanelSection>
    </div>
  )
}

/**
 * Chart (the board's `CHART77`): Time signature in the card (its choice laid out again, with Undo),
 * then Written as over its segmented control.
 */
export function ChartBody({ hand }: { hand: ChordSheetInHand }) {
  const { t } = useTranslation('practice')
  const prefs = useSettings(selectChordPlayer)
  const settingsStore = useSettingsStoreApi()
  return (
    <div className="flex flex-col gap-6">
      <PanelSection title={t('chordPlayer.settings.time')}>
        <Segmented
          label={t('chordPlayer.settings.time')}
          value={hand.sheet.meter}
          options={SHEET_METERS.map((meter) => ({ value: meter, label: meter }))}
          onChange={(meter: SheetMeter) => {
            if (meter === hand.sheet.meter) return
            hand.edit((sheet) => relayMeter(sheet, meter))
            sayUndo(t('chordPlayer.settings.relaid', { meter }), hand.undo)
          }}
        />
      </PanelSection>
      <PanelSection title={t('chordPlayer.settings.writtenAs')} setting="chordPlayer.names">
        <Segmented
          label={t('chordPlayer.settings.writtenAs')}
          value={prefs.names}
          options={PROGRESSION_NAMES.map((value) => ({
            value,
            label: t(`chordPlayer.settings.names.${value}`),
          }))}
          onChange={(names) => setChordPlayer(settingsStore, { names })}
        />
      </PanelSection>
    </div>
  )
}

/**
 * MIDI (the board's `MIDI77`, the Player's MIDI keyboard popover): the keyboard in use and, with none,
 * how to connect one; then, on a phone's page (`follow`), Follow a MIDI arranger: a laptop's has its
 * home in the Genos place, one way to it.
 */
export function MidiBody({ follow = false }: { follow?: boolean }) {
  const { t } = useTranslation(['practice', 'common'])
  const midi = useMidiSummary()
  const { connection } = useMidiConnection()
  const prefs = useSettings(selectChordPlayer)
  const settingsStore = useSettingsStoreApi()
  // The board's `MIDI77`: Keyboard and its state at 16, how to connect one while none is (15 in the band's
  // popover, 16 on a phone's page, as PHROWS), then Follow on a phone.
  return (
    <SettingsGroup flush>
      <div className="flex min-h-12 items-center gap-3 py-1.5 pr-3 pl-4">
        <span className="flex-1 text-base">{t('common:keyboard')}</span>
        <span className="truncate text-base text-muted-foreground tabular-nums" aria-live="polite">
          {midi}
        </span>
      </div>
      {isMidiConnected(connection) ? null : (
        <p className="mt-0.5 mb-2.5 px-4 text-base/[1.4] text-pretty text-muted-foreground lg:text-[0.9375rem]/[1.4]">
          {t('chordPlayer.settings.connectHow')}
        </p>
      )}
      {follow ? (
        <SwitchRow
          label={t('chordPlayer.settings.follow')}
          setting="chordPlayer.follow"
          checked={prefs.follow}
          onCheckedChange={(on) => setChordPlayer(settingsStore, { follow: on })}
        />
      ) : null}
    </SettingsGroup>
  )
}

/** Follow a MIDI arranger alone, its card over the Genos panel (the board's `FOLLOW77`). */
export function FollowRow() {
  const { t } = useTranslation('practice')
  const prefs = useSettings(selectChordPlayer)
  const settingsStore = useSettingsStoreApi()
  return (
    <SettingsGroup flush>
      <SwitchRow
        label={t('chordPlayer.settings.follow')}
        setting="chordPlayer.follow"
        checked={prefs.follow}
        onCheckedChange={(follow) => setChordPlayer(settingsStore, { follow })}
      />
    </SettingsGroup>
  )
}

/**
 * The styles (the board's `STYLEROWS`), by family: each family's name, a sentence-case head over its
 * card of rows 48 high, the chosen checked and its name at 600; a style's feel quiet at the row's end
 * only where it departs from straight 4/4 (swing, 3/4). Piano patterns, last, stand by Accompaniment's
 * shelves, each a quiet 13/600 head over its own card, 16 apart (48 rows tagged by shelf were a wall). The
 * rail's panel sets them at 15 and 12 in; a phone's page at 16 and 16 in (the board's PHROWS).
 */
export function StyleRows({
  book,
  value,
  onChoose,
}: {
  book: StyleBook
  value: string
  onChoose(style: Style): void
}) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const shelfName = useShelfName()
  const feel = (style: Style) =>
    [style.meter === '4/4' ? '' : style.meter, style.swing ? t('chordPlayer.swing') : '']
      .filter(Boolean)
      .join(' ')
  // A family's styles in runs of one shelf: the built-in families are one run with no shelf.
  const byShelf = (styles: readonly Style[]) =>
    styles.reduce<{ shelf: Style['shelf']; styles: Style[] }[]>((runs, style) => {
      const last = runs.at(-1)
      if (last && last.shelf === style.shelf) last.styles.push(style)
      else runs.push({ shelf: style.shelf, styles: [style] })
      return runs
    }, [])
  return (
    <div role="radiogroup" aria-label={t('chordPlayer.style')} className="flex flex-col gap-6">
      {book.families.map(({ family, styles }) => (
        <section
          key={family}
          aria-label={t(`chordPlayer.families.${family}`)}
          className="flex flex-col gap-2"
        >
          <h3 className="font-sans text-base/[normal] font-semibold lg:text-subhead/[normal]">
            {t(`chordPlayer.families.${family}`)}
          </h3>
          <div className="flex flex-col gap-4">
            {byShelf(styles).map((run) => (
              <div key={run.shelf ?? ''} className="flex flex-col gap-2">
                {run.shelf ? (
                  <h4 className="text-footnote font-semibold text-muted-foreground">
                    {shelfName({ shelf: run.shelf })}
                  </h4>
                ) : null}
                <div className="flex flex-col overflow-hidden card">
                  {run.styles.map((style, at) => {
                    const chosen = style.id === value
                    const said = feel(style)
                    return (
                      <button
                        key={style.id}
                        type="button"
                        role="radio"
                        aria-checked={chosen}
                        onClick={() => onChoose(style)}
                        className={cn(
                          'flex min-h-12 cursor-pointer items-center gap-3 px-4 text-left text-base hover:bg-muted/60 focus-visible:-outline-offset-3 lg:px-3 lg:text-[0.9375rem]',
                          at > 0 && 'border-t border-border',
                        )}
                      >
                        <Check
                          aria-hidden
                          className={cn('size-5 shrink-0', chosen ? 'opacity-100' : 'opacity-0')}
                        />
                        <span className={cn('min-w-0 flex-1 truncate', chosen && 'font-semibold')}>
                          {localText(style.name, locale)}
                        </span>
                        {said ? (
                          <span className="shrink-0 text-footnote text-muted-foreground">
                            {said}
                          </span>
                        ) : null}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/** Playback options (the board's `_OPTS`): Repeats and Count-in. */
export function PlaybackBody({
  hand,
  metronome = false,
}: {
  hand: ChordSheetInHand
  /** The metronome's row (a phone's, Flat's Playback options): a laptop has it in the band. */
  metronome?: boolean
}) {
  const { t } = useTranslation(['practice', 'common'])
  const { settings } = hand.entry
  // One card of rows, the board's `_OPTS`: Repeats with its stepper at the row's end, Count-in under its
  // name, the metronome's switch on a phone.
  return (
    <GroupRows surface="sheet" label={t('common:playbackOptions')}>
      <GroupRow label={t('chordPlayer.playback.plays')}>
        {/* Its value 15 in the band's popover, 16 on a phone's page (the board's PHROWS). */}
        <span className="contents [&_output]:text-base lg:[&_output]:text-subhead">
          <Stepper
            label={t('chordPlayer.playback.plays')}
            value={settings.plays}
            min={0}
            max={SHEET_PLAYS}
            format={(count) =>
              count === 0 ? t('chordPlayer.playback.untilStop') : t('chordPlayer.times', { count })
            }
            decrease={t('chordPlayer.fewer')}
            increase={t('chordPlayer.moreTimes')}
            onChange={(plays) => hand.setSettings({ plays })}
          />
        </span>
      </GroupRow>
      <GroupSegmented
        label={t('chordPlayer.settings.countIn')}
        value={settings.countIn}
        options={COUNT_INS.map((bars) => ({
          value: bars,
          label: t(`chordPlayer.settings.countIns.${bars}`),
        }))}
        onChange={(countIn) => hand.setSettings({ countIn })}
      />
      {metronome ? (
        <GroupSwitch
          label={t('chordPlayer.metronome.label')}
          checked={settings.click}
          onCheckedChange={(click) => hand.setSettings({ click })}
        />
      ) : null}
    </GroupRows>
  )
}

/**
 * The key the sheet is heard in (the board's Key, a wheel of keys): the twelve in sight (the kit's
 * `RootGrid`), in the sheet's own mode; a key taken moves the sheet there the short way (−5 to +6).
 */
export function KeyBody({ hand }: { hand: ChordSheetInHand }) {
  const { t } = useTranslation('practice')
  return (
    <RootGrid
      label={t('chordPlayer.playback.key')}
      value={hand.shown.key.tonic}
      keyOf={hand.shown.key.minor ? 'minor' : 'major'}
      onChange={(root) => {
        const up = (pitchClassOf(root) - pitchClassOf(hand.sheet.key.tonic) + 12) % 12
        hand.setSettings({ transpose: up > TRANSPOSE_RANGE.max ? up - 12 : up })
      }}
    />
  )
}

/**
 * The tempo as the Metronome's face (the board's `TEMPO77`): its word and BPM over the figures, −10
 * −1 before and +1 +10 after, then the slider between the sheet's ends, 40 and 240.
 */
export function TempoBody({ hand }: { hand: ChordSheetInHand }) {
  const { t } = useTranslation(['practice', 'music'])
  const tempo = hand.entry.tempo
  const to = (next: number) =>
    hand.setEntry({ tempo: Math.min(SHEET_TEMPO.max, Math.max(SHEET_TEMPO.min, next)) })
  return (
    <div className="flex flex-col gap-3 py-1">
      <TempoSteps
        bpm={tempo}
        mark={t(`music:tempoWord.${tempoWord(tempo)}.name`)}
        size="small"
        onStep={(by) => to(tempo + by)}
      />
      <div className="flex h-7 w-full items-center gap-3 text-xs text-muted-foreground tabular-nums">
        <span aria-hidden>{SHEET_TEMPO.min}</span>
        <Slider
          value={tempo}
          min={SHEET_TEMPO.min}
          max={SHEET_TEMPO.max}
          onValueChange={to}
          className="min-w-24 flex-1"
        >
          <SliderLabel className="sr-only">{t('chordPlayer.tempo')}</SliderLabel>
        </Slider>
        <span aria-hidden>{SHEET_TEMPO.max}</span>
      </div>
    </div>
  )
}
