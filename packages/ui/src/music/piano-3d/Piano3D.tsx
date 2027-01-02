import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from 'react'
import { useTranslation } from 'react-i18next'
import type { Midi } from '@piano/music'
import { Button } from '../../Button'
import { DecorativeText } from '../../DecorativeText'
import { handOnFocus } from '../../hand-on-focus'
import { cn } from '../../lib/cn'
import { DRAWS_RING_HOOK, MIDI_HOOK, OWN_TIP_HOOK } from '../../lib/dom-hooks'
import { elementIn } from '../../lib/elements'
import { PIANO_LAYOUT } from '../keyboard-layout'
import { useNoteSpelling } from '../../lib/note-spelling'
import { useReportError } from '../../lib/report-error'
import { useElementSize } from '../../lib/use-element-size'
import { useOctaveShift } from '../octave-shift'
import { keyName, leansFlat } from '../piano-keyboard/key-look'
import { keyOf } from '../piano-keyboard/key-of'
import type { KeysProps, StageView } from '../piano-keyboard/keys-props'
import { useKeySteps, usePianoKeys } from '../piano-keyboard/use-piano-keys'
import { isMainPress, usePointedKeys } from '../piano-keyboard/use-pointed-keys'
import { keysHeight } from './camera'
import { choreograph } from './choreography'
import { keyTags, placeTags } from './key-tags'
import type { Stage, StageInput } from './stage'
import { useHandsApart } from './use-hands-apart'

const OWN_HEIGHT = 'clamp(min(56px, var(--keys-most)), 12vw + 150px, var(--keys-most))'
const TALLEST = 600

