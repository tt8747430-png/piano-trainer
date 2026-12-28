import { TempoStepper, NotePicker } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { BAND_PARTS, BAND_PLAYS, BAND_TEMPO, COUNT_INS, TRANSPOSE_RANGE } from '@/entities/piece'
import { useShelfName, type Style, type StyleBook } from '@/entities/pattern'
import {
  PROGRESSION_NAMES,
  PROGRESSION_VOICINGS,
  selectChordPlayer,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { MidiSettingsRows } from '@/features/playback'
import { setChordPlayer } from '@/features/preferences'
import { localText } from '@/shared/i18n'
import { formatPercent, useLocale } from '@piano/ui/lib'
import { relayMeter, SHEET_METERS, type SheetMeter } from '@piano/music/arrangement'
import { KEYBOARD_SOUNDS, pitchClassOf, tempoWord, tempoWordText } from '@piano/music'
import { CHORD_SHOWS, type ChordShow } from '../model/view'
import { Group, Choice, LabelledControl, Listbox, Row, sayUndo, Stepper } from '@piano/ui'
import { Slider, SliderLabel } from '@piano/ui/primitives/slider'
import type { ChordTrackInHand } from '../model/use-chord-track'

const PERCENT = { style: 'unit', unit: 'percent' } as const
const STEP = 5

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
      <div className="flex justify-between gap-3 text-base/[normal] lg:text-sm/[normal]">
        <SliderLabel>{label}</SliderLabel>
        <span className="text-muted-foreground tabular-nums">{formatPercent(locale, value)}</span>
      </div>
    </Slider>
  )
}

export function AudioBody({ hand, style }: { hand: ChordTrackInHand; style: Style }) {
  const { t } = useTranslation('practice')
  const prefs = useSettings(selectChordPlayer)
  const settingsStore = useSettingsStoreApi()
  const settings = hand.band
  const drawn = BAND_PARTS.filter(
    (part) => part === 'piano' || (part === 'bass' ? style.hasBass : style.hasDrums),
  )
  const onCount = drawn.filter((part) => settings[part].on).length
  const partName = (part: (typeof BAND_PARTS)[number]) =>
    part === 'piano'
      ? t(`chordPlayer.settings.sounds.${settings.sound}`)
      : t(`chordPlayer.settings.${part}`)
  return (
    <div className="flex flex-col gap-6">
      <Group>
        {drawn.map((part) => {
          const last = settings[part].on && onCount === 1
          return (
            <Row
              key={part}
              as="switch"
              title={partName(part)}
              checked={settings[part].on}
              reason={last ? t('chordPlayer.settings.lastOn') : undefined}
              onCheckedChange={(on) => hand.setBand({ [part]: { ...settings[part], on } })}
            />
          )
        })}
      </Group>
      <LabelledControl label={t('chordPlayer.settings.keyboard')}>
        <Choice
          look="rows"
          label={t('chordPlayer.settings.keyboard')}
          value={settings.sound}
          options={KEYBOARD_SOUNDS.map((value) => ({
            value,
            label: t(`chordPlayer.settings.sounds.${value}`),
          }))}
          onChange={(sound) => hand.setBand({ sound })}
        />
      </LabelledControl>
      <LabelledControl label={t('chordPlayer.settings.volume')}>
        <div className="flex flex-col gap-4">
          <Level
            label={t('chordPlayer.settings.master')}
            value={settings.volume}
            onChange={(next) => hand.setBand({ volume: next })}
          />
          {drawn
            .filter((part) => settings[part].on)
            .map((part) => (
              <Level
                key={part}
                label={partName(part)}
                value={settings[part].level}
                onChange={(level) => hand.setBand({ [part]: { ...settings[part], level } })}
              />
            ))}
        </div>
      </LabelledControl>
      <LabelledControl label={t('chordPlayer.settings.voicing')} setting="chordPlayer.voicing">
        <Choice
          label={t('chordPlayer.settings.voicing')}
          value={prefs.voicing}
          options={PROGRESSION_VOICINGS.map((value) => ({
            value,
            label: t(`chordPlayer.settings.voicings.${value}`),
          }))}
          onChange={(voicing) => setChordPlayer(settingsStore, { voicing })}
        />
      </LabelledControl>
    </div>
  )
}

export function ChartBody({
  hand,
  show,
  onShow,
}: {
  hand: ChordTrackInHand
  show: ChordShow
  onShow(show: ChordShow): void
}) {
  const { t } = useTranslation('practice')
  const prefs = useSettings(selectChordPlayer)
  const settingsStore = useSettingsStoreApi()
  return (
    <div className="flex flex-col gap-6">
      <LabelledControl label={t('chordPlayer.settings.showAs')}>
        <Choice
          label={t('chordPlayer.settings.showAs')}
          value={show}
          options={CHORD_SHOWS.map((value) => ({
            value,
            label: t(`chordPlayer.settings.shows.${value}`),
          }))}
          onChange={onShow}
        />
      </LabelledControl>
      <LabelledControl label={t('chordPlayer.settings.time')}>
        <Choice
          label={t('chordPlayer.settings.time')}
          value={hand.sheet.meter}
          options={SHEET_METERS.map((meter) => ({ value: meter, label: meter }))}
          onChange={(meter: SheetMeter) => {
            if (meter === hand.sheet.meter) return
            hand.edit((sheet) => relayMeter(sheet, meter))
            sayUndo(t('chordPlayer.settings.relaid', { meter }), hand.undo)
          }}
        />
      </LabelledControl>
      <LabelledControl label={t('chordPlayer.settings.writtenAs')} setting="chordPlayer.names">
        <Choice
          label={t('chordPlayer.settings.writtenAs')}
          value={prefs.names}
          options={PROGRESSION_NAMES.map((value) => ({
            value,
            label: t(`chordPlayer.settings.names.${value}`),
          }))}
          onChange={(names) => setChordPlayer(settingsStore, { names })}
        />
      </LabelledControl>
    </div>
  )
}

