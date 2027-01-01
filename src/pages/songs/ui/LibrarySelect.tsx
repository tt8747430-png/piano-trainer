import { useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useListChoice } from '@piano/ui/lib'
import { usePlaylistName, type ShelvedPlaylist } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import {
  PlaylistFace,
  LibraryDnd,
  RowInHand,
  SelectRow,
  SongCardFace,
  SortableRows,
} from '@/widgets/collection'
import { playlistKey, isChosen, songKey, type LibraryPage } from '../model/use-library-page'

export function LibrarySelect({
  page,
  playlist,
  playlistsOnly = false,
  children,
}: {
  page: LibraryPage
  playlist: ShelvedPlaylist | null
  playlistsOnly?: boolean
  children?: ReactNode
}) {
  const { t } = useTranslation('songs')
  const nameOf = usePlaylistName()
  const { view, select } = page
  const list = useRef<HTMLDivElement>(null)
  useListChoice(list, {
    on: select.on,
    ids: select.rows,
    chosen: select.chosen,
    onChoose: select.replace,
  })
  const playlists = new Map<string, (typeof view.playlists)[number]>(
    view.playlists.map((each) => [each.playlist.id, each]),
  )
  const entries = new Map(view.songs.map((entry) => [entry.id, entry]))
  const playlistName = (id: string) => {
    const each = playlists.get(id)
    return each ? nameOf(each.playlist) : ''
  }
  const songName = (id: PieceId) => page.titleOf(id)
  const keyName = (key: string) =>
    key.startsWith('playlist:')
      ? playlistName(key.slice('playlist:'.length))
      : songName(key.slice('song:'.length))
  const face = (key: string) => {
    if (key.startsWith('playlist:')) {
      const each = playlists.get(key.slice('playlist:'.length))
      return each ? <PlaylistFace playlist={each.playlist} holds={each} /> : null
    }
    const entry = entries.get(key.slice('song:'.length))
    return entry ? <SongCardFace entry={entry} /> : null
  }
  const anyPlaylistName = (id: string) => {
    const found = page.layout.playlists.find((each) => each.id === id)
    return found ? nameOf(found) : ''
  }
  const placeName = playlist?.parent ? anyPlaylistName(playlist.parent) : t('library.noPlaylist')
  return (
    <>
      <LibraryDnd
        carried={(key) => (isChosen(key) ? select.carried(key) : [])}
        nameOf={keyName}
        targetName={(target) =>
          'into' in target
            ? anyPlaylistName(target.into)
            : target.zone === 'out'
              ? placeName
              : t('drag.archive')
        }
        inHand={(keys) => {
          const [first] = keys
          return first ? (
            <RowInHand
              checked={isChosen(first) && select.chosen.has(first)}
              count={keys.length}
              carried
            >
              {face(first)}
            </RowInHand>
          ) : null
        }}
        onCarry={(keys, target) => select.carry(keys.filter(isChosen), target)}
        accepts={(keys, target) => select.accepts(keys.filter(isChosen), target)}
      >
        <div ref={list} className="flex flex-col gap-6">
          {view.playlists.length > 0 ? (
            <SortableRows
              label={t('playlist.list')}
              ids={view.playlists.map((each) => each.playlist.id)}
              nameOf={playlistName}
              onMove={page.acts.orderPlaylists}
              row={(id) => {
                const each = playlists.get(id)
                return each ? (
                  <SelectRow
                    key={id}
                    id={id}
                    name={playlistName(id)}
                    checked={select.chosen.has(playlistKey(id))}
                    onToggle={() => select.toggle(playlistKey(id))}
                    sortable={view.playlistsMove}
                    carry={playlistKey(id)}
                    into={id}
                  >
                    <PlaylistFace playlist={each.playlist} holds={each} />
                  </SelectRow>
                ) : null
              }}
              inHand={(id) => {
                const each = playlists.get(id)
                return each ? (
                  <RowInHand checked={select.chosen.has(playlistKey(id))}>
                    <PlaylistFace playlist={each.playlist} holds={each} />
                  </RowInHand>
                ) : null
              }}
            />
          ) : null}
          {playlistsOnly || view.songs.length === 0 ? null : (
            <SortableRows
              label={t('title')}
              ids={view.songs.map((entry) => entry.id)}
              nameOf={songName}
              row={(id) => {
                const entry = entries.get(id)
                return entry ? (
                  <SelectRow
                    key={id}
                    id={id}
                    name={songName(id)}
                    checked={select.chosen.has(songKey(id))}
                    onToggle={() => select.toggle(songKey(id))}
                    sortable={false}
                    carry={songKey(id)}
                  >
                    <SongCardFace entry={entry} place={page.placeOf(id)} />
                  </SelectRow>
                ) : null
              }}
              inHand={(id) => {
                const entry = entries.get(id)
                return entry ? (
                  <RowInHand checked={select.chosen.has(songKey(id))}>
                    <SongCardFace entry={entry} />
                  </RowInHand>
                ) : null
              }}
            />
          )}
        </div>
        {children}
      </LibraryDnd>
    </>
  )
}
