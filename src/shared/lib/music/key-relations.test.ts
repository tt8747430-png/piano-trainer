import { describe, expect, it } from 'vitest'
import { keySymbol, parseKey, type Key } from './key'
import { neighbourKeys } from './key-relations'

const key = (text: string): Key => {
  const read = parseKey(text)
  if (!read) throw new Error(text)
  return read
}
const named = (each: Key | undefined) => (each ? keySymbol(each) : undefined)

describe('a key’s relations on the circle of fifths', () => {
  it('stands between its dominant key, a sharp more, and its subdominant key, a flat more', () => {
    expect(neighbourKeys(key('C')).map(named)).toEqual(['F', 'G'])
    expect(neighbourKeys(key('Am')).map(named)).toEqual(['Dm', 'Em'])
    expect(neighbourKeys(key('C#')).map(named)).toEqual(['F#', 'A♭'])
    expect(neighbourKeys(key('Cb')).map(named)).toEqual(['E', 'G♭'])
  })
})