export function MidiBody({
  follow = false,
  surface = 'sheet',
}: {
  follow?: boolean
  surface?: 'sheet' | 'band'
}) {
  return (
    <>
      <MidiSettingsRows surface={surface} />
      {follow ? <FollowRow /> : null}
    </>
  )
}

export function FollowRow() {
  const { t } = useTranslation('practice')
  const prefs = useSettings(selectChordPlayer)
  const settingsStore = useSettingsStoreApi()
  return (
    <Group footnote={t('chordPlayer.settings.followAbout')}>
      <Row
        as="switch"
        title={t('chordPlayer.settings.follow')}
        setting="chordPlayer.follow"
        checked={prefs.follow}
        onCheckedChange={(follow) => setChordPlayer(settingsStore, { follow })}
      />
    </Group>
  )
}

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
  const byShelf = (styles: readonly Style[]) =>
    styles.reduce<{ shelf: Style['shelf']; styles: Style[] }[]>((runs, style) => {
      const last = runs.at(-1)
      if (last && last.shelf === style.shelf) last.styles.push(style)
      else runs.push({ shelf: style.shelf, styles: [style] })
      return runs
    }, [])
  return (
    <Listbox
      label={t('chordPlayer.style')}
      groups={book.families.flatMap(({ name, styles }) =>
        byShelf(styles).map((run) => ({
          label: [localText(name, locale), run.shelf ? shelfName({ shelf: run.shelf }) : '']
            .filter(Boolean)
            .join(' · '),
          options: run.styles.map((style) => ({
            key: style.id,
            selected: style.id === value,
            content: <StyleLine name={localText(style.name, locale)} feel={feel(style)} />,
            onChoose: () => {
              if (style.id !== value) onChoose(style)
            },
          })),
        })),
      )}
    />
  )
}

function StyleLine({ name, feel }: { name: string; feel: string }) {
  return (
    <>
      <span className="line-clamp-2 min-w-0 flex-1 leading-snug text-pretty">{name}</span>
      {feel ? <span className="shrink-0 text-sm text-muted-foreground">{feel}</span> : null}
    </>
  )
}

export function PlaybackBody({
  hand,
  metronome = false,
}: {
  hand: ChordTrackInHand
  metronome?: boolean
}) {
  const { t } = useTranslation(['practice', 'common'])
  const settings = hand.band
  return (
    <Group label={t('common:playbackOptions')}>
      <Row
        as="static"
        title={t('chordPlayer.playback.plays')}
        control={
          <span className="contents [&_output]:text-base lg:[&_output]:text-sm">
            <Stepper
              label={t('chordPlayer.playback.plays')}
              value={settings.plays}
              min={0}
              max={BAND_PLAYS}
              format={(count) =>
                count === 0
                  ? t('chordPlayer.playback.untilStop')
                  : t('chordPlayer.times', { count })
              }
              decrease={t('chordPlayer.fewer')}
              increase={t('chordPlayer.moreTimes')}
              onChange={(plays) => hand.setBand({ plays })}
            />
          </span>
        }
      />
      <Choice
        field="under"
        label={t('chordPlayer.settings.countIn')}
        value={settings.countIn}
        options={COUNT_INS.map((bars) => ({
          value: bars,
          label: t(`chordPlayer.settings.countIns.${bars}`),
        }))}
        onChange={(countIn) => hand.setBand({ countIn })}
      />
      {metronome ? (
        <Row
          as="switch"
          title={t('chordPlayer.metronome.label')}
          checked={settings.click}
          onCheckedChange={(click) => hand.setBand({ click })}
        />
      ) : null}
    </Group>
  )
}

export function KeyBody({ hand }: { hand: ChordTrackInHand }) {
  const { t } = useTranslation('practice')
  return (
    <NotePicker
      look="open"
      label={t('chordPlayer.playback.key')}
      value={hand.shown.key.tonic}
      keyOf={hand.shown.key.minor ? 'minor' : 'major'}
      onChange={(root) => {
        const up = (pitchClassOf(root) - pitchClassOf(hand.sheet.key.tonic) + 12) % 12
        hand.setBand({ transpose: up > TRANSPOSE_RANGE.max ? up - 12 : up })
      }}
    />
  )
}

export function TempoBody({ hand }: { hand: ChordTrackInHand }) {
  const { t } = useTranslation(['practice', 'music'])
  const tempo = hand.tempo
  const to = (next: number) =>
    hand.setTempo(Math.min(BAND_TEMPO.max, Math.max(BAND_TEMPO.min, next)))
  return (
    <div className="flex flex-col gap-3 py-1">
      <TempoStepper
        bpm={tempo}
        mark={tempoWordText(tempoWord(tempo))}
        size="small"
        onStep={(by) => to(tempo + by)}
      />
      <div className="flex h-7 w-full items-center gap-3 text-xs text-muted-foreground tabular-nums">
        <span aria-hidden>{BAND_TEMPO.min}</span>
        <Slider
          value={tempo}
          min={BAND_TEMPO.min}
          max={BAND_TEMPO.max}
          onValueChange={to}
          className="min-w-24 flex-1"
        >
          <SliderLabel className="sr-only">{t('chordPlayer.tempo')}</SliderLabel>
        </Slider>
        <span aria-hidden>{BAND_TEMPO.max}</span>
      </div>
    </div>
  )
}
