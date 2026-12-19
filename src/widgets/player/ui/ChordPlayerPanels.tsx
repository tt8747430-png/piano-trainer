import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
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
import { MidiKeyboardRows } from '@/features/playback'
import { setChordPlayer } from '@/features/preferences'
import { formatPercent, localText, useLocale } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import { relayMeter, SHEET_METERS, type SheetMeter } from '@/shared/lib/arrangement'
import { pitchClassOf, tempoWord, tempoWordName } from '@/shared/lib/music'
import { KEYBOARD_SOUNDS } from '@/shared/lib/schedule'
import { CHORD_SHOWS, type ChordShow } from '../model/view'
import { Group, Choice, RootGrid, Row, sayUndo, Stepper, TempoSteps } from '@/shared/ui'
import { Slider, SliderLabel } from '@/shared/ui/primitives/slider'
import type { ChordTrackInHand } from '../model/use-chord-track'

const PERCENT = { style: 'unit', unit: 'percent' } as const
const STEP = 5

function PanelSection({
  title,
  setting,
  children,
}: {
  title: string
  setting?: string
  children: ReactNode
}) {
  return (
    <section aria-label={title} data-setting={setting} className="flex flex-col gap-2">
      <h3 className="font-sans text-base/[normal] font-semibold lg:text-subhead/[normal]">
        {title}
      </h3>
      {children}
    </section>
  )
}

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
      <div className="flex justify-between gap-3 text-base/[normal] lg:text-subhead/[normal]">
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
              disabled={last}
              reason={last ? t('chordPlayer.settings.lastOn') : undefined}
              onCheckedChange={(on) => hand.setBand({ [part]: { ...settings[part], on } })}
            />
          )
        })}
      </Group>
      <PanelSection title={t('chordPlayer.settings.keyboard')}>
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
      </PanelSection>
      <PanelSection title={t('chordPlayer.settings.volume')}>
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
      </PanelSection>
      <PanelSection title={t('chordPlayer.settings.voicing')} setting="chordPlayer.voicing">
        <Choice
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
      <PanelSection title={t('chordPlayer.settings.showAs')}>
        <Choice
          label={t('chordPlayer.settings.showAs')}
          value={show}
          options={CHORD_SHOWS.map((value) => ({
            value,
            label: t(`chordPlayer.settings.shows.${value}`),
          }))}
          onChange={onShow}
        />
      </PanelSection>
      <PanelSection title={t('chordPlayer.settings.time')}>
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
      </PanelSection>
      <PanelSection title={t('chordPlayer.settings.writtenAs')} setting="chordPlayer.names">
        <Choice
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

export function MidiBody({
  follow = false,
  surface = 'sheet',
}: {
  follow?: boolean
  surface?: 'sheet' | 'band'
}) {
  const { t } = useTranslation('practice')
  const prefs = useSettings(selectChordPlayer)
  const settingsStore = useSettingsStoreApi()
  return (
    <MidiKeyboardRows surface={surface}>
      {follow ? (
        <Row
          as="switch"
          title={t('chordPlayer.settings.follow')}
          setting="chordPlayer.follow"
          checked={prefs.follow}
          onCheckedChange={(on) => setChordPlayer(settingsStore, { follow: on })}
        />
      ) : null}
    </MidiKeyboardRows>
  )
}

export function FollowRow() {
  const { t } = useTranslation('practice')
  const prefs = useSettings(selectChordPlayer)
  const settingsStore = useSettingsStoreApi()
  return (
    <Group>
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
    <RadioGroup
      aria-label={t('chordPlayer.style')}
      value={value}
      onValueChange={(next) => {
        const style = book.families.flatMap((each) => each.styles).find((each) => each.id === next)
        if (style && style.id !== value) onChoose(style)
      }}
      className="flex flex-col gap-6"
    >
      {book.families.map(({ family, name, styles }) => (
        <section key={family} aria-label={localText(name, locale)} className="flex flex-col gap-2">
          <h3 className="font-sans text-base/[normal] font-semibold lg:text-subhead/[normal]">
            {localText(name, locale)}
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
                      <Radio.Root
                        key={style.id}
                        value={style.id}
                        className={cn(
                          'flex min-h-12 cursor-pointer items-center gap-3 px-4 text-left text-base hover:bg-muted/60 focus-visible:-outline-offset-3 lg:px-3 lg:text-subhead',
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
                      </Radio.Root>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </RadioGroup>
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
          <span className="contents [&_output]:text-base lg:[&_output]:text-subhead">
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
    <RootGrid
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
  const locale = useLocale()
  const tempo = hand.tempo
  const to = (next: number) =>
    hand.setTempo(Math.min(BAND_TEMPO.max, Math.max(BAND_TEMPO.min, next)))
  return (
    <div className="flex flex-col gap-3 py-1">
      <TempoSteps
        bpm={tempo}
        mark={tempoWordName(tempoWord(tempo), locale)}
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
