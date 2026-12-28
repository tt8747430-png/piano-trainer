import { PlayerBar, type TransportPlayback } from '@piano/ui/music'
import { Cable, Undo2, Volume2, ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Style, StyleBook } from '@/entities/pattern'
import { selectChordPlayer, useSettings } from '@/entities/settings'
import { MidiSettings, PianoBarButton } from '@/features/playback'
import { localText } from '@/shared/i18n'
import { LAPTOP, useMediaQuery, useKeyName, useLocale } from '@piano/ui/lib'
import { Group, Row, Sheet, Button } from '@piano/ui'
import type { ChordTrackInHand } from '../model/use-chord-track'
import type { ChordShow } from '../model/view'
import {
  AudioBody,
  ChartBody,
  FollowRow,
  KeyBody,
  PlaybackBody,
  StyleRows,
  TempoBody,
} from './ChordPlayerPanels'
import { PhoneMenu, type PhoneMenuPage } from './PhoneMenu'
import { useChordSheetMenu } from './use-chord-sheet-menu'

type Popped = 'options' | 'key' | 'tempo' | 'style' | 'midi'

function BarSheet({
  label,
  value,
  children,
  ...opened
}: {
  label: string
  value: string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  return (
    <Sheet
      laptop="popover"
      width="w-80"
      align="start"
      {...opened}
      title={label}
      button={
        <Button label={t('pickedValue', { value, label })} title={label} aria-haspopup="dialog">
          {value}
          <ChevronDown aria-hidden className="size-4" />
        </Button>
      }
    >
      {children}
    </Sheet>
  )
}

export function ChordPlayerBar({
  hand,
  name,
  state,
  menu,
  transport,
  style,
  keys,
  chart,
  children,
}: {
  hand: ChordTrackInHand
  name: string
  state: string
  menu: ReturnType<typeof useChordSheetMenu>
  transport: TransportPlayback
  style: { readonly book: StyleBook; readonly value: Style; onChoose(style: Style): void }
  keys: { readonly shown: boolean; onShown(shown: boolean): void }
  chart: { readonly show: ChordShow; onShow(show: ChordShow): void }
  children: ReactNode
}) {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const keyName = useKeyName()
  const laptop = useMediaQuery(LAPTOP)
  const prefs = useSettings(selectChordPlayer)
  const [popped, setPopped] = useState<Popped | null>(null)
  const [page, setPage] = useState<PhoneMenuPage | null>(null)
  const { shown, tempo } = hand
  const metronome = hand.band.click
  const styleName = localText(style.value.name, locale)
  const pop = (which: Popped) => ({
    open: popped === which,
    onOpenChange: (open: boolean) => setPopped(open ? which : null),
  })

  if (laptop)
    return (
      <PlayerBar
        label={t('pages.chordPlayer')}
        form="laptop"
        song={{
          title: name,
          detail: state,
          label: t('chordPlayer.sheets.open', { name, state }),
          menuLabel: t('chordPlayer.sheets.menu'),
          actions: [...menu.sheets, ...menu.files, ...menu.draft],
        }}
        transport={{
          playback: { ...transport, keys: { play: { key: ' ' } } },
          options: (
            <Sheet
              laptop="popover"
              width="w-80"
              align="start"
              {...pop('options')}
              title={t('common:playbackOptions')}
              button={
                <Button icon={Volume2} label={t('common:playbackOptions')} aria-haspopup="dialog" />
              }
            >
              <div className="flex flex-col gap-6">
                <PlaybackBody hand={hand} />
                <AudioBody hand={hand} style={style.value} />
              </div>
            </Sheet>
          ),
          metronome: {
            on: metronome,
            label: t(`chordPlayer.metronome.${metronome ? 'on' : 'off'}`),
            onToggle: () => hand.setBand({ click: !metronome }),
          },
          more: (
            <>
              {' '}
              <BarSheet
                {...pop('key')}
                label={t('chordPlayer.playback.key')}
                value={keyName(shown.key)}
              >
                <KeyBody hand={hand} />
              </BarSheet>
              <BarSheet
                {...pop('tempo')}
                label={t('chordPlayer.tempo')}
                value={t('chordPlayer.bpm', { count: tempo })}
              >
                <TempoBody hand={hand} />
              </BarSheet>
              <BarSheet {...pop('style')} label={t('chordPlayer.style')} value={styleName}>
                <StyleRows
                  book={style.book}
                  value={style.value.id}
                  onChoose={(chosen) => {
                    setPopped(null)
                    style.onChoose(chosen)
                  }}
                />
              </BarSheet>
              <Sheet
                laptop="popover"
                width="w-90"
                align="start"
                {...pop('midi')}
                title={t('chordPlayer.settings.midi')}
                button={
                  <Button icon={Cable} label={t('common:midi.label')} aria-haspopup="dialog" />
                }
              >
                <MidiSettings />
              </Sheet>
            </>
          ),
        }}
      >
        <span className="flex-1" />
        <Button
          icon={Undo2}
          label={t('chordPlayer.undo')}
          disabled={!hand.canUndo}
          onClick={hand.undo}
        />
        <PianoBarButton shown={keys.shown} onShown={keys.onShown} />
      </PlayerBar>
    )
  return (
    <PlayerBar
      label={t('pages.chordPlayer')}
      form="phone"
      transport={{
        playback: transport,
        options: (
          <Button
            icon={Volume2}
            label={t('common:playbackOptions')}
            aria-haspopup="dialog"
            aria-expanded={page === 'repeats'}
            onClick={() => setPage('repeats')}
          />
        ),
      }}
    >
      {children ? <div className="mx-2 min-w-0 flex-1">{children}</div> : null}
      <PianoBarButton className="min-[27.5rem]:ms-auto" shown={keys.shown} onShown={keys.onShown} />
      <PhoneMenu
        page={page}
        onPage={setPage}
        name={name}
        rows={{
          styleName,
          keyName: keyName(shown.key),
          tempo: t('chordPlayer.bpm', { count: tempo }),
          chart:
            chart.show === 'sheet'
              ? t('chordPlayer.settings.shows.sheet')
              : t(`chordPlayer.settings.names.${prefs.names}`),
        }}
        fileActs={menu.files.filter((act) => !act.hidden)}
        bodies={{
          style: (
            <StyleRows
              book={style.book}
              value={style.value.id}
              onChoose={(chosen) => {
                setPage(null)
                style.onChoose(chosen)
              }}
            />
          ),
          key: <KeyBody hand={hand} />,
          tempo: <TempoBody hand={hand} />,
          repeats: (
            <div className="flex flex-col gap-6">
              <PlaybackBody hand={hand} metronome />
              <AudioBody hand={hand} style={style.value} />
            </div>
          ),
          chart: <ChartBody hand={hand} {...chart} />,
          midi: (
            <>
              <MidiSettings />
              <FollowRow />
            </>
          ),
          export: (
            <Group label={t('chordPlayer.exportMenu.label')}>
              {menu.exports.map(({ key, label, onSelect }) => (
                <Row
                  key={key}
                  title={label}
                  onClick={() => {
                    setPage(null)
                    onSelect()
                  }}
                />
              ))}
            </Group>
          ),
        }}
      />
    </PlayerBar>
  )
}