export function Piano3D({
  fits,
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
}: KeysProps & StageView) {
  const { t } = useTranslation(['common', 'music'])
  const report = useReportError()
  const describedBy = useId()
  const box = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(box)
  const canvas = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const textRuler = useRef<HTMLSpanElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const stage = useRef<Stage | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [focused, setFocused] = useState<Midi | null>(null)
  const steps = useKeySteps(list, fits)
  const pointed = usePointedKeys({ onPress: onKeyPress, onRelease: onKeyRelease })
  const down = useMemo(
    () => new Set([...(sounding ?? []), ...pointed.pressed]),
    [sounding, pointed.pressed],
  )
  const states = useMemo(() => ({ marks, selected, wrong, down }), [marks, selected, wrong, down])
  const flats = useMemo(() => leansFlat(marks), [marks])
  const keys = usePianoKeys(states, { namedKeys, letters, hands: false, flats })
  const tags = useMemo(() => keyTags(keys, focused), [keys, focused])
  const shift = useOctaveShift()
  const spell = useNoteSpelling()
  const names = useMemo(
    () =>
      new Map(
        PIANO_LAYOUT.keys.flatMap(({ midi }) => {
          const name = keyName(midi, namedKeys, shift, spell, flats)
          return name === undefined ? [] : [[midi, name] as const]
        }),
      ),
    [namedKeys, shift, spell, flats],
  )
  const notes = music?.notes
  const choreography = useMemo(() => (notes ? choreograph(notes) : null), [notes])
  const apart = useHandsApart({ hands, choreography, states, fits })
  const input: StageInput = useMemo(
    () => ({ states, fits, focused, angle, hands, apart, music, choreography, names }),
    [states, fits, focused, angle, hands, apart, music, choreography, names],
  )
  const current = useEffectEvent(() => input)
  const reportHere = useEffectEvent((error: unknown) => report(error, window.location.pathname))
  const shownTags = useRef(tags)

  useEffect(() => {
    const node = canvas.current
    const frame = box.current
    const letter = textRuler.current
    if (!node || !frame || !letter) return
    let gone = false
    let observer: ResizeObserver | null = null
    const measured = () => ({
      width: frame.clientWidth,
      height: frame.clientHeight,
      textPx: letter.offsetWidth,
    })
    let room = measured()
    import('./stage').then(
      ({ createStage }) => {
        if (gone) return
        try {
          stage.current = createStage(node, current(), {
            onFailed: () => setFailed(true),
            onHandsFailed: (error) => reportHere(error),
            onDrawn: (place) => {
              if (layer.current) placeTags(layer.current, room, shownTags.current, place)
            },
          })
        } catch (error) {
          reportHere(error)
          setFailed(true)
          return
        }
        const resize = () => {
          room = measured()
          stage.current?.resize(room.width, room.height)
        }
        observer = new ResizeObserver(resize)
        observer.observe(frame)
        observer.observe(letter)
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
  }, [attempt])

  useLayoutEffect(() => {
    shownTags.current = tags
    stage.current?.update(input)
  }, [input, tags])

  const retry = () => {
    setFailed(false)
    setAttempt((n) => n + 1)
    elementIn(list.current, MIDI_HOOK.is(steps.tabStop), HTMLButtonElement)?.focus()
  }

  const showFlat = () => {
    const place = box.current?.parentElement
    onFlat()
    handOnFocus(() => elementIn(place, MIDI_HOOK.is(steps.tabStop), HTMLButtonElement))
  }

  const pointTo = (event: PointerEvent<HTMLElement>) => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const at = [(event.clientX - left) / width, (event.clientY - top) / height] as const
    const key = stage.current?.keyAt(...at) ?? null
    pointed.point(event.pointerId, key)
    return key
  }
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!isMainPress(event)) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const key = pointTo(event)
    if (key !== null) steps.stopAt(key)
  }
  const onPointerEnd = (event: PointerEvent) => pointed.letGo(event.pointerId)
  const wanted = height === undefined ? OWN_HEIGHT : `${height}px`
  const named = marks !== undefined || letters !== undefined
  const needed = useMemo(
    () =>
      width > 0
        ? keysHeight({ width, height: height ?? TALLEST }, fits, apart, angle, named)
        : TALLEST,
    [width, height, fits, apart, angle, named],
  )
  return (
    <div
      ref={box}
      {...DRAWS_RING_HOOK.on()}
      className="relative overflow-hidden bg-ink select-none"
      style={{
        height: `calc(min(${wanted}, ${needed}px) + var(--keys-under, 0px))`,
      }}
    >
      <canvas
        key={attempt}
        ref={canvas}
        aria-hidden
        className="block size-full cursor-pointer touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerMove={(event) => {
          if (pointed.isPointing(event.pointerId)) pointTo(event)
        }}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      />
      <span ref={textRuler} aria-hidden className="invisible absolute w-[1rem]" />
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0">
        {tags.map(({ key, text, paint, ink, ring, faint, focused: shown }) => (
          <DecorativeText
            key={key}
            text={text}
            className={cn(
              'invisible absolute flex h-[1.8333em] min-w-[1.8333em] -translate-x-1/2 -translate-y-full items-center justify-center rounded-full border-2 px-[0.3333em] font-semibold whitespace-nowrap',
              faint && 'opacity-40',
              shown &&
                'outline-3 outline-offset-2 outline-(--key-white) in-data-pointer:outline-transparent',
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
        onKeyDown={steps.onKeyDown}
        onFocus={(event) => {
          steps.onFocus(event)
          setFocused(keyOf(event.target))
        }}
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
            tabIndex={key === steps.tabStop ? 0 : -1}
            onClick={() => pointed.tap(key)}
          >
            {description ? <span id={`${describedBy}-${key}`}>{description}</span> : null}
          </button>
        ))}
      </div>
      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background p-4 text-center">
          <p role="alert" className="text-sm text-muted-foreground">
            {t('music:piano3d.failed')}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button tone="outline" onClick={retry}>
              {t('music:piano3d.retry')}
            </Button>
            <Button onClick={showFlat}>{t('music:piano3d.showFlat')}</Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
