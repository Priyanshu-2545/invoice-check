# Design system

Calm and plain: a clerk reads this all day. Light theme only. Shared classes are in `app/globals.css`.

## Colour (Tailwind)
| Use | Colour |
|---|---|
| Page / cards / borders | `slate-50` / white / `slate-200` |
| Text / secondary text | `slate-900` / `slate-600` |
| Action and focus ring | `blue-700` |
| Safe | `green-100` fill, `green-900` text |
| Needs review, low confidence | `amber-100` or `amber-50` fill, `amber-900` text |
| Duplicate, errors | `red-100` or `red-50` fill, `red-900` text |

## Type and spacing
Geist. Page title `text-2xl bold`, body `text-sm`, hints `text-xs`. Spacing in steps of 4 (`gap-4`, `p-4`), `rounded-md` controls, `rounded-lg` cards.

## Status badge rules
- `SAFE_TO_APPROVE`: green, ✓, "Safe to approve". Only when there are no reasons.
- `NEEDS_REVIEW`: amber, !, "Needs a human look".
- `POSSIBLE_DUPLICATE`: red, ✕, "Possible duplicate". Wins over amber.
- Always symbol and words, never colour alone. Reasons are listed directly under the badge.

## Clerk edits
A changed value shows "Edited by clerk (AI read: …)" in `blue-800`. Words, not colour alone.

## Accessibility
Every input has a label; focus is always visible; status changes are announced (`aria-live`); the upload box works by keyboard; wide tables scroll on small screens; the two-column review stacks on mobile.
