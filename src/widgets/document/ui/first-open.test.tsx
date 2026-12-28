import { Suspense } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { About } from '@/entities/lesson'
import { i18n, NAMESPACES } from '@/shared/i18n'
import '@/styles/index.css'
import { RichTextEditor } from './RichTextEditor'

const ABOUT: About = [
  {
    heading: { en: 'First', ru: 'Первый' },
    blocks: [{ kind: 'notes', clef: 'treble', notes: 'C4/4' }],
  },
]

it('opens before the words of its music examples are there', async () => {
  for (const namespace of NAMESPACES)
    if (namespace !== 'learn' && namespace !== 'common') i18n.removeResourceBundle('en', namespace)
  await render(
    <Suspense fallback={null}>
      <RichTextEditor initial={ABOUT} locale="en" label="About the course" onChange={() => {}} />
    </Suspense>,
  )
  await expect.element(page.getByRole('textbox', { name: 'About the course' })).toBeVisible()
  await expect.element(page.getByText('First')).toBeVisible()
})

it('opens with a line to write on, and says so, when nothing is written yet', async () => {
  await render(
    <Suspense fallback={null}>
      <RichTextEditor initial={[]} locale="en" label="About the courses" onChange={() => {}} />
    </Suspense>,
  )
  const line = page.getByRole('textbox', { name: 'About the courses' }).getByRole('paragraph')
  await expect
    .element(line)
    .toHaveAttribute('data-placeholder', 'Type / to insert music, a note and more')
})
