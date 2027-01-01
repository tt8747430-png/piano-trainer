import { childOf, elementsOf, numberAt, textAt, type XmlElement } from './xml'

const VOICES_OF_A_STAFF = 4
const isNumber = (voice: string) => /^\d*[1-9]\d*$/.test(voice)

const withVoice = (element: XmlElement, voice: string): XmlElement => ({
  ...element,
  children: element.children.map((child) =>
    typeof child !== 'string' && child.name === 'voice' ? { ...child, children: [voice] } : child,
  ),
})

export function withNumberedVoices(measures: XmlElement[]): XmlElement[] {
  const voiced = measures.flatMap(elementsOf).filter((element) => childOf(element, 'voice'))
  const voiceOf = (element: XmlElement) => textAt(element, 'voice') ?? ''
  const numbers = new Map<string, number>()
  const taken = new Set(voiced.map(voiceOf).filter(isNumber).map(Number))
  for (const element of voiced) {
    const voice = voiceOf(element)
    if (isNumber(voice) || numbers.has(voice)) continue
    let number = ((numberAt(element, 'staff') ?? 1) - 1) * VOICES_OF_A_STAFF + 1
    while (taken.has(number)) number += 1
    taken.add(number)
    numbers.set(voice, number)
  }
  if (numbers.size === 0) return measures
  return measures.map((measure) => ({
    ...measure,
    children: measure.children.map((child) => {
      if (typeof child === 'string' || !childOf(child, 'voice')) return child
      const number = numbers.get(voiceOf(child))
      return number === undefined ? child : withVoice(child, String(number))
    }),
  }))
}
