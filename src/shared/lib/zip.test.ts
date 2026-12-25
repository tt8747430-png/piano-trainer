import { describe, expect, it } from 'vitest'
import { CENTRAL_FILE, LOCAL_FILE, writeZip } from './zip'

describe('writeZip', () => {
  it('says that its file names are UTF-8, so Cyrillic names open everywhere', () => {
    const name = 'Партия – фортепиано.pdf'
    const view = new DataView(writeZip([{ name, data: new Uint8Array([1, 2, 3]) }]).buffer)
    const central = 30 + new TextEncoder().encode(name).length + 3
    expect(view.getUint32(0, true)).toBe(LOCAL_FILE)
    expect(view.getUint16(6, true) & 0x0800).toBe(0x0800)
    expect(view.getUint32(central, true)).toBe(CENTRAL_FILE)
    expect(view.getUint16(central + 8, true) & 0x0800).toBe(0x0800)
  })
})
