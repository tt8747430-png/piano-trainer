import { Group } from '@piano/ui'
import { useCopy } from '@piano/ui/lib'
import { tokens } from '@piano/tokens'
import { useTranslation } from 'react-i18next'
import { FAMILIES, ROLES_BY_JOB, SCALES, type rampOf } from '../../model/colours'

const LINE_HEIGHT = '--line-height'
const THEME = Object.entries(tokens.theme)
const named = (start: string) =>
  THEME.filter(([name]) => name.startsWith(start) && !name.includes('--'))
const LINE_HEIGHTS = new Map(
  THEME.filter(([name]) => name.endsWith(LINE_HEIGHT)).map(([name, value]) => [
    name.slice(0, -LINE_HEIGHT.length),
    value,
  ]),
)
const LAYERS = named('z-index-').toReversed()
const SCORE_LAYER = 'z-index-score-'
const SHADOWS = Object.keys(tokens.day).filter((name) => name.startsWith('shadow-'))
const CORNERS = named('radius-').filter(([, value]) => !value.startsWith('var(--radius-'))
const ROOT_PX = 16
const STEP_USES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const
const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789'
const CYRILLIC = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ абвгдеёжзийклмнопрстуфхцчшщъыьэюя'

function Swatch({ name, step, value, ink, ratio }: ReturnType<typeof rampOf>[number]) {
  const { t } = useTranslation(['design', 'common'])
  const { state, copy } = useCopy(`var(--${name})`)
  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={copy}
        aria-label={t('copyColour', { name })}
        className="flex h-20 w-full flex-col justify-between p-2 text-start font-mono text-xs focus-visible:-outline-offset-3"
        style={{ background: value, color: tokens.palette[ink], outlineColor: tokens.palette[ink] }}
      >
        <span className="font-semibold">{step}</span>
        <span role="status" className="flex flex-col">
          {state === 'rest' ? (
            <>
              <span className="max-lg:hidden">{value}</span>
              <span className="tabular-nums">{ratio.toFixed(1)}</span>
            </>
          ) : (
            t(`common:codeBlock.${state}`)
          )}
        </span>
      </button>
    </li>
  )
}

function RolePaint({ from, paint }: { from: string; paint: string }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden
        className="size-9 shrink-0 rounded-inner border border-foreground/15"
        style={{ background: paint }}
      />
      <span className="min-w-0 text-muted-foreground">{from}</span>
    </span>
  )
}

function LayerStack({ layers }: { layers: typeof LAYERS }) {
  return (
    <ol className="isolate flex flex-col ps-0">
      {layers.map(([name, value], at) => (
        <li
          key={name}
          className="relative flex min-h-16 items-center justify-between gap-4 card mx-[calc(var(--at)*0.25rem)] px-4 py-3 font-mono text-sm not-first:-mt-1 lg:mx-[calc(var(--at)*1.25rem)]"
          style={{ '--at': at, zIndex: -at }}
        >
          <span className="flex min-w-0 flex-col">
            {name}
            <Use of={name} />
          </span>
          <span className="tabular-nums">{value}</span>
        </li>
      ))}
    </ol>
  )
}

