import { expect, it } from 'vitest'
import { noticeOf, withNoticesBack } from './types'

const level = noticeOf('level', '3', '2026-12-28T10:00:00.000Z')
const streak = noticeOf('streak', '7', '2026-12-29T10:00:00.000Z')
const accuracy = noticeOf('accuracy', '100', '2026-12-30T10:00:00.000Z')

it.each([
  ['at its own place by time', [accuracy, level], [streak], [accuracy, streak, level]],
  ['beside one that came meanwhile', [accuracy], [streak, level], [accuracy, streak, level]],
  ['once only', [streak, level], [streak], [streak, level]],
])('puts a removed notification back %s', (_, held, removed, expected) => {
  expect(withNoticesBack(held, removed)).toEqual(expected)
})
