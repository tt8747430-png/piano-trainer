import { isRecord } from './saved'
import { createSavedStore } from './saved-store'
import { dataHook } from '@piano/ui/lib'

const KEYBOARD_MIN = 120
const RISES_WITHIN_MS = 1000

export const REVEAL_GAP = 24

const KEYBOARD_STORAGE_KEY = 'pt-keyboard'
export const KEYBOARD_VERSION = 2
const KEYBOARD_HOOK = dataHook('keyboard')

interface Remembered {
  readonly height: number
}

const NOTHING_REMEMBERED: Remembered = { height: 0 }

export const KEYBOARD_STEPS = { 1: () => NOTHING_REMEMBERED }

const rememberedKeyboard = (signal: AbortSignal) =>
  createSavedStore<Remembered>(
    {
      key: KEYBOARD_STORAGE_KEY,
      version: KEYBOARD_VERSION,
      initial: NOTHING_REMEMBERED,
      steps: KEYBOARD_STEPS,
      read: (saved, current) =>
        isRecord(saved) &&
        typeof saved.height === 'number' &&
        Number.isFinite(saved.height) &&
        saved.height >= KEYBOARD_MIN
          ? { height: Math.round(saved.height) }
          : current,
    },
    { signal },
  )

let covered = 0
let present = false
let expected = 0
let expecting = false
let reserving = false
let rising: ReturnType<typeof setTimeout> | undefined
let remember: (height: number) => void = () => {}
let published = -1
let publishedOpen = false
let appHeight = 0
let appWidth = 0

const listeners = new Set<() => void>()

function publish(): boolean {
  const open = present || (reserving && expected > 0)
  const next = present ? covered : open ? expected : 0
  if (next === published && open === publishedOpen) return false
  published = next
  publishedOpen = open
  const root = document.documentElement
  root.style.setProperty('--kb-inset', `${next}px`)
  root.style.setProperty('--kb-range', open ? `${next + REVEAL_GAP}px` : '0px')
  root.toggleAttribute(KEYBOARD_HOOK.attribute, open)
  return true
}

function notify() {
  for (const listener of listeners) listener()
}

const touches = () => window.matchMedia('(any-pointer: coarse)').matches

function windowShrank(by: number): boolean {
  return touches() ? !expecting && by >= KEYBOARD_MIN : by > 0
}

function anchor() {
  const root = document.documentElement
  const width = root.clientWidth
  const grown = !expecting && root.clientHeight > appHeight
  if (width === appWidth && !grown && !windowShrank(appHeight - root.clientHeight)) return
  appWidth = width
  appHeight = root.clientHeight
  root.style.setProperty('--app-height', `${appHeight}px`)
}

export function keyboardHeight(): number {
  return Math.max(0, published)
}

export function keyboardOpen(): boolean {
  return publishedOpen
}

function layoutBottom(): number {
  const root = document.documentElement
  return root.getBoundingClientRect().top + (appHeight || root.clientHeight)
}

export function visibleBottom(): number {
  return layoutBottom() - keyboardHeight()
}

export function keyboardTop(): number | null {
  if (!publishedOpen) return null
  const viewport = window.visualViewport
  if (present && viewport) return Math.round(viewport.offsetTop + viewport.height)
  return (appHeight || document.documentElement.clientHeight) - keyboardHeight()
}

export function subscribeKeyboardTop(listener: () => void): () => void {
  const viewport = window.visualViewport
  viewport?.addEventListener('scroll', listener)
  const stop = subscribeKeyboard(listener)
  return () => {
    viewport?.removeEventListener('scroll', listener)
    stop()
  }
}

export function subscribeKeyboard(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function expectKeyboard(on: boolean) {
  if (expecting === on) return
  expecting = on
  reserving = on && !present
  clearTimeout(rising)
  if (reserving) rising = setTimeout(giveBack, RISES_WITHIN_MS)
  if (publish()) notify()
}

function giveBack() {
  reserving = false
  if (publish()) notify()
}

function forget() {
  covered = 0
  present = false
  expected = 0
  expecting = false
  reserving = false
  clearTimeout(rising)
  remember = () => {}
  published = -1
  publishedOpen = false
  appHeight = 0
  appWidth = 0
}

export function startKeyboardViewport(): () => void {
  forget()
  const root = document.documentElement
  const viewport = window.visualViewport
  const stopped = new AbortController()
  const store = rememberedKeyboard(stopped.signal)
  expected = store.getState().height
  remember = (height) => store.setState({ height })
  let frame = 0
  const measure = () => {
    frame = 0
    anchor()
    if (!viewport) {
      publish()
      return
    }
    if (viewport.scale !== 1) return
    const keyboard = Math.max(0, Math.round(appHeight - viewport.height))
    present = keyboard >= KEYBOARD_MIN
    covered = present ? Math.max(0, keyboard - Math.max(0, Math.round(viewport.offsetTop))) : 0
    if (present) {
      reserving = false
      if (keyboard > expected) {
        expected = keyboard
        remember(keyboard)
      }
    }
    publish()
    notify()
  }
  const onResize = () => {
    if (!frame) frame = window.requestAnimationFrame(measure)
  }
  measure()
  viewport?.addEventListener('resize', onResize)
  window.addEventListener('orientationchange', onResize)
  return () => {
    window.cancelAnimationFrame(frame)
    viewport?.removeEventListener('resize', onResize)
    window.removeEventListener('orientationchange', onResize)
    stopped.abort()
    forget()
    root.style.removeProperty('--kb-inset')
    root.style.removeProperty('--kb-range')
    root.style.removeProperty('--app-height')
    root.removeAttribute(KEYBOARD_HOOK.attribute)
  }
}
