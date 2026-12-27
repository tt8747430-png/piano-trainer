import { tokens } from '@piano/tokens'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

const THEME = Object.entries(tokens.theme)
const named = (start: string) =>
  THEME.filter(([name]) => name.startsWith(start) && !name.includes('--'))

function Part({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section
      id={name}
      tabIndex={-1}
      className="flex flex-col gap-4 border-t border-hairline py-10 outline-none"
    >
      {children}
    </section>
  )
}

export function Colours() {
  const { t } = useTranslation('design')
  return (
    <>
      <Part name="palette">
        <h2 className="font-sans text-2xl font-semibold">{t('parts.palette')}</h2>
        <ul className="grid grid-cols-2 border-s border-t border-hairline sm:grid-cols-4">
          {Object.entries(tokens.palette).map(([name, value]) => (
            <li key={name} className="flex flex-col border-e border-b border-hairline">
              <span aria-hidden className="h-16" style={{ background: value }} />
              <span className="flex flex-col px-3 py-2 font-mono text-footnote">
                <span className="font-semibold">{name}</span>
                <span className="text-muted-foreground">{value}</span>
              </span>
            </li>
          ))}
        </ul>
      </Part>
      <Part name="roles">
        <h2 className="font-sans text-2xl font-semibold">{t('parts.roles')}</h2>
        <ul className="border-t border-hairline">
          {Object.keys(tokens.day)
            .filter((name) => name !== 'radius')
            .map((name) => (
              <li key={name} className="flex min-h-11 items-center gap-3 border-b border-hairline">
                <span
                  aria-hidden
                  className="size-6 border border-hairline"
                  style={{ background: `var(--${name})` }}
                />
                <span className="font-mono text-footnote">{name}</span>
              </li>
            ))}
        </ul>
      </Part>
    </>
  )
}

export function Type() {
  const { t } = useTranslation('design')
  return (
    <>
      <Part name="sizes">
        <h2 className="font-sans text-2xl font-semibold">{t('parts.sizes')}</h2>
        {named('text-').map(([name, value]) => (
          <div key={name} className="flex items-baseline gap-4 border-b border-hairline pb-3">
            <span className="w-28 shrink-0 font-mono text-footnote text-muted-foreground">
              {name}
            </span>
            <span className="min-w-0 truncate" style={{ fontSize: value }}>
              {t('words.song')}
            </span>
          </div>
        ))}
      </Part>
      <Part name="faces">
        <h2 className="font-sans text-2xl font-semibold">{t('parts.faces')}</h2>
        {named('font-').map(([name, value]) => (
          <div key={name} className="flex flex-col gap-1 border-b border-hairline pb-3">
            <span className="font-mono text-footnote text-muted-foreground">{name}</span>
            <span className="text-3xl" style={{ fontFamily: value }}>
              {t('words.composer')}
            </span>
          </div>
        ))}
      </Part>
    </>
  )
}

export function Shape() {
  const { t } = useTranslation('design')
  return (
    <>
      <Part name="corners">
        <h2 className="font-sans text-2xl font-semibold">{t('parts.corners')}</h2>
        <ul className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {named('radius-').map(([name, value]) => (
            <li key={name} className="flex flex-col gap-2 font-mono text-footnote">
              <span
                aria-hidden
                className="h-16 border border-foreground"
                style={{ borderRadius: value }}
              />
              {name}
            </li>
          ))}
        </ul>
      </Part>
      <Part name="layers">
        <h2 className="font-sans text-2xl font-semibold">{t('parts.layers')}</h2>
        <ul className="border-t border-hairline">
          {named('z-index-').map(([name, value]) => (
            <li
              key={name}
              className="flex min-h-11 items-center justify-between border-b border-hairline font-mono text-footnote"
            >
              {name}
              <span className="text-muted-foreground tabular-nums">{value}</span>
            </li>
          ))}
        </ul>
      </Part>
    </>
  )
}
