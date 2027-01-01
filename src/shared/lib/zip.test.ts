import { describe, expect, it } from 'vitest'
import { unzipScore, writeMxl } from './musicxml'
import { CENTRAL_FILE, LOCAL_FILE, STORED, writeZip } from './zip'

describe('writeZip', () => {
  it('says that its file names are UTF-8, so Cyrillic names open everywhere', async () => {
    const name = 'Партия – фортепиано.pdf'
    const view = new DataView((await writeZip([{ name, data: new Uint8Array([1, 2, 3]) }])).buffer)
    const central = 30 + new TextEncoder().encode(name).length + 3
    expect(view.getUint32(0, true)).toBe(LOCAL_FILE)
    expect(view.getUint16(6, true) & 0x0800).toBe(0x0800)
    expect(view.getUint32(central, true)).toBe(CENTRAL_FILE)
    expect(view.getUint16(central + 8, true) & 0x0800).toBe(0x0800)
  })

  it('dates its files with the time they were packed', async () => {
    const file = { name: 'a', data: new Uint8Array([1]) }
    const view = new DataView((await writeZip([file], new Date(2027, 0, 2, 13, 45, 31))).buffer)
    const central = 30 + 1 + 1
    for (const at of [10, central + 12]) {
      expect(view.getUint16(at, true)).toBe((13 << 11) | (45 << 5) | 15)
      expect(view.getUint16(at + 2, true)).toBe((47 << 9) | (1 << 5) | 2)
    }
  })

  it('packs a score smaller than it is written, with its type first and unpacked', async () => {
    const xml = `<score-partwise>${'<note/>'.repeat(1000)}</score-partwise>`
    const packed = await writeMxl(xml)
    expect(packed.length).toBeLessThan(xml.length / 4)
    expect(new TextDecoder().decode(packed.subarray(30, 38))).toBe('mimetype')
    expect(new DataView(packed.buffer).getUint16(8, true)).toBe(STORED)
    expect((await unzipScore(packed)).text).toBe(xml)
  })
})
