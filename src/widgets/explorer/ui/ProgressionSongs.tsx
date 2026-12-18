import { Link } from '@tanstack/react-router'
import { useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { collectionPieces, entryTitles, isPiece, useRepertoire, type Piece } from '@/entities/piece'
import { heardLine, songsWith, type SongPlace } from '@/entities/progression-library'
import { loopParam } from '@/features/playback'
import { useLocale } from '@/shared/i18n'
import { OPEN_PLAINLY } from '@/shared/lib'
import { printedBarNumber, numeralText, parseNumerals } from '@/shared/lib/music'
import { Group, Row } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

const FIRST_ROWS = 8

export function ProgressionSongs({
  line,
  minor,
  modal,
}: {
  line: string
  minor: boolean
  modal: boolean
}) {
  const { t } = useTranslation('practice')
  const id = useId()
  const repertoire = useRepertoire()
  const numerals = useMemo(() => heardLine(parseNumerals(line) ?? [], modal), [line, modal])
  const songs = useMemo(() => {
    const pieces: Piece[] = [
      ...collectionPieces().flatMap((each) => repertoire.piece(each.id) ?? []),
      ...repertoire.personalSongs.filter(isPiece),
    ].filter((piece) => piece.kind === 'song')
    return songsWith(pieces, numerals, minor)
  }, [repertoire, numerals, minor])
  const [all, setAll] = useState(false)
  if (new Set(numerals.map(numeralText)).size < 2 || songs.length === 0) return null
  const shown = all ? songs : songs.slice(0, FIRST_ROWS)
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h3 id={id} className="font-sans text-sm font-semibold text-foreground">
        {t('progressions.songs.title')}
      </h3>
      <Group>
        {shown.map(({ piece, places }) =>
          places[0] ? <SongRow key={piece.id} piece={piece} place={places[0]} /> : null,
        )}
      </Group>
      {songs.length > shown.length ? (
        <Button variant="soft" className="self-start" onClick={() => setAll(true)}>
          {t('progressions.songs.all', { count: songs.length })}
        </Button>
      ) : null}
    </section>
  )
}

function SongRow({ piece, place }: { piece: Piece; place: SongPlace }) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const title = entryTitles(piece, locale).primary
  const { first, last } = place.bars
  return (
    <Row
      as="select"
      title={title}
      value={
        first === last
          ? t('barOne', { n: printedBarNumber([], first, place.pickup) })
          : t('barsFromTo', {
              first: printedBarNumber([], first, place.pickup),
              last: printedBarNumber([], last, place.pickup),
            })
      }
      render={
        <Link
          to="/play/$pieceId"
          params={{ pieceId: piece.id }}
          search={{ bar: first + 1, loop: loopParam(place.played) }}
          state={OPEN_PLAINLY}
        />
      }
    />
  )
}
