import { describe, expect, it } from 'vitest'
import { readTypedDynamics, typedDynamicsText, type TypedDynamics } from './typed-dynamics'

const one = (level: TypedDynamics['levels'][number]): TypedDynamics => ({
  levels: [level],
  graduals: [],
})
const p = { dynamic: 'p' } as const
const f = { dynamic: 'f' } as const
const grows = { form: 'cresc' } as const
const fades = { form: 'dim' } as const

describe('readTypedDynamics', () => {
  it.each<[string, TypedDynamics]>([
    ['mf', one({ dynamic: 'mf' })],
    ['SFZ', one({ dynamic: 'sfz' })],
    ['(f)', one({ dynamic: 'f', bracketed: true })],
    ['(f) dolce', one({ dynamic: 'f', bracketed: true, words: 'dolce' })],
    ['p espressivo', one({ dynamic: 'p', words: 'espressivo' })],
    ['p ma non troppo', one({ dynamic: 'p', words: 'ma non troppo' })],
    ['sempre p', one({ dynamic: 'p', words: 'sempre', wordsFirst: true })],
    ['sempre più f', one({ dynamic: 'f', words: 'sempre più', wordsFirst: true })],
    ['f molto', one({ dynamic: 'f', qualifier: 'molto' })],
    ['piu f', one({ dynamic: 'f', qualifier: 'piu' })],
    ['p sub.', one({ dynamic: 'p', qualifier: 'subito' })],
    ['sub. p dolce', one({ dynamic: 'p', qualifier: 'subito', words: 'dolce' })],
    ['ff poss', one({ dynamic: 'ff', qualifier: 'possibile' })],
    ['f poco a poco', one({ dynamic: 'f', words: 'poco a poco' })],
    ['p<f', { levels: [p, f], graduals: [grows] }],
    [
      '(p) < f dolce',
      {
        levels: [
          { ...p, bracketed: true },
          { ...f, words: 'dolce' },
        ],
        graduals: [grows],
      },
    ],
    ['<', { levels: [null, null], graduals: [grows] }],
    ['<>', { levels: [null, null, null], graduals: [grows, fades] }],
    ['p<f>p<ff', { levels: [p, f, p, { dynamic: 'ff' }], graduals: [grows, fades, grows] }],
    ['p<mf<f', { levels: [p, { dynamic: 'mf' }, f], graduals: [grows, grows] }],
    ['p cresc... f', { levels: [p, f], graduals: [{ ...grows, words: true }] }],
    ['cresc…', { levels: [null, null], graduals: [{ ...grows, words: true }] }],
    ['decrescendo', { levels: [null, null], graduals: [{ ...fades, words: true }] }],
    [
      'p poco a poco cresc. f dim. p',
      {
        levels: [p, f, p],
        graduals: [
          { ...grows, words: true, pocoAPoco: true },
          { ...fades, words: true },
        ],
      },
    ],
    ['p molto < f', { levels: [p, f], graduals: [{ ...grows, qualifier: 'molto' }] }],
    ['o<', { levels: [null, null], graduals: [{ ...grows, niente: true }] }],
    ['f>o', { levels: [f, null], graduals: [{ ...fades, niente: true }] }],
    [
      'n<f>niente',
      {
        levels: [null, f, null],
        graduals: [
          { ...grows, niente: true },
          { ...fades, niente: true },
        ],
      },
    ],
    [
      'f>n<f',
      {
        levels: [f, null, f],
        graduals: [
          { ...fades, niente: true },
          { ...grows, niente: true },
        ],
      },
    ],
  ])('reads %s', (typed, read) => {
    expect(readTypedDynamics(typed)).toEqual(read)
    expect(readTypedDynamics(typedDynamicsText(read))).toEqual(read)
  })

  it.each([
    '',
    'loud',
    'n',
    'n>f',
    'p>n>',
    'p<<f',
    'x<f',
    'sempre p dolce',
    'p poco a poco < f',
    '(f',
    'cresce',
  ])('does not know %s', (typed) => {
    expect(readTypedDynamics(typed)).toBeNull()
  })
})

describe('typedDynamicsText', () => {
  it.each([
    ['( mf )', '(mf)'],
    ['p cresc f', 'p cresc. f'],
    ['p < f > p', 'p<f>p'],
    ['o<f>o', 'n<f>n'],
    ['f molto', 'molto f'],
    ['p molto<f', 'p molto <f'],
  ])('writes %s as %s', (typed, text) => {
    const read = readTypedDynamics(typed)
    expect(read && typedDynamicsText(read)).toBe(text)
  })
})
