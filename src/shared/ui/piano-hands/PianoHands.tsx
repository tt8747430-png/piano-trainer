import { useEffect, useEffectEvent, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CAMERA_ANGLES, type CameraAngle } from '@/shared/lib'
import { cn } from '@piano/ui/lib'
import { Button } from '@piano/ui/primitives/button'
import { useReportError } from '@/shared/lib/error-reports'
import type { Midi } from '@/shared/lib/music'
import type { KeyPlace, Stage, StageInput } from './stage'
import { usePointedKeys } from './use-pointed-keys'

export interface KeyTag {
  readonly key: Midi
  readonly black: boolean
  readonly label: string
  readonly colour: string
}

const TAG_LEAST = 22
const TAG_PER_LETTER = 8

function placeTags(layer: HTMLElement, tags: readonly KeyTag[], place: KeyPlace) {
  while (layer.children.length > tags.length) layer.lastChild?.remove()
  const width = layer.clientWidth
  const height = layer.clientHeight
  const placed = tags.map((tag, at) => {
    const child = layer.children[at]
    let element = child instanceof HTMLElement ? child : undefined
    if (!element) {
      element = layer.ownerDocument.createElement('span')
      element.className =
        'absolute flex h-5.5 min-w-5.5 -translate-x-1/2 -translate-y-full items-center justify-center rounded-pill px-1.25 text-xs font-bold whitespace-nowrap text-primary-foreground shadow-[0_0_0_1.5px_color-mix(in_oklab,var(--shade)_55%,transparent),var(--elevation-thumb)]'
      layer.append(element)
    }
    const [x, y] = place(tag.key, tag.black)
    element.textContent = tag.label
    element.style.background = tag.colour
    element.style.top = `${Math.max(26, y * height - 3).toFixed(1)}px`
    return { element, x: x * width, w: Math.max(TAG_LEAST, tag.label.length * TAG_PER_LETTER + 10) }
  })
  const across = [...placed].sort((a, b) => a.x - b.x)
  for (let i = 1; i < across.length; i += 1) {
    const left = across[i - 1]
    const right = across[i]
    if (!left || !right) continue
    const need = (left.w + right.w) / 2 + 3 - (right.x - left.x)
    if (need > 0) {
      left.x -= need / 2
      right.x += need / 2
    }
  }
  for (const each of placed) {
    each.element.style.left = `${each.x.toFixed(1)}px`
    each.element.style.visibility =
      each.x - each.w / 2 < 4 || each.x + each.w / 2 > width - 4 ? 'hidden' : 'visible'
  }
}

export interface PianoHandsProps extends StageInput {
  readonly tags?: readonly KeyTag[]
  readonly height: number | undefined
  readonly onShowKeys: () => void
  readonly onAngle: (angle: CameraAngle) => void
  readonly onKeyPress?: ((key: Midi) => void) | undefined
  readonly onKeyRelease?: ((key: Midi) => void) | undefined
}

type Status = 'loading' | 'ready' | 'unsupported' | 'failed'

const drawsWebGl2 = () =>
  typeof WebGL2RenderingContext !== 'undefined' &&
  document.createElement('canvas').getContext('webgl2') !== null

const OWN_HEIGHT = 'clamp(min(56px, var(--keys-most)), 12vw + 150px, var(--keys-most))'

export function PianoHands({
  height,
  onShowKeys,
  onAngle,
  onKeyPress,
  onKeyRelease,
  tags = [],
  ...input
}: PianoHandsProps) {
  const { t } = useTranslation('player')
  const report = useReportError()
  const box = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<Stage | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [attempt, setAttempt] = useState(0)
  const describedBy = useId()
  const current = useEffectEvent(() => input)
  const layer = useRef<HTMLDivElement>(null)
  const shownTags = useRef(tags)
  const pointers = usePointedKeys({
    keyAt: (x, y) => stage.current?.keyAt(x, y) ?? null,
    onPress: onKeyPress,
    onRelease: onKeyRelease,
  })

  useEffect(() => {
    const node = canvas.current
    const frame = box.current
    if (!node || !frame) return
    let gone = false
    let observer: ResizeObserver | null = null
    setStatus('loading')
    import('./stage').then(
      ({ createStage }) => {
        if (gone) return
        try {
          stage.current = createStage(node, current(), {
            onLoaded: () => setStatus('ready'),
            onFailed: () => setStatus('failed'),
            onDrawn: (place) => {
              if (layer.current) placeTags(layer.current, shownTags.current, place)
            },
          })
        } catch (error) {
          if (!drawsWebGl2()) return setStatus('unsupported')
          report(error, window.location.pathname)
          setStatus('failed')
          return
        }
        const resize = () => stage.current?.resize(frame.clientWidth, frame.clientHeight)
        observer = new ResizeObserver(resize)
        observer.observe(frame)
        resize()
      },
      () => {
        if (!gone) setStatus('failed')
      },
    )
    return () => {
      gone = true
      observer?.disconnect()
      stage.current?.dispose()
      stage.current = null
    }
  }, [attempt, report])

  useEffect(() => {
    shownTags.current = tags
    stage.current?.update(input)
  })

  const trouble = status === 'unsupported' || status === 'failed'
  return (
    <figure
      ref={box}
      aria-label={t('handsAtKeys.label')}
      aria-describedby={describedBy}
      aria-busy={status === 'loading'}
      className="relative m-0 overflow-hidden bg-key-bed"
      style={{
        height: `calc(${height === undefined ? OWN_HEIGHT : `${height}px`} + var(--keys-under, 0px))`,
      }}
    >
      <span id={describedBy} className="sr-only">
        {status === 'loading' ? t('handsAtKeys.loading') : t('handsAtKeys.description')}
      </span>
      <canvas
        ref={canvas}
        aria-hidden
        className={cn('block size-full', onKeyPress && 'cursor-pointer touch-pan-y')}
        {...(onKeyPress ? pointers : {})}
      />
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0" />
      {status === 'ready' ? (
        <div
          role="group"
          aria-label={t('pianoSheet.angle')}
          className={cn(
            'absolute right-2 flex rounded-pill bg-black/55 p-0.5 ring-1 ring-white/25',
            tags.length > 0 ? 'bottom-[calc(var(--keys-under,0px)+0.375rem)]' : 'top-1.5',
          )}
        >
          {CAMERA_ANGLES.map((each) => (
            <button
              key={each}
              type="button"
              aria-pressed={each === (input.angle ?? 'seat')}
              onClick={() => onAngle(each)}
              className="relative h-7 rounded-pill px-3 font-sans text-footnote font-medium text-white/85 after:absolute after:inset-x-0 after:-inset-y-2 hover:text-white aria-pressed:bg-white aria-pressed:text-black"
            >
              {t(`pianoSheet.angles.${each}`)}
            </button>
          ))}
        </div>
      ) : null}
      {trouble ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/90 p-4 text-center">
          <p className="text-sm text-muted-foreground">
            {t(status === 'unsupported' ? 'handsAtKeys.unsupported' : 'handsAtKeys.failed')}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {status === 'failed' ? (
              <Button variant="outline" onClick={() => setAttempt((n) => n + 1)}>
                {t('handsAtKeys.retry')}
              </Button>
            ) : null}
            <Button onClick={onShowKeys}>{t('handsAtKeys.showKeys')}</Button>
          </div>
        </div>
      ) : null}
    </figure>
  )
}
