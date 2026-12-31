import { describe, expect, it } from 'vitest'
import { shortWordsJoined, unbroken } from './unbroken'

describe('text kept from breaking badly', () => {
  it('keeps a dash with the word before it', () => {
    expect(unbroken('Доминанта — пятая ступень')).toBe('Доминанта\u00a0— пятая ступень')
  })

  it('keeps an abbreviation of two letters together', () => {
    expect(shortWordsJoined('Л. р.: бас · П. р.: аккорды')).toBe(
      'Л.\u00a0р.: бас · П.\u00a0р.: аккорды',
    )
    expect(shortWordsJoined('ноты, ритм и т. д.')).toBe('ноты, ритм и\u00a0т.\u00a0д.')
  })

  it('keeps a row of numbers in one piece', () => {
    expect(unbroken('Play 3–5–8 and 1-2-3.')).toBe(
      'Play 3\u2060–\u20605\u2060–\u20608 and 1\u2060-\u20602\u2060-\u20603.',
    )
  })

  it('keeps a written rhythm and a tempo mark in one piece', () => {
    expect(unbroken('long, then short (♩. ♪).')).toBe('long, then short (♩.\u00a0♪).')
    expect(unbroken('Tempo ♩. = 70. In ♪♩ the chord')).toBe(
      'Tempo ♩.\u00a0=\u00a070. In ♪♩ the chord',
    )
  })

  it('keeps an ordinal and its ending together', () => {
    expect(unbroken('Октава на 1-ю и 3-ю доли')).toBe(
      'Октава на\u00a01\u2060-\u2060ю и\u00a03\u2060-\u2060ю доли',
    )
  })

  it('keeps a note name and its accidental together', () => {
    expect(unbroken('фа-диез, си-бемоль и C-sharp')).toBe(
      'фа\u2060-\u2060диез, си\u2060-\u2060бемоль и\u00a0C\u2060-\u2060sharp',
    )
  })

  it('keeps a row of note letters together', () => {
    expect(unbroken('вверх от до: C D E F.')).toBe('вверх от\u00a0до: C\u00a0D\u00a0E\u00a0F.')
    expect(unbroken('Play C, A or E')).toBe('Play C, A or E')
  })

  it('keeps the degrees of a chord together', () => {
    expect(unbroken('большие, 1 3 ♯5: неустойчиво')).toBe('большие, 1\u00a03\u00a0♯5: неустойчиво')
  })

  it('keeps a unit written with a slash together', () => {
    expect(unbroken('100 уд/мин')).toBe('100\u00a0уд\u2060/\u2060мин')
    expect(unbroken('мажор/минор')).toBe('мажор/минор')
  })

  it('keeps a count with what it counts', () => {
    expect(unbroken('2 участника · 12 плейлистов')).toBe(
      '2\u00a0участника\u00a0· 12\u00a0плейлистов',
    )
    expect(unbroken('Sonata 14 for piano')).toBe('Sonata 14 for piano')
  })

  it('keeps a Russian count with its word inside a sentence', () => {
    expect(unbroken('До ступени «Серебро» ещё 5 тональностей')).toBe(
      'До\u00a0ступени «Серебро» ещё 5\u00a0тональностей',
    )
    expect(unbroken('Соната 14 до минор')).toBe('Соната 14 до\u00a0минор')
  })

  it('keeps a number with its unit of time', () => {
    expect(unbroken('Урок · Изменено 4 дня назад')).toBe('Урок\u00a0· Изменено 4\u00a0дня назад')
    expect(unbroken('Edited 12 hours ago')).toBe('Edited 12\u00a0hours ago')
    expect(unbroken('Lesson 4 daydreams')).toBe('Lesson 4 daydreams')
  })

  it('keeps a dot between two details with the first', () => {
    expect(unbroken('0:10 · 92 BPM')).toBe('0:10\u00a0· 92\u00a0BPM')
  })

  it('keeps a word of two letters that opens a detail with the next', () => {
    expect(unbroken('1 песня · Вы поделились')).toBe('1\u00a0песня\u00a0· Вы\u00a0поделились')
    expect(unbroken('3 songs · By Ann')).toBe('3\u00a0songs\u00a0· By\u00a0Ann')
  })

  it('keeps initials with the surname', () => {
    expect(unbroken('у Н. В. Бобровой')).toBe('у\u00a0Н.\u00a0В.\u00a0Бобровой')
  })

  it('keeps a one-letter Russian word with the next', () => {
    expect(unbroken('Знакомство с фортепиано')).toBe('Знакомство с\u00a0фортепиано')
    expect(unbroken('В лесу и в поле')).toBe('В\u00a0лесу и\u00a0в\u00a0поле')
  })

  it('keeps a two-letter Russian word with the next', () => {
    expect(unbroken('Как ориентироваться на клавиатуре')).toBe(
      'Как ориентироваться на\u00a0клавиатуре',
    )
    expect(unbroken('От до мажора до ля, не спеша')).toBe(
      'От\u00a0до\u00a0мажора до\u00a0ля, не\u00a0спеша',
    )
    expect(unbroken('что-то новое, она поёт')).toBe('что-то новое, она поёт')
  })

  it('keeps a key with the word in before it', () => {
    expect(unbroken('Minuet in G, BWV Anh. 114')).toBe('Minuet in\u00a0G, BWV\u00a0Anh.\u00a0114')
    expect(unbroken('Minuet in B♭')).toBe('Minuet in\u00a0B♭')
    expect(unbroken('Play in Chords')).toBe('Play in Chords')
  })

  it('keeps the name of a key together', () => {
    expect(unbroken('например фа минор или Си-бемоль мажор')).toBe(
      'например фа\u00a0минор или Си\u2060-\u2060бемоль\u00a0мажор',
    )
    expect(unbroken('such as F minor, B♭ major or E-flat major')).toBe(
      'such as F\u00a0minor, B♭\u00a0major or E\u2060-\u2060flat\u00a0major',
    )
    expect(unbroken('соль минорного лада, a major chord')).toBe(
      'соль минорного лада, a major chord',
    )
  })

  it('lets a long email break before its host, never inside a word', () => {
    expect(unbroken('clara.schumann@example.test')).toBe('clara.schumann\u200b@example.test')
    expect(unbroken('write @ once')).toBe('write @ once')
  })

  it('keeps a catalogue number with its mark', () => {
    expect(unbroken('Менуэт фа мажор, BWV Anh. 113')).toBe(
      'Менуэт фа\u00a0мажор, BWV\u00a0Anh.\u00a0113',
    )
    expect(unbroken('Exercise, Op. 821 No. 12')).toBe('Exercise, Op.\u00a0821 No.\u00a012')
    expect(unbroken('Этюд, соч. 840 № 5')).toBe('Этюд, соч.\u00a0840 №\u00a05')
  })

  it('leaves hyphenated words and chord names alone', () => {
    expect(unbroken('двух-трёх нот, C-dur')).toBe('двух-трёх нот, C-dur')
  })

  it('keeps a progression of numerals together', () => {
    expect(unbroken('Minor ii–V–i: beginner to pro')).toBe(
      'Minor ii\u2060–\u2060V\u2060–\u2060i: beginner to pro',
    )
    expect(unbroken('iiø7–V7–I and I–♭VII')).toBe(
      'iiø7\u2060–\u2060V7\u2060–\u2060I and I\u2060–\u2060♭VII',
    )
    expect(unbroken('drive–in')).toBe('drive–in')
  })
})
