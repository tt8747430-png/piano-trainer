import {
  Piano,
  PianoButton,
  firstChordShown,
  progressionRow,
  rowRange,
  useShownKeys,
} from '@/features/playback'
import {
  ActionMenu,
  Button,
  FavouriteButton,
  Group,
  Row,
  ScreenHeader,
  Sheet,
  sayUndo,
} from '@piano/ui'
import { useLocale, unbroken, SLOT_HOOK } from '@piano/ui/lib'
import { Link, useNavigate } from '@tanstack/react-router'
import { BookmarkPlus, Pencil, Settings, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  type Progression,
  type ProgressionEditing,
  hasBothModes,
  progressionStyleName,
  useProgressionEditing,
} from '@/entities/progression-library'
import { usePracticeFavourites } from '@/features/manage-items'
import { localText, useScaleName } from '@/shared/i18n'
import { pathTo, up, useLeaveDeleted } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import {
  ProgressionPractice,
  type ProgressionsView,
  SaveProgressionSheet,
  changedView,
  chordPlayerSearch,
  playedNumerals,
  playerSearch,
  progressionSearch,
  rowPosition,
} from '@/widgets/progression'
import { ProgressionDisplaySettings } from './ProgressionDisplaySettings'
import { MusicPicker, ProgressionField } from '@piano/ui/music'
import { selectProgressions, useSettings } from '@/entities/settings'
import {
  CHORD_SIZES,
  LEAD_INS,
  keyFromParam,
  keyParam,
  keysAround,
  modeKey,
  numeralGrows,
  printedSymbol,
} from '@piano/music'
import { ProgressionBetween } from './ProgressionBetween'
import { ProgressionReading } from './ProgressionReading'
import { ProgressionSongs } from './ProgressionSongs'
import { ProgressionMusic } from './ProgressionMusic'

const PROGRESSION_KEYS = keysAround(48, [0, 24], [12, 36])

type ShownProgression =
  | { readonly kind: 'progression'; readonly progression: Progression }
  | { readonly kind: 'line'; readonly title: string; readonly named?: Progression }

type Open = 'none' | 'keep'

