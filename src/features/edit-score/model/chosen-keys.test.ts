import { describe, expect, it } from 'vitest'
import type { ChosenKeys, KeyCombo } from '@/entities/settings'
import { i18n } from '@/shared/i18n'
import { holderOf, withKeys } from './chosen-keys'
import { commandAt, commandCaps } from './command-keys'
import { helpShortcuts } from './command-shortcuts'
import type { EditorKeys } from './commands'

const NAMESPACES: ['editor', 'music'] = ['editor', 'music']
const t = i18n.getFixedT('en', NAMESPACES)
const J: KeyCombo = { code: 'KeyJ', cap: 'J' }
const T: KeyCombo = { code: 'KeyT', cap: 'T' }

const press = (code: string) => ({
  code,
  key: code,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
})

const mac = (chosen: ChosenKeys): EditorKeys => ({ letters: 'dorico', mac: true, chosen })
const shownIn = (chosen: ChosenKeys) =>
  new Map(
    helpShortcuts(t, mac(chosen), { ready: () => true, run: () => undefined }).map((row) => [
      row.label,
      'shown' in row ? row.shown : [row.combo],
    ]),
  )

describe('keys a musician chooses for a command', () => {
  it('replace the default ones: the new key runs it, the old one nothing', () => {
    const keys = mac(withKeys(mac({}), 'score/tie', J))
    expect(commandAt(press('KeyJ'), keys)).toBe('score/tie')
    expect(commandAt(press('KeyT'), keys)).toBeNull()
    expect(commandCaps('score/tie', keys)).toEqual(['J'])
  })

  it('can be given to a command that had none, and taken from one that had some', () => {
    const chosen = withKeys(mac(withKeys(mac({}), 'score/lasso', J)), 'score/tie', null)
    expect(commandAt(press('KeyJ'), mac(chosen))).toBe('score/lasso')
    expect(commandAt(press('KeyT'), mac(chosen))).toBeNull()
    expect(commandCaps('score/tie', mac(chosen))).toEqual([])
  })

  it('leave the command that had them with none, whether by default or by choice', () => {
    const fromDefault = withKeys(mac({}), 'score/lasso', T)
    expect(commandAt(press('KeyT'), mac(fromDefault))).toBe('score/lasso')
    expect(commandCaps('score/tie', mac(fromDefault))).toEqual([])
    const fromChosen = withKeys(mac(withKeys(mac({}), 'score/tie', J)), 'score/lasso', J)
    expect(commandAt(press('KeyJ'), mac(fromChosen))).toBe('score/lasso')
    expect(commandCaps('score/tie', mac(fromChosen))).toEqual([])
  })

  it('name the command that has a combination, in every scope', () => {
    expect(holderOf(T, 'score/lasso', mac({}))).toBe('score/tie')
    expect(holderOf(T, 'score/tie', mac({}))).toBeNull()
    expect(holderOf({ code: 'KeyH', cap: 'H' }, 'score/tie', mac({}))).toBe('score/hand')
    expect(holderOf(J, 'score/tie', mac({}))).toBeNull()
  })

  it('go back to the default, taking it back from the command that had it since', () => {
    const chosen = withKeys(mac({}), 'score/lasso', T)
    const back = withKeys(mac(chosen), 'score/tie', T)
    expect(commandCaps('score/tie', mac(back))).toEqual(['T'])
    expect(commandCaps('score/lasso', mac(back))).toEqual([])
    expect(withKeys(mac(back), 'score/lasso', null)).toEqual({})
  })
})

describe('the shortcuts list with chosen keys', () => {
  it('writes out a row that stood for several keys once one of them differs', () => {
    expect(shownIn({}).get('Note value (128th to breve)')).toEqual(['1', '–', '9'])
    const shown = shownIn(withKeys(mac({}), 'score/value-quarter', J))
    expect(shown.has('Note value (128th to breve)')).toBe(false)
    expect(shown.get('Quarter note')).toEqual(['J'])
    expect(shown.get('Half note')).toEqual(['7'])
  })

  it('adds a command that is not listed until it has a key', () => {
    expect(shownIn({}).has('Lasso')).toBe(false)
    expect([...shownIn(withKeys(mac({}), 'score/lasso', J)).values()]).toContainEqual(['J'])
  })

  it('hands ? to the command that holds it, and back to the list when none does', () => {
    const help = { key: '?' }
    expect(shownIn({}).get('Stop the hairpin')).toEqual([help])
    const taken = shownIn(withKeys(mac({}), 'score/tie', { code: 'Slash', cap: '?', shift: true }))
    expect(taken.get('Tie')).toEqual([help])
    expect(taken.has('Stop the hairpin')).toBe(false)
  })
})
