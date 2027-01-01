import { expect, it } from 'vitest'
import { readMusicXml } from './read'

const file = (composer: string, rights: string, more = '') => `<?xml version="1.0"?>
<score-partwise version="4.0"><work><work-title>The  Cross</work-title></work>
  <identification><creator type="composer">${composer}</creator>${more}<rights>${rights}</rights></identification>
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
  <note><rest/><duration>4</duration><type>whole</type></note></measure></part></score-partwise>`

const creditsOf = (...given: Parameters<typeof file>) => {
  const { title, composer, arranger, rights } = readMusicXml(file(...given))
  return { title, composer, arranger, rights }
}

it.each([
  ['Ann Lee\nПереложение  Ivan Petrov', 'Ann Lee', 'Ivan Petrov'],
  ['Ann Lee\narr. Ivan Petrov', 'Ann Lee', 'Ivan Petrov'],
  ['Arranged by Ivan Petrov', undefined, 'Ivan Petrov'],
  ['Ann Lee\n1870', 'Ann Lee, 1870', undefined],
  ['Arrigo Boito', 'Arrigo Boito', undefined],
])('reads the composer and the arranger out of %j', (given, composer, arranger) => {
  expect(creditsOf(given, '© 2020 Ann Lee')).toEqual({
    title: 'The Cross',
    composer,
    arranger,
    rights: '© 2020 Ann Lee',
  })
})

it('keeps the arranger the file names, and leaves out a copyright line with nothing after it', () => {
  const named = '<creator type="arranger">Eva Moss</creator>'
  expect(creditsOf('Ann Lee\narr. Ivan Petrov', 'Copyright © ', named)).toMatchObject({
    arranger: 'Eva Moss',
    rights: undefined,
  })
})

it('names everyone a file names for one thing', () => {
  const more = `<creator type="composer">Ivan Petrov</creator><creator type="lyricist">Eva Moss</creator><creator type="poet">Olga Lind</creator><rights>© 2020 Ann Lee</rights>`

  expect(readMusicXml(file('Ann Lee', '© 2021 Ivan Petrov', more))).toMatchObject({
    composer: 'Ann Lee, Ivan Petrov',
    lyricist: 'Eva Moss, Olga Lind',
    rights: '© 2020 Ann Lee, © 2021 Ivan Petrov',
  })
})

it('reads the words of a poet as the lyricist’s', () => {
  const poet = '<creator type="poet">Olga Lind</creator>'

  expect(readMusicXml(file('Ann Lee', '', poet)).lyricist).toBe('Olga Lind')
})
