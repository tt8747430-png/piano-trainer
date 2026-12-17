export interface FileFormat {
  readonly extension: string
  readonly type: string
}

export const FILE_FORMATS = {
  midi: { extension: 'mid', type: 'audio/midi' },
  wav: { extension: 'wav', type: 'audio/wav' },
  text: { extension: 'txt', type: 'text/plain;charset=utf-8' },
  json: { extension: 'json', type: 'application/json' },
  musicXml: { extension: 'musicxml', type: 'application/vnd.recordare.musicxml+xml' },
  mxl: { extension: 'mxl', type: 'application/vnd.recordare.musicxml' },
  mscz: { extension: 'mscz', type: 'application/x-musescore' },
  mscx: { extension: 'mscx', type: 'application/x-musescore+xml' },
  pdf: { extension: 'pdf', type: 'application/pdf' },
  svg: { extension: 'svg', type: 'image/svg+xml' },
  png: { extension: 'png', type: 'image/png' },
  jpeg: { extension: 'jpg', type: 'image/jpeg' },
  webp: { extension: 'webp', type: 'image/webp' },
  zip: { extension: 'zip', type: 'application/zip' },
  po: { extension: 'po', type: 'text/x-gettext-translation;charset=utf-8' },
} as const satisfies Readonly<Record<string, FileFormat>>

export const fileNamed = (title: string, format: FileFormat): string =>
  `${title}.${format.extension}`

export const dotExtension = (format: FileFormat): string => `.${format.extension}`

export const mediaType = (format: FileFormat): string => format.type.split(';')[0] ?? format.type
