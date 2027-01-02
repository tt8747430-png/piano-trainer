import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { localeReady } from '@/shared/i18n'
import { confirm } from './ask'
import { AskHost } from './AskHost'

await localeReady

it('keeps its words while it closes', async () => {
  const said: string[] = []
  const closing = new MutationObserver(() => {
    const dialog = document.querySelector('[data-slot=alert-dialog-content][data-closed]')
    if (dialog) said.push(dialog.textContent)
  })
  closing.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: ['data-closed'],
  })
  await render(<AskHost />)
  void confirm({ title: 'Delete the group?', body: 'Delete it for good.', action: 'Delete' })
  await page.getByRole('button', { name: 'Delete' }).click()
  await expect.poll(() => said.length).toBeGreaterThan(0)
  await expect.element(page.getByRole('alertdialog')).not.toBeInTheDocument()
  closing.disconnect()
  expect(said.filter((words) => !words.includes('Delete the group?'))).toEqual([])
})

it('keeps its words and buttons inside the box when letters are twice as big', async () => {
  const { innerWidth, innerHeight } = window
  await page.viewport(402, 874)
  document.documentElement.style.fontSize = '32px'
  try {
    await render(<AskHost />)
    void confirm({
      title: 'Delete “Evening”?',
      body: 'The playlist will be permanently deleted.',
      action: 'Delete',
    })
    await expect.element(page.getByRole('button', { name: 'Delete' })).toBeVisible()
    const box = document.querySelector('[data-slot=alert-dialog-content]')
    if (!box) throw new Error('no dialog')
    expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  } finally {
    document.documentElement.style.fontSize = ''
    await page.viewport(innerWidth, innerHeight)
  }
})

it('waits for the server, says what went wrong and closes once it worked', async () => {
  let reached = false
  await render(<AskHost />)
  const answered = confirm({
    title: 'Publish it?',
    body: 'Everyone sees it.',
    action: 'Publish',
    act: () => Promise.resolve(reached ? null : 'You are offline.'),
  })
  const publish = page.getByRole('button', { name: 'Publish' })
  await publish.click()
  await expect.element(page.getByRole('alert')).toHaveTextContent('You are offline.')
  reached = true
  await publish.click()
  await expect(answered).resolves.toBe(true)
  await expect.element(page.getByRole('alertdialog')).not.toBeInTheDocument()
})

it('stays through Escape and Back when it must be answered', async () => {
  await render(<AskHost />)
  const answered = confirm({
    title: 'Keep the account?',
    body: 'It is scheduled for deletion.',
    action: 'Keep',
    cancel: 'Sign out',
    mustAnswer: true,
  })
  const dialog = page.getByRole('alertdialog')
  await expect.element(dialog).toBeVisible()
  await userEvent.keyboard('{Escape}')
  window.dispatchEvent(new PopStateEvent('popstate'))
  await expect.element(dialog).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(answered).resolves.toBe(false)
})

it('stays through Back while the action runs', async () => {
  let finish = () => {}
  const work = new Promise<null>((resolve) => {
    finish = () => resolve(null)
  })
  await render(<AskHost />)
  const answer = confirm({
    title: 'Delete the group?',
    body: 'Delete it for good.',
    action: 'Delete',
    act: () => work,
  })
  await page.getByRole('button', { name: 'Delete' }).click()
  window.dispatchEvent(new PopStateEvent('popstate'))
  finish()
  expect(await answer).toBe(true)
})

it('takes Enter for a yes only once the asked word is typed', async () => {
  await render(<AskHost />)
  const answer = confirm({
    title: 'Delete account?',
    body: 'It is gone for good.',
    action: 'Delete',
    typed: 'DELETE',
  })
  const field = page.getByRole('textbox')
  await field.fill('DELE')
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('button', { name: 'Delete' })).toBeDisabled()
  await field.fill('DELETE')
  await userEvent.keyboard('{Enter}')
  expect(await answer).toBe(true)
})
