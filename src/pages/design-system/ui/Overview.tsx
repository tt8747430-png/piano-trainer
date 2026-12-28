import { usePageHeading } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { tokens } from '@piano/tokens'
import { LiveKeyboard } from '@/features/playback'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { midi } from '@piano/music'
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

const PHONE_KEYS = { from: midi(60), to: midi(76) }
const LAPTOP_KEYS = { from: midi(48), to: midi(95) }

const FACES: Readonly<Record<GroupId, readonly ComponentName[]>> = {
  buttons: ['PlayButton', 'PlayToggle', 'HeartToggle', 'RoundLink'],
  choices: ['Switch', 'Stepper', 'Picker'],
  fields: ['SearchField'],
  rows: ['Group'],
  menus: ['NewMenu', 'MoreMenu'],
  dialogs: ['ConfirmDialog', 'NewSheet'],
  feedback: ['ProgressRing', 'Avatar', 'RankMark', 'Kbd'],
  tools: ['Toolbar', 'Toggle'],
  filters: ['FilterChips'],
  lists: ['FoldSection'],
  music: ['KeyDiagram'],
  chords: ['ProgressionTiles'],
  pickers: ['UnitNote', 'ClefSign'],
  scores: ['LazyScoreView'],
  transport: ['TempoSteps'],
  signs: ['PaletteGlyph', 'KeySignGlyph'],
  bars: ['FloatingBar'],
  floating: ['FloatingPlayPiece'],
  pages: ['BackButton', 'PageName'],
  settings: ['GearButton'],
  blocks: ['WaitLine'],
  playing: ['ExampleKeys'],
  songs: ['PieceMark'],
  library: ['PublishWord'],
  playerSettings: ['PianoButton'],
  lessons: ['ProgressionPractice'],
  docs: ['OptionPicker'],
}

const STRIPES = [
  'p-red-500',
  'p-orange-500',
  'p-yellow-500',
  'p-lime-500',
  'p-green-500',
  'p-teal-500',
  'p-sky-500',
  'p-blue-500',
  'p-violet-500',
  'p-pink-500',
] as const
const CYRILLIC = 'Яя'
const CORNERS = ['radius-inner', 'radius-control', 'radius-window', 'radius-full'] as const

function FoundationFace({ page }: { page: FoundationId }) {
  if (page === 'colours')
    return (
      <div aria-hidden className="flex h-28 w-full">
        {STRIPES.map((name) => (
          <span key={name} className="flex-1" style={{ background: tokens.palette[name] }} />
        ))}
      </div>
    )
  if (page === 'type')
    return (
      <div aria-hidden className="flex h-28 items-center gap-8 text-5xl">
        <span className="font-sans font-semibold">Aa</span>
        <span className="font-display">Aa</span>
        <span className="font-sans">{CYRILLIC}</span>
      </div>
    )
  return (
    <div aria-hidden className="flex h-28 items-center gap-4">
      {CORNERS.map((name) => (
        <span
          key={name}
          className="size-14 border-2 border-foreground"
          style={{ borderRadius: tokens.theme[name] }}
        />
      ))}
    </div>
  )
}

export function Overview() {
  const { t } = useTranslation('design')
  const laptop = useMediaQuery(LAPTOP)
  const heading = usePageHeading<HTMLHeadingElement>(t('title'))
  return (
    <>
      <header className="flex flex-col gap-3 px-4 pt-10 pb-8 lg:px-12 lg:pt-16 lg:pb-12">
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
      <LiveKeyboard
        range={laptop ? LAPTOP_KEYS : PHONE_KEYS}
        height={laptop ? 200 : 150}
        typable={false}
        spacePedal={false}
      />
      <h2 className="border-t border-hairline px-4 pt-12 pb-5 font-sans text-2xl font-semibold tracking-title lg:px-12">
        {t('foundations')}
      </h2>
      <div className="grid gap-px border-y border-hairline bg-hairline md:grid-cols-3">
        {FOUNDATION_IDS.map((page) => (
          <PageLink
            key={page}
            page={page}
            className="flex flex-col gap-6 bg-card p-4 hover:bg-muted lg:px-12 lg:py-8"
          >
            <FoundationFace page={page} />
            <span className="flex flex-col">
              <span className="font-semibold">{t(`pages.${page}.title`)}</span>
              <span className="text-muted-foreground">{t(`pages.${page}.lead`)}</span>
            </span>
          </PageLink>
        ))}
      </div>
      <h2 className="px-4 pt-12 pb-5 font-sans text-2xl font-semibold tracking-title lg:px-12">
        {t('components')}
      </h2>
      <div className="grid gap-px border-y border-hairline bg-hairline md:grid-cols-2 xl:grid-cols-3">
        {GROUP_IDS.map((group) => (
          <section key={group} className="flex min-w-0 flex-col bg-card">
            <div className="flex h-52 flex-wrap content-center items-center justify-center gap-4 overflow-hidden border-b border-hairline bg-background px-4 lg:px-12">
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
