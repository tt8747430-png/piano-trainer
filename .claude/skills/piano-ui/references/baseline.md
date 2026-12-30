> From ibelick/ui-skills `baseline-ui` (97dea9e, MIT; [LICENSE-ibelick.txt](LICENSE-ibelick.txt)). The text is the original's except for the `In this repo` notes, which win (see [SKILL.md](../SKILL.md)). Use for a fast deslop pass on spacing, hierarchy, typography and small layout issues.

# Baseline UI

Enforces an opinionated UI baseline to prevent AI-generated interface slop.

## How to use

- With no file: apply these constraints to any UI work in this conversation.
- With a file: review the file against all constraints below and output:
  - violations (quote the exact line/snippet)
  - why it matters (1 short sentence)
  - a concrete fix (code-level suggestion)

## Stack

- MUST use Tailwind CSS defaults unless custom values already exist or are explicitly requested
- MUST use `motion/react` (formerly `framer-motion`) when JavaScript animation is required
- SHOULD use `tw-animate-css` for entrance and micro-animations in Tailwind CSS
- MUST use `cn` utility (`clsx` + `tailwind-merge`) for class logic

> **In this repo:** custom values already exist: the tokens in `src/styles/` come before Tailwind's defaults.

## Components

- MUST use accessible component primitives for anything with keyboard or focus behavior (`Base UI`, `React Aria`, `Radix`)
- MUST use the project's existing component primitives first
- NEVER mix primitive systems within the same interaction surface
- SHOULD prefer [`Base UI`](https://base-ui.com/react/components) for new primitives if compatible with the stack
- MUST add an `aria-label` to icon-only buttons
- NEVER rebuild keyboard or focus behavior by hand unless explicitly requested

> **In this repo:** the kit is shadcn (`base-nova`, on Base UI) in `packages/ui/src/primitives`; add a primitive through the `shadcn` skill, not straight from Base UI. An icon-only button's `aria-label` also feeds `HoverTips`.

## Interaction

- MUST use an `AlertDialog` for destructive or irreversible actions

> **In this repo:** a loss that can be undone happens at once with Undo in its `say` toast; only one that cannot, or that reaches other people, asks first through `confirm()`.

- SHOULD use structural skeletons for loading states

> **In this repo:** nothing on the device shows a loading state; a skeleton only for what comes from the network.

- NEVER use `h-screen`, use `h-dvh`
- MUST respect `safe-area-inset` for fixed elements
- MUST show errors next to where the action happens
- NEVER block paste in `input` or `textarea` elements

## Animation

- NEVER add animation unless it is explicitly requested
- MUST animate only compositor props (`transform`, `opacity`)
- NEVER animate layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`)
- SHOULD avoid animating paint properties (`background`, `color`) except for small, local UI (text, icons)
- SHOULD use `ease-out` on entrance
- NEVER exceed `200ms` for interaction feedback
- MUST pause looping animations when off-screen
- SHOULD respect `prefers-reduced-motion`
- NEVER introduce custom easing curves unless explicitly requested
- SHOULD avoid animating large images or full-screen surfaces

> **In this repo:** the app's motion (SKILL.md, Overrides) is the default, not "no animation"; its one curve `--ease-out` is the custom curve, and Tailwind's `ease-out` resolves to it. Buttons and chips animate colour (paint) on press and hover. Reduced motion is instant, not merely respected.

## Typography

- MUST use `text-balance` for headings and `text-pretty` for body/paragraphs
- MUST use `tabular-nums` for data
- SHOULD use `truncate` or `line-clamp` for dense UI
- NEVER modify `letter-spacing` (`tracking-*`) unless explicitly requested

> **In this repo:** titles tighten `tracking-title` (-0.03em, half that in Russian) and a tempo's figures
> `tracking-figures` (-0.04em); small caps open `tracking-caps` (0.02em). Only these tokens, never an arbitrary tracking.

## Layout

- MUST use a fixed `z-index` scale (no arbitrary `z-*`)

> **In this repo:** the scale is the `--z-index-*` tokens in `theme.css`: `z-raised` (over its neighbours inside one part, which is `isolate`), `z-under-dock`, `z-dock`, `z-bar`, `z-layer`, `z-toast`.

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
  - **In this repo:** only `layer` (menus, pickers, what is dragged) and `window` (dialogs) have a shadow; cards take a 1px line.
- MUST give empty states one clear next action
- SHOULD limit accent color usage to one per view
  - **In this repo:** one blue main action per screen (`primary`; Play is yellow, `play`); what is chosen wears
    `chosen-look`, `chosen-row` or `chosen-picture` (SKILL.md).
- SHOULD use existing theme or Tailwind CSS color tokens before introducing new ones
