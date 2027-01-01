import { ItemPicture } from '@piano/ui/music'
import { Link, useLocation, useSearch } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { documentOf } from '@/entities/document'
import { cn, LAPTOP, unbroken, useLocale, useMediaQuery } from '@piano/ui/lib'
import { useReadingSection, useSetSearch, type QueryView } from '@/shared/lib'
import { NothingFound } from '@/widgets/collection'
import { Button, PAINT, ScreenHeader, SearchBox, type Paint } from '@piano/ui'
import { glossaryLetters } from '../model/glossary'

const LETTER_PAINTS = [
  'yellow',
  'sky',
  'sand',
  'lilac',
  'grass',
] as const satisfies readonly Paint[]
const paintOf = (at: number): Paint => LETTER_PAINTS[at % LETTER_PAINTS.length] ?? 'lilac'

const letterId = (letter: string) => `letter-${letter}`

const UNDER_THE_LETTERS = '-230px 0px 100000px 0px'

function LetterStrip({ letters }: { letters: readonly string[] }) {
  const { t } = useTranslation('learn')
  const strip = useRef<HTMLElement>(null)
  const reading = useReadingSection(letters.map(letterId), UNDER_THE_LETTERS)
  useEffect(() => {
    const nav = strip.current
    const link = nav?.querySelector('[aria-current]')
    if (!nav || !link) return
    const frame = nav.getBoundingClientRect()
    const box = link.getBoundingClientRect()
    if (box.left < frame.left || box.right > frame.right)
      nav.scrollLeft += box.left + box.width / 2 - frame.left - frame.width / 2
    if (box.top < frame.top || box.bottom > frame.bottom)
      nav.scrollTop += box.top + box.height / 2 - frame.top - frame.height / 2
  }, [reading])
  return (
    <nav
      ref={strip}
      aria-label={t('glossary.letters')}
      className="sticky print:hidden top-screen-bar z-dock -mx-gutter flex gap-1 overflow-x-auto bg-background px-gutter py-2 [scrollbar-width:none] lg:order-2 lg:mx-0 lg:h-fit lg:max-h-[calc(100dvh-11rem)] lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:px-1 lg:top-24"
    >
      {letters.map((letter) => (
        <a
          key={letter}
          href={`#${letterId(letter)}`}
          aria-current={reading === letterId(letter) ? 'location' : undefined}
          className={cn(
            'grid size-11 shrink-0 place-items-center pointer-fine:lg:size-10 pointer-fine:lg:min-h-6 pointer-fine:lg:shrink rounded-control text-lg font-semibold',
            reading === letterId(letter) ? 'chosen-row' : 'text-muted-foreground reacts',
          )}
        >
          {letter}
        </a>
      ))}
    </nav>
  )
}

export function GlossaryPage() {
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const query = useSearch({ strict: false, select: ({ q }) => q ?? '' })
  const show = useSetSearch<QueryView>()
  const opened = useLocation({ select: ({ hash }) => hash })
  const laptop = useMediaQuery(LAPTOP)
  const letters = glossaryLetters(documentOf('glossary').sections, locale, query)
  const search = (
    <SearchBox
      label={t('glossary.search')}
      screen={t('glossary.title')}
      value={query}
      onChange={(q) => show({ q })}
    />
  )
  return (
    <div className="flex flex-col gap-2 pb-24 lg:gap-4 print:pb-0">
      <ScreenHeader
        title={t('glossary.title')}
        titleStyle="large"
        back
        search={laptop ? search : undefined}
        tools={
          <Button
            tone="outline"
            render={<Link to="/practice/trainer/$trainerId" params={{ trainerId: 'terms' }} />}
          >
            {t('glossary.practise')}
          </Button>
        }
      />
      {laptop ? null : search}
      {letters.length === 0 ? (
        <NothingFound
          title={t('glossary.none', { query: query.trim() })}
          query={query}
          onClear={() => show({ q: '' })}
        />
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 lg:grid-cols-[minmax(0,1fr)_3rem]">
          {query.trim() === '' ? (
            <LetterStrip letters={letters.map(({ letter }) => letter)} />
          ) : null}
          <div className="flex flex-col">
            {letters.map(({ letter, terms }, at) => (
              <section
                key={letter}
                id={letterId(letter)}
                tabIndex={-1}
                aria-labelledby={`${letterId(letter)}-heading`}
                className={cn(
                  'scroll-mt-16 outline-none',
                  query.trim() === '' && 'last:min-h-[75dvh] print:min-h-0',
                )}
              >
                <h2
                  id={`${letterId(letter)}-heading`}
                  className={cn(
                    'mt-8 grid size-18 place-items-center rounded-card text-5xl leading-none font-semibold text-ink picture-edge',
                    PAINT[paintOf(at)].full,
                  )}
                >
                  {letter}
                </h2>
                <dl className="flex flex-col">
                  {terms.map((term) => (
                    <div
                      key={term.id}
                      id={term.id}
                      className={cn(
                        'grid scroll-mt-20 grid-cols-[minmax(0,1fr)_2.75rem] items-start gap-x-4 gap-y-1 border-b border-border py-4 sm:grid-cols-[14rem_minmax(0,1fr)_2.75rem] sm:gap-x-6',
                        term.id === opened && '-mx-3 bg-muted/60 px-3',
                      )}
                    >
                      <dt className="flex min-w-0 flex-col">
                        <span className="text-xl font-semibold text-balance wrap-break-word large-text:hyphens-long-words">
                          {unbroken(term.term)}
                        </span>
                        {term.other !== term.term ? (
                          <span
                            lang={locale === 'ru' ? 'en' : 'ru'}
                            className="text-sm text-muted-foreground"
                          >
                            {unbroken(term.other)}
                          </span>
                        ) : null}
                      </dt>
                      <dd className="col-span-full row-start-2 max-w-reading sm:col-span-1 sm:col-start-2 sm:row-start-1 text-lg text-pretty wrap-break-word large-text:hyphens-long-words">
                        {unbroken(term.meaning)}
                      </dd>
                      {term.sign ? (
                        <dd aria-hidden className="col-start-2 row-start-1 sm:col-start-3">
                          <ItemPicture
                            picture={{ kind: 'sign', sign: term.sign, paint: paintOf(at) }}
                            size="row"
                          />
                        </dd>
                      ) : null}
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
