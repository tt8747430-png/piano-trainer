import { ItemPicture } from '@piano/ui/music'
import { typedSearch } from '@piano/music'
import { Link } from '@tanstack/react-router'
import { readProgression, type LessonLink } from '@/entities/lesson'
import { pieceById } from '@/entities/piece'
import { isDrill } from '@/features/trainer'
import { keyParam, keyScale, note, noteParam, numeralsParam, parseChordSymbol } from '@piano/music'
import { qualityParams } from '@/shared/lib'
import { Row } from '@piano/ui'
import { linkTile } from '../model/link-tile'

function LinkTile({ target }: { target: LessonLink }) {
  return <ItemPicture picture={{ kind: 'icon', ...linkTile(target) }} size="row" />
}

export function LessonLinkRow({ title, target }: { title: string; target: LessonLink }) {
  switch (target.opens) {
    case 'chords': {
      const chord = parseChordSymbol(target.chord)
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={
            <Link
              to="/practice/chords"
              search={{ root: noteParam(chord.root), ...qualityParams(chord.quality) }}
            />
          }
        />
      )
    }
    case 'scales':
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={
            <Link
              to="/practice/scales"
              search={{
                root: noteParam(target.root),
                kind: target.scale,
                ...(target.show ? { show: target.show } : {}),
              }}
            />
          }
        />
      )
    case 'key':
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={
            <Link
              to="/practice/scales"
              search={{
                root: noteParam(target.key.tonic),
                kind: keyScale(target.key),
              }}
            />
          }
        />
      )
    case 'intervals':
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={
            <Link
              to="/practice/intervals"
              search={target.root ? { root: noteParam(target.root) } : {}}
            />
          }
        />
      )
    case 'tensions':
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={
            <Link
              to="/practice/chords"
              search={{
                ...qualityParams(target.chord),
                ...(target.root ? { root: noteParam(target.root) } : {}),
              }}
            />
          }
        />
      )
    case 'lesson':
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={<Link to="/lessons/$lessonId" params={{ lessonId: target.lesson }} />}
        />
      )
    case 'progressions': {
      const { numerals, key, size } = readProgression(target)
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={
            <Link
              to="/practice/progressions/line"
              search={{ key: keyParam(key), p: numeralsParam(numerals), size }}
            />
          }
        />
      )
    }
    case 'between': {
      const search = typedSearch(`${target.from} ${target.to}`, target.key)
      if (!search)
        throw new RangeError(`A lesson's chords "${target.from} ${target.to}" do not read`)
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={<Link to="/practice/progressions/line" search={search} />}
        />
      )
    }
    case 'song-chords': {
      const search = typedSearch(target.chords, { tonic: note('C'), minor: false })
      if (!search) throw new RangeError(`A lesson's chords "${target.chords}" do not read`)
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={<Link to="/practice/progressions/line" search={search} />}
        />
      )
    }
    case 'player': {
      const { numerals, key, size } = readProgression(target)
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={
            <Link
              to="/play/progression"
              search={{
                p: numeralsParam(numerals),
                key: keyParam(key),
                ...(size === 'triads' ? {} : { chordSize: size }),
                ...(target.walk ? { walk: target.walk } : {}),
                ...(target.inversion === undefined
                  ? {}
                  : { inversion: target.inversion, nearest: false }),
              }}
            />
          }
        />
      )
    }
    case 'exercise':
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={
            <Link
              to="/play/exercise/$exerciseId"
              params={{ exerciseId: target.exercise }}
              search={{
                ...(target.root ? { root: noteParam(target.root) } : {}),
                ...(target.quality ? { quality: target.quality } : {}),
                ...(target.kind ? { kind: target.kind } : {}),
              }}
            />
          }
        />
      )
    case 'quiz':
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={
            <Link
              to="/practice/trainer/$trainerId"
              params={{ trainerId: target.trainer }}
              search={isDrill(target.drill) ? { drill: target.drill } : {}}
            />
          }
        />
      )
    case 'piece': {
      const piece = pieceById(target.piece)
      if (!piece) throw new RangeError(`A lesson links to "${target.piece}": no piece`)
      return (
        <Row
          as="link"
          title={title}
          mark={<LinkTile target={target} />}
          render={
            <Link
              to="/play/$pieceId"
              params={{ pieceId: target.piece }}
              search={target.pattern ? { pattern: target.pattern } : {}}
            />
          }
        />
      )
    }
  }
}
