import { usePageHeading } from '@piano/ui'
import { useLocation } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { tokens } from '@piano/tokens'
import { cn } from '@piano/ui/lib'
import { FAMILIES, INK_ON } from '../model/colours'
import { ColourKeyboard } from './ColourKeyboard'
import {
  COMPONENTS,
  FOUNDATION_IDS,
  GROUP_IDS,
  GROUPS,
  type ComponentName,
  type FoundationId,
  type GroupId,
} from '../model/pages'
import { PageLink } from './PageLink'
import { ShownComponent } from './ShownComponent'

const MEANINGS = ['acts', 'plays', 'learned', 'wrong'] as const
const MEANING_FAMILY = {
  acts: 'blue',
  plays: 'yellow',
  learned: 'green',
  wrong: 'red',
} as const

const FACES: Readonly<Record<GroupId, readonly ComponentName[]>> = {
  buttons: ['Button', 'PlayButton', 'MarkButton'],
  choices: ['Switch', 'Stepper', 'Picker'],
  fields: ['SearchField'],
  rows: ['Group'],
  menus: ['ActionMenu'],
  dialogs: ['ConfirmDialog', 'NameDialog'],
  feedback: ['ProgressRing', 'Avatar', 'Badge', 'Kbd'],
  tools: ['Toolbar', 'DragHandle'],
  filters: ['FilteredSearch'],
  lists: ['ReorderableList'],
  music: ['KeyDiagram'],
  chords: ['ChordFunctionTiles'],
  pickers: ['KeyPicker', 'NotePicker'],
  scores: ['LazyScoreView'],
  transport: ['MixerSlider'],
  signs: ['MusicSign', 'Icons'],
  bars: ['ActionBar'],
  pages: ['PageFailure'],
  settings: ['ItemActionRows'],
  blocks: ['WaitModePrompt'],
  playing: ['ExampleKeyboard'],
  songs: ['PieceCover'],
  library: ['PublishDraftButton'],
  playerSettings: ['ScoreLayoutRows'],
  lessons: ['LearningStepHeader'],
  docs: ['SearchTrigger'],
}

const CYRILLIC = 'Яя'
const GAPS = [4, 8, 12, 16, 24] as const
const STATE_FILLS = [
  'bg-primary',
  'bg-primary-hover',
  'bg-chosen border-2 border-chosen-edge',
  'bg-primary opacity-50',
] as const
const MOTION_TRAIL = [0.15, 0.3, 0.55, 1]
const CORNERS = ['radius-inner', 'radius-control', 'radius-window', 'radius-full'] as const

function FoundationFace({ page }: { page: FoundationId }) {
  const { t } = useTranslation('design')
  if (page === 'colours')
    return (
      <div aria-hidden className="flex h-28 w-full">
        {FAMILIES.map((family) => (
          <span key={family} className="flex-1" style={{ background: `var(--p-${family}-500)` }} />
        ))}
      </div>
    )
  if (page === 'type')
    return (
      <div aria-hidden className="flex h-28 items-center gap-6 text-4xl">
        <span className="font-sans font-semibold">Aa</span>
        <span className="font-mono">Aa</span>
        <span className="font-sans">{CYRILLIC}</span>
      </div>
    )
  if (page === 'layout')
    return (
      <div aria-hidden className="flex h-28 items-center">
        {GAPS.map((gap) => (
          <span
            key={gap}
            className="h-14 w-6 rounded-inner bg-primary"
            style={{ marginRight: gap }}
          />
        ))}
      </div>
    )
  if (page === 'states')
    return (
      <div aria-hidden className="flex h-28 items-center gap-3">
        {STATE_FILLS.map((fill) => (
          <span key={fill} className={cn('size-12 rounded-control', fill)} />
        ))}
      </div>
    )
  if (page === 'writing')
    return (
      <div aria-hidden className="flex h-28 items-center gap-3 text-2xl font-semibold">
        <Check className="size-7 text-success" strokeWidth={3} />
        {t('writing.verb.write')}
      </div>
    )
  if (page === 'motion')
    return (
      <div aria-hidden className="flex h-28 items-center">
        {MOTION_TRAIL.map((opacity) => (
          <span
            key={opacity}
            className="-me-6 size-14 rounded-control bg-primary"
            style={{ opacity }}
          />
        ))}
      </div>
    )
  return (
    <div aria-hidden className="flex h-28 items-center gap-4">
      {CORNERS.map((name) => (
        <span
          key={name}
          className="aspect-square max-w-12 flex-1 border-2 border-foreground"
          style={{ borderRadius: tokens.theme[name] }}
        />
      ))}
    </div>
  )
}

