import { ROW_ACTS, Button } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { useState, type ComponentProps, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Hand } from 'lucide-react'
import type { RowAction } from '@piano/ui'
import {
  DraftHistoryRows,
  DraftStatus,
  PublishDraftButton,
  useLessonDraft,
} from '@/features/edit-score'
import { MoveSheet } from '@/features/manage-items'
import { PublicLibraryForm, SharePlaylistSheet } from '@/features/share'
import { ReportDialog, SongTable, PracticeLibrary } from '@/widgets/collection'
import { DraftScreen, DraftPublishScreen } from '@/widgets/document'
import { declaration, written } from '../../model/code-of'
import { SONG } from '../../model/example-song'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const ok = () => Promise.resolve({ ok: true, value: undefined } as const)
type Draft = ComponentProps<typeof DraftHistoryRows>['draft']
const DRAFT_LINE = declaration(`const done = () => Promise.resolve({ ok: true, value: undefined })
const draft = {
  drafted: true,
  saved: 'saved',
  reopen: () => undefined,
  keepMine: async () => undefined,
  publish: () => Promise.resolve({ ok: true, value: '1' }),
  discard: done,
  restore: done,
  versions: () => Promise.resolve({ ok: true, value: [] }),
}`)
const DRAFT: Draft = written(
  {
    drafted: true,
    saved: 'saved',
    publish: () => Promise.resolve({ ok: true, value: '1' }),
    reopen: () => undefined,
    keepMine: async () => undefined,
    discard: ok,
    restore: ok,
    versions: () => Promise.resolve({ ok: true, value: [] }),
  },
  'draft',
  DRAFT_LINE,
)
const PUBLISHED: Draft = written(
  { ...DRAFT, drafted: false },
  '{ ...draft, drafted: false }',
  DRAFT_LINE,
)
type Sorting = NonNullable<ComponentProps<typeof SongTable>['sorting']>
const SORTED: Pick<Sorting, 'sort' | 'direction'> = { sort: 'title', direction: 'ascending' }
const MOVING = { songs: [], playlists: [] }
const SHARED = { playlistKey: 'example', name: '', picture: 'piano', paint: 'sky', songs: [] }
type Publishing = ComponentProps<typeof PublicLibraryForm>['publishing']

const FOUND: ComponentProps<typeof PracticeLibrary>['view'] = {
  q: '',
  sort: 'group',
  place: 'all',
  stage: 'any',
  mode: 'any',
  texture: 'any',
  feel: 'any',
}

const LESSON: Parameters<typeof useLessonDraft>[0] = {
  id: 'example',
  title: { en: '', ru: '' },
  summary: { en: '', ru: '' },
  sections: [],
}

const LESSON_DRAFT = declaration(
  (print) => `const lesson = ${print(LESSON)}
const draft = useLessonDraft(lesson, 'example')`,
  useLessonDraft,
)

function Drafted({
  children,
}: {
  children: (draft: ReturnType<typeof useLessonDraft>) => ReactElement
}) {
  const draft = useLessonDraft(LESSON, 'example')
  return children(written({ ...draft, missing: false }, 'draft', LESSON_DRAFT))
}

