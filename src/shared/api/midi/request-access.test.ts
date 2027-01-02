import { describe, expect, it, vi } from 'vitest'
import { createWebArranger } from './arranger'
import { midiProblem, requestMidiAccess } from './request-access'
import { createWebMidi } from './web-midi'

const refusing = (name: string) => ({
  requestMIDIAccess: () => Promise.reject(new DOMException('refused', name)),
})

const granting = (access: unknown) => ({ requestMIDIAccess: () => Promise.resolve(access) })

const quiet = { inputs: new Map(), outputs: new Map(), onstatechange: null }

describe('requestMidiAccess', () => {
  it('reads a browser without Web MIDI as unsupported', async () => {
    vi.stubGlobal('navigator', {})
    expect(await requestMidiAccess()).toEqual({ ok: false, problem: 'unsupported' })
  })

  it.each(['NotAllowedError', 'SecurityError'])('reads %s as denied', async (name) => {
    vi.stubGlobal('navigator', refusing(name))
    expect(await requestMidiAccess()).toEqual({ ok: false, problem: 'denied' })
  })

  it.each(['AbortError', 'InvalidStateError', 'NotSupportedError'])(
    'reads %s as failed, not denied, and keeps the error to report',
    async (name) => {
      vi.stubGlobal('navigator', refusing(name))
      const asked = await requestMidiAccess()
      expect(asked).toMatchObject({ ok: false, problem: 'failed' })
      expect(asked.ok === false && asked.problem === 'failed' && asked.error).toBeInstanceOf(
        DOMException,
      )
    },
  )

  it('reads a refusal by its name, not its message', () => {
    expect(midiProblem(new DOMException('Permission denied', 'AbortError'))).toBe('failed')
    expect(midiProblem(new DOMException('', 'NotAllowedError'))).toBe('denied')
    expect(midiProblem(new TypeError('requestMIDIAccess is not a function'))).toBe('failed')
  })

  it('hands back the access it was granted', async () => {
    vi.stubGlobal('navigator', granting(quiet))
    expect(await requestMidiAccess()).toEqual({ ok: true, access: quiet })
  })
})

describe('connecting a MIDI keyboard', () => {
  it('says denied only when the browser refused', async () => {
    vi.stubGlobal('navigator', refusing('NotAllowedError'))
    expect(await createWebMidi().connect()).toEqual({ state: 'denied' })
  })

  it('says failed when the browser could not open MIDI', async () => {
    vi.stubGlobal('navigator', refusing('AbortError'))
    expect(await createWebMidi().connect()).toMatchObject({ state: 'failed' })
  })

  it('says failed when hooking up the ports throws', async () => {
    const broken = new Error('ports would not open')
    vi.stubGlobal(
      'navigator',
      granting({
        outputs: new Map(),
        get inputs() {
          throw broken
        },
      }),
    )
    expect(await createWebMidi().connect()).toEqual({ state: 'failed', error: broken })
  })

  it('says no device, not an error, when access is granted with no keyboard', async () => {
    vi.stubGlobal('navigator', granting(quiet))
    expect(await createWebMidi().connect()).toEqual({ state: 'no-device' })
  })
})

describe('connecting an arranger', () => {
  it('says unsupported without Web MIDI', async () => {
    vi.stubGlobal('navigator', {})
    expect(await createWebArranger().connect()).toEqual({ state: 'unsupported' })
  })

  it('says denied when the browser refused', async () => {
    vi.stubGlobal('navigator', refusing('SecurityError'))
    expect(await createWebArranger().connect()).toEqual({ state: 'denied' })
  })

  it('says failed when the browser could not open MIDI', async () => {
    vi.stubGlobal('navigator', refusing('InvalidStateError'))
    expect(await createWebArranger().connect()).toMatchObject({ state: 'failed' })
  })

  it('says no device when access is granted with no arranger', async () => {
    vi.stubGlobal('navigator', granting(quiet))
    expect(await createWebArranger().connect()).toEqual({ state: 'no-device' })
  })

  it.each([
    ['a plain piano', 'Casio', true, { state: 'no-device' }],
    ['an arranger that cannot be sent to', 'Genos', false, { state: 'no-device' }],
    ['an arranger', 'Genos', true, { state: 'connected', device: 'Genos' }],
  ])('tells an arranger from other keyboards: %s', async (_, name, sends, status) => {
    const port = { id: 'a', name, state: 'connected' }
    const input = { ...port, addEventListener: vi.fn(), removeEventListener: vi.fn() }
    vi.stubGlobal('navigator', {
      requestMIDIAccess: () =>
        Promise.resolve({
          inputs: new Map([['in', input]]),
          outputs: new Map(sends ? [['out', port]] : []),
          onstatechange: null,
        }),
    })
    expect(await createWebArranger().connect()).toEqual(status)
  })
})
