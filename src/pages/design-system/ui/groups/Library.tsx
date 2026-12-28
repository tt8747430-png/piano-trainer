import { Link } from '@tanstack/react-router'
import { useState, type ComponentProps, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Trash2, Hand } from 'lucide-react'
import type { RowAction } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import {
  DraftHistoryRows,
  DraftStatus,
  PublishDraftButton,
  useLessonDraft,
} from '@/features/edit-score'
import { DeletePlaylistDialog, MoveSheet, NewPlaylistSheet } from '@/features/manage-items'
import { ResetStepsRow } from '@/features/progress'
import { PublicLibraryForm, SharePlaylistSheet } from '@/features/share'
import { ReportDialog, SongTable, PracticeLibrary } from '@/widgets/collection'
import { PublishRow, DraftScreen, DraftPublishScreen } from '@/widgets/document'
import { written } from '../../model/code-of'
import { SONG } from '../../model/example-song'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const ok = () => Promise.resolve({ ok: true, value: undefined } as const)
type Draft = ComponentProps<typeof DraftHistoryRows>['draft']
const DRAFT: Draft = written(
  {
    drafted: true,
    saved: 'saved',
    publish: () => Promise.resolve({ ok: true, value: '1' }),
    discard: ok,
    restore: ok,
    versions: () => Promise.resolve({ ok: true, value: [] }),
  },
  'draft',
)
type Sorting = NonNullable<ComponentProps<typeof SongTable>['sorting']>
const SORTED: Pick<Sorting, 'sort' | 'direction'> = { sort: 'title', direction: 'ascending' }
const MOVING = { songs: [], playlists: [] }
const NEW = { kind: 'new', parent: null } as const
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

function Drafted({
  children,
}: {
  children: (draft: ReturnType<typeof useLessonDraft>) => ReactElement
}) {
  const draft = useLessonDraft(LESSON, 'example')
  return children(draft)
}

export function Library() {
  const { t } = useTranslation('design')
  const ENTRIES = [t('words.song'), t('words.bagatelle')].map((title, at) => ({
    ...SONG,
    id: `example-${at}`,
    title,
  }))
  const removes: RowAction[] = [
    {
      key: 'remove',
      label: t('words.delete'),
      icon: Trash2,
      paint: 'plain',
      onSelect: nothing,
      destructive: true,
    },
  ]
  const exercises = [t('words.lessonTwo'), t('words.lessonThree')].map((name, at) => ({
    id: `exercise-${at}`,
    name,
    detail: '8',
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
    authorName: t('words.composer'),
    publicId: null,
    face: {
      title: t('words.song'),
      composer: t('words.composer'),
      type: 'arrangement',
      tags: [],
      description: '',
      licence: 'all-rights-reserved',
    },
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
              actionsOf={() => removes}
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
            columns={{ name: t('words.title'), second: t('words.bars'), shares: [2, 1, 1] }}
            screen="example"
          />
        </Show>
      </Specimen>
      <Specimen name="NewPlaylistSheet">
        <Live start={false}>
          {(open: boolean, set) => (
            <>
              <Button variant="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <NewPlaylistSheet target={open ? NEW : null} onOpenChange={set} />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="MoveSheet">
        <Live start={false}>
          {(open: boolean, set) => (
            <>
              <Button variant="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <MoveSheet moving={open ? MOVING : null} what={t('words.song')} onOpenChange={set} />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="DeletePlaylistDialog">
        <Live start={false}>
          {(open: boolean, set) => (
            <>
              <Button variant="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <DeletePlaylistDialog
                playlist={
                  open
                    ? {
                        id: 'example',
                        name: t('words.songs'),
                        look: { picture: 'piano', paint: 'sky' },
                        parent: null,
                        items: [],
                      }
                    : null
                }
                onOpenChange={set}
              />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="SharePlaylistSheet">
        <Live start={false}>
          {(open: boolean, set) => (
            <>
              <Button variant="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <SharePlaylistSheet
                open={open}
                playlist={{ ...SHARED, name: t('words.songs') }}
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
              <Button variant="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <ReportDialog open={open} itemId="example" onOpenChange={set} />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="PublicLibraryForm">
        <Show wide>
          <PublicLibraryForm
            item={{ id: 'example', kind: 'song', title: t('words.song'), meta: {} }}
            publishing={publishing}
          />
        </Show>
      </Specimen>
      <Specimen name="PublishDraftButton">
        <Show>
          <PublishDraftButton draft={DRAFT} unreadable={t('words.titleError')} onReset={nothing} />
        </Show>
      </Specimen>
      <Specimen name="DraftHistoryRows">
        <Show wide>
          <DraftHistoryRows
            draft={DRAFT}
            title={t('words.song')}
            status={undefined}
            unreadable={t('words.titleError')}
            onReset={nothing}
          />
        </Show>
      </Specimen>
      <Specimen name="DraftStatus">
        <Show title={t('shows.icon')}>
          <DraftStatus draft={{ drafted: true, saved: 'saved' }} />
          <DraftStatus draft={{ drafted: true, saved: 'saving' }} />
          <DraftStatus draft={{ drafted: true, saved: 'offline' }} />
        </Show>
        <Show title={t('shows.text')}>
          <DraftStatus look="text" draft={{ drafted: false, saved: 'saved' }} />
          <DraftStatus look="text" draft={{ drafted: true, saved: 'saved' }} />
          <DraftStatus look="text" draft={{ drafted: true, saved: 'failed' }} />
        </Show>
      </Specimen>
      <Specimen name="PublishRow">
        <Show wide>
          <PublishRow
            kind="lesson"
            id="example"
            draft={{ drafted: true, opened: 0 }}
            onOpen={nothing}
          />
        </Show>
      </Specimen>
      <Specimen name="DraftScreen">
        <Drafted>
          {(draft) => (
            <Show wide>
              <DraftScreen
                draft={written(draft, 'draft')}
                heading={t('words.lesson')}
                title={t('words.lessonOne')}
                back={null}
                backTo={{ link: <Link to="/" />, label: t('words.lesson') }}
                editorsOnly={t('words.editorsOnly')}
                unreadable={t('words.titleError')}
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
                draft={written(draft, 'draft')}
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
      <Specimen name="ResetStepsRow">
        <Show wide>
          <ResetStepsRow
            steps={[]}
            words={{ row: t('words.resetProgress'), done: t('words.progressReset') }}
          />
        </Show>
      </Specimen>
    </>
  )
}
