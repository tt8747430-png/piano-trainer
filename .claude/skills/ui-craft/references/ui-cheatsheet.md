> Merged into `ui-craft` from `emil-design-eng/ui-cheatsheet.md` (emilkowalski/skills c8a7962, MIT; [licence](../LICENSE-emilkowalski.txt)), verbatim except for the note under the table.

# UI Cheatsheet

| Problem                            | Solution                                                     |
| ---------------------------------- | ------------------------------------------------------------ |
| Old timestamps read "340 days ago" | Switch to an absolute date after a week                      |
| Numbers jitter when they change    | `font-variant-numeric: tabular-nums`                         |
| Large headings look off            | Tighter tracking like `-0.02em`                              |
| Body text looks awkward            | Cap the line at about 65 characters with `max-width: 65ch`   |
| Button feels unresponsive          | `transform: scale(0.97)` on `:active`                        |
| Avatar squished into an oval       | `flex-shrink: 0` on the avatar                               |
| Gradient fade has a visible edge   | Use an eased gradient: extra color stops along an ease curve |
| Transition still feels off         | Add `filter: blur(2px)` during the transition                |
| Dropdown feels sluggish            | `ease-out` under 300ms, never `ease-in`                      |
| Popover grows from the wrong spot  | `transform-origin` at the trigger (modals stay centered)     |
| Count reads "1 members"            | Pluralize with `Intl.PluralRules`                            |

> **In this repo:** large titles tighten -0.01em and a tempo's figures -0.03em (`craft-details.md`; `seven-questions`: 2 to 3%); buttons do not scale on press; blur is not animated; counts go through ICU plural rules in en and ru (`craft-details.md`). Details in [emil-philosophy.md](emil-philosophy.md).

