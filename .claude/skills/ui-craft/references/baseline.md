> Merged into `ui-craft` from the `baseline-ui` skill (ibelick/ui-skills 97dea9e, MIT; [licence](../LICENSE-ibelick.txt)). The text below is the original's, verbatim, except for the `In this repo` notes, links to the merged files, and duplicates kept once (see [the router](../SKILL.md)). Its original trigger: Quickly deslop UI code by fixing spacing, hierarchy, typography, and small layout issues. Use when the interface needs a fast cleanup or polish pass.

# Baseline UI

Enforces an opinionated UI baseline to prevent AI-generated interface slop.

## How to use

- `/ui-craft baseline` ([this file](baseline.md))
  Apply these constraints to any UI work in this conversation.

- `/ui-craft baseline <file>`
  Review the file against all constraints below and output:
  - violations (quote the exact line/snippet)
  - why it matters (1 short sentence)
  - a concrete fix (code-level suggestion)

## Stack

- MUST use Tailwind CSS defaults unless custom values already exist or are explicitly requested
- MUST use `motion/react` (formerly `framer-motion`) when JavaScript animation is required
- SHOULD use `tw-animate-css` for entrance and micro-animations in Tailwind CSS
- MUST use `cn` utility (`clsx` + `tailwind-merge`) for class logic

## Components

- MUST use accessible component primitives for anything with keyboard or focus behavior (`Base UI`, `React Aria`, `Radix`)
- MUST use the project’s existing component primitives first
- NEVER mix primitive systems within the same interaction surface
- SHOULD prefer [`Base UI`](https://base-ui.com/react/components) for new primitives if compatible with the stack
- Icon-only buttons: kept once in [accessibility.md §1, accessible names](accessibility.md#1-accessible-names-critical)
- NEVER rebuild keyboard or focus behavior by hand unless explicitly requested

> **In this repo:** the kit is shadcn in `shared/ui/primitives`; Base UI gives way to it (`CLAUDE.md`, Architecture; `craft-details.md`, Defaults).

## Interaction

- MUST use an `AlertDialog` for destructive or irreversible actions

> **In this repo:** a loss that can be undone happens at once with Undo in its toast; only one that cannot, or that reaches other people, asks first through `ConfirmDialog` (`CLAUDE.md`).

- SHOULD use structural skeletons for loading states
- NEVER use `h-screen`, use `h-dvh`
- MUST respect `safe-area-inset` for fixed elements
- MUST show errors next to where the action happens
- NEVER block paste in `input` or `textarea` elements

## Animation

- NEVER add animation unless it is explicitly requested
- Compositor props only: kept once in [emil-philosophy.md, Only animate transform and opacity](emil-philosophy.md#only-animate-transform-and-opacity) (MUST)
- NEVER animate layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`)
- SHOULD avoid animating paint properties (`background`, `color`) except for small, local UI (text, icons)
- SHOULD use `ease-out` on entrance
- NEVER exceed `200ms` for interaction feedback
- MUST pause looping animations when off-screen
- SHOULD respect `prefers-reduced-motion`
- NEVER introduce custom easing curves unless explicitly requested
- SHOULD avoid animating large images or full-screen surfaces

> **In this repo:** `DESIGN.md`'s Motion is the default, not "no animation" (`craft-details.md`, Defaults); its one curve `--ease-out` is the app's custom curve; paint properties (colour) animate in 200ms on buttons and chips.

## Typography

- Text wrapping: kept once in [feel-better-typography.md](feel-better-typography.md#text-wrapping) (MUST)
- MUST use `tabular-nums` for data
- SHOULD use `truncate` or `line-clamp` for dense UI
- NEVER modify `letter-spacing` (`tracking-*`) unless explicitly requested

> **In this repo:** the boards tighten large titles -0.01em and a tempo's figures -0.03em; `seven-questions` (large headings tighten 2 to 3%) stands over this ban (`craft-details.md`).

## Layout

- MUST use a fixed `z-index` scale (no arbitrary `z-*`)

> **In this repo:** the scale is `z-1`, `z-10`, `z-20`, `z-30`, `z-40`, `z-50`, `z-60` (`DESIGN.md`, Stacking).

- SHOULD use `size-*` for square elements instead of `w-*` + `h-*`

## Performance

- NEVER animate large `blur()` or `backdrop-filter` surfaces
- NEVER apply `will-change` outside an active animation
- NEVER use `useEffect` for anything that can be expressed as render logic

## Design

- NEVER use gradients unless explicitly requested
- NEVER use purple or multicolor gradients
- NEVER use glow effects as primary affordances
- SHOULD use Tailwind CSS default shadow scale unless explicitly requested
  - **In this repo:** the `elevation-*` tokens, not Tailwind's default shadows (`DESIGN.md`, Shadow Vocabulary; `craft-details.md`).
- MUST give empty states one clear next action
- SHOULD limit accent color usage to one per view
  - **In this repo:** one honey control per screen, the chosen shown in neutrals (`DESIGN.md`).
- SHOULD use existing theme or Tailwind CSS color tokens before introducing new ones
