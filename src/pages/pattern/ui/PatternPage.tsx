import { useLocale, unbroken, SLOT_HOOK } from '@piano/ui/lib'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { Play, Copy, CopyPlus, Eye, EyeOff, Globe, Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  selectIsHidden,
  usePattern,
  usePatternEditing,
  usePatternMaking,
  usePatternsRepository,
  usePatternsState,
  usePatternsStateApi,
  usePartName,
  partOfShelf,
  type BookPattern,
} from '@/entities/pattern'
import { entryTitles, piecesPlaying } from '@/entities/piece'
import {
  Piano,
  useShownKeys,
  PROGRESSION,
  usePatternSample,
  useSampleNote,
  WrittenMusic,
  hasFingers,
  PianoButton,
} from '@/features/playback'
import { EntryRow } from '@/widgets/collection'
import { toggleHidden, useMarkPracticeUsed, usePatternFavourites } from '@/features/manage-items'
import { usePlayback } from '@/shared/lib/services'
import { localText } from '@/shared/i18n'
import {
  ActionMenu,
  Group,
  type MenuAction,
  Row,
  sayUndo,
  ScreenHeader,
  StatusMessage,
  FavouriteButton,
  Button,
} from '@piano/ui'
import { PatternBar } from '@/widgets/score-view'
import { createVisitState, pathTo, useForgetScreens, useSettingsWindow } from '@/shared/lib'
import { C_MAJOR, keyParam, keysAround } from '@piano/music'
import { ProgressionPractice } from '@/widgets/progression'
import { PatternPublishWindow } from './PatternPublishWindow'

const FOLDED = 5

function usePatternActions(pattern: BookPattern, name: string, onPublish: () => void) {
  const { t } = useTranslation(['practice', 'songs', 'editor', 'common'])
  const store = usePatternsStateApi()
  const navigate = useNavigate()
  const forget = useForgetScreens()
  const editing = usePatternEditing(pattern.id)
  const making = usePatternMaking()
  const hidden = usePatternsState(selectIsHidden(pattern.id))
  const remove = (removing: NonNullable<typeof editing>) => {
    forget(pathTo('/practice/accompaniment/patterns/$patternId', { patternId: pattern.id }))
    void navigate({
      to: '/practice/accompaniment',
      search: { place: 'personal' },
      replace: true,
    }).then(() => {
      sayUndo(t('patterns.deleted', { name }), removing.remove(pattern.id))
    })
  }
  const actions: MenuAction[] =
    editing === undefined
      ? [
          ...(making
            ? [
                {
                  key: 'makeFrom',
                  label: t('patterns.makeFrom'),
                  icon: CopyPlus,
                  onSelect: () =>
                    void navigate({
                      to: '/practice/accompaniment/patterns/new',
                      search: { from: pattern.id },
                    }),
                },
              ]
            : []),
          {
            key: 'hide',
            label: t(hidden ? 'patterns.show' : 'patterns.hide'),
            icon: hidden ? Eye : EyeOff,
            onSelect: () => toggleHidden(store, pattern.id),
          },
        ]
      : [
          {
            key: 'edit',
            label: t('patterns.edit'),
            icon: Pencil,
            onSelect: () =>
              void navigate({
                to: '/practice/accompaniment/patterns/$patternId/edit',
                params: { patternId: pattern.id },
                replace: true,
              }),
          },
          {
            key: 'duplicate',
            label: t('common:item.duplicate'),
            icon: Copy,
            onSelect: () =>
              void navigate({
                to: '/practice/accompaniment/patterns/new',
                search: { from: pattern.id },
              }),
          },
          {
            key: 'publish',
            label: t('editor:publishPage.title'),
            icon: Globe,
            onSelect: onPublish,
          },
          {
            key: 'delete',
            label: t('patterns.delete'),
            icon: Trash2,
            destructive: true,
            onSelect: () => remove(editing),
          },
        ]
  const said = (
    <>
      {hidden ? <p className="text-sm text-muted-foreground">{t('patterns.hiddenNote')}</p> : null}
    </>
  )
  return { actions, said }
}

const useOver = createVisitState<string | null>()
const useOpened = createVisitState<boolean>()

