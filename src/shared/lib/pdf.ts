import { hundredths } from './hundredths'
export interface PdfPage {
  readonly jpeg: Uint8Array
  readonly pixels: { readonly width: number; readonly height: number }
  readonly points: { readonly width: number; readonly height: number }
}

const encoder = new TextEncoder()

const number = (value: number) => String(hundredths(value))

export function writePdf(pages: readonly PdfPage[]): Uint8Array<ArrayBuffer> {
  const parts: Uint8Array[] = []
  const offsets: number[] = []
  let length = 0
  const write = (part: string | Uint8Array) => {
    const bytes = typeof part === 'string' ? encoder.encode(part) : part
    parts.push(bytes)
    length += bytes.length
  }
  const object = (id: number, body: () => void) => {
    offsets[id] = length
    write(`${id} 0 obj\n`)
    body()
    write('\nendobj\n')
  }
  const pageId = (at: number) => 3 + at * 3
  write('%PDF-1.4\n%âãÏÓ\n')
  object(1, () => write('<< /Type /Catalog /Pages 2 0 R >>'))
  object(2, () =>
    write(
      `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, at) => `${pageId(at)} 0 R`).join(' ')}] >>`,
    ),
  )
  pages.forEach((page, at) => {
    const id = pageId(at)
    const { width, height } = page.points
    const draw = `q ${number(width)} 0 0 ${number(height)} 0 0 cm /Page Do Q`
    object(id, () =>
      write(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${number(width)} ${number(height)}] /Resources << /XObject << /Page ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`,
      ),
    )
    object(id + 1, () => write(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`))
    object(id + 2, () => {
      write(
        `<< /Type /XObject /Subtype /Image /Width ${page.pixels.width} /Height ${page.pixels.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`,
      )
      write(page.jpeg)
      write('\nendstream')
    })
  })
  const objects = 2 + pages.length * 3
  const table = length
  write(`xref\n0 ${objects + 1}\n0000000000 65535 f \n`)
  for (let id = 1; id <= objects; id++)
    write(`${String(offsets[id] ?? 0).padStart(10, '0')} 00000 n \n`)
  write(`trailer\n<< /Size ${objects + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`)
  const out = new Uint8Array(length)
  let at = 0
  for (const part of parts) {
    out.set(part, at)
    at += part.length
  }
  return out
}
