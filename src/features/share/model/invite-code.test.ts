import { defaultParseSearch } from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { inviteCodeOf, invitePath } from './invite-code'

it.each(['12345678', '12e45678', 'aB3-_xyz'])('carries the code %s as text', (code) => {
  const path = invitePath(code)
  expect(defaultParseSearch(path.slice(path.indexOf('?')))).toEqual({ code })
  expect(inviteCodeOf(`https://example.com${path}`)).toBe(code)
})