function PatternView({ pattern }: { pattern: BookPattern }) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  useMarkPracticeUsed('accompaniment', `pattern:${pattern.id}`)
  const partName = usePartName()
  const favourites = usePatternFavourites()
  const pieces = piecesPlaying(pattern.id)
  const tune = pattern.pattern.rh.kind === 'tune'
  const [overId, setOverId] = useOver('over', tune ? (pieces[0]?.id ?? null) : null)
  const over = pieces.find((piece) => piece.id === overId)
  const sample = usePatternSample(pattern, usePatternsRepository(), over)
  const playback = usePlayback<'sample'>()
  const sounding = useSampleNote(sample, playback.handle)
  const [shown, show] = useShownKeys(`${pattern.id} ${overId ?? ''}`, sample.shown)
  const name = localText(pattern.name, locale)
  const publishWindow = useSettingsWindow()
  const more = usePatternActions(pattern, name, () => publishWindow.openAt('publish'))
  const editable = usePatternEditing(pattern.id) !== undefined
  const [allUses, setAllUses] = useOpened('uses', false)
  const overs = [
    ...(tune ? [] : [{ id: null, label: t('patterns.barOfC') }]),
    ...pieces
      .slice(0, 4)
      .map((piece) => ({ id: piece.id, label: entryTitles(piece, locale).primary })),
  ]
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={t('patterns.title')}
        titleStyle="on-page-phone"
        back
        settings={<PianoButton hands={hasFingers(shown.marks)} />}
        more={<ActionMenu actions={more.actions} />}
      />
      {editable ? (
        <PatternPublishWindow
          pattern={pattern}
          open={publishWindow.open}
          onOpenChange={publishWindow.onOpenChange}
        />
      ) : null}
      <Piano {...shown} place="page" range={PATTERN_KEYS} />
      <div className="flex flex-col gap-4 lg:mx-auto lg:mt-2 lg:w-full lg:max-w-220 lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h2 {...SLOT_HOOK.on('printed-title')} className="subject-title">
                {unbroken(name)}
              </h2>
              <FavouriteButton {...favourites.of(pattern.id)} />
            </div>
            <p className="ms-0.5 text-sm/[normal] text-muted-foreground">
              {editable ? t('patterns.personal') : partName(partOfShelf(pattern.group))}
            </p>
          </div>
          {more.said}
          <section className="staff-card">
            <WrittenMusic
              size="subject"
              music={sample.music}
              tempo={sample.tempo}
              sounding={sounding}
            />
            <p className="mx-1 max-w-[65ch] text-sm leading-[1.4] text-pretty text-muted-foreground">
              {unbroken(localText(pattern.idea, locale))}
            </p>
          </section>
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
          {tune ? (
            sample.piece ? (
              <Group tag="h3" list title={t('progressions.practiseRows')}>
                <li>
                  <Row
                    as="link"
                    size="place"
                    icon={Play}
                    paint="yellow"
                    title={entryTitles(sample.piece, locale).primary}
                    detail={t('patterns.practise')}
                    render={
                      <Link
                        to="/play/$pieceId"
                        params={{ pieceId: sample.piece.id }}
                        search={{ pattern: pattern.id }}
                      />
                    }
                  />
                </li>
              </Group>
            ) : null
          ) : (
            <ProgressionPractice
              musicKey={C_MAJOR}
              inPlayer={{ p: PROGRESSION.numerals, key: keyParam(C_MAJOR), pattern: pattern.id }}
            />
          )}
          {pieces.length > 0 ? (
            <Group
              list
              tag="h3"
              title={t('patterns.usedIn')}
              more={
                !allUses && pieces.length > FOLDED
                  ? {
                      label: t('library.showAll', { count: pieces.length }),
                      onClick: () => setAllUses(true),
                    }
                  : undefined
              }
            >
              {(allUses ? pieces : pieces.slice(0, FOLDED)).map((piece) => (
                <EntryRow key={piece.id} entry={piece} tile={false} />
              ))}
            </Group>
          ) : null}
        </div>
      </div>
      <PatternBar
        sample={sample}
        playback={playback}
        onShow={show}
        menu={{
          label: t('patterns.playOver'),
          actions: overs.map((each) => ({
            key: each.id ?? 'c',
            heading: t('patterns.playOver'),
            label: each.label,
            chosen: overId === each.id,
            onSelect: () => setOverId(each.id),
          })),
        }}
      />
    </div>
  )
}

export function PatternPage() {
  const { t } = useTranslation('common')
  const { patternId } = useParams({ from: '/shell/practice/accompaniment/patterns/$patternId' })
  const pattern = usePattern(patternId)
  return pattern ? (
    <PatternView key={pattern.id} pattern={pattern} />
  ) : (
    <StatusMessage
      look="screen"
      kind="missing"
      action={
        <Button size="large" render={<Link to="/practice/accompaniment" />}>
          {t('notFound.toAccompaniment')}
        </Button>
      }
    />
  )
}

const PATTERN_KEYS = keysAround(48, [12, 21], [19, 36])