export function Colours() {
  const { t } = useTranslation('design')
  return (
    <>
      <Group level="page" id="palette" title={t('parts.palette')}>
        <p className="-mt-4 max-w-prose text-muted-foreground">{t('paletteNote')}</p>
        <div className="flex flex-col gap-6">
          {SCALES.map(({ family, shades }) => (
            <section key={family} className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold">{t(`families.${family}`)}</h3>
              <ul className="grid grid-cols-6 overflow-hidden rounded-control border border-border md:grid-flow-col md:auto-cols-fr md:grid-cols-none">
                {shades.map((shade) => (
                  <Swatch key={shade.name} {...shade} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Group>
      <Group level="page" id="steps" title={t('parts.steps')}>
        <p className="-mt-4 max-w-prose text-muted-foreground">{t('stepsNote')}</p>
        <ul className="grid gap-x-8 md:grid-cols-2">
          {STEP_USES.map((use) => (
            <li key={use} className="flex items-center gap-4 border-b border-border py-3">
              <span aria-hidden className="flex shrink-0">
                {FAMILIES.map((family) => (
                  <span
                    key={family}
                    className="h-9 w-3 first:rounded-s-inner last:rounded-e-inner"
                    style={{ background: `var(--p-${family}-${use})` }}
                  />
                ))}
              </span>
              <span className="w-8 shrink-0 font-mono text-sm font-semibold">{use}</span>
              <span className="min-w-0 text-sm">{t(`stepUse.${use}`)}</span>
            </li>
          ))}
        </ul>
      </Group>
      <Group level="page" id="roles" title={t('parts.roles')}>
        <p className="-mt-4 max-w-prose text-muted-foreground">{t('rolesNote')}</p>
        <div className="flex flex-col">
          {ROLES_BY_JOB.map(({ job, roles }, at) => (
            <section
              key={job}
              className="grid gap-x-8 gap-y-4 border-t border-border py-6 md:grid-cols-[14rem_minmax(0,1fr)]"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-base font-semibold">{t(`jobs.${job}.title`)}</h3>
                <p className="text-sm text-pretty text-muted-foreground">{t(`jobs.${job}.use`)}</p>
              </div>
              <table className="w-full table-fixed self-start text-start font-mono text-sm max-md:block">
                <thead className={at === 0 ? 'max-md:sr-only' : 'sr-only'}>
                  <tr className="font-sans text-muted-foreground *:pe-4 *:pb-2 *:text-start *:font-medium">
                    <th scope="col">{t('options.name')}</th>
                    <th scope="col">{t('day')}</th>
                    <th scope="col">{t('night')}</th>
                  </tr>
                </thead>
                <tbody className="max-md:block">
                  {roles.map((role) => (
                    <tr
                      key={role.name}
                      className="*:py-1 *:pe-4 *:text-start *:align-middle *:wrap-anywhere max-md:grid max-md:grid-cols-2 max-md:py-2"
                    >
                      <th scope="row" className="font-semibold max-md:col-span-2">
                        {role.name}
                      </th>
                      <td>
                        <RolePaint {...role.day} />
                      </td>
                      <td>
                        <RolePaint {...role.night} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))}
        </div>
      </Group>
    </>
  )
}

function Use({ of }: { of: string }) {
  const { t } = useTranslation('design')
  const uses: Readonly<Record<string, string>> = t('uses', { returnObjects: true })
  return <span className="font-sans text-sm text-pretty text-muted-foreground">{uses[of]}</span>
}

export function Type() {
  const { t } = useTranslation('design')
  return (
    <>
      <Group level="page" id="sizes" title={t('parts.sizes')}>
        <ul>
          {named('text-')
            .toSorted(([, a], [, b]) => Number.parseFloat(b) - Number.parseFloat(a))
            .map(([name, value]) => (
              <li
                key={name}
                className="flex flex-col gap-1 border-b border-border py-4 md:flex-row md:items-baseline md:gap-6"
              >
                <span className="flex shrink-0 gap-3 font-mono text-sm text-muted-foreground md:w-56 md:justify-between">
                  <span>{name}</span>
                  <span className="tabular-nums">{`${Number.parseFloat(value) * ROOT_PX} px`}</span>
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span
                    className="font-semibold tracking-title text-balance"
                    style={{ fontSize: value, lineHeight: LINE_HEIGHTS.get(name) }}
                  >
                    {t('typeSample')}
                  </span>
                  <Use of={name} />
                </span>
              </li>
            ))}
        </ul>
      </Group>
      <Group level="page" id="faces" title={t('parts.faces')}>
        {(['sans', 'score', 'mono'] as const).map((face) => (
          <div
            key={face}
            className="flex flex-col gap-6 border-b border-border pb-8 last:border-0 md:flex-row md:items-center md:gap-12"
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
      </Group>
    </>
  )
}

export function Shape() {
  const { t } = useTranslation('design')
  return (
    <>
      <Group level="page" id="corners" title={t('parts.corners')}>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-5">
          {CORNERS.map(([name, value]) => (
            <li key={name} className="flex flex-col gap-3 font-mono text-sm">
              <span
                aria-hidden
                className="aspect-square max-h-32 border-2 border-foreground bg-background"
                style={{ borderRadius: value }}
              />
              <span className="flex flex-col gap-1">
                {name}
                <Use of={name} />
              </span>
            </li>
          ))}
        </ul>
      </Group>
      <Group level="page" id="shadows" title={t('parts.shadows')}>
        <ul className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-4">
          {SHADOWS.map((name) => (
            <li key={name} className="flex flex-col gap-6 font-mono text-sm">
              <span
                aria-hidden
                className="h-24 rounded-card bg-popover"
                style={{ boxShadow: `var(--${name})` }}
              />
              <span className="flex flex-col gap-1">
                {name}
                <Use of={name} />
              </span>
            </li>
          ))}
        </ul>
      </Group>
      <Group level="page" id="layers" title={t('parts.layers')}>
        <p className="-mt-4 text-muted-foreground">{t('layersNote')}</p>
        <LayerStack layers={LAYERS.filter(([name]) => !name.startsWith(SCORE_LAYER))} />
        <p className="text-muted-foreground">{t('scoreLayersNote')}</p>
        <LayerStack layers={LAYERS.filter(([name]) => name.startsWith(SCORE_LAYER))} />
      </Group>
    </>
  )
}
