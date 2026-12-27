import { afterEach, beforeEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { startKeyboardReveal } from './keyboard-reveal'
import { KEYBOARD_VERSION, startKeyboardViewport } from './keyboard-viewport'

const open = () => document.documentElement.hasAttribute('data-keyboard')
const settled = () => new Promise((resolve) => setTimeout(resolve, 300))

let stops: (() => void)[] = []
let was = { width: 0, height: 0 }

beforeEach(() => {
  was = { width: window.innerWidth, height: window.innerHeight }
  stops = [startKeyboardViewport(), startKeyboardReveal()]
})

afterEach(async () => {
  for (const stop of stops) stop()
  document.body.replaceChildren()
  localStorage.removeItem('pt-keyboard')
  await page.viewport(was.width, was.height)
})

const field = () => {
  const input = document.createElement('input')
  document.body.append(input)
  return input
}

it('does not take a shorter window for an on-screen keyboard', async () => {
  await page.viewport(was.width, was.height - 250)
  await settled()
  expect(open()).toBe(false)
  field().focus()
  await settled()
  expect(open()).toBe(false)
})

it('gives the room back when no keyboard comes up', async () => {
  for (const stop of stops) stop()
  localStorage.setItem(
    'pt-keyboard',
    JSON.stringify({ version: KEYBOARD_VERSION, state: { height: 300 } }),
  )
  stops = [startKeyboardViewport(), startKeyboardReveal()]
  field().focus()
  expect(open()).toBe(true)
  await expect.poll(open, { timeout: 2500 }).toBe(false)
})
