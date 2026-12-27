import { afterEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { PHONE_PAGE_INSET, PhoneScorePage } from './PhoneScorePage'

const DESK = 360

afterEach(() => {
  document.documentElement.style.removeProperty('--spacing')
})

it.each(['4px', '8px'])('leaves the music the width it is laid out for at %s', async (spacing) => {
  document.documentElement.style.setProperty('--spacing', spacing)
  await render(
    <div style={{ width: DESK }}>
      <PhoneScorePage label="Page 1 of 1">
        <div data-testid="music" />
      </PhoneScorePage>
    </div>,
  )
  const music = document.querySelector('[data-testid=music]')
  expect(music?.clientWidth).toBe(DESK - PHONE_PAGE_INSET)
})
