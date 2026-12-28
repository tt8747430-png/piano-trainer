import { Check } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import {
  BLOCK_PRESETS,
  presetOf,
  STYLE_LAYOUTS,
  STYLE_PADDINGS,
  STYLE_PAINTS,
  styleVars,
  type BlockPreset,
  type BlockStyle,
  type StylePaint,
} from '@/shared/lib/style'
import { Choice, Pinned } from '@piano/ui'

const PRESETS = Object.keys(BLOCK_PRESETS).filter((name): name is BlockPreset =>
  Object.hasOwn(BLOCK_PRESETS, name),
)
const RADII = [0, 1, 2, 3, 4] as const
const RADIUS_NAMES = ['square', 'slight', 'medium', 'round', 'roundest'] as const
const STEPS = [0, 1, 2] as const
const BORDER_NAMES = ['none', 'thin', 'thick'] as const
const SHADOW_NAMES = ['none', 'low', 'high'] as const

const Corner = ({ radius }: { radius: number }) => {
  const r = [0, 3, 6, 10, 16][radius] ?? 0
  return (
    <svg
      aria-hidden
      viewBox="0 0 22 22"
      className="size-5.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
    >
      <path d={r ? `M4 20V${4 + r}Q4 4 ${4 + r} 4H20` : 'M4 20V4H20'} />
    </svg>
  )
}

const FILL_SWATCH: Readonly<Record<StylePaint, string>> = {
  plain: 'bg-card',
  sand: 'bg-tint-orange',
  sky: 'bg-tint-sky',
  grass: 'bg-tint-green',
  yellow: 'bg-tint-yellow',
  lilac: 'bg-tint-violet',
}

const INK_SWATCH: Readonly<Record<StylePaint, string>> = {
  plain: 'bg-foreground text-background',
  sand: 'bg-tint-orange-text text-background',
  sky: 'bg-tint-sky-text text-background',
  grass: 'bg-tint-green-text text-background',
  yellow: 'bg-tint-yellow-text text-background',
  lilac: 'bg-tint-violet-text text-background',
}

function StyledCard({
  style,
  className,
  children,
}: {
  style: BlockStyle
  className?: string
  children: ReactNode
}) {
  return (
    <div data-card-look="" style={styleVars(style)} className="contents">
      <div className={cn('card', className)}>{children}</div>
    </div>
  )
}

export function StyleEditor({
  value,
  onChange,
  preview,
  layouts = true,
  inSheet = false,
  children,
}: {
  value: BlockStyle
  onChange: (style: BlockStyle) => void
  preview: ReactNode
  layouts?: boolean
  inSheet?: boolean
  children?: ReactNode
}) {
  const { t } = useTranslation('common')
  const set = <K extends keyof BlockStyle>(key: K, next: BlockStyle[K]) =>
    onChange({ ...value, [key]: next })
  return (
    <div
      className={cn(
        'flex flex-col gap-6',
        !inSheet && 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-start lg:gap-12',
      )}
    >
      {inSheet ? (
        <section
          aria-label={t('style.preview')}
          className="sticky top-0 z-10 -mx-4 h-44 overflow-hidden border-b border-hairline bg-muted px-4 py-4"
        >
          {preview}
        </section>
      ) : (
        <Pinned className="h-[clamp(13rem,34dvh,21rem)] overflow-hidden border-b border-hairline bg-muted pt-3 lg:top-[calc(var(--screen-bar,0px)+1rem)] lg:mx-0 lg:h-[30rem] lg:rounded-window lg:border lg:p-5">
          <section aria-label={t('style.preview')} className="h-full">
            {preview}
          </section>
        </Pinned>
      )}
      <div className="flex min-w-0 flex-col gap-7">
        <PresetStrip value={value} onChange={onChange} />
        {layouts ? (
          <StyleChoice title={t('style.layout')}>
            <Choice
              look="tiles"
              label={t('style.layout')}
              value={value.layout}
              columns={3}
              options={STYLE_LAYOUTS.map((layout) => ({
                value: layout,
                label: t(`style.layouts.${layout}.label`),
                icon: <RowsPicture layout={layout} />,
              }))}
              onChange={(layout) => set('layout', layout)}
            />
          </StyleChoice>
        ) : null}
        <StyleChoice title={t('style.padding')}>
          <Choice
            label={t('style.padding')}
            value={value.padding}
            options={STYLE_PADDINGS.map((padding) => ({
              value: padding,
              label: t(`style.paddings.${padding}.label`),
            }))}
            onChange={(padding) => set('padding', padding)}
          />
        </StyleChoice>
        <StyleGroup title={t('style.card')}>
          <StyleChoice title={t('style.radius')}>
            <Choice
              label={t('style.radius')}
              value={value.radius}
              options={RADII.map((radius) => ({
                value: radius,
                label: '',
                title: t(`style.radii.${RADIUS_NAMES[radius]}`),
                icon: <Corner radius={radius} />,
              }))}
              onChange={(radius) => set('radius', radius)}
            />
          </StyleChoice>
          <StyleChoice title={t('style.border')}>
            <Choice
              label={t('style.border')}
              value={value.border}
              options={STEPS.map((border) => ({
                value: border,
                label: t(`style.borders.${BORDER_NAMES[border]}`),
              }))}
              onChange={(border) => set('border', border)}
            />
          </StyleChoice>
          <StyleChoice title={t('style.shadow')}>
            <Choice
              label={t('style.shadow')}
              value={value.shadow}
              options={STEPS.map((shadow) => ({
                value: shadow,
                label: t(`style.shadows.${SHADOW_NAMES[shadow]}`),
              }))}
              onChange={(shadow) => set('shadow', shadow)}
            />
          </StyleChoice>
        </StyleGroup>
        <StyleGroup title={t('style.colours')}>
          <ColourRow
            label={t('style.surface')}
            value={value.surface}
            swatches={FILL_SWATCH}
            onChange={(surface) => set('surface', surface)}
          />
          <ColourRow
            label={t('style.text')}
            value={value.text}
            swatches={INK_SWATCH}
            onChange={(text) => set('text', text)}
          />
        </StyleGroup>
        {children}
      </div>
    </div>
  )
}