export function ProgressionScreen({
  shown,
  view,
  onChange,
}: {
  shown: ShownProgression
  view: ProgressionsView
  onChange: (view: ProgressionsView) => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  const locale = useLocale()
  const { account } = useAccount()
  const favourites = usePracticeFavourites('progressions')
  const navigate = useNavigate()
  const leave = useLeaveDeleted()
  const [open, setOpen] = useState<Open>('none')
  const listed = shown.kind === 'progression' ? shown.progression : shown.named
  const editing = useProgressionEditing(listed?.id ?? '')
  const title = listed ? localText(listed.name, locale) : shown.kind === 'line' ? shown.title : ''
  const about = listed?.character
    ? `${localText(listed.character, locale)} · ${progressionStyleName(listed.style, locale)}`
    : undefined
  const remove = ({ id, style }: Progression, removing: ProgressionEditing) => {
    void leave(
      [pathTo('/practice/progressions/$progressionId', { progressionId: id })],
      up({
        to: '/practice/progressions',
        search: { place: style },
      }),
    ).then(() => {
      sayUndo(t('progressions.personal.deleted', { name: title }), removing.remove(id))
    })
  }
  const typed = shown.kind === 'line' || editing !== undefined
  const scaleName = useScaleName()
  const settings = useSettings(selectProgressions)
  const key = keyFromParam(view.key)
  const rowKey = view.mode ? modeKey(key.tonic, view.mode) : key
  const played = playedNumerals(view)
  const change = (next: Partial<ProgressionsView>) => onChange(changedView(view, next))
  const row = progressionRow(played, key, view.size, { mode: view.mode, names: settings.names })
  const context = `${view.key} ${view.p} ${view.mode} ${view.size} ${settings.voicing} ${settings.inversion} ${view.lead}`
  const [keys, setKeys] = useShownKeys(context, firstChordShown(row, rowPosition(settings)))
  const lead = view.lead ?? 'none'
  const tools = (
    <>
      {listed ? null : (
        <Button
          label={t('progressions.personal.keep')}
          icon={BookmarkPlus}
          onClick={() => setOpen('keep')}
        />
      )}
      {listed && !editing && editsContent(account) ? (
        <Button
          label={t('progressions.edit.open')}
          render={
            <Link
              to="/practice/progressions/$progressionId/edit"
              params={{ progressionId: listed.id }}
            />
          }
          icon={Pencil}
        />
      ) : null}
    </>
  )
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={title}
        titleStyle="on-page"
        back
        tools={tools}
        settings={
          <>
            {listed ? <FavouriteButton {...favourites.of(listed.id)} /> : null}
            <Sheet
              laptop="side"
              title={t('progressions.settings')}
              button={<Button icon={Settings} label={t('progressions.settings')} />}
            >
              <ProgressionDisplaySettings />
            </Sheet>
            <PianoButton />
          </>
        }
        more={
          listed && editing ? (
            <ActionMenu
              label={t('progressions.personal.more')}
              actions={[
                {
                  key: 'edit',
                  label: t('progressions.personal.edit'),
                  icon: Pencil,
                  onSelect: () => setOpen('keep'),
                },
                {
                  key: 'delete',
                  label: t('progressions.personal.delete'),
                  icon: Trash2,
                  destructive: true,
                  onSelect: () => remove(listed, editing),
                },
              ]}
            />
          ) : null
        }
      />
      <div className="flex flex-col gap-4 lg:gap-8">
        <Piano
          {...keys}
          place="page"
          range={rowRange(row, rowPosition(settings), PROGRESSION_KEYS)}
        />
        <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-220 lg:gap-6">
          <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <p {...SLOT_HOOK.on('printed-title')} aria-hidden className="subject-title">
                  {unbroken(title)}
                </p>
                {about ? (
                  <p className="text-sm/tight text-pretty text-muted-foreground">
                    {unbroken(about)}
                  </p>
                ) : null}
              </div>
              {view.mode ? (
                <p className="text-lg font-semibold">
                  {printedSymbol(scaleName(key.tonic, view.mode))}
                </p>
              ) : null}
              <MusicPicker
                picks="key"
                value={key}
                oneMode={!typed && listed !== undefined && !hasBothModes(listed)}
                onChange={(next) => change({ key: keyParam(next) })}
                className="self-start"
              />
            </div>
            {typed ? (
              <div className="grid-fields gap-x-8 gap-y-4">
                <ProgressionField
                  progression={view.p}
                  musicKey={key}
                  inMode={view.mode !== undefined}
                  onChange={(p, read) => change({ p, key: keyParam(read) })}
                />
                <ProgressionReading view={view} onChange={change} />
              </div>
            ) : null}
            <ProgressionMusic
              key={context}
              chords={row}
              musicKey={rowKey}
              position={rowPosition(settings)}
              onShow={setKeys}
              menu={{
                label: t('practice:progressions.plays'),
                actions: [
                  ...(played.some(numeralGrows)
                    ? CHORD_SIZES.map((size) => ({
                        key: size,
                        heading: t('practice:progressions.chords'),
                        label: t(`music:chordSize.${size}`),
                        chosen: view.size === size,
                        onSelect: () => change({ size }),
                      }))
                    : []),
                  ...(['none', ...LEAD_INS] as const).map((each) => ({
                    key: `lead-${each}`,
                    heading: t('practice:progressions.lead.label'),
                    label: t(`practice:progressions.lead.${each}`),
                    chosen: lead === each,
                    onSelect: () => change({ lead: each === 'none' ? undefined : each }),
                  })),
                ],
              }}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
            <ProgressionPractice musicKey={key} inPlayer={playerSearch(view, settings)} />
            <ProgressionBetween
              key={context}
              chords={row.map(({ chord }) => chord)}
              musicKey={rowKey}
              onShow={setKeys}
            />
            <ProgressionSongs line={view.p} minor={key.minor} modal={view.mode !== undefined} />
            <Group>
              <Row
                as="select"
                title={t('practice:progressions.inChordPlayer')}
                render={<Link to="/practice/chord-player" search={chordPlayerSearch(view)} />}
              />
              {typed ? null : (
                <Row
                  as="select"
                  title={t('practice:patterns.makeFrom')}
                  render={<Link to="/practice/progressions/line" search={view} />}
                />
              )}
            </Group>
          </div>
        </div>
      </div>
      {open === 'keep' ? (
        <SaveProgressionSheet
          open
          onOpenChange={(next) => setOpen(next ? 'keep' : 'none')}
          start={{
            name: editing ? title : '',
            line: view.p,
            key: view.key,
            ...(view.mode ? { mode: view.mode } : {}),
          }}
          {...(listed && editing ? { editing: listed.id } : {})}
          onKept={(progressionId, key) =>
            void navigate({
              to: '/practice/progressions/$progressionId',
              params: { progressionId },
              search: { ...progressionSearch(view), key },
              replace: editing !== undefined,
            })
          }
        />
      ) : null}
    </div>
  )
}
