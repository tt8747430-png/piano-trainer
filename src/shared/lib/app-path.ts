import type { RegisteredRouter, ResolveParams, RouteById, RouteIds } from '@tanstack/react-router'

type Tree = RegisteredRouter['routeTree']

export type AppPath = RouteById<Tree, RouteIds<Tree>>['fullPath']

type SectionOf<Path> = Path extends `/${infer Section}/${string}` ? `/${Section}` : Path

type BeforeParam<Path> = Path extends `${infer Place}/$${string}` ? Place : never

export type AppPlace = AppPath | SectionOf<AppPath> | BeforeParam<AppPath>

export function pathTo<P extends AppPath>(path: P, params: ResolveParams<P>): string
export function pathTo(path: AppPath, params: Readonly<Record<string, string>>): string {
  return path.replace(/\$(\w+)/g, (_match: string, name: string) =>
    encodeURIComponent(params[name] ?? ''),
  )
}

export const isAt = (pathname: string, path: AppPath): boolean => pathname === path

export const isUnder = (pathname: string, place: AppPlace): boolean =>
  pathname.startsWith(`${place}/`)

export const isAtOrUnder = (pathname: string, place: AppPlace): boolean =>
  pathname === place || isUnder(pathname, place)
