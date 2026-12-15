import type { ReactNode } from 'react'

export function settingTip(description: ReactNode, info: ReactNode): ReactNode {
  if (!info || !description) return info ?? description
  return (
    <>
      <p>{description}</p>
      <p className="mt-2">{info}</p>
    </>
  )
}
