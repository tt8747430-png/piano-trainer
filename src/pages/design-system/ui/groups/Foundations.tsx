import { PageSection } from '@piano/ui'
import { useCopy } from '@piano/ui/lib'
import { tokens } from '@piano/tokens'
import { useTranslation } from 'react-i18next'
import { ROLES_BY_GROUP, SCALES } from '../../model/colours'

const THEME = Object.entries(tokens.theme)
const named = (start: string) =>
  THEME.filter(([name]) => name.startsWith(start) && !name.includes('--'))
const SHADOWS = Object.keys(tokens.day).filter((name) => name.startsWith('elevation-'))
const CORNERS = named('radius-').filter(([, value]) => !value.startsWith('var(--radius-'))
const ROOT_PX = 16
const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789'
const CYRILLIC = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ абвгдеёжзийклмнопрстуфхцчшщъыьэюя'

function Swatch({ name, value }: { name: string; value: string }) {
  const { t } = useTranslation(['design', 'common'])
  const { state, copy } = useCopy(`var(--${name})`)
  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={copy}
        className="flex w-full flex-col gap-2 text-start"
        aria-label={t('copyColour', { name })}
      >
        <span
          aria-hidden
          className="h-14 w-full rounded-inner border border-foreground/10"
          style={{ background: value }}
        />
        <span className="flex w-full flex-col font-mono text-xs">
          <span className="truncate font-semibold">{name.slice(2)}</span>
          <span role="status" className="truncate text-muted-foreground">
            {state === 'rest' ? value : t(`common:codeBlock.${state}`)}
          </span>
        </span>
      </button>
    </li>
  )
}

export function Colours() {
  const { t } = useTranslation('design')
  return (
    <>
      <PageSection id="palette" title={t('parts.palette')}>
        <p className="-mt-4 text-muted-foreground">{t('paletteNote')}</p>
        {SCALES.map(({ family, shades }) => (
          <ul
            key={family}
            aria-label={family}
            className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-5 lg:grid-cols-8"
          >
            {shades.map(({ name, value }) => (
              <Swatch key={name} name={name} value={value} />
            ))}
          </ul>
        ))}
      </PageSection>
      <PageSection id="roles" title={t('parts.roles')}>
        <p className="-mt-4 text-muted-foreground">{t('rolesNote')}</p>
        {ROLES_BY_GROUP.map(({ group, roles }) => (
          <div key={group} className="flex flex-col gap-2">
            <h3 className="font-sans text-base font-semibold">{t(`roleGroups.${group}`)}</h3>
            <table className="w-full table-fixed text-start font-mono text-footnote max-md:block">
              <thead className="max-md:sr-only">
                <tr className="border-b border-border font-sans text-muted-foreground *:py-2 *:pe-4 *:text-start *:font-medium">
                  <th scope="col">{t('options.name')}</th>
                  <th scope="col">{t('day')}</th>
                  <th scope="col">{t('night')}</th>
                </tr>
              </thead>
              <tbody className="max-md:block">
                {roles.map((role) => (
                  <tr
                    key={role.name}
                    className="border-b border-hairline *:py-2 *:pe-4 *:text-start *:align-middle *:wrap-anywhere max-md:grid max-md:grid-cols-2 max-md:py-2 max-md:*:py-1"
                  >
                    <th scope="row" className="font-semibold max-md:col-span-2">
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className="size-7 shrink-0 rounded-inner border border-foreground/10"
                          style={{ background: `var(--${role.name})` }}
                        />
                        {role.name}
                      </span>
                    </th>
                    <td className="text-muted-foreground">{role.day}</td>
                    <td className="text-muted-foreground">{role.night}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </PageSection>
    </>
  )
}

export function Type() {
  const { t } = useTranslation('design')
  return (
    <>
      <PageSection id="sizes" title={t('parts.sizes')}>
        <ul>
          {named('text-')
            .toSorted(([, a], [, b]) => Number.parseFloat(b) - Number.parseFloat(a))
            .map(([name, value]) => (
              <li
                key={name}
                className="flex flex-col gap-1 border-b border-hairline py-4 md:flex-row md:items-baseline md:gap-6"
              >
                <span className="flex shrink-0 gap-3 font-mono text-footnote text-muted-foreground md:w-56 md:justify-between">
                  <span>{name}</span>
                  <span className="tabular-nums">{`${Number.parseFloat(value) * ROOT_PX} px`}</span>
                </span>
                <span
                  className="min-w-0 truncate font-semibold tracking-title"
                  style={{ fontSize: value }}
                >
                  {t('typeSample')}
                </span>
              </li>
            ))}
        </ul>
      </PageSection>
      <PageSection id="faces" title={t('parts.faces')}>
        {(['sans', 'display'] as const).map((face) => (
          <div
            key={face}
            className="flex flex-col gap-6 border-b border-hairline pb-8 last:border-0 md:flex-row md:items-center md:gap-12"
            style={{ fontFamily: tokens.theme[`font-${face}`] }}
          >
            <span aria-hidden className="text-[7rem] leading-none md:w-56">
              Aa
            </span>
            <div className="flex min-w-0 flex-col gap-2">
              <h3 className="text-2xl font-semibold" style={{ fontFamily: 'inherit' }}>
                {t(`faces.${face}`)}
              </h3>
              <p className="text-lg wrap-anywhere text-muted-foreground">{LATIN}</p>
              <p className="text-lg wrap-anywhere text-muted-foreground">{CYRILLIC}</p>
              <p className="font-sans text-sm">{t(`faceUse.${face}`)}</p>
            </div>
          </div>
        ))}
      </PageSection>
    </>
  )
}

export function Shape() {
  const { t } = useTranslation('design')
  return (
    <>
      <PageSection id="corners" title={t('parts.corners')}>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          {CORNERS.map(([name, value]) => (
            <li key={name} className="flex flex-col gap-3 font-mono text-footnote">
              <span
                aria-hidden
                className="h-24 border-2 border-foreground bg-background"
                style={{ borderRadius: value }}
              />
              {name}
            </li>
          ))}
        </ul>
      </PageSection>
      <PageSection id="shadows" title={t('parts.shadows')}>
        <ul className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-4">
          {SHADOWS.map((name) => (
            <li key={name} className="flex flex-col gap-6 font-mono text-footnote">
              <span
                aria-hidden
                className="h-24 rounded-card bg-card"
                style={{ boxShadow: `var(--${name})` }}
              />
              {name}
            </li>
          ))}
        </ul>
      </PageSection>
      <PageSection id="layers" title={t('parts.layers')}>
        <p className="-mt-4 text-muted-foreground">{t('layersNote')}</p>
        <ol className="flex flex-col ps-0">
          {named('z-index-')
            .toReversed()
            .map(([name, value], at) => (
              <li
                key={name}
                className="flex h-14 items-center justify-between rounded-control border border-border bg-card px-4 font-mono text-footnote not-first:-mt-1"
                style={{ marginInline: `${at * 1.25}rem` }}
              >
                {name}
                <span className="tabular-nums">{value}</span>
              </li>
            ))}
        </ol>
      </PageSection>
    </>
  )
}
