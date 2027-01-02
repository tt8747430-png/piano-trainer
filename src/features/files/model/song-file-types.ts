import { dotExtension, FILE_FORMATS } from '@/shared/lib'

export const SONG_FILE_TYPES = [
  dotExtension(FILE_FORMATS.musicXml),
  dotExtension(FILE_FORMATS.mxl),
  '.xml',
  dotExtension(FILE_FORMATS.mscz),
  dotExtension(FILE_FORMATS.mscx),
  dotExtension(FILE_FORMATS.midi),
  '.midi',
  FILE_FORMATS.musicXml.type,
  FILE_FORMATS.mxl.type,
  FILE_FORMATS.mscz.type,
  'application/octet-stream',
  FILE_FORMATS.midi.type,
  'audio/x-midi',
  dotExtension(FILE_FORMATS.zip),
  FILE_FORMATS.zip.type,
].join(',')
