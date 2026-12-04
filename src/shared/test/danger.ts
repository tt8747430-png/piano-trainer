import { expect } from 'vitest'

export function expectLastAndAlone(row: HTMLElement): void {
  expect(row).toHaveAttribute('data-danger')
  expect(row.querySelector('.text-destructive')).not.toBeNull()
  const group = row.closest('[data-group="danger"]')
  expect(group).not.toBeNull()
  const page = row.closest('main') ?? document.body
  const sections = [...page.querySelectorAll('section')]
  const first = sections.findIndex((section) => section.matches('[data-group="danger"]'))
  expect(sections.slice(first).every((section) => section.matches('[data-group="danger"]'))).toBe(
    true,
  )
}
