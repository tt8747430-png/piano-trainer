import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectProgressions, useSettings } from '@/entities/settings'
import {
  ScreenKeyboard,
  ChordRow,
  progressionRow,
  RowPlay,
  RowRoles,
  RowStaff,
  useShownKeys,
  firstChordShown,
} from '@/features/playback'
import { useScaleName } from '@/shared/i18n'
import {
  keyFromParam,
  modeKey,
  keyParam,
  keysAround,
  numeralChord,
  numeralGrows,
  printedSymbol,
  LEAD_INS,
  CHORD_SIZES,
} from '@/shared/lib/music'
import { ActionMenu, Group, Row } from '@piano/ui'
import { KeyPicker } from '@/shared/ui'
import {
  changedView,
  playedNumerals,
  playerSearch,
  rowPosition,
  type ProgressionsView,
} from '../model/progressions-view'
import { ProgressionBetween } from './ProgressionBetween'
import { ProgressionField } from './ProgressionField'
import { ProgressionPractice } from './ProgressionPractice'
import { ProgressionReading } from './ProgressionReading'
import { ProgressionSongs } from './ProgressionSongs'

export function ProgressionExplorer({
  view,
  onChange,
  typed,
  name,
  favourite,
  about,
}: {
  view: ProgressionsView
  onChange: (view: ProgressionsView) => void
  typed: boolean
  name: string
  favourite?: ReactNode
  about?: string | undefined
}) {
  const { t } = useTranslation(['music', 'practice'])
  const scaleName = useScaleName()
  const settings = useSettings(selectProgressions)
  const key = keyFromParam(view.key)
  const played = playedNumerals(view)
  const change = (next: Partial<ProgressionsView>) => onChange(changedView(view, next))
  const row = progressionRow(played, key, view.size, { mode: view.mode, names: settings.names })
  const context = `${view.key} ${view.p} ${view.mode} ${view.size} ${settings.voicing} ${settings.inversion} ${view.lead}`
  const [shown, setShown] = useShownKeys(context, firstChordShown(row, rowPosition(settings)))
  const lead = view.lead ?? 'none'
  return (
    <div className="flex flex-col gap-4 lg:gap-7">
      <ScreenKeyboard shown={shown} place="page" least={PROGRESSION_KEYS} />
      <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-220 lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-0.5">
                <h2 className="subject-title">{name}</h2>
                {favourite}
              </div>
              {about ? (
                <p className="ms-0.5 text-subhead/[normal] text-pretty text-muted-foreground">
                  {about}
                </p>
              ) : null}
            </div>
            {view.mode ? (
              <p className="text-lg font-semibold">
                {printedSymbol(scaleName(key.tonic, view.mode))}
              </p>
            ) : null}
            <KeyPicker
              value={key}
              onChange={(next) => change({ key: keyParam(next) })}
              className="self-start"
            />
          </div>
          {typed ? (
            <div className="grid-fields gap-x-10 gap-y-5">
              <ProgressionField
                progression={view.p}
                musicKey={key}
                inMode={view.mode !== undefined}
                onChange={(p, read) => change({ p, key: keyParam(read) })}
              />
              <ProgressionReading view={view} onChange={change} />
            </div>
          ) : null}
          <ChordRow
            key={context}
            chords={row}
            musicKey={view.mode ? modeKey(key.tonic, view.mode) : key}
            position={rowPosition(settings)}
            onShow={setShown}
            chooses
          >
            <RowRoles />
            <figure className="mt-1 flex flex-col items-center lg:mt-2">
              <RowStaff spans />
            </figure>
            <RowPlay
              variant="pieces"
              menuLabel={t('practice:progressions.plays')}
              menu={(trigger) => (
                <ActionMenu
                  label={t('practice:progressions.plays')}
                  align="end"
                  render={trigger}
                  trigger={null}
                  actions={[
                    ...(played.some(numeralGrows)
                      ? CHORD_SIZES.map((size) => ({
                          key: size,
                          group: t('practice:progressions.chords'),
                          label: t(`music:chordSize.${size}`),
                          checked: view.size === size,
                          onSelect: () => change({ size }),
                        }))
                      : []),
                    ...(['none', ...LEAD_INS] as const).map((each) => ({
                      key: `lead-${each}`,
                      group: t('practice:progressions.lead.label'),
                      label: t(`practice:progressions.lead.${each}`),
                      checked: lead === each,
                      onSelect: () => change({ lead: each === 'none' ? undefined : each }),
                    })),
                  ]}
                />
              )}
            />
          </ChordRow>
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
          <ProgressionPractice musicKey={key} inPlayer={playerSearch(view, settings)} />
          <ProgressionBetween
            chords={played.map((numeral) => numeralChord(numeral, key, view.size))}
            musicKey={key}
            onShow={setShown}
          />
          <ProgressionSongs line={view.p} minor={key.minor} modal={view.mode !== undefined} />
          <Group>
            <Row
              as="select"
              title={t('practice:progressions.inChordPlayer')}
              render={<Link to="/practice/chord-player" search={{ p: view.p, key: view.key }} />}
            />
            {typed ? null : (
              <Row
                as="select"
                title={t('practice:patterns.makeFrom')}
                render={
                  <Link to="/practice/progressions/line" search={{ p: view.p, key: view.key }} />
                }
              />
            )}
          </Group>
        </div>
      </div>
    </div>
  )
}

const PROGRESSION_KEYS = keysAround(48, [0, 24], [12, 36])
