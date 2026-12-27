interface TriadName {
  readonly suffix: string
  readonly mark: string
}

interface SeventhName {
  readonly lead: string
  readonly trail: string
  readonly mark: string
}

const TRIADS = new Map<string, TriadName>([
  ['4 7', { suffix: '', mark: '' }],
  ['3 7', { suffix: 'm', mark: '' }],
  ['3 6', { suffix: '°', mark: '°' }],
  ['4 8', { suffix: '+', mark: '+' }],
  ['2 7', { suffix: 'sus2', mark: '' }],
  ['5 7', { suffix: 'sus4', mark: '' }],
  ['7', { suffix: '5', mark: '' }],
])

const SEVENTHS = new Map<string, SeventhName>([
  ['4 7 11', { lead: 'maj', trail: '', mark: '' }],
  ['3 7 10', { lead: 'm', trail: '', mark: '' }],
  ['4 7 10', { lead: '', trail: '', mark: '' }],
  ['3 6 10', { lead: 'm', trail: '♭5', mark: 'ø' }],
  ['3 6 9', { lead: '°', trail: '', mark: '°' }],
  ['3 6 11', { lead: '°(maj', trail: ')', mark: '°' }],
  ['3 7 11', { lead: 'm(maj', trail: ')', mark: '' }],
  ['4 8 11', { lead: '+maj', trail: '', mark: '+' }],
  ['4 8 10', { lead: '', trail: '#5', mark: '+' }],
  ['2 7 10', { lead: '', trail: 'sus2', mark: '' }],
  ['2 7 11', { lead: 'maj', trail: 'sus2', mark: '' }],
  ['5 7 10', { lead: '', trail: 'sus4', mark: '' }],
  ['5 7 11', { lead: 'maj', trail: 'sus4', mark: '' }],
])

function named<V>(table: ReadonlyMap<string, V>, semitones: readonly number[]): V {
  const name = table.get(semitones.join(' '))
  if (!name) throw new RangeError(`No chord is named by ${semitones.join(' ')}`)
  return name
}

export const triadName = (semitones: readonly number[]): TriadName => named(TRIADS, semitones)

export const seventhName = (semitones: readonly number[]): SeventhName => named(SEVENTHS, semitones)
