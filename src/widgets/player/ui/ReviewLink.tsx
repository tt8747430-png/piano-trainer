import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { Question } from '@/features/trainer'
import { qualityParams } from '@/shared/lib'
import { keyParam, noteParam, type Key } from '@piano/music'

export function ReviewLink({ question, ...props }: LinkProps & { question: Question }) {
  switch (question.mode) {
    case 'build-chord':
      if (question.cadence) return cadenceLink(question.cadence, props)
      return chordLink(question, props)
    case 'name-chord':
    case 'chord-card':
      return chordLink(question, props)
    case 'name-interval':
    case 'build-interval':
    case 'interval-card':
      return (
        <Link
          to="/practice/intervals"
          search={{ root: noteParam(question.lowNote), iv: question.interval, way: question.way }}
          {...props}
        />
      )
    case 'build-scale':
    case 'name-scale':
      return (
        <Link
          to="/practice/scales"
          search={{ root: noteParam(question.root), kind: question.kind }}
          {...props}
        />
      )
    case 'key-signature':
    case 'key-degrees':
      return (
        <Link
          to="/practice/scales"
          search={{
            root: noteParam(question.key.tonic),
            kind: question.key.minor ? 'natural' : 'major',
          }}
          {...props}
        />
      )
    case 'name-progression':
      return lineLink(question.key, [question.line], props)
    case 'chord-role':
      return lineLink(question.key, [question.key.minor ? 'i' : 'I', question.numeral], props)
    case 'name-cadence':
    case 'cadence-card':
      return cadenceLink(question, props)
    case 'name-term':
      return <Link to="/glossary" hash={question.term} {...props} />
    case 'read-note':
      return null
  }
}

interface LinkProps {
  className?: string
  children?: ReactNode
}

const lineLink = (key: Key, numerals: readonly string[], props: LinkProps) => (
  <Link
    to="/practice/progressions/line"
    search={{ key: keyParam(key), p: numerals.join(' ') }}
    {...props}
  />
)

const OVER_BASS = ['', '/3', '/5']

const cadenceLink = (
  { key, voicing }: Pick<Extract<Question, { mode: 'name-cadence' }>, 'key' | 'voicing'>,
  props: LinkProps,
) =>
  lineLink(
    key,
    [voicing.tonic, ...voicing.chords].map(
      ({ numeral, inversion }) => `${numeral}${OVER_BASS[inversion] ?? ''}`,
    ),
    props,
  )

function chordLink(
  question: Extract<Question, { mode: 'build-chord' | 'name-chord' | 'chord-card' }>,
  props: LinkProps,
) {
  return (
    <Link
      to="/practice/chords"
      search={{
        root: noteParam(question.root),
        ...qualityParams(question.quality),
        ...(question.inversion ? { inversion: question.inversion } : {}),
      }}
      {...props}
    />
  )
}
