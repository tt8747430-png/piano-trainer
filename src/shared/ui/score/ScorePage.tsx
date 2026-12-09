import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HeadCredits, Score, StaffId, StaffLabels } from '@/shared/lib/notation'
import { usePageText } from '../page-text'
import { useSameWhileEqual } from '../use-same-while-equal'
import { markHidden } from './hidden-marks'
import { drawPage } from './verovio/draw'
import type { PageSetup } from './verovio/toolkit'
import './score.css'

export function ScorePage({
  score,
  staves,
  labels,
  title,
  page,
  credits,
}: {
  score: Score
  staves: readonly StaffId[]
  labels?: StaffLabels | undefined
  title: string
  page: PageSetup
  credits?: HeadCredits | undefined
}) {
  const { t } = useTranslation('music')
  const host = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const shownPage = useSameWhileEqual(page)
  const shownStaves = useSameWhileEqual(staves)
  const shownLabels = useSameWhileEqual(labels)
  const shownCredits = useSameWhileEqual(credits)
  const text = usePageText()
  useEffect(() => {
    const element = host.current
    if (!element) return
    const stopped = new AbortController()
    setState('loading')
    drawPage(
      score,
      element,
      {
        page: shownPage,
        staves: shownStaves,
        title,
        labels: shownLabels,
        credits: shownCredits,
      },
      stopped.signal,
    )
      .then((drawn) => {
        if (drawn && !stopped.signal.aborted) setState('ready')
      })
      .catch(() => {
        if (!stopped.signal.aborted) setState('error')
      })
    return () => stopped.abort()
  }, [score, shownPage, shownStaves, shownLabels, shownCredits, title])
  useEffect(() => {
    const element = host.current
    if (!element || state !== 'ready') return
    return markHidden(element, score, false)
  }, [score, state])
  return (
    <figure
      aria-label={t('sheet.firstPage')}
      aria-busy={state === 'loading'}
      data-slot="score-page"
      data-state={state}
      className="relative w-full overflow-hidden rounded-control bg-white shadow-sm ring-1 ring-border"
      style={{ ...text, aspectRatio: `${page.width} / ${page.height}` }}
    >
      <div
        ref={host}
        aria-hidden
        className="absolute inset-0 text-black transition-opacity duration-200 [&_svg]:size-full"
        style={{ opacity: state === 'loading' ? 0.5 : 1 }}
      />
      {state === 'error' ? (
        <p className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted-foreground">
          {t('sheet.error')}
        </p>
      ) : null}
    </figure>
  )
}
