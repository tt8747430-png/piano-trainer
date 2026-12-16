import { describe, expect, it } from 'vitest'
import { microphoneProblem } from './microphone'

const refused = (name: string) => new DOMException('refused', name)

describe('microphoneProblem', () => {
  it('reads a refused permission as denied', () => {
    expect(microphoneProblem(refused('NotAllowedError'))).toBe('denied')
    expect(microphoneProblem(refused('SecurityError'))).toBe('denied')
  })

  it('reads no microphone found as missing, not denied', () => {
    expect(microphoneProblem(refused('NotFoundError'))).toBe('missing')
    expect(microphoneProblem(refused('OverconstrainedError'))).toBe('missing')
  })

  it('reads a microphone that would not start as failed, not denied', () => {
    expect(microphoneProblem(refused('NotReadableError'))).toBe('failed')
    expect(microphoneProblem(new TypeError('mediaDevices is undefined'))).toBe('failed')
  })
})
