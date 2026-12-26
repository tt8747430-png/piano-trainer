import type { ReactNode } from 'react'

export function LibraryRows({ children }: { children: ReactNode }) {
  return <ul className="card flex flex-col overflow-hidden rows-hairline">{children}</ul>
}
