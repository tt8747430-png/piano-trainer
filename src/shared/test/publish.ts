import { screen, waitFor } from '@testing-library/react'
import { expect } from 'vitest'
import type userEvent from '@testing-library/user-event'

export async function publishOnItsPage(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByText('Saved · not published', {}, { timeout: 3000 })
  await user.click(screen.getByRole('link', { name: 'Publish' }))
  await tickAndPublish(user)
}

export async function tickAndPublish(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('checkbox', { name: /I confirm/ }))
  await user.click(screen.getByRole('button', { name: /^Publish( new version)?$/ }))
}

export async function publishInOneTap(user: ReturnType<typeof userEvent.setup>) {
  const word = await screen.findByRole('button', { name: 'Publish' }, { timeout: 3000 })
  await waitFor(() => expect(word).toBeEnabled(), { timeout: 3000 })
  await user.click(word)
}