export function Overview() {
  const { t } = useTranslation('design')
  const heading = usePageHeading<HTMLHeadingElement>(t('title'))
  const asked = useLocation({ select: ({ hash }) => hash })
  useEffect(() => {
    if (asked) document.getElementById(asked)?.scrollIntoView()
  }, [asked])
  return (
    <>
      <header className="flex flex-col gap-3 px-4 pt-8 pb-8 lg:px-12 lg:pt-16 lg:pb-12">
        <h1
          {...heading}
          className="font-sans text-4xl font-semibold tracking-title outline-none lg:text-5xl"
        >
          {t('title')}
        </h1>
        <p className="max-w-prose text-lg text-muted-foreground">{t('lead')}</p>
        <p className="text-sm text-muted-foreground tabular-nums">
          {t('componentCount', { count: COMPONENTS.length })}
        </p>
      </header>
      <div className="px-4 lg:px-12">
        <ColourKeyboard />
      </div>
      <ul className="grid grid-cols-2 gap-2 px-4 pt-8 pb-12 lg:grid-cols-4 lg:px-12">
        {MEANINGS.map((meaning) => (
          <li
            key={meaning}
            className={cn(
              'flex flex-col gap-6 rounded-control p-4',
              INK_ON[MEANING_FAMILY[meaning]],
            )}
            style={{ background: `var(--p-${MEANING_FAMILY[meaning]}-500)` }}
          >
            <span className="text-xl font-semibold tracking-title">
              {t(`meanings.${meaning}.title`)}
            </span>
            <span className="text-sm">{t(`meanings.${meaning}.use`)}</span>
          </li>
        ))}
      </ul>
      <h2
        id="foundations"
        className="scroll-mt-4 border-t border-border px-4 pt-12 pb-4 font-sans text-2xl font-semibold tracking-title lg:px-12"
      >
        {t('foundations')}
      </h2>
      <div className="grid gap-px border-y border-border bg-border md:grid-cols-2 xl:grid-cols-4">
        {FOUNDATION_IDS.map((page) => (
          <PageLink
            key={page}
            page={page}
            className="flex flex-col gap-6 bg-card p-4 first:md:col-span-2 hover:bg-muted focus-visible:-outline-offset-3 lg:px-12 lg:py-8"
          >
            <FoundationFace page={page} />
            <span className="flex flex-col">
              <span className="font-semibold">{t(`pages.${page}.title`)}</span>
              <span className="text-muted-foreground">{t(`pages.${page}.lead`)}</span>
            </span>
          </PageLink>
        ))}
      </div>
      <h2 className="px-4 pt-12 pb-4 font-sans text-2xl font-semibold tracking-title lg:px-12">
        {t('components')}
      </h2>
      <div className="grid gap-px border-y border-border bg-border md:grid-cols-2 xl:grid-cols-3">
        {GROUP_IDS.map((group) => (
          <section
            key={group}
            id={group}
            className="flex min-w-0 scroll-mt-4 flex-col bg-card md:max-xl:last:odd:col-span-2 xl:last:nth-[3n+1]:col-span-3 xl:last:nth-[3n+2]:col-span-2"
          >
            <div className="flex h-52 flex-wrap content-center items-center justify-center gap-4 overflow-hidden border-b border-border bg-background px-4 lg:px-12">
              {FACES[group].map((name) => (
                <ShownComponent key={name} name={name} bare />
              ))}
            </div>
            <div className="flex flex-col gap-1 p-4 lg:px-12 lg:py-8">
              <h3 className="font-sans text-base font-semibold">{t(`pages.${group}.title`)}</h3>
              <p className="text-muted-foreground">{t(`pages.${group}.lead`)}</p>
              <ul className="-mx-2 flex flex-wrap pt-2">
                {GROUPS[group].map((name) => (
                  <li key={name}>
                    <PageLink
                      page={name}
                      className="flex min-h-11 items-center rounded-inner px-2 text-sm text-link hover:bg-muted lg:min-h-8"
                    >
                      {name}
                    </PageLink>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
      <div className="h-20 shrink-0" />
    </>
  )
}
