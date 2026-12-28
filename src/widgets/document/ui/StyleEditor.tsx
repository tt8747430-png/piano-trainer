import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import {
  BLOCK_PRESETS,
  presetOf,
  STYLE_PADDINGS,
  STYLE_PAINTS,
  styleVars,
  type BlockPreset,
  type BlockStyle,
  type StylePaint,
} from '@/shared/lib/style'
import { Choice } from '@piano/ui'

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
}: {
  value: BlockStyle
  onChange: (style: BlockStyle) => void
}) {
  const { t } = useTranslation('common')
  const set = <K extends keyof BlockStyle>(key: K, next: BlockStyle[K]) =>
    onChange({ ...value, [key]: next })
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <PresetStrip value={value} onChange={onChange} />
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
      <StyleChoice title={t('style.radius')}>
        <Choice
          look="segments"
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
  return (
    <StyleChoice title={t('style.presets')}>
      <Choice
        look="tiles"
        label={t('style.presets')}
        value={chosen ?? 'custom'}
        options={(chosen === null ? [...PRESETS, 'custom' as const] : PRESETS).map((preset) => ({
          value: preset,
          label: t(`style.preset.${preset}`),
        }))}
        onChange={(preset) => {
          if (preset !== 'custom') onChange(BLOCK_PRESETS[preset])
        }}
        className="grid-cols-[repeat(auto-fill,minmax(6rem,1fr))]"
        tile={({ value: preset, label }) => (
          <span className="flex flex-col items-center gap-2 p-2 text-sm">
            <span className="grid h-16 w-full place-items-center rounded-inner bg-muted">
              <StyledCard
                style={preset === 'custom' ? value : BLOCK_PRESETS[preset]}
                className="grid h-11 w-16 place-items-center text-lg font-semibold"
              >
                <span aria-hidden>Aa</span>
              </StyledCard>
            </span>
            {label}
          </span>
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
  const custom = value.startsWith('#')
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{label}</h3>
      <div className="flex flex-wrap items-center gap-2">
        <Choice
          look="swatches"
          label={label}
          value={STYLE_PAINTS.find((paint) => paint === value) ?? null}
          options={STYLE_PAINTS.map((paint) => ({
            value: paint,
            label: t(`style.paints.${paint}`),
            swatch: swatches[paint],
          }))}
          onChange={onChange}
        />
        <label
          className="relative grid size-12 cursor-pointer place-items-center overflow-hidden rounded-control border border-border"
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

function StyleChoice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </div>
  )
}
