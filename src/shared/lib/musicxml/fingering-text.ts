import {
  fingeringText,
  readFingering,
  type Finger,
  type FingerMarks,
  type WrittenFinger,
} from '@piano/music'
import { text, textOf, type XmlElement } from './xml'

export function fingeringXml(finger: Finger, marks: FingerMarks = {}): string[] {
  if (marks.fingerEditorial || marks.fingerCautionary)
    return [text('fingering', fingeringText(finger, marks))]
  return [
    text('fingering', finger),
    ...(marks.fingerRun ?? []).map((next) => text('fingering', next)),
    ...(marks.fingerTo ? [text('fingering', marks.fingerTo, { substitution: 'yes' })] : []),
    ...(marks.fingerOther ? [text('fingering', marks.fingerOther, { alternate: 'yes' })] : []),
  ]
}

export function readFingeringXml(elements: readonly XmlElement[]): WrittenFinger | null {
  const said = elements.map((each) => {
    const written = textOf(each).trim()
    if (each.attrs.substitution === 'yes') return `-${written}`
    return each.attrs.alternate === 'yes' ? `(${written})` : written
  })
  return readFingering(said.join('')) ?? readFingering(said[0] ?? '')
}
