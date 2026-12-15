import * as P from './PagePictures'
import type { PagePicture } from './PagePictures'

export const PAGE_PICTURES = {
  keys: P.KeysPicture,
  staff: P.StaffPicture,
  arc: P.ArcPicture,
  roman: P.RomanPicture,
  roll: P.RollPicture,
  drill: P.DrillPicture,
  swing: P.SwingPicture,
  sixdim: P.SixDimPicture,
  chart: P.ChartPicture,
  metro: P.MetroPicture,
  needle: P.NeedlePicture,
  lens: P.LensPicture,
  circle: P.CirclePicture,
} as const satisfies Readonly<Record<string, PagePicture>>
