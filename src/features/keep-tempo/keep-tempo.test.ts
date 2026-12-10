// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createProgressStore } from '@/entities/progress'
import { createMemoryStorage } from '@/shared/lib'
import { keepTempo } from './index'
import { savedIn } from '@/shared/test/saved'

describe('keepTempo', () => {
  it('keeps each exercise’s last tempo and saves it, writing nothing when it is kept already', () => {
    const storage = createMemoryStorage()
    const store = createProgressStore({ storage })
    keepTempo(store, 'hanon:5:C', 72)
    keepTempo(store, 'scale:G', 96)
    keepTempo(store, 'hanon:5:C', 84)
    expect(store.getState().tempos).toEqual({ 'hanon:5:C': 84, 'scale:G': 96 })
    expect(savedIn(storage, 'pt-progress')).toContain('"hanon:5:C":84')
    const kept = store.getState()
    keepTempo(store, 'scale:G', 96)
    expect(store.getState()).toBe(kept)
  })
})
