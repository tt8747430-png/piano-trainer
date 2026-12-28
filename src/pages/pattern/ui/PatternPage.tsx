import { useLocale } from '@piano/ui/lib'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { CopyPlus, Eye, EyeOff, Globe, PencilLine, Trash2 } from 'lucide-react'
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
import { ScreenKeyboard, useShownKeys, PROGRESSION, usePatternSample } from '@/features/playback'
import { PianoButton, EntryRow } from '@/widgets/collection'
import { toggleHidden, useMarkPracticeUsed, usePatternFavourites } from '@/features/manage-items'
import { Button } from '@piano/ui/primitives/button'
import { localText } from '@/shared/i18n'
import {
  ActionMenu,
  ButtonLink,
  Group,
  type MenuAction,
  MoreMenu,
  PlayTile,
  Row,
  sayUndo,
  BackButton,
  NotFound,
  ScreenHeader,
  FavouriteButton,
} from '@piano/ui'
import { PatternPieces, PatternStaff } from '@/widgets/score-view'
import { createVisitState, pathTo, useForgetScreens, useSettingsWindow } from '@/shared/lib'
import { C_MAJOR, keyParam, keysAround } from '@piano/music'
import { ProgressionPractice } from '@/widgets/explorer'
import { PatternPublishWindow } from './PatternPublishWindow'

const FOLDED = 5

function usePatternActions(pattern: BookPattern, name: string, onPublish: () => void) {
  const { t } = useTranslation(['practice', 'songs', 'editor'])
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
            icon: PencilLine,
            onSelect: () =>
              void navigate({
                to: '/practice/accompaniment/patterns/$patternId/edit',
                params: { patternId: pattern.id },
                replace: true,
              }),
          },
          {
            key: 'publish',
            label: t('editor:publishPage.open'),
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
        back={<BackButton />}
        settings={<PianoButton />}
        more={<MoreMenu actions={more.actions} />}
      />
      {editable ? (
        <PatternPublishWindow
          pattern={pattern}
          open={publishWindow.open}
          onOpenChange={publishWindow.onOpenChange}
        />
      ) : null}
      <ScreenKeyboard shown={shown} place="page" least={PATTERN_KEYS} />
      <div className="flex flex-col gap-4 lg:mx-auto lg:mt-2 lg:w-full lg:max-w-220 lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-0.5">
              <h2 className="subject-title">{name}</h2>
              <FavouriteButton
                pressed={favourites.list.includes(pattern.id)}
                onToggle={() => favourites.toggle(pattern.id)}
              />
            </div>
            <p className="ms-0.5 text-subhead/[normal] text-muted-foreground">
              {editable ? t('patterns.personal') : partName(partOfShelf(pattern.group))}
            </p>
          </div>
          {more.said}
          <section className="flex flex-col gap-3">
            <PatternStaff sample={sample} />
            <p className="mx-1 max-w-[65ch] text-subhead leading-[1.4] text-pretty text-muted-foreground">
              {localText(pattern.idea, locale)}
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
                    lead={<PlayTile />}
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
            <section className="flex flex-col gap-2">
              <h3 className="font-sans text-sm font-semibold text-foreground">
                {t('patterns.usedIn')}
              </h3>
              <ul className="card flex flex-col p-1.5">
                {(allUses ? pieces : pieces.slice(0, FOLDED)).map((piece) => (
                  <EntryRow key={piece.id} entry={piece} tile={false} />
                ))}
              </ul>
              {!allUses && pieces.length > FOLDED ? (
                <Button variant="outline" className="self-start" onClick={() => setAllUses(true)}>
                  {t('library.showAll', { count: pieces.length })}
                </Button>
              ) : null}
            </section>
          ) : null}
        </div>
      </div>
      <PatternPieces
        sample={sample}
        onShow={show}
        menuLabel={t('patterns.playOver')}
        menu={(trigger) => (
          <ActionMenu
            label={t('patterns.playOver')}
            align="end"
            render={trigger}
            trigger={null}
            actions={overs.map((each) => ({
              key: each.id ?? 'c',
              group: t('patterns.playOver'),
              label: each.label,
              checked: overId === each.id,
              onSelect: () => setOverId(each.id),
            }))}
          />
        )}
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
    <NotFound>
      <ButtonLink render={<Link to="/practice/accompaniment" />}>
        {t('notFound.toAccompaniment')}
      </ButtonLink>
    </NotFound>
  )
}

const PATTERN_KEYS = keysAround(48, [12, 21], [19, 36])
