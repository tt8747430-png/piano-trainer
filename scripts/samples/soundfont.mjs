import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const GENERATOR = { instrument: 41, keyRange: 43, sampleId: 53, rootKey: 58 }
const COMPRESSED = 0x10

function chunksOf(buffer, from, to) {
  const found = {}
  for (let at = from; at < to;) {
    const id = buffer.toString('latin1', at, at + 4)
    const size = buffer.readUInt32LE(at + 4)
    found[id === 'LIST' ? buffer.toString('latin1', at + 8, at + 12) : id] = { start: at + 8, size }
    at += 8 + size + (size & 1)
  }
  return found
}

export function readSoundFont(path) {
  const buffer = readFileSync(path)
  const top = chunksOf(buffer, 12, buffer.length)
  const pdta = chunksOf(buffer, top.pdta.start + 4, top.pdta.start + top.pdta.size)
  const sdta = chunksOf(buffer, top.sdta.start + 4, top.sdta.start + top.sdta.size)
  const records = (chunk, size) =>
    Array.from({ length: pdta[chunk].size / size }, (_, index) => pdta[chunk].start + index * size)
  const name = (at) => buffer.toString('latin1', at, at + 20).replace(/\0.*$/s, '')
  const bags = (chunk) => records(chunk, 4).map((at) => buffer.readUInt16LE(at))
  const generators = (chunk) =>
    records(chunk, 4).map((at) => ({
      op: buffer.readUInt16LE(at),
      amount: buffer.readInt16LE(at + 2),
      lo: buffer[at + 2],
      hi: buffer[at + 3],
    }))
  const presets = records('phdr', 38).map((at) => ({
    name: name(at),
    program: buffer.readUInt16LE(at + 20),
    bank: buffer.readUInt16LE(at + 22),
    bag: buffer.readUInt16LE(at + 24),
  }))
  const instruments = records('inst', 22).map((at) => ({
    name: name(at),
    bag: buffer.readUInt16LE(at + 20),
  }))
  const headers = records('shdr', 46).map((at) => ({
    name: name(at),
    start: buffer.readUInt32LE(at + 20),
    end: buffer.readUInt32LE(at + 24),
    loopStart: buffer.readUInt32LE(at + 28),
    loopEnd: buffer.readUInt32LE(at + 32),
    rate: buffer.readUInt32LE(at + 36),
    pitch: buffer[at + 40],
    correction: buffer.readInt8(at + 41),
    type: buffer.readUInt16LE(at + 44),
  }))
  const zones = (bagList, generatorList, from, to) =>
    Array.from({ length: to - from }, (_, index) => {
      const zone = {}
      for (let at = bagList[from + index]; at < bagList[from + index + 1]; at++)
        zone[generatorList[at].op] = generatorList[at]
      return zone
    })
  const pbag = bags('pbag')
  const pgen = generators('pgen')
  const ibag = bags('ibag')
  const igen = generators('igen')

  return {
    regions(bank, program) {
      const at = presets.findIndex((preset) => preset.bank === bank && preset.program === program)
      if (at < 0) throw new Error(`no preset ${bank}:${program}`)
      const used = zones(pbag, pgen, presets[at].bag, presets[at + 1].bag)
        .map((zone) => zone[GENERATOR.instrument]?.amount)
        .filter((index) => index !== undefined)
      const index = used[0]
      return zones(ibag, igen, instruments[index].bag, instruments[index + 1].bag)
        .filter((zone) => zone[GENERATOR.sampleId])
        .map((zone) => {
          const header = headers[zone[GENERATOR.sampleId].amount]
          return {
            ...header,
            low: zone[GENERATOR.keyRange]?.lo ?? 0,
            high: zone[GENERATOR.keyRange]?.hi ?? 127,
            root: zone[GENERATOR.rootKey]?.amount ?? header.pitch,
          }
        })
    },
    decode(header, output) {
      if (!(header.type & COMPRESSED)) throw new Error(`${header.name} is not an SF3 sample`)
      const folder = mkdtempSync(join(tmpdir(), 'soundfont-'))
      const ogg = join(folder, 'sample.ogg')
      const data = sdta.smpl.start
      writeFileSync(ogg, buffer.subarray(data + header.start, data + header.end))
      execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', ogg, output])
    },
  }
}
