import { screen, waitFor, within } from '@testing-library/react'
import type userEvent from '@testing-library/user-event'
import { expect } from 'vitest'

export async function confirmAsked(
  user: ReturnType<typeof userEvent.setup>,
  action: string,
  title?: string,
) {
  const dialog = await screen.findByRole('alertdialog', title === undefined ? {} : { name: title })
  expect(dialog).toBeInTheDocument()
  await waitFor(() => expect(dialog).not.toHaveAttribute('data-starting-style'))
  await user.click(within(dialog).getByRole('button', { name: action }))
  const gone = () => expect(dialog).not.toBeInTheDocument()
  try {
    await waitFor(gone, { timeout: 2500 })
  } catch {
    const act = within(dialog).queryByRole('button', { name: action })
    if (act && !dialog.hasAttribute('data-ending-style')) await user.click(act)
    await waitFor(gone, { timeout: 5000 })
  }
}
