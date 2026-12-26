import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { note, noteParam, SCALE_KINDS } from '@/shared/lib/music'
import { ScaleChoice } from './ScaleChoice'
import '@/styles/index.css'

await allLocalesReady()

const ROOT = noteParam(note('B', -1))

const { innerWidth: width, innerHeight: height } = window

afterEach(async () => {
  await i18n.changeLanguage('en')
  await page.viewport(width, height)
})

it.each([320, 360, 402])('shows every Russian scale name whole on a %i px phone', async (phone) => {
  await page.viewport(phone, height)
  await i18n.changeLanguage('ru')
  await document.fonts.ready
  const screen = await render(
    <div className="px-gutter">
      {SCALE_KINDS.map((kind) => (
        <ScaleChoice key={kind} scale={{ root: ROOT, kind }} name={kind} onChange={() => {}} />
      ))}
    </div>,
  )
  const cut = [...screen.container.querySelectorAll('button > span[aria-hidden]')]
    .filter((name) => name.scrollWidth > name.clientWidth + 1)
    .map((name) => name.textContent)
  expect(cut).toEqual([])
})
