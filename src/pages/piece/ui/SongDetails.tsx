import { useLocale, useListFormat } from '@piano/ui/lib'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { pieceStage } from '@/entities/course'
import {
  SONG_GENRES,
  SONG_LANGUAGES,
  tagSuggestions,
  useLibrary,
  useLibraryStoreApi,
  type SongDetails as Details,
} from '@/entities/library'
import {
  HEADER_MAX,
  SONG_CREDITS,
  songCredit,
  songFacts,
  isDegreePiece,
  useCreditNames,
  useSongEditing,
  withSongCredit,
  withSongFacts,
  type ChartPiece,
  type Piece,
  type SongEditing,
  type SongCredit,
  type SongFacts,
} from '@/entities/piece'
import { STAGES, StageMark, type Stage } from '@/entities/step'
import type { ContentDraft } from '@/features/edit-score'
import { setSongDetails } from '@/features/manage-items'
import { Group, Row, Sheet } from '@piano/ui'
import { useSongDetails } from '../model/use-song-details'
import { ChoiceEditor, TagsEditor, TextEditor } from './PropertyEditors'

const TITLE_MAX = 80
const ABOUT_MAX = 2000

interface SongWrites {
  readonly song: ChartPiece
  readonly facts: (patch: Partial<SongFacts>) => void
  readonly credit: (field: SongCredit, text: string) => void
}

export function SongDetails({
  piece,
  draft,
}: {
  piece: Piece
  draft: ContentDraft<ChartPiece> | null
}) {
  const editing = useSongEditing(piece.id)
  if (isDegreePiece(piece)) return <DetailsCard piece={piece} writes={null} />
  if (editing) return <EditableSongDetails piece={piece} editing={editing} />
  return draft ? (
    <OriginalSongDetails key={draft.opened} piece={piece} draft={draft} />
  ) : (
    <DetailsCard piece={piece} writes={null} />
  )
}

function EditableSongDetails({ piece, editing }: { piece: ChartPiece; editing: SongEditing }) {
  const locale = useLocale()
  return (
    <DetailsCard
      piece={piece}
      writes={{
        song: piece,
        facts: (patch) =>
          editing.setFacts(piece.id, { ...songFacts(piece, locale), ...patch }, locale),
        credit: (field, text) => editing.setCredit(piece.id, field, text),
      }}
    />
  )
}

function OriginalSongDetails({
  piece,
  draft,
}: {
  piece: ChartPiece
  draft: ContentDraft<ChartPiece>
}) {
  const locale = useLocale()
  const [edited, setEdited] = useState<ChartPiece | null>(null)
  const song = edited ?? (draft.load.state === 'ready' ? draft.load.value : null)
  const keep = (next: ChartPiece) => {
    setEdited(next)
    draft.save(next)
  }
  return (
    <DetailsCard
      piece={piece}
      writes={
        song
          ? {
              song,
              facts: (patch) =>
                keep(withSongFacts(song, { ...songFacts(song, locale), ...patch }, locale)),
              credit: (field, text) => keep(withSongCredit(song, field, text)),
            }
          : null
      }
    />
  )
}

const CREDIT_NAME = {
  composer: 'piece:details.composer',
  lyricist: 'piece:details.lyricist',
  arranger: 'piece:details.arranger',
} as const satisfies Record<SongCredit, string>