function PresetStrip({
  value,
  onChange,
}: {
  value: BlockStyle
  onChange: (style: BlockStyle) => void
}) {
  const { t } = useTranslation('common')
  const chosen = presetOf(value)
  const tile =
    'flex w-24 shrink-0 snap-start flex-col items-center gap-1.5 rounded-card p-1 text-sm'
  const face =
    'grid h-18 w-full place-items-center rounded-card bg-muted ring-offset-2 ring-offset-background transition-shadow duration-quick'
  return (
    <StyleChoice title={t('style.presets')}>
      <Choice
        look="tiles"
        again
        label={t('style.presets')}
        value={chosen ?? 'custom'}
        options={(chosen === null ? [...PRESETS, 'custom' as const] : PRESETS).map((preset) => ({
          value: preset,
          label: t(`style.preset.${preset}`),
        }))}
        onChange={(preset) => {
          if (preset !== 'custom') onChange(BLOCK_PRESETS[preset])
        }}
        className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-2 overflow-x-auto px-gutter py-1 scrollbar-none lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
        bare
        tileClassName={tile}
        tile={({ value: preset, label }, on) => (
          <>
            <span className={cn(face, on && 'ring-2 ring-foreground')}>
              <StyledCard
                style={preset === 'custom' ? value : BLOCK_PRESETS[preset]}
                className="grid h-11 w-16 place-items-center font-display text-lg font-semibold"
              >
                <span aria-hidden>Aa</span>
              </StyledCard>
            </span>
            <span className={cn(on && 'font-semibold')}>{label}</span>
          </>
        )}
      />
    </StyleChoice>
  )
}

const isHex = (colour: string): colour is `#${string}` => /^#[0-9a-f]{6}$/i.test(colour)

function ColourRow({
  label,
  value,
  swatches,
  onChange,
}: {
  label: string
  value: BlockStyle['surface']
  swatches: Readonly<Record<StylePaint, string>>
  onChange: (value: BlockStyle['surface']) => void
}) {
  const { t } = useTranslation('common')
  const id = useId()
  const custom = value.startsWith('#')
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <h3 id={id} className="text-base font-semibold">
        {label}
      </h3>
      <div className="flex flex-wrap items-center gap-2">
        {STYLE_PAINTS.map((paint) => (
          <button
            key={paint}
            type="button"
            aria-pressed={value === paint}
            aria-label={t(`style.paints.${paint}`)}
            title={t(`style.paints.${paint}`)}
            onClick={() => onChange(paint)}
            className={cn(
              'grid size-11 place-items-center rounded-control border border-border transition-shadow duration-quick aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-background',
              swatches[paint],
            )}
          >
            {value === paint ? <Check aria-hidden className="size-4" /> : null}
          </button>
        ))}
        <label
          className="relative grid size-11 cursor-pointer place-items-center overflow-hidden rounded-control border border-border"
          title={t('style.custom')}
          style={custom ? { backgroundColor: value } : undefined}
        >
          <span
            aria-hidden
            className={cn(
              'size-full',
              !custom && 'bg-[conic-gradient(red,yellow,lime,aqua,blue,magenta,red)] opacity-80',
            )}
          />
          {custom ? (
            <Check aria-hidden className="absolute size-4 text-white mix-blend-difference" />
          ) : null}
          <input
            type="color"
            aria-label={t('labelled', { label, value: t('style.custom') })}
            value={custom ? value : '#888888'}
            onChange={(event) => {
              const colour = event.target.value
              if (isHex(colour)) onChange(colour)
            }}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  )
}

function RowsPicture({ layout }: { layout: (typeof STYLE_LAYOUTS)[number] }) {
  const cells = layout === 'list' ? 3 : layout === 'card' ? 2 : 4
  return (
    <span
      aria-hidden
      className={cn(
        'grid h-6 w-10 gap-0.5',
        layout === 'list' ? 'grid-rows-3' : 'grid-cols-2',
        layout === 'grid' && 'grid-rows-2',
      )}
    >
      {Array.from({ length: cells }, (_, cell) => (
        <span key={cell} className="rounded-control bg-current opacity-60" />
      ))}
    </span>
  )
}

function StyleGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5">
      <h2 id={id} className="font-display text-xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  )
}

function StyleChoice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-base font-semibold">{title}</h3>
      {children}
    </div>
  )
}
