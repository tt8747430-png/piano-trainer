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

  it('packs a score smaller than it is written, with its type first and unpacked', async () => {
    const xml = `<score-partwise>${'<note/>'.repeat(1000)}</score-partwise>`
    const packed = await writeMxl(xml)
    expect(packed.length).toBeLessThan(xml.length / 4)
    expect(new TextDecoder().decode(packed.subarray(30, 38))).toBe('mimetype')
    expect(new DataView(packed.buffer).getUint16(8, true)).toBe(STORED)
    expect((await unzipScore(packed)).text).toBe(xml)
  })
})
