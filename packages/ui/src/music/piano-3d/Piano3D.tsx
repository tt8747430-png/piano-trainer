import { useEffect, useEffectEvent, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Midi } from '@piano/music'
import { Button } from '../../Button'
import { DecorativeText } from '../../DecorativeText'
import { cn } from '../../lib/cn'
import { MIDI_HOOK, OWN_TIP_HOOK } from '../../lib/dom-hooks'
import type { CameraAngle } from '../../lib/keyboard-choices'
import { PIANO_LAYOUT } from '../../lib/keyboard-layout'
import { useNoteSpelling } from '../../lib/note-spelling'
import { useReportError } from '../../lib/report-error'
import { useElementSize } from '../../lib/use-element-size'
import { useOctaveShift } from '../octave-shift'
import { keyName } from '../piano-keyboard/key-look'
import type { KeysProps } from '../piano-keyboard/keys-props'
import { useKeySteps, usePianoKeys } from '../piano-keyboard/use-piano-keys'
import { keysHeight } from './camera'
import { choreograph, handsApart } from './choreography'
import { keyTags, placeTags } from './key-tags'
import type { PlayedMusic } from './played-music'
import type { Stage, StageInput } from './stage'
import { usePointedKeys } from './use-pointed-keys'

const OWN_HEIGHT = 'clamp(min(56px, var(--keys-most)), 12vw + 150px, var(--keys-most))'
const TALLEST = 600

export function Piano3D({
  range,
  namedKeys,
  letters,
  height,
  hands,
  angle,
  music,
  onKeyPress,
  onKeyRelease,
  onFlat,
  marks,
  selected,
  wrong,
  down: sounding,
}: Omit<KeysProps, 'inView' | 'fingers'> & {
  hands: boolean
  angle: CameraAngle
  music: PlayedMusic | undefined
  onFlat: () => void
}) {
  const { t } = useTranslation(['common', 'player'])
  const report = useReportError()
  const describedBy = useId()
  const box = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(box)
  const canvas = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const stage = useRef<Stage | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [focused, setFocused] = useState<Midi | null>(null)
  const { tabStop, setTabStop, onKeyDown } = useKeySteps(list, range.from)
  const pointers = usePointedKeys({
    keyAt: (x, y) => stage.current?.keyAt(x, y) ?? null,
    onPress: onKeyPress,
    onRelease: onKeyRelease,
  })
  const down = useMemo(
    () => new Set([...(sounding ?? []), ...pointers.pressed]),
    [sounding, pointers.pressed],
  )
  const keys = usePianoKeys(
    { marks, selected, wrong, down },
    { namedKeys, letters, fingers: false },
  )
  const tags = useMemo(() => keyTags(keys, focused), [keys, focused])
  const shift = useOctaveShift()
  const spell = useNoteSpelling()
  const names = useMemo(
    () =>
      new Map(
        PIANO_LAYOUT.keys.flatMap(({ midi }) => {
          const name = keyName(midi, namedKeys, shift, spell)
          return name === undefined ? [] : [[midi, name] as const]
        }),
      ),
    [namedKeys, shift, spell],
  )
  const input: StageInput = {
    states: { marks, selected, wrong, down },
    range,
    angle,
    hands,
    music,
    names,
  }
  const current = useEffectEvent(() => input)
  const shownTags = useRef(tags)

  useEffect(() => {
    const node = canvas.current
    const frame = box.current
    if (!node || !frame) return
    let gone = false
    let observer: ResizeObserver | null = null
    setFailed(false)
    import('./stage').then(
      ({ createStage }) => {
        if (gone) return
        try {
          stage.current = createStage(node, current(), {
            onFailed: () => setFailed(true),
            onDrawn: (place) => {
              if (layer.current) placeTags(layer.current, shownTags.current, place)
            },
          })
        } catch (error) {
          report(error, window.location.pathname)
          setFailed(true)
          return
        }
        const resize = () => stage.current?.resize(frame.clientWidth, frame.clientHeight)
        observer = new ResizeObserver(resize)
        observer.observe(frame)
        resize()
      },
      () => {
        if (!gone) setFailed(true)
      },
    )
    return () => {
      gone = true
      observer?.disconnect()
      stage.current?.dispose()
      stage.current = null
    }
  }, [attempt, report])

  useLayoutEffect(() => {
    shownTags.current = tags
    stage.current?.update(input)
  })

  const press = (key: Midi) => {
    onKeyPress(key)
    onKeyRelease?.(key)
  }
  const wanted = height === undefined ? OWN_HEIGHT : `${height}px`
  const notes = music?.notes
  const apart = useMemo(() => (hands && notes ? handsApart(choreograph(notes)) : 0), [hands, notes])
  const needed = useMemo(
    () =>
      width > 0 ? keysHeight({ width, height: height ?? TALLEST }, range, apart, angle) : TALLEST,
    [width, height, range, apart, angle],
  )
  return (
    <div
      ref={box}
      className="relative overflow-hidden bg-key-bed select-none"
      style={{
        height: `calc(min(${wanted}, ${needed}px) + var(--keys-under, 0px))`,
      }}
    >
      <canvas
        key={attempt}
        ref={canvas}
        aria-hidden
        className="block size-full cursor-pointer touch-pan-y"
        {...pointers.handlers}
      />
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0">
        {tags.map(({ key, text, paint, ink, ring, faint, focused: shown }) => (
          <DecorativeText
            key={key}
            text={text}
            className={cn(
              'invisible absolute flex h-5.5 min-w-5.5 -translate-x-1/2 -translate-y-full items-center justify-center rounded-full border-2 px-1 text-xs font-semibold whitespace-nowrap',
              faint && 'opacity-40',
              shown && 'outline-3 outline-offset-2 outline-(--focus-ring)',
            )}
            style={{ color: ink, backgroundColor: paint, borderColor: ring }}
          />
        ))}
      </div>
      <div
        ref={list}
        role="group"
        {...OWN_TIP_HOOK.on('')}
        aria-label={t('common:keyboard')}
        onKeyDown={onKeyDown}
        onBlur={() => setFocused(null)}
        className="sr-only"
      >
        {keys.map(({ geometry: { midi: key }, name, description, look, chosen }) => (
          <button
            key={key}
            type="button"
            {...MIDI_HOOK.on(key)}
            data-down={look.down ? '' : undefined}
            aria-label={name}
            aria-describedby={description ? `${describedBy}-${key}` : undefined}
            aria-pressed={chosen}
            tabIndex={key === tabStop ? 0 : -1}
            onFocus={() => {
              setTabStop(key)
              setFocused(key)
            }}
            onClick={() => press(key)}
          >
            {description ? <span id={`${describedBy}-${key}`}>{description}</span> : null}
          </button>
        ))}
      </div>
      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background p-4 text-center">
          <p className="text-sm text-muted-foreground">{t('player:piano3d.failed')}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button tone="outline" onClick={() => setAttempt((n) => n + 1)}>
              {t('player:piano3d.retry')}
            </Button>
            <Button onClick={onFlat}>{t('player:piano3d.showFlat')}</Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
