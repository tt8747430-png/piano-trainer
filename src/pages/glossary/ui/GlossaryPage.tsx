import { useLocation, useSearch } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { documentOf } from '@/entities/document'
import { useLocale } from '@/shared/i18n'
import { cn } from '@piano/ui/lib'
import { unbroken, useReadingSection, useSetSearch, type QueryView } from '@/shared/lib'
import { BackButton, ScreenHeader } from '@/shared/ui'
import { SearchField } from '@piano/ui'
import { glossaryLetters } from '../model/glossary'

const letterId = (letter: string) => `letter-${letter}`

const UNDER_THE_LETTERS = '-20% 0px -70% 0px'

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
      className="sticky top-screen-bar z-dock -mx-gutter flex overflow-x-auto bg-background/90 px-gutter py-2 backdrop-blur [scrollbar-width:none] lg:order-2 lg:mx-0 lg:h-fit lg:max-h-[calc(100dvh-11rem)] lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:px-0 lg:top-24"
    >
      {letters.map((letter) => (
        <a
          key={letter}
          href={`#${letterId(letter)}`}
          aria-current={reading === letterId(letter) ? 'location' : undefined}
          className={cn(
            'grid size-11 shrink-0 lg:size-10 lg:min-h-6 lg:shrink place-items-center rounded-pill font-display text-lg font-semibold',
            reading === letterId(letter)
              ? 'bg-foreground text-background'
              : 'text-muted-foreground hover:bg-muted',
          )}
        >
          {letter}
        </a>
      ))}
    </nav>
  )
}

export function GlossaryPage() {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const query = useSearch({ strict: false, select: ({ q }) => q ?? '' })
  const show = useSetSearch<QueryView>()
  const opened = useLocation({ select: ({ hash }) => hash })
  const letters = glossaryLetters(documentOf('glossary').sections, locale, query)
  return (
    <div className="flex flex-col gap-4 pb-24">
      <ScreenHeader title={t('glossary.title')} large back={<BackButton />} />
      <SearchField
        label={t('glossary.searchLabel')}
        hint={t('glossary.search')}
        value={query}
        onChange={(q) => show({ q })}
      />
      {letters.length === 0 ? (
        <p role="status" className="py-12 text-center text-subhead text-muted-foreground">
          {t('glossary.none')}
        </p>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 lg:grid-cols-[minmax(0,1fr)_2.5rem]">
          {query.trim() === '' ? (
            <LetterStrip letters={letters.map(({ letter }) => letter)} />
          ) : null}
          <div className="flex flex-col">
            {letters.map(({ letter, terms }) => (
              <section
                key={letter}
                id={letterId(letter)}
                tabIndex={-1}
                aria-labelledby={`${letterId(letter)}-heading`}
                className={cn(
                  'scroll-mt-16 outline-none',
                  query.trim() === '' && 'last:min-h-[75dvh]',
                )}
              >
                <h2
                  id={`${letterId(letter)}-heading`}
                  className="mt-8 border-b border-(--hairline) pb-1 font-display text-5xl leading-none font-semibold text-muted-foreground"
                >
                  {letter}
                </h2>
                <dl className="flex flex-col">
                  {terms.map((term) => (
                    <div
                      key={term.id}
                      id={term.id}
                      className={cn(
                        'grid scroll-mt-20 grid-cols-[minmax(0,1fr)] gap-1 border-b border-(--hairline) py-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6',
                        term.id === opened && '-mx-3 bg-muted/60 px-3',
                      )}
                    >
                      <dt className="flex min-w-0 flex-col">
                        <span className="font-display text-xl font-semibold text-balance wrap-break-word hyphens-long-words">
                          {term.term}
                        </span>
                        {term.other !== term.term ? (
                          <span
                            lang={locale === 'ru' ? 'en' : 'ru'}
                            className="text-sm text-muted-foreground"
                          >
                            {term.other}
                          </span>
                        ) : null}
                      </dt>
                      <dd className="max-w-[60ch] text-lg/[1.5] text-pretty wrap-break-word hyphens-long-words">
                        {unbroken(term.meaning)}
                      </dd>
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