export function Library() {
  const { t } = useTranslation(['design', 'editor'])
  const ENTRIES = [t('words.song'), t('words.bagatelle')].map((title, at) => ({
    ...SONG,
    id: `example-${at}`,
    title,
  }))
  const removes: RowAction[] = [
    {
      ...ROW_ACTS.delete,
      label: t('words.delete'),
      onSelect: nothing,
      destructive: true,
    },
  ]
  const removesOf = written(
    () => removes,
    (print) => `() => ${print(removes)}`,
  )
  const exercises = [t('words.lessonTwo'), t('words.lessonThree')].map((name, at) => ({
    id: `exercise-${at}`,
    name,
    detail: at === 0 ? t('words.easy') : t('words.medium'),
    group: 'hands',
    picture: { kind: 'icon' as const, icon: Hand, paint: 'sky' as const },
    link: <Link to="/practice" />,
    favourite: false,
    actions: [],
  }))
  const [publishing] = useState<Publishing>(() => ({
    state: 'unpublished',
    said: null,
    busy: false,
    signedIn: true,
    authorName: t('words.sharer'),
    authorPicture: null,
    publicId: null,
    face: {
      title: t('words.song'),
      composer: t('words.composer'),
      type: 'arrangement',
      tags: [],
      description: '',
      licence: 'all-rights-reserved',
    },
    details: 'read',
    readAgain: nothing,
    saves: 0,
    publish: () => Promise.resolve(),
    unpublish: () => Promise.resolve(),
  }))
  return (
    <>
      <Specimen name="SongTable">
        <Live start={SORTED} wide>
          {(now, set) => (
            <SongTable
              label={t('words.songs')}
              entries={ENTRIES}
              actionsOf={removesOf}
              sorting={{
                ...now,
                onSort: (sort) => set({ ...now, sort }),
                onDirection: (direction) => set({ ...now, direction }),
                menu: null,
              }}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="PracticeLibrary">
        <Show wide>
          <PracticeLibrary
            header={{ title: t('words.exercises') }}
            kind="exercises"
            view={FOUND}
            items={exercises}
            groups={[{ id: 'hands', name: t('words.hands') }]}
            groupWord="book"
            levels={false}
            columns={{ name: t('words.title'), second: t('words.level'), shares: [2, 1, 1] }}
            screen="example"
          />
        </Show>
      </Specimen>
      <Specimen name="MoveSheet">
        <Live start={false}>
          {(open: boolean, set) => (
            <>
              <Button tone="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <MoveSheet moving={open ? MOVING : null} what={t('words.song')} onOpenChange={set} />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="SharePlaylistSheet">
        <Live start={false}>
          {(open: boolean, set) => (
            <>
              <Button tone="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <SharePlaylistSheet
                open={open}
                playlist={{ ...SHARED, name: t('words.songs'), complete: true }}
                onOpenChange={set}
              />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="ReportDialog">
        <Live start={false}>
          {(open: boolean, set) => (
            <>
              <Button tone="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <ReportDialog open={open} itemId="example" kind="song" onOpenChange={set} />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="PublicLibraryForm">
        <Show wide>
          <PublicLibraryForm
            item={{
              id: 'example',
              kind: 'song',
              title: t('words.song'),
              meta: { key: 'Am', meter: '3/8' },
              openingHand: 'E5/1:6 D#5/1:6 E5/1:6 B4/1:6 D5/1:6 C5/1:6 | A4/1:3 r/2:3',
            }}
            publishing={publishing}
          />
        </Show>
      </Specimen>
      <Specimen name="PublishDraftButton">
        <Show>
          <PublishDraftButton draft={DRAFT} unreadable={t('words.titleError')} onReset={nothing} />
        </Show>
        <Show title={t('shows.published')}>
          <PublishDraftButton
            draft={PUBLISHED}
            unreadable={t('words.titleError')}
            onReset={nothing}
          />
        </Show>
      </Specimen>
      <Specimen name="DraftHistoryRows">
        <Show wide>
          <DraftHistoryRows
            draft={DRAFT}
            title={t('words.song')}
            status={t('editor:publishPage.standing.changed')}
            unreadable={t('words.titleError')}
            onReset={nothing}
          />
        </Show>
      </Specimen>
      <Specimen name="DraftStatus">
        <Show>
          <DraftStatus draft={{ ...DRAFT, drafted: false, saved: 'saved' }} />
          <DraftStatus draft={{ ...DRAFT, drafted: true, saved: 'saved' }} />
          <DraftStatus draft={{ ...DRAFT, drafted: true, saved: 'saving' }} />
          <DraftStatus draft={{ ...DRAFT, drafted: true, saved: 'offline' }} />
          <DraftStatus draft={{ ...DRAFT, drafted: true, saved: 'failed' }} />
          <DraftStatus draft={{ ...DRAFT, drafted: true, saved: 'changed' }} />
        </Show>
      </Specimen>
      <Specimen name="DraftScreen">
        <Drafted>
          {(draft) => (
            <Show wide>
              <DraftScreen
                draft={draft}
                heading={t('words.lesson')}
                back={false}
                backTo={{ link: <Link to="/" />, label: t('words.lesson') }}
                editorsOnly={t('words.editorsOnly')}
                unreadable={t('words.titleError')}
                toPublish={<Link to="/" />}
              >
                {() => <p className="px-4 py-6">{t('words.middleC')}</p>}
              </DraftScreen>
            </Show>
          )}
        </Drafted>
      </Specimen>
      <Specimen name="DraftPublishScreen">
        <Drafted>
          {(draft) => (
            <Show wide>
              <DraftPublishScreen
                kind="lesson"
                id="example"
                draft={draft}
                title={t('words.lessonOne')}
                path="/lessons/example"
                view={<Link to="/" />}
                preview={<p>{t('words.middleC')}</p>}
                unreadable={t('words.titleError')}
              />
            </Show>
          )}
        </Drafted>
      </Specimen>
    </>
  )
}
