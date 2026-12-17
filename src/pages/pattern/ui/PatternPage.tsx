import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { CopyPlus, Eye, EyeOff, Globe, PencilLine, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  isOwnPatternId,
  isPatternId,
  isPatternRef,
  selectIsFavourite,
  selectIsHidden,
  usePatternBook,
  usePatterns,
  usePatternsStoreApi,
  usePartName,
  partOfShelf,
  type BookPattern,
  type OwnPatternId,
  type PatternBook,
} from '@/entities/pattern'
import { entryTitles, piecesPlaying } from '@/entities/piece'
import { PinnedKeyboard, useShownKeys, PROGRESSION, usePatternSample } from '@/features/playback'
import { PianoButton, EntryRow } from '@/widgets/collection'
import {
  deleteOwnPattern,
  restoreOwnPattern,
  togglePatternFavourite,
  toggleHidden,
  useMarkPracticeUsed,
} from '@/features/manage-items'
import { Button } from '@/shared/ui/primitives/button'
import { localText, useLocale } from '@/shared/i18n'
import {
  ActionMenu,
  BackButton,
  ButtonLink,
  Group,
  type MenuAction,
  MoreMenu,
  NameHeart,
  NotFound,
  PlayTile,
  Row,
  sayUndo,
  ScreenHeader,
} from '@/shared/ui'
import { PatternPieces, PatternStaff } from '@/widgets/score-view'
import { pathTo, useForgetScreens, useSettingsWindow } from '@/shared/lib'
import { C_MAJOR, keyParam, keysAround } from '@/shared/lib/music'
import { ProgressionPractice } from '@/widgets/explorer'
import { PatternPublishWindow } from './PatternPublishWindow'

const FOLDED = 5

function FavouriteButton({ pattern }: { pattern: BookPattern }) {
  const { t } = useTranslation('practice')
  const store = usePatternsStoreApi()
  const favourite = usePatterns(selectIsFavourite(pattern.ref))
  return (
    <NameHeart
      pressed={favourite}
      label={t('patterns.favourite')}
      onToggle={() => togglePatternFavourite(store, pattern.ref)}
    />
  )
}

function usePatternActions(pattern: BookPattern, name: string, onPublish: () => void) {
  const { t } = useTranslation(['practice', 'songs', 'editor'])
  const store = usePatternsStoreApi()
  const navigate = useNavigate()
  const forget = useForgetScreens()
  const own = isOwnPatternId(pattern.ref) ? pattern.ref : null
  const builtIn = isPatternId(pattern.ref) ? pattern.ref : null
  const hidden = usePatterns((state) => builtIn !== null && selectIsHidden(builtIn)(state))
  const remove = (id: OwnPatternId) => {
    forget(pathTo('/practice/accompaniment/patterns/$patternRef', { patternRef: id }))
    void navigate({
      to: '/practice/accompaniment',
      search: { place: 'mine' },
      replace: true,
    }).then(() => {
      const deleted = deleteOwnPattern(store, id)
      if (!deleted) return
      sayUndo(t('patterns.deleted', { name }), () => restoreOwnPattern(store, deleted))
    })
  }
  const actions: MenuAction[] =
    own === null
      ? builtIn === null
        ? []
        : [
            {
              key: 'own',
              label: t('patterns.makeOwn'),
              icon: CopyPlus,
              onSelect: () =>
                void navigate({
                  to: '/practice/accompaniment/patterns/new',
                  search: { from: builtIn },
                }),
            },
            {
              key: 'hide',
              label: t(hidden ? 'patterns.show' : 'patterns.hide'),
              icon: hidden ? Eye : EyeOff,
              onSelect: () => toggleHidden(store, builtIn),
            },
          ]
      : [
          {
            key: 'edit',
            label: t('patterns.edit'),
            icon: PencilLine,
            onSelect: () =>
              void navigate({
                to: '/practice/accompaniment/patterns/$patternRef/edit',
                params: { patternRef: own },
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
            onSelect: () => remove(own),
          },
        ]
  const said = (
    <>
      {hidden ? <p className="text-sm text-muted-foreground">{t('patterns.hiddenNote')}</p> : null}
    </>
  )
  return { actions, said }
}

function PatternView({ pattern, book }: { pattern: BookPattern; book: PatternBook }) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  useMarkPracticeUsed('accompaniment', `pattern:${pattern.ref}`)
  const partName = usePartName()
  const pieces = isPatternId(pattern.ref) ? piecesPlaying(pattern.ref) : []
  const tune = pattern.pattern.rh.kind === 'tune'
  const [overId, setOverId] = useState<string | null>(tune ? (pieces[0]?.id ?? null) : null)
  const over = pieces.find((piece) => piece.id === overId)
  const sample = usePatternSample(pattern, book, over)
  const [shown, show] = useShownKeys(`${pattern.ref} ${overId ?? ''}`, sample.shown)
  const name = localText(pattern.name, locale)
  const publishWindow = useSettingsWindow()
  const more = usePatternActions(pattern, name, () => publishWindow.openAt('publish'))
  const own = isOwnPatternId(pattern.ref)
  const [allUses, setAllUses] = useState(false)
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
      {own ? (
        <PatternPublishWindow
          pattern={pattern}
          open={publishWindow.open}
          onOpenChange={publishWindow.onOpenChange}
        />
      ) : null}
      <PinnedKeyboard shown={shown} place="top" least={PATTERN_KEYS} />
      <div className="flex flex-col gap-4 lg:mx-auto lg:mt-2 lg:w-full lg:max-w-220 lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-0.5">
              <h2 className="subject-title">{name}</h2>
              <FavouriteButton pattern={pattern} />
            </div>
            <p className="ms-0.5 text-subhead/[normal] text-muted-foreground">
              {own ? t('patterns.yours') : partName(partOfShelf(pattern.group))}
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
                        search={{ pattern: pattern.ref }}
                      />
                    }
                  />
                </li>
              </Group>
            ) : null
          ) : (
            <ProgressionPractice
              musicKey={C_MAJOR}
              inPlayer={{ p: PROGRESSION.numerals, key: keyParam(C_MAJOR), pattern: pattern.ref }}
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
                <Button variant="soft" className="self-start" onClick={() => setAllUses(true)}>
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
  const { patternRef } = useParams({ from: '/shell/practice/accompaniment/patterns/$patternRef' })
  const book = usePatternBook()
  const pattern = isPatternRef(patternRef) ? book.get(patternRef) : undefined
  return pattern ? (
    <PatternView key={pattern.ref} pattern={pattern} book={book} />
  ) : (
    <NotFound>
      <ButtonLink render={<Link to="/practice/accompaniment" />}>
        {t('notFound.toAccompaniment')}
      </ButtonLink>
    </NotFound>
  )
}

const PATTERN_KEYS = keysAround(48, [12, 21], [19, 36])