function DetailsCard({ piece, writes }: { piece: Piece; writes: SongWrites | null }) {
  const { t } = useTranslation(['piece', 'common'])
  const list = useListFormat()
  const locale = useLocale()
  const store = useLibraryStoreApi()
  const details = useSongDetails(piece.id)
  const library = useLibrary((state) => state.songDetails)
  const course = pieceStage(piece.id)
  const set = (change: Partial<Details>) => setSongDetails(store, piece.id, change)
  const said = useCreditNames()
  const empty = t('piece:details.notSet')
  const shown = writes?.song ?? piece
  const facts = songFacts(shown, locale)
  const level = course ?? details.level
  const opus = 'header' in shown ? shown.header?.opus : undefined
  return (
    <Group level="section" title={t('piece:details.label')}>
      {writes ? (
        <>
          <EditRow title={t('piece:details.title')} value={facts.title} empty={empty}>
            <TextEditor
              label={t('piece:details.title')}
              initial={facts.title}
              maxLength={TITLE_MAX}
              onSave={(title) => writes.facts({ title })}
            />
          </EditRow>
          <EditRow title={t('piece:details.about')} value={facts.about} empty={empty} prose>
            <TextEditor
              label={t('piece:details.about')}
              initial={facts.about}
              maxLength={ABOUT_MAX}
              multiline
              placeholder={t('piece:details.aboutPlaceholder')}
              onSave={(about) => writes.facts({ about })}
            />
          </EditRow>
          {SONG_CREDITS.map((field) => {
            const name = t(CREDIT_NAME[field])
            const value = songCredit(shown, field)
            return (
              <EditRow key={field} title={name} value={said(value)} empty={empty}>
                <TextEditor
                  label={name}
                  initial={value}
                  maxLength={HEADER_MAX}
                  onSave={(text) => writes.credit(field, text)}
                />
              </EditRow>
            )
          })}
        </>
      ) : null}
      {opus ? <ReadRow title={t('piece:details.opus')} value={opus} /> : null}
      {piece.era ? (
        <ReadRow title={t('piece:details.era')} value={t(`piece:details.eras.${piece.era}`)} />
      ) : null}
      {piece.licence ? (
        <ReadRow
          title={t('piece:details.licence')}
          value={t(`piece:details.licences.${piece.licence}`)}
        />
      ) : null}
      {course ? (
        <ReadRow
          title={t('piece:details.level')}
          value={t(`common:stage.${course}`)}
          info={t('piece:details.levelOfCourse')}
        />
      ) : (
        <EditRow
          title={t('piece:details.level')}
          value={level ? t(`common:stage.${level}`) : ''}
          empty={empty}
        >
          <ChoiceEditor<Stage | 'none'>
            label={t('piece:details.level')}
            value={details.level ?? 'none'}
            choices={[
              { value: 'none', label: empty },
              ...STAGES.map((stage) => ({
                value: stage,
                label: t(`common:stage.${stage}`),
                mark: <StageMark stage={stage} />,
              })),
            ]}
            onChoose={(chosen) => set({ level: chosen === 'none' ? null : chosen })}
          />
        </EditRow>
      )}
      <EditRow
        title={t('piece:details.genre')}
        value={details.genre ? t(`piece:details.genres.${details.genre}`) : ''}
        empty={empty}
      >
        <ChoiceEditor
          label={t('piece:details.genre')}
          value={details.genre ?? 'none'}
          choices={[
            { value: 'none', label: empty },
            ...SONG_GENRES.map((genre) => ({
              value: genre,
              label: t(`piece:details.genres.${genre}`),
            })),
          ]}
          onChoose={(chosen) => set({ genre: chosen === 'none' ? null : chosen })}
        />
      </EditRow>
      <EditRow
        title={t('piece:details.language')}
        value={details.language ? t(`piece:details.languages.${details.language}`) : ''}
        empty={empty}
      >
        <ChoiceEditor
          label={t('piece:details.language')}
          value={details.language ?? 'none'}
          choices={[
            { value: 'none', label: empty },
            ...SONG_LANGUAGES.map((language) => ({
              value: language,
              label: t(`piece:details.languages.${language}`),
            })),
          ]}
          onChoose={(chosen) => set({ language: chosen === 'none' ? null : chosen })}
        />
      </EditRow>
      <EditRow title={t('piece:details.tags')} value={list(details.tags)} empty={empty}>
        <TagsEditor
          tags={details.tags}
          suggestions={(typed) => tagSuggestions(library, details.tags, typed)}
          onChange={(tags) => set({ tags: [...tags] })}
        />
      </EditRow>
    </Group>
  )
}

function EditRow({
  title,
  value,
  empty,
  prose = false,
  children,
}: {
  title: string
  value: string
  empty: string
  prose?: boolean
  children: ReactNode
}) {
  return (
    <Sheet
      title={title}
      laptop="popover"
      width="w-96"
      align="end"
      button={
        <Row
          opens
          title={title}
          {...(prose && value ? { note: value } : { value: value || empty })}
        />
      }
    >
      {children}
    </Sheet>
  )
}

function ReadRow({ title, value, info }: { title: string; value: string; info?: string }) {
  return (
    <Row
      as="static"
      title={title}
      value={value}
      info={info}
      control={<span aria-hidden className="w-4 shrink-0" />}
    />
  )
}
